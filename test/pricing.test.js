import { test } from "node:test";
import assert from "node:assert/strict";
import { priceFromScore, describeBand } from "../pricing/dynamic.js";
import { DEFAULT_TARIFF } from "../pricing/tariffs.js";

test("human pages cost more than AI pages", () => {
  const human = priceFromScore({
    prediction_short: "Human",
    fraction_human: 0.9,
    fraction_ai_assisted: 0.05,
    fraction_ai: 0.05,
  });
  const ai = priceFromScore({
    prediction_short: "AI",
    fraction_human: 0.05,
    fraction_ai_assisted: 0.1,
    fraction_ai: 0.85,
  });
  assert.ok(human > ai, `${human} should be > ${ai}`);
  assert.ok(human <= DEFAULT_TARIFF.maxUsdc);
  assert.ok(ai >= DEFAULT_TARIFF.minUsdc);
});

test("band follows prediction_short", () => {
  assert.equal(describeBand({ prediction_short: "Human", fraction_human: 0.8, fraction_ai: 0.1, fraction_ai_assisted: 0.1 }), "human");
  assert.equal(describeBand({ prediction_short: "AI", fraction_human: 0.1, fraction_ai: 0.8, fraction_ai_assisted: 0.1 }), "ai");
});
