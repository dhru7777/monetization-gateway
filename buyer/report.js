function pct(n) {
  return `${Math.round(Number(n) * 100)}%`;
}

/**
 * What MapleLabsBot (the buyer agent) should read before Approve.
 * Justifies the price from the same four Pangram fields the seller used.
 */
export function buildBuyerReport({ path, title, score, priceUsdc, band }) {
  const headline =
    band === "human"
      ? "You are paying a premium for writing that looks human."
      : band === "ai"
        ? "This page is cheap because it looks mostly machine-written."
        : "Mixed page: some original writing, some machine-looking text.";

  const justification =
    band === "human"
      ? `High price because Pangram scores this article as ${pct(score.fraction_human)} human. That is the “good data” case: original writing, not slop.`
      : band === "ai"
        ? `Low price because Pangram scores this article as ${pct(score.fraction_ai)} AI. You are not paying human-writing rates for generated text.`
        : `Mid price because the page is mixed (${pct(score.fraction_human)} human, ${pct(score.fraction_ai_assisted)} AI-assisted, ${pct(score.fraction_ai)} AI).`;

  return {
    agent: "MapleLabsBot",
    path,
    title,
    priceLine: `Pay $${Number(priceUsdc).toFixed(4)} USDC for this article`,
    headline,
    justification,
    prediction_short: score.prediction_short,
    fractions: {
      fraction_human: score.fraction_human,
      fraction_ai_assisted: score.fraction_ai_assisted,
      fraction_ai: score.fraction_ai,
    },
    highlights: [
      `prediction_short: ${score.prediction_short}`,
      `fraction_human: ${score.fraction_human}`,
      `fraction_ai_assisted: ${score.fraction_ai_assisted}`,
      `fraction_ai: ${score.fraction_ai}`,
    ],
  };
}

export function reportAsText(report) {
  return [
    report.priceLine,
    report.headline,
    report.justification,
    ...report.highlights,
  ].join("\n");
}
