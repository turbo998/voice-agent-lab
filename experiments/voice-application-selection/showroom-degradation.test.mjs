import assert from "node:assert/strict";
import test from "node:test";
import { selectPresentation, showroomBudget, showroomInput } from "./showroom-degradation.mjs";

test("avatar budgeting charges setup and selected sessions without dropping the voice workload", () => {
  const result = showroomBudget(showroomInput);
  assert.equal(result.conversationMinutes, 10000);
  assert.equal(result.selectedAvatarMinutes, 3400);
  assert.equal(result.alwaysAvatarMinutes, 10625);
  assert.equal(result.voiceOnlyTotal, 1825);
  assert.equal(result.selectiveAvatarTotal, 2739);
  assert.equal(result.alwaysAvatarTotal, 4256.25);
  assert.equal(result.deniedAvatarRequests, 200);
  assert.equal(result.peakAudioFallbacks, 18);
  assert.equal(result.measuredVideoLatencyMs, null);
});

test("unknown admission and frozen video must not block a healthy audio path", () => {
  const input = { avatarRequested: true, avatarAdmission: "granted", videoReady: true, audioReady: true, textReady: true };
  assert.equal(selectPresentation(input), "avatar");
  assert.equal(selectPresentation({ ...input, avatarAdmission: "unknown" }), "voice");
  assert.equal(selectPresentation({ ...input, videoReady: false }), "voice");
  assert.equal(selectPresentation({ ...input, avatarRequested: false }), "voice");
  assert.equal(selectPresentation({ ...input, audioReady: false }), "text");
  assert.equal(selectPresentation({ ...input, audioReady: false, textReady: false }), "assistance-required");
});

test("missing rates, impossible admissions and absent readiness are errors rather than free success", () => {
  for (const mutation of [{ admittedAvatarSessions: 1001 }, { voiceMinuteRate: undefined },
    { requestedAvatarSessions: 2501 }, { readyAvatarSlots: -1 }, { peakAvatarRequests: 61 }]) {
    assert.throws(() => showroomBudget({ ...showroomInput, ...mutation }));
  }
  assert.throws(() => selectPresentation({ avatarRequested: true, avatarAdmission: "unknown", videoReady: false, textReady: true }));
});
