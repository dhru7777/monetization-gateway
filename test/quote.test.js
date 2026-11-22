import { test } from "node:test";
import assert from "node:assert/strict";
import { createMockPangramClient } from "../pangram/client.js";
import { createQuoter } from "../seller/quote.js";
import { ARTICLES } from "../catalog/articles.js";
import { reportAsText } from "../buyer/report.js";

test("each article gets its own price and the four Pangram fields", async () => {
  const quoter = createQuoter({ analyzer: createMockPangramClient() });
  const quotes = [];
  for (const article of ARTICLES) quotes.push(await quoter.quote(article));

  const prices = new Set(quotes.map((q) => q.priceUsdc));
  assert.ok(prices.size > 1, "dynamic pricing should not be a flat rate");

  for (const q of quotes) {
    assert.equal(q.status, 402);
    assert.equal(typeof q.pangram.prediction_short, "string");
    assert.equal(typeof q.pangram.fraction_ai, "number");
    assert.equal(typeof q.pangram.fraction_ai_assisted, "number");
    assert.equal(typeof q.pangram.fraction_human, "number");
    const text = reportAsText(q.buyerReport);
    assert.match(text, /fraction_human/);
    assert.match(text, /USDC/);
  }

  const slop = quotes.find((q) => q.path.includes("ai-slop"));
  const humanish = quotes.find((q) => q.path.includes("Double-Spending"));
  assert.ok(slop && humanish);
  assert.ok(humanish.priceUsdc > slop.priceUsdc);
});

test("seller cache does not rescan the same path", async () => {
  let calls = 0;
  const analyzer = {
    async analyze() {
      calls += 1;
      return {
        prediction_short: "Human",
        fraction_ai: 0.1,
        fraction_ai_assisted: 0.1,
        fraction_human: 0.8,
      };
    },
  };
  const quoter = createQuoter({ analyzer });
  await quoter.quote(ARTICLES[0]);
  await quoter.quote(ARTICLES[0]);
  assert.equal(calls, 1);
});
