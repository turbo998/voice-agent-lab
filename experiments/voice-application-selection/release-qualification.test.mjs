import assert from "node:assert/strict";
import test from "node:test";
import { duplexComponentBudget, releaseFixtures, releaseInput, releaseQualification } from "./release-qualification.mjs";

test("listed Gemini component rates use mutually exclusive audio, video and observed standby time", () => {
  const r = duplexComponentBudget(releaseInput);
  assert.equal(r.sessionCost, 863.75);
  assert.equal(r.thinkingCost, 6.825);
  assert.equal(r.modelComponentSubtotal, 870.575);
  assert.equal(r.contractTco, null);
  const noStandby = duplexComponentBudget({ ...releaseInput,
    audioOnlySeconds: releaseInput.audioOnlySeconds + releaseInput.standbySeconds, standbySeconds: 0 });
  assert.equal(noStandby.modelComponentSubtotal - r.modelComponentSubtotal, 70);
});

test("unknown thinking usage is not a zero-cost model subtotal", () => {
  const r = duplexComponentBudget({ ...releaseInput, thinkingOutputTokens: null });
  assert.equal(r.sessionCost, 863.75);
  assert.equal(r.thinkingCost, null);
  assert.equal(r.modelComponentSubtotal, null);
  assert.deepEqual(r.missing, ["thinkingOutputTokens"]);
});

test("wrong models, unsupported standby and unquoted usage fail explicitly", () => {
  for (const mutation of [{ model: "some-other-model" }, { transport: "websocket" },
    { thinkingOutputTokens: undefined }, { audioOnlySeconds: 0.5 }]) {
    assert.throws(() => duplexComponentBudget({ ...releaseInput, ...mutation }));
  }
});

test("complete fixtures qualify only for human review, never automatic release", () => {
  const r = releaseQualification(releaseFixtures[0]);
  assert.equal(r.decision, "eligible-for-human-release-review");
  assert.equal(r.changesProduction, false);
  assert.equal(r.independentProviderValidation, false);
});

test("endpoint failure, changed candidates and missing served-version evidence block release review", () => {
  for (const fixture of releaseFixtures.slice(1)) assert.equal(releaseQualification(fixture).decision, "blocked");
  assert.ok(releaseQualification(releaseFixtures[2]).blockers.includes("evidenceForDifferentCandidate"));
  assert.ok(releaseQualification(releaseFixtures[3]).blockers.includes("servedVersionUnknown"));
  assert.throws(() => releaseQualification({ ...releaseFixtures[0], checks: {} }));
});
