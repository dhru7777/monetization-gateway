/**
 * Tune this file. Everything else (Pangram, 402 body, MapleLabsBot report)
 * reads these numbers. Units are USDC.
 */
export const DEFAULT_TARIFF = {
  /** Floor for a mostly-AI page. */
  minUsdc: 0.005,
  /** Cap for a strongly human page. */
  maxUsdc: 0.25,
  /** Starting price before the human/AI weights. */
  baseUsdc: 0.04,
  humanWeight: 2.0,
  aiWeight: 1.0,
  assistedWeight: 0.35,
};

export function roundUsdc(n) {
  return Math.round(Number(n) * 10000) / 10000;
}
