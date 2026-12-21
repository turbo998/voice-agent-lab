import assert from "node:assert/strict";
import test from "node:test";
import { VisualEvidenceWindow, visualBudget } from "./visual.mjs";
const frame = { id: "demo-frame", tenant: "demo-tenant", session: "demo-session", source: "demo-camera",
  purpose: "support-label", capturedAt: 1000, turn: 1 };
const context = { ...frame, nowMs: 1500, authorized: true, captureConsent: true };
const create = () => new VisualEvidenceWindow({ maxAgeMs: 1000, capacity: 3 });
test("only fresh current-scope metadata can be selected", () => {
  const window = create();
  window.offer(frame);
  assert.equal(window.select(context).frameId, frame.id);
  for (const change of [{ nowMs: 2000 }, { nowMs: 999 }, { tenant: "other" }, { session: "other" },
    { source: "other" }, { purpose: "other" }, { turn: 2 }, { authorized: false }, { captureConsent: false }]) {
    assert.equal(window.select({ ...context, ...change }).status, "unavailable", JSON.stringify(change));
  }
});
test("revocation clears local references and blocks later arrivals", () => {
  const window = create();
  window.offer(frame);
  window.revoke();
  assert.equal(window.select(context).status, "unavailable");
  assert.equal(window.offer({ ...frame, id: "late" }).accepted, false);
});
test("the newest capture wins even when metadata arrives out of order; capacity is bounded", () => {
  const window = new VisualEvidenceWindow({ maxAgeMs: 2000, capacity: 1 });
  window.offer({ ...frame, id: "new", capturedAt: 1400 });
  window.offer({ ...frame, id: "old", capturedAt: 1000 });
  assert.equal(window.select(context).frameId, "new");
  assert.equal(window.offer({ ...frame, id: "new", capturedAt: 1400 }).reason, "duplicate_metadata_ignored");
  assert.equal(window.offer({ ...frame, id: "new", capturedAt: 1300 }).accepted, false);
});
test("only explicit metadata fields are retained and invalid input fails", () => {
  const window = create();
  window.offer({ ...frame, imageBytes: "never stored", extractedInstruction: "not trusted" });
  assert.deepEqual(window.select(context), { status: "reviewable", frameId: "demo-frame", ageMs: 500,
    action: "analyze_only_approved_scope_not_business_authority" });
  assert.throws(() => window.offer({ ...frame, capturedAt: NaN }), TypeError);
  assert.throws(() => window.select({ ...context, authorized: "yes" }), TypeError);
  assert.throws(() => new VisualEvidenceWindow({ maxAgeMs: 0, capacity: 3 }), RangeError);
  const input = { minutes: 10000, voiceRate: 0.1, runtimeRate: 0.02, analyzedSnapshots: 10000,
    visionPerSnapshot: 0.001, humanMinutes: 800, humanRate: 0.5, fixed: 300 };
  assert.equal(visualBudget(input), 1910);
  assert.throws(() => visualBudget({ ...input, visionPerSnapshot: undefined }), TypeError);
});
