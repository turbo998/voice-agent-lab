import assert from "node:assert/strict";
import test from "node:test";
import { captionAccessInput, captionAccessReview, captionBudgetInput, captionChannelBudget } from "./caption-access.mjs";

test("a caption display does not turn a media-dependent widget into independent text access", () => {
  const r = captionAccessReview({ ...captionAccessInput, requestedMode: "text", microphone: "denied", textPath: "depends-on-media" });
  assert.equal(r.decision, "needs-accessible-assistance");
  assert.equal(r.independentTextReady, false);
});

test("independent qualified text can be selected without a microphone or autoplay", () => {
  const r = captionAccessReview({ ...captionAccessInput, requestedMode: "text", microphone: "denied", playback: "blocked" });
  assert.equal(r.decision, "ready-independent-text");
  assert.equal(r.voiceReady, false);
});

test("turn-final text and lost captions cannot silently satisfy requested interim captions", () => {
  for (const mutation of [{ captionCapability: "turn-final" }, { captionHealth: "lost" }]) {
    const r = captionAccessReview({ ...captionAccessInput, ...mutation });
    assert.equal(r.requestedCaptionModeReady, false);
    assert.equal(r.decision, "offer-independent-text-choice");
    assert.equal(r.switchesModeAutomatically, false);
  }
});

test("text mode alone earns no voice billing credit; confirmed lower usage and unknown closes differ", () => {
  assert.equal(captionChannelBudget(captionBudgetInput).specified, 1300);
  const text = { ...captionBudgetInput, captionMinutes: 8000, textTurns: 2000, textOperationsAllocation: 50 };
  assert.equal(captionChannelBudget(text).specified, 1334);
  assert.equal(captionChannelBudget({ ...text, voiceMinutes: 8000 }).specified, 1134);
  assert.equal(captionChannelBudget({ ...text, voiceMinutes: 8000, voiceUsageFinal: false }).finalHypotheticalPlan, null);
});

test("unknown caption pricing and missing capability evidence stay explicit", () => {
  assert.equal(captionChannelBudget({ ...captionBudgetInput, captionMinuteRate: null }).specified, null);
  assert.throws(() => captionAccessReview({ ...captionAccessInput, captionCapability: undefined }));
  assert.throws(() => captionChannelBudget({ ...captionBudgetInput, voiceUsageFinal: undefined }));
});
