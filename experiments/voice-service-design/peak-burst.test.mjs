import assert from "node:assert/strict";
import test from "node:test";
import { burstReserveBudget, replayPeak } from "./peak-burst.mjs";

const calls = [
  ...Array.from({ length: 10 }, (_, n) => ({ id: `base-${n}`, startSeconds: 0, durationSeconds: 120 })),
  ...Array.from({ length: 6 }, (_, n) => ({ id: `burst-${n}`, startSeconds: 60, durationSeconds: 600 })),
  ...Array.from({ length: 4 }, (_, n) => ({ id: `later-${n}`, startSeconds: 180, durationSeconds: 600 })),
];
const wave = replayPeak({ calls, standardSlots: 10, maximumSlots: 30 });
const input = { wave, wavesPerMonth: 10, monthlyMinutes: 10000, baseRate: 0.08,
  burstRate: 0.10, extraReservedSlots: 6, slotMonthlyPrice: 40, commonFixed: 300 };

test("start-tagged burst minutes remain billable after occupancy drops below the baseline", () => {
  assert.equal(wave.admitted.length, 20);
  assert.equal(wave.rejected.length, 0);
  assert.equal(wave.peak, 16);
  assert.equal(wave.admittedMinutes, 120);
  assert.equal(wave.burstTaggedMinutes, 60);
  assert.equal(wave.aboveLimitSlotMinutes, 6);
});

test("a call ending at the exact next start time releases its slot first", () => {
  const result = replayPeak({ standardSlots: 1, maximumSlots: 1,
    calls: [{ id: "a", startSeconds: 0, durationSeconds: 60 },
      { id: "b", startSeconds: 60, durationSeconds: 60 }] });
  assert.equal(result.admitted.length, 2);
  assert.equal(result.peak, 1);
  assert.equal(result.burstTaggedMinutes, 0);
});

test("insufficient base capacity cannot be advertised as an equal-service lower cost", () => {
  const result = replayPeak({ calls, standardSlots: 10, maximumSlots: 10 });
  assert.equal(result.rejected.length, 6);
  assert.throws(() => burstReserveBudget({ ...input, wave: result }), RangeError);
});

test("budget counts full-call burst premiums once and exposes the assumed reserve crossover", () => {
  const result = burstReserveBudget(input);
  assert.equal(result.burstPremium, 60);
  assert.equal(result.reserveFee, 240);
  assert.equal(result.burstTotal, 1160);
  assert.equal(result.reserveTotal, 1340);
  assert.equal(result.breakEvenBurstMinutes, 2400);
  assert.equal(burstReserveBudget({ ...input, wavesPerMonth: 40 }).burstTotal, 1340);
  assert.equal(burstReserveBudget({ ...input, burstRate: 0 }).breakEvenBurstMinutes, null);
});

test("replay and budgets reject ambiguous identity, invalid limits and inconsistent volumes", () => {
  assert.throws(() => replayPeak({ calls: [calls[0], calls[0]], standardSlots: 10, maximumSlots: 30 }), TypeError);
  assert.throws(() => replayPeak({ calls, standardSlots: 10, maximumSlots: 9 }), RangeError);
  assert.throws(() => burstReserveBudget({ ...input, wavesPerMonth: 100 }), RangeError);
  assert.throws(() => burstReserveBudget({ ...input, extraReservedSlots: 5 }), RangeError);
  assert.throws(() => burstReserveBudget({ ...input, slotMonthlyPrice: null }), RangeError);
});
