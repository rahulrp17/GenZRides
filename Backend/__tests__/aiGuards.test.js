import { jest } from "@jest/globals";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

// A key must exist at import time for the LLM path to be exercised.
// Only OpenRouter is configured here so the provider chain is deterministic.
for (const name of [
  "XAI_API_KEY",
  "GROK_API_KEY",
  "GEMINI_API_KEY",
  "GOOGLE_GENERATIVE_AI_API_KEY",
  "GOOGLE_AI_API_KEY",
  "NVIDIA_API_KEY",
  "NVIDIA_NIM_API_KEY",
  "AI_PROVIDER_ORDER",
]) {
  delete process.env[name];
}
process.env.OPENROUTER_API_KEY = "test-openrouter-key";

const mockPost = jest.fn();
const mockGet = jest.fn();

jest.unstable_mockModule("axios", () => ({
  __esModule: true,
  default: { get: mockGet, post: mockPost },
}));

const { chat, rupeeAmounts, usesKnownAmounts, replyFitsLanguage } = await import(
  "../src/services/aiAssistant.service.js"
);

describe("reply guards", () => {
  it("reads rupee amounts in every shape the model writes", () => {
    expect(rupeeAmounts("Sedan ₹5,350 and SUV ₹6100")).toEqual([5350, 6100]);
    expect(rupeeAmounts("Rs. 400/day, INR 1200")).toEqual([400, 1200]);
    expect(rupeeAmounts("no money here")).toEqual([]);
  });

  it("rejects a fare that is not in the grounded prompt", () => {
    const allowed = new Set([5350, 6100, 400]);
    expect(usesKnownAmounts("Sedan ₹5,350, bata ₹400/day", allowed)).toBe(true);
    expect(usesKnownAmounts("Sedan ₹4,999 only", allowed)).toBe(false);
  });

  it("checks the reply language against the customer's language", () => {
    const tamil = "திருச்சியிலிருந்து சென்னை ₹5,350";
    const tanglish = "Sure! Trichy to Chennai ₹5,350. Date sollunga.";
    const english = "Sedan one-way is ₹5,350. Share your travel date.";

    expect(replyFitsLanguage(tamil, "ta")).toBe(true);
    expect(replyFitsLanguage(english, "ta")).toBe(false);

    expect(replyFitsLanguage(tanglish, "tanglish")).toBe(true);
    expect(replyFitsLanguage(tamil, "tanglish")).toBe(false); // no Tamil script for Tanglish
    expect(replyFitsLanguage(english, "tanglish")).toBe(false); // must sound Tanglish

    expect(replyFitsLanguage(english, "en")).toBe(true);
    expect(replyFitsLanguage(tamil, "en")).toBe(false);
    expect(replyFitsLanguage("", "en")).toBe(false);
  });
});

describe("LLM path with real routing + guard escalation", () => {
  let mongoServer;

  const openRouterReply = (content) => ({
    data: { choices: [{ message: { content } }] },
  });

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongoServer.stop();
  });

  beforeEach(() => {
    mockPost.mockReset();
    mockGet.mockReset();
  });

  it("returns a grounded English answer that passes both guards", async () => {
    mockPost.mockImplementation(async (url) => {
      if (String(url).includes("openrouter.ai")) {
        return openRouterReply(
          "Free cancellation any time before the ride starts. Online refunds reach you in 5–7 working days."
        );
      }
      return { data: {} };
    });

    const reply = await chat("What is the cancellation policy?");
    expect(reply).toMatch(/5–7 working days/);
    expect(mockPost).toHaveBeenCalledTimes(1);
  });

  it("escalates to the stronger model when the fast one invents a fare", async () => {
    let call = 0;
    mockPost.mockImplementation(async (url, body) => {
      if (!String(url).includes("openrouter.ai")) return { data: {} };
      call += 1;
      if (call === 1) return openRouterReply("Cancelling costs ₹9,999."); // invented amount
      return openRouterReply(
        "Free cancellation before the ride starts. Refunds take 5–7 working days."
      );
    });

    const reply = await chat("What if I cancel my ride?");
    expect(reply).toMatch(/5–7 working days/);
    expect(reply).not.toMatch(/9,999/);
    expect(mockPost).toHaveBeenCalledTimes(2); // fast model, then reasoner
  });

  it("falls back to the rule router when every model invents a fare", async () => {
    mockPost.mockImplementation(async (url) => {
      if (!String(url).includes("openrouter.ai")) return { data: {} };
      return openRouterReply("Cancelling costs ₹9,999.");
    });

    const reply = await chat("Can I cancel my booking once it is confirmed?");
    expect(reply).not.toMatch(/9,999/);
    expect(reply).toMatch(/Free cancellation/); // deterministic policy answer
    expect(mockPost).toHaveBeenCalledTimes(2);
  });

  it("caches a guest answer instead of spending a second model call", async () => {
    mockPost.mockImplementation(async (url) => {
      if (!String(url).includes("openrouter.ai")) return { data: {} };
      return openRouterReply("Yes, airport pickup runs 24×7 at five airports.");
    });

    const first = await chat("Is airport pickup available at night?");
    const callsAfterFirst = mockPost.mock.calls.length;
    const second = await chat("Is airport  pickup available at night?"); // same text, extra space

    expect(second).toBe(first);
    expect(mockPost.mock.calls.length).toBe(callsAfterFirst); // cache hit, no upstream call
  });

  it("rejects an English reply to a Tanglish question and answers in Tanglish", async () => {
    mockPost.mockImplementation(async (url) => {
      if (!String(url).includes("openrouter.ai")) return { data: {} };
      return openRouterReply("Please share your pickup and drop locations.");
    });

    const reply = await chat("Chennai poganum, cab venum");
    expect(reply).toMatch(/Pickup enga|sollunga/i);
    expect(reply).not.toMatch(/^Please share your pickup/);
  });
});
