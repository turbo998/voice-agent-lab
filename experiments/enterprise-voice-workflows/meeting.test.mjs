import assert from "node:assert/strict";
import test from "node:test";
import { planMeetingStreams, meetingBudget } from "./meeting.mjs";
const input = { meetingId: "demo-meeting", sourceLanguage: "en", activeSourceCount: 1,
  meetingAuthorized: true, humanInterpreterActive: false, allTargetsRequired: true,
  verifiedTargets: ["zh", "es"],
  requests: [{ language: "en", listeners: 40 }, { language: "zh", listeners: 12 },
    { language: "ZH", listeners: 18 }, { language: "es", listeners: 20 }] };
test("duplicate listener languages share a planned target; original language needs no translation", () => {
  const result = planMeetingStreams(input);
  assert.equal(result.independentTargetSessions, 2);
  assert.equal(result.originalListeners, 40);
  assert.equal(result.streams.find(x => x.targetLanguage === "zh").listeners, 30);
  assert.ok(result.streams.every(x => x.meetingId === input.meetingId));
});
test("unknown targets are explicit, not silently dropped or changed to English", () => {
  assert.equal(planMeetingStreams({ ...input, verifiedTargets: null }).status, "verify_all_required_targets");
  const partial = planMeetingStreams({ ...input, verifiedTargets: ["zh"], allTargetsRequired: false });
  assert.equal(partial.status, "explicit_partial_language_service");
  assert.deepEqual(partial.unavailableTargets, ["es"]);
  assert.equal(partial.streams.length, 1);
});
test("no floor, overlap, human priority and missing authority cannot publish AI translation", () => {
  for (const change of [{ activeSourceCount: 0 }, { activeSourceCount: 2 },
    { humanInterpreterActive: true }, { meetingAuthorized: false }]) {
    assert.deepEqual(planMeetingStreams({ ...input, ...change }).streams, []);
  }
});
test("scope and cost units remain explicit; invalid demand does not become zero", () => {
  assert.throws(() => planMeetingStreams({ ...input, requests: [{ language: "auto", listeners: NaN }] }), TypeError);
  assert.throws(() => planMeetingStreams({ ...input, meetingAuthorized: "yes" }), TypeError);
  const budget = { sourceMinutes: 10000, targets: 2, inputTokensPerSecond: 25,
    outputMinutesPerTarget: 10000, outputTokensPerSecond: 25,
    inputPricePerMillion: 3.5, outputPricePerMillion: 21, listenerMinutes: 900000,
    mediaRate: 0.001, humanHours: 40, humanHourlyRate: 40, fixed: 300 };
  assert.deepEqual(meetingBudget(budget), { translation: 735, media: 900, human: 1600, total: 3535 });
  assert.throws(() => meetingBudget({ ...budget, mediaRate: undefined }), TypeError);
});
