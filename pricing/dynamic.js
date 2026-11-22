import { DEFAULT_TARIFF, roundUsdc } from "./tariffs.js";

/**
 * Map one article's Pangram score to a USDC price.
 * Higher fraction_human → higher price. Higher fraction_ai → cheaper.
 *
 * @param {import("../pangram/types.js").PangramScore} score
 * @param {typeof DEFAULT_TARIFF} [tariff]
 */
export function priceFromScore(score, tariff = DEFAULT_TARIFF) {
  const human = Number(score.fraction_human) || 0;
  const ai = Number(score.fraction_ai) || 0;
  const assisted = Number(score.fraction_ai_assisted) || 0;

  const raw =
    tariff.baseUsdc *
    (1 + tariff.humanWeight * human - tariff.aiWeight * ai - tariff.assistedWeight * assisted);

  const clamped = Math.min(tariff.maxUsdc, Math.max(tariff.minUsdc, raw));
  return roundUsdc(clamped);
}

export function describeBand(score) {
  const short = String(score.prediction_short || "Mixed");
  if (short === "Human" || (score.fraction_human ?? 0) >= 0.7) return "human";
  if (short === "AI" || (score.fraction_ai ?? 0) >= 0.6) return "ai";
  return "mixed";
}
