import axios from "axios";

/* ===========================================================
   AI PROVIDER LAYER
   The assistant used to speak to one OpenRouter model. Free model
   ids get deleted/rate-limited constantly, which silently degraded
   the whole feature. This module builds an ordered chain from
   whichever providers have keys configured, so the chat keeps
   answering even when one vendor is down or throttled.

   Providers (first key found wins per provider):
     groq     GROQ_API_KEY                (Groq Cloud — fast free Llama/Qwen hosting)
     gemini   GEMINI_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY
     nvidia   NVIDIA_API_KEY / NVIDIA_NIM_API_KEY
     grok     XAI_API_KEY / GROK_API_KEY   (xAI Grok — not the same as Groq)
     openrouter OPENROUTER_API_KEY

   Order is `AI_PROVIDER_ORDER` (default: gemini,groq,nvidia,grok,openrouter).
   Per-provider model overrides: GROQ_MODEL, GEMINI_MODEL, NVIDIA_MODEL,
   GROK_MODEL (comma separated to list fallbacks).
=========================================================== */

const XAI_ENDPOINT = "https://api.x.ai/v1/chat/completions";
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const NVIDIA_ENDPOINT = "https://integrate.api.nvidia.com/v1/chat/completions";
const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

const DEFAULT_ORDER = ["gemini", "groq", "nvidia", "grok", "openrouter"];

/* Candidate models per provider. Newest ids first; the runner moves to
   the next id when a vendor answers "model not found". */
const PROVIDERS = {
  groq: {
    id: "groq",
    label: "Groq",
    style: "openai",
    keyEnvs: ["GROQ_API_KEY"],
    endpoint: GROQ_ENDPOINT,
    modelEnv: "GROQ_MODEL",
    models: ["qwen/qwen3.8-27b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"],
    timeout: 20000,
    maxTokens: 800,
  },
  grok: {
    id: "grok",
    label: "xAI Grok",
    style: "openai",
    keyEnvs: ["XAI_API_KEY", "GROK_API_KEY"],
    endpoint: XAI_ENDPOINT,
    modelEnv: "GROK_MODEL",
    models: ["grok-4-fast-non-reasoning", "grok-4-fast", "grok-3-mini"],
    timeout: 20000,
    maxTokens: 800,
  },
  gemini: {
    id: "gemini",
    label: "Google Gemini",
    style: "gemini",
    keyEnvs: ["GEMINI_API_KEY", "GOOGLE_GENERATIVE_AI_API_KEY", "GOOGLE_AI_API_KEY"],
    endpoint: GEMINI_ENDPOINT,
    modelEnv: "GEMINI_MODEL",
    // Probed live: 3.1-flash-lite answers in ~1 s without spending tokens
    // thinking, while gemini-3.5/3.6/3.7/3.8-flash either think for 40-160 s
    // or return 503 under load. gemini-2.5-flash is retired for new keys.
    models: ["gemini-3.1-flash-lite", "gemini-flash-latest"],
    timeout: 20000,
    maxTokens: 900,
  },
  nvidia: {
    id: "nvidia",
    label: "NVIDIA NIM",
    style: "openai",
    keyEnvs: ["NVIDIA_API_KEY", "NVIDIA_NIM_API_KEY"],
    endpoint: NVIDIA_ENDPOINT,
    modelEnv: "NVIDIA_MODEL",
    models: [
      "qwen/qwen4-35b-a3b",
      // Second id only needs to exist and answer fast; glm-5.3-flash and
      // llama-3.3 either took >100 s or reached end of life upstream.
      "minimaxai/minimax-m3.1-flash",
    ],
    timeout: 20000,
    maxTokens: 800,
  },
  openrouter: {
    id: "openrouter",
    label: "OpenRouter",
    style: "openai",
    keyEnvs: ["OPENROUTER_API_KEY"],
    endpoint: OPENROUTER_ENDPOINT,
    modelEnv: "OPENROUTER_MODEL",
    models: [
      process.env.OPENROUTER_MODEL || "nvidia/nemotron-3.5-super-vl:free",
      process.env.OPENROUTER_FALLBACK_MODEL ||
        "nvidia/nemotron-3-ultra-550b-a55b:free",
    ],
    // Free OpenRouter reasoning models otherwise spend the token budget
    // thinking and return an empty message.
    reasoning: { enabled: false },
    extraHeaders: {
      "HTTP-Referer": "https://genzrides.vercel.app",
      "X-Title": "GenZRides AI Assistant",
    },
    timeout: 20000,
    maxTokens: 800,
  },
};

function readKey(env, keyEnvs) {
  for (const name of keyEnvs) {
    const value = env[name];
    if (value && String(value).trim()) return String(value).trim();
  }
  return null;
}

function readModels(env, provider) {
  const override = env[provider.modelEnv];
  if (override && String(override).trim()) {
    return String(override)
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);
  }
  return provider.models;
}

/* Ordered list of attempts: one entry per provider model that has a key. */
export function buildProviderChain(env = process.env) {
  const order = String(env.AI_PROVIDER_ORDER || "")
    .split(",")
    .map((id) => id.trim().toLowerCase())
    .filter(Boolean);
  const ids = (order.length ? order : DEFAULT_ORDER).filter(
    (id) => PROVIDERS[id] && (!order.length || order.includes(id))
  );

  const chain = [];
  for (const id of ids) {
    const provider = PROVIDERS[id];
    const apiKey = readKey(env, provider.keyEnvs);
    if (!apiKey) continue;
    const models = readModels(env, provider);
    models.forEach((model, index) => {
      chain.push({
        provider: provider.id,
        label: provider.label,
        style: provider.style,
        apiKey,
        model,
        // Providers are tried in order; within one provider the first
        // model gets the primary timeout, later ids the same budget.
        maxTokens: provider.maxTokens,
        timeout: provider.timeout,
        reasoning: index === 0 ? provider.reasoning : undefined,
        thinking: provider.thinking,
        endpoint: provider.endpoint,
        extraHeaders: provider.extraHeaders || {},
      });
    });
  }
  return chain;
}

/* Provider-specific request body. */
function buildBody(attempt, messages) {
  if (attempt.style === "gemini") {
    const system = messages.find((m) => m.role === "system");
    const turns = messages.filter((m) => m.role !== "system");
    return {
      ...(system ? { systemInstruction: { parts: [{ text: system.content }] } } : {}),
      contents: turns.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: attempt.maxTokens,
        // No thinkingConfig by default: current lite models do not think, and
        // sending thinkingBudget to a model that rejects it returns 400.
        ...(attempt.thinking ? { thinkingConfig: attempt.thinking } : {}),
      },
    };
  }

  return {
    model: attempt.model,
    messages,
    max_tokens: attempt.maxTokens,
    temperature: 0.4,
    ...(attempt.reasoning ? { reasoning: attempt.reasoning } : {}),
  };
}

/* Pull the text out of a provider response. Exported for tests. */
export function extractText(style, data) {
  if (!data) return null;
  if (style === "gemini") {
    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const text = parts
      .map((p) => p?.text)
      .filter(Boolean)
      .join("")
      .trim();
    return text || null;
  }
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string") return null;
  return content.trim() || null;
}

/* One provider call. Returns { text } or { error, fatal } where fatal
   means "do not try other models of this provider" (bad key, throttle). */
export async function callProvider(attempt, messages) {
  const url =
    attempt.style === "gemini"
      ? `${attempt.endpoint}/${attempt.model}:generateContent`
      : attempt.endpoint;

  const headers =
    attempt.style === "gemini"
      ? {
          "Content-Type": "application/json",
          "x-goog-api-key": attempt.apiKey,
          ...attempt.extraHeaders,
        }
      : {
          "Content-Type": "application/json",
          Authorization: `Bearer ${attempt.apiKey}`,
          ...attempt.extraHeaders,
        };

  try {
    const response = await axios.post(url, buildBody(attempt, messages), {
      headers,
      timeout: attempt.timeout,
    });
    const text = extractText(attempt.style, response.data);
    if (!text) {
      return { text: null, error: "empty completion", fatal: false };
    }
    return { text };
  } catch (error) {
    const status = error.response?.status;
    const detail =
      error.response?.data?.error?.message ||
      error.response?.data?.message ||
      error.message;
    const fatal =
      status === 401 ||
      status === 403 ||
      status === 429 ||
      status === 402 ||
      /quota|billing|insufficient/i.test(String(detail));
    // 404 / 400 "model not found" should fall through to the next model id.
    return {
      text: null,
      error: `${attempt.provider}/${attempt.model}${status ? ` [${status}]` : ""}: ${detail}`,
      fatal,
    };
  }
}

/* Human-readable list for logs / diagnostics. */
export function describeChain(chain = buildProviderChain()) {
  if (!chain.length) return "no AI provider keys configured";
  return chain.map((c) => `${c.provider}:${c.model}`).join(" → ");
}
