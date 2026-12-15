import { jest } from "@jest/globals";

const mockPost = jest.fn();

jest.unstable_mockModule("axios", () => ({
  __esModule: true,
  default: { post: mockPost },
}));

const { buildProviderChain, callProvider, extractText, describeChain } =
  await import("../src/services/aiProviders.js");

const KEYS = {
  GROQ_API_KEY: "groq-test",
  XAI_API_KEY: "xai-test",
  GEMINI_API_KEY: "gemini-test",
  NVIDIA_API_KEY: "nvidia-test",
  OPENROUTER_API_KEY: "openrouter-test",
};

const envWith = (overrides = {}) => ({ ...KEYS, ...overrides });

describe("buildProviderChain", () => {
  it("is empty without any key", () => {
    expect(buildProviderChain({})).toEqual([]);
    expect(describeChain([])).toMatch(/no AI provider keys/i);
  });

  it("orders providers gemini → groq → nvidia → grok → openrouter by default", () => {
    const chain = buildProviderChain(envWith());
    expect(chain[0].provider).toBe("gemini");
    const order = [...new Set(chain.map((c) => c.provider))];
    expect(order).toEqual(["gemini", "groq", "nvidia", "grok", "openrouter"]);
  });

  it("honours AI_PROVIDER_ORDER and skips providers without keys", () => {
    const chain = buildProviderChain(
      envWith({ AI_PROVIDER_ORDER: "gemini,grok", NVIDIA_API_KEY: "", XAI_API_KEY: "" })
    );
    expect(chain.map((c) => c.provider)).toEqual(["gemini", "gemini"]);
  });

  it("accepts provider key aliases", () => {
    const chain = buildProviderChain({
      GROK_API_KEY: "alias-grok",
      GOOGLE_GENERATIVE_AI_API_KEY: "alias-google",
      NVIDIA_NIM_API_KEY: "alias-nvidia",
    });
    expect([...new Set(chain.map((c) => c.provider))]).toEqual([
      "gemini",
      "nvidia",
      "grok",
    ]);
  });

  it("uses Groq Cloud's OpenAI-compatible endpoint and models", () => {
    const chain = buildProviderChain({ GROQ_API_KEY: "gk", AI_PROVIDER_ORDER: "groq" });
    expect(chain[0]).toMatchObject({
      provider: "groq",
      model: "qwen/qwen3.8-27b",
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      style: "openai",
    });
  });

  it("lets env override which models are tried", () => {
    const chain = buildProviderChain(
      envWith({ AI_PROVIDER_ORDER: "gemini", GEMINI_MODEL: "gemini-2.5-pro, gemini-x" })
    );
    expect(chain.map((c) => c.model)).toEqual(["gemini-2.5-pro", "gemini-x"]);
  });

  it("disables reasoning only on OpenRouter's first model", () => {
    const chain = buildProviderChain({ OPENROUTER_API_KEY: "k", AI_PROVIDER_ORDER: "openrouter" });
    expect(chain[0].reasoning).toEqual({ enabled: false });
    expect(chain[1].reasoning).toBeUndefined();
  });
});

describe("extractText", () => {
  it("reads OpenAI-compatible completions", () => {
    expect(
      extractText("openai", { choices: [{ message: { content: "  Namaskaram  " } }] })
    ).toBe("Namaskaram");
  });

  it("joins Gemini candidate parts", () => {
    expect(
      extractText("gemini", {
        candidates: [{ content: { parts: [{ text: "Vanakkam" }, { text: "!" }] } }],
      })
    ).toBe("Vanakkam!");
  });

  it("returns null for blocked or empty completions", () => {
    expect(extractText("gemini", { promptFeedback: { blockReason: "SAFETY" } })).toBeNull();
    expect(extractText("openai", { choices: [{ message: { content: "" } }] })).toBeNull();
    expect(extractText("openai", null)).toBeNull();
  });
});

describe("callProvider request shapes", () => {
  const messages = [
    { role: "system", content: "SYSTEM" },
    { role: "user", content: "Hi" },
    { role: "assistant", content: "Hello" },
    { role: "user", content: "Fare?" },
  ];

  beforeEach(() => mockPost.mockReset());

  it("posts Gemini's native generateContent body", async () => {
    mockPost.mockResolvedValue({
      data: { candidates: [{ content: { parts: [{ text: "₹5350" }] } }] },
    });

    const chain = buildProviderChain({ GEMINI_API_KEY: "gk", AI_PROVIDER_ORDER: "gemini" });
    const result = await callProvider(chain[0], messages);

    expect(result.text).toBe("₹5350");
    const [url, body, config] = mockPost.mock.calls[0];
    expect(url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent"
    );
    expect(config.headers["x-goog-api-key"]).toBe("gk");
    expect(body.systemInstruction.parts[0].text).toBe("SYSTEM");
    expect(body.contents).toEqual([
      { role: "user", parts: [{ text: "Hi" }] },
      { role: "model", parts: [{ text: "Hello" }] },
      { role: "user", parts: [{ text: "Fare?" }] },
    ]);
    // No thinkingConfig unless the model is known to need it: current lite
    // models do not think, and models that reject thinkingBudget answer 400.
    expect(body.generationConfig.thinkingConfig).toBeUndefined();
  });

  it("posts an OpenAI-compatible body for Grok/NVIDIA/OpenRouter", async () => {
    mockPost.mockResolvedValue({ data: { choices: [{ message: { content: "ok" } }] } });

    const chain = buildProviderChain({ NVIDIA_API_KEY: "nk", AI_PROVIDER_ORDER: "nvidia" });
    await callProvider(chain[0], messages);

    const [url, body, config] = mockPost.mock.calls[0];
    expect(url).toBe("https://integrate.api.nvidia.com/v1/chat/completions");
    expect(config.headers.Authorization).toBe("Bearer nk");
    expect(body.model).toBe("qwen/qwen4-35b-a3b");
    expect(body.messages).toBe(messages);
  });

  it("marks auth/quota failures fatal but model-not-found retryable", async () => {
    const chain = buildProviderChain({ XAI_API_KEY: "xk", AI_PROVIDER_ORDER: "grok" });

    mockPost.mockRejectedValueOnce({ response: { status: 401, data: { message: "bad key" } } });
    expect(await callProvider(chain[0], messages)).toMatchObject({ fatal: true });

    mockPost.mockRejectedValueOnce({ response: { status: 429, data: { message: "quota" } } });
    expect(await callProvider(chain[0], messages)).toMatchObject({ fatal: true });

    mockPost.mockRejectedValueOnce({
      response: { status: 404, data: { message: "model not found" } },
    });
    expect(await callProvider(chain[0], messages)).toMatchObject({ fatal: false });
  });

  it("treats an empty completion as a retryable miss", async () => {
    mockPost.mockResolvedValue({ data: { choices: [{ message: { content: "" } }] } });
    const chain = buildProviderChain({ XAI_API_KEY: "xk", AI_PROVIDER_ORDER: "grok" });
    expect(await callProvider(chain[0], messages)).toMatchObject({
      text: null,
      fatal: false,
    });
  });
});
