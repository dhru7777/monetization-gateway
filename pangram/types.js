/**
 * The four Pangram fields this product uses.
 * Keep this file as the contract so seller quotes and buyer reports stay in sync.
 *
 * @typedef {object} PangramScore
 * @property {"AI"|"Human"|"Mixed"|string} prediction_short
 * @property {number} fraction_ai            0–1
 * @property {number} fraction_ai_assisted   0–1
 * @property {number} fraction_human         0–1
 */

export function emptyScore() {
  return {
    prediction_short: "Mixed",
    fraction_ai: 0,
    fraction_ai_assisted: 0,
    fraction_human: 0,
  };
}

export function normalizeScore(raw) {
  const clamp01 = (n) => {
    const x = Number(n);
    if (!Number.isFinite(x)) return 0;
    return Math.min(1, Math.max(0, x));
  };
  const short = String(raw?.prediction_short ?? "Mixed");
  return {
    prediction_short: short,
    fraction_ai: clamp01(raw?.fraction_ai),
    fraction_ai_assisted: clamp01(raw?.fraction_ai_assisted),
    fraction_human: clamp01(raw?.fraction_human),
  };
}
