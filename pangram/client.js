import { normalizeScore } from "./types.js";

const DEFAULT_BASE = "https://text.external-api.pangram.com";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Talks to Pangram's async text API. API key stays on the server.
 * @param {{ apiKey: string, fetchImpl?: typeof fetch, baseUrl?: string, model?: string, pollMs?: number, timeoutMs?: number }} opts
 */
export function createPangramClient(opts) {
  const {
    apiKey,
    fetchImpl = fetch,
    baseUrl = DEFAULT_BASE,
    model = process.env.PANGRAM_MODEL || "pangram-4",
    pollMs = 800,
    timeoutMs = 30_000,
  } = opts;

  if (!apiKey) {
    throw new Error("PANGRAM_API_KEY is required to create a live Pangram client");
  }

  async function request(path, init) {
    const res = await fetchImpl(`${baseUrl}${path}`, {
      ...init,
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        ...(init?.headers ?? {}),
      },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = body.message || body.error || res.statusText;
      throw new Error(`Pangram ${res.status}: ${msg}`);
    }
    return body;
  }

  return {
    /**
     * @param {string} text
     * @returns {Promise<import("./types.js").PangramScore>}
     */
    async analyze(text) {
      const clipped = String(text ?? "").trim();
      if (clipped.length < 40) {
        throw new Error("Pangram needs more than a few words; pass the article body");
      }

      const created = await request("/task", {
        method: "POST",
        body: JSON.stringify({
          text: clipped,
          model,
          public_dashboard_link: false,
        }),
      });

      const taskId = created.task_id;
      if (!taskId) throw new Error("Pangram did not return a task_id");

      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        const task = await request(`/task/${taskId}`, { method: "GET" });
        const stage = task.stage;
        if (stage === "STAGE_SUCCESS") return normalizeScore(task);
        if (stage === "STAGE_FAILED") {
          throw new Error(task.message || "Pangram task failed");
        }
        await sleep(pollMs);
      }
      throw new Error("Pangram timed out waiting for a score");
    },
  };
}

/**
 * Local / test double. Pass a map of path → score, or a default score.
 */
export function createMockPangramClient({ scoresByPath = {}, defaultScore } = {}) {
  return {
    async analyze(text, meta = {}) {
      const path = meta.path;
      const hit = path && scoresByPath[path];
      if (hit) return normalizeScore(hit);
      if (defaultScore) return normalizeScore(defaultScore);
      const lower = String(text).toLowerCase();
      if (lower.includes("as an ai language model") || lower.includes("in today's fast-paced world")) {
        return normalizeScore({
          prediction_short: "AI",
          fraction_ai: 0.86,
          fraction_ai_assisted: 0.1,
          fraction_human: 0.04,
        });
      }
      return normalizeScore({
        prediction_short: "Human",
        fraction_ai: 0.06,
        fraction_ai_assisted: 0.08,
        fraction_human: 0.86,
      });
    },
  };
}
