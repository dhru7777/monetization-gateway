import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createMockPangramClient, createPangramClient } from "../../pangram/client.js";
import { createQuoter } from "../../seller/quote.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const snapshot = JSON.parse(readFileSync(join(HERE, "data/snapshot.json"), "utf8"));

let quoter;

function getQuoter() {
  if (!quoter) {
    const apiKey = process.env.PANGRAM_API_KEY;
    quoter = createQuoter({
      analyzer: apiKey ? createPangramClient({ apiKey }) : createMockPangramClient(),
    });
  }
  return quoter;
}

function matchPost(path) {
  const posts = snapshot.posts || [];
  return posts.find((p) => path === p.url || path.endsWith(p.url) || p.url.endsWith(path)) || null;
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function quoteArticle({ path, html }) {
  const post = matchPost(path);
  const title = post?.title || path;
  const text = (post?.excerpts || []).join("\n\n") || stripHtml(html);
  return getQuoter().quote({ path, title, text: text.slice(0, 12000) });
}

const CATALOG_PATH = join(HERE, "data/pangram-catalog.json");
const catalog = { status: "idle", total: 0, articles: [], error: null };
let catalogJob = null;

export function catalogStatus() {
  return catalog;
}

function rememberCatalog() {
  writeFileSync(CATALOG_PATH, JSON.stringify({ articles: catalog.articles }, null, 2));
}

function loadRememberedCatalog() {
  try {
    const saved = JSON.parse(readFileSync(CATALOG_PATH, "utf8"));
    if (!Array.isArray(saved.articles) || !saved.articles.length) return false;
    catalog.status = "ready";
    catalog.total = saved.articles.length;
    catalog.articles = saved.articles;
    return true;
  } catch {
    return false;
  }
}

/** Score every snapshot post once. Higher fraction_human → higher USDC. */
export function startCatalog() {
  if (catalogJob) return catalogJob;
  if (loadRememberedCatalog()) return Promise.resolve(catalog);
  const posts = snapshot.posts || [];
  catalog.status = "scoring";
  catalog.total = posts.length;
  catalog.articles = [];
  catalog.error = null;
  const queue = posts.slice();
  catalogJob = (async () => {
    const workers = Array.from({ length: 3 }, async () => {
      while (queue.length) {
        const post = queue.shift();
        const text = (post.excerpts || []).join("\n\n").slice(0, 12000);
        try {
          const quote = await getQuoter().quote({ path: post.url, title: post.title, text });
          catalog.articles.push({
            path: post.url,
            title: post.title,
            priceUsdc: quote.priceUsdc,
            band: quote.band,
            prediction_short: quote.pangram.prediction_short,
            fraction_human: quote.pangram.fraction_human,
            fraction_ai: quote.pangram.fraction_ai,
            fraction_ai_assisted: quote.pangram.fraction_ai_assisted,
          });
        } catch (err) {
          catalog.articles.push({ path: post.url, title: post.title, error: err.message });
        }
      }
    });
    await Promise.all(workers);
    catalog.status = "ready";
    rememberCatalog();
  })().catch((err) => {
    catalog.status = "error";
    catalog.error = err.message;
  });
  return catalogJob;
}
