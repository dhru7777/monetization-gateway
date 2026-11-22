import { priceFromScore, describeBand } from "../pricing/dynamic.js";
import { DEFAULT_TARIFF } from "../pricing/tariffs.js";
import { createScoreCache } from "./cache.js";
import { buildBuyerReport } from "../buyer/report.js";

/**
 * Seller-side quote: score this article, price it, attach a buyer-facing report.
 *
 * @param {{ analyzer: { analyze: Function }, cache?: ReturnType<typeof createScoreCache>, tariff?: typeof DEFAULT_TARIFF }} deps
 */
export function createQuoter(deps) {
  const { analyzer, cache = createScoreCache(), tariff = DEFAULT_TARIFF } = deps;

  return {
    /**
     * @param {{ path: string, title: string, text: string }} article
     */
    async quote(article) {
      const path = article.path;
      let score = cache.get(path)?.score;
      if (!score) {
        score = await analyzer.analyze(article.text, { path });
        cache.set(path, { score });
      }

      const priceUsdc = priceFromScore(score, tariff);
      const band = describeBand(score);
      const buyerReport = buildBuyerReport({
        path,
        title: article.title,
        score,
        priceUsdc,
        band,
      });

      return {
        status: 402,
        path,
        title: article.title,
        priceUsdc,
        currency: "USDC",
        band,
        pangram: {
          prediction_short: score.prediction_short,
          fraction_ai: score.fraction_ai,
          fraction_ai_assisted: score.fraction_ai_assisted,
          fraction_human: score.fraction_human,
        },
        buyerReport,
      };
    },
  };
}
