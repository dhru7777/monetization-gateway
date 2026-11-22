import { createServer } from "node:http";
import { ARTICLES, findArticle } from "../../catalog/articles.js";
import { createPangramClient, createMockPangramClient } from "../../pangram/client.js";
import { createQuoter } from "../../seller/quote.js";
import { loadEnv } from "../env.js";

loadEnv();

function analyzerFromEnv() {
  const apiKey = process.env.PANGRAM_API_KEY;
  if (apiKey) return createPangramClient({ apiKey });
  console.warn("PANGRAM_API_KEY missing — using the local mock scorer for demo articles.");
  return createMockPangramClient();
}

const quoter = createQuoter({ analyzer: analyzerFromEnv() });
const PORT = Number(process.env.GATE_PORT || 8787);

function send(res, status, body) {
  const json = JSON.stringify(body, null, 2);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "content-type",
  });
  res.end(json);
}

function notFound(res) {
  send(res, 404, { error: "not_found" });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1:${PORT}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "content-type",
      "access-control-allow-methods": "GET,POST,OPTIONS",
    });
    res.end();
    return;
  }

  if (req.method === "GET" && url.pathname === "/health") {
    send(res, 200, { ok: true, pangram: Boolean(process.env.PANGRAM_API_KEY) });
    return;
  }

  if (req.method === "GET" && url.pathname === "/articles") {
    send(res, 200, {
      articles: ARTICLES.map(({ id, path, title }) => ({ id, path, title })),
    });
    return;
  }

  const quoteMatch = url.pathname.match(/^\/quote\/(.+)$/);
  if (req.method === "GET" && quoteMatch) {
    const article = findArticle(quoteMatch[1]);
    if (!article) return notFound(res);
    try {
      const quote = await quoter.quote(article);
      send(res, 402, quote);
    } catch (err) {
      send(res, 502, { error: "pangram_failed", message: err.message });
    }
    return;
  }

  notFound(res);
});

server.listen(PORT, () => {
  console.log(`Seller gate on http://127.0.0.1:${PORT}`);
  console.log("GET /articles");
  console.log("GET /quote/<id-or-path>  → HTTP 402 + Pangram report + price");
});
