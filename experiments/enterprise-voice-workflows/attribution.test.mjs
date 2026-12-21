import assert from "node:assert/strict";
import test from "node:test";
import { planMeetingAction, attributionBudget } from "./attribution.mjs";
const segment = { meeting: "demo-meeting", stream: "demo-stream-1", id: "demo-segment", revision: 2, final: true, speakerLabel: "Guest-1" };
const input = { meeting: segment.meeting, stream: segment.stream, bindingVersion: "mapping-v2", assignee: "demo-participant-B",
  actionText: "Send the reviewed service summary",
  planRevision: 3, existingTaskState: "none", purposeCurrent: true, approvalVerified: false, approval: null,
  roster: ["demo-participant-A", "demo-participant-B"], segment,
  bindings: [{ meeting: segment.meeting, stream: segment.stream, label: "Guest-1", version: "mapping-v2", hostVerified: true, participantId: "demo-participant-A" }] };
test("generic speaker labels are not identities, and restarted streams do not inherit mappings", () => {
  assert.equal(planMeetingAction({ ...input, segment: { ...segment, speakerLabel: "Unknown" } }).status, "keep_speaker_unattributed");
  assert.equal(planMeetingAction({ ...input, segment: { ...segment, speakerLabel: null } }).status, "keep_speaker_unattributed");
  assert.equal(planMeetingAction({ ...input, bindings: [] }).status, "verify_unique_current_speaker_binding");
  assert.equal(planMeetingAction({ ...input, stream: "restarted", segment: { ...segment, stream: "restarted" } }).status, "verify_unique_current_speaker_binding");
  assert.equal(planMeetingAction({ ...input, bindings: [input.bindings[0], input.bindings[0]] }).status, "verify_unique_current_speaker_binding");
});
test("speaker and action owner may differ; the named owner must approve the exact current plan", () => {
  const draft = planMeetingAction(input);
  assert.equal(draft.speakerParticipantId, "demo-participant-A");
  assert.equal(draft.suggestedAssignee, "demo-participant-B");
  const confirmed = { ...input, approvalVerified: true, approval: draft.approvalSnapshot };
  assert.equal(planMeetingAction(confirmed).confirmedAssignee, "demo-participant-B");
  assert.equal(planMeetingAction({ ...confirmed, assignee: "demo-participant-A" }).status, "draft_requires_named_owner_confirmation");
  assert.equal(planMeetingAction({ ...confirmed, actionText: "Send a different summary" }).status, "draft_requires_named_owner_confirmation");
  assert.equal(planMeetingAction({ ...confirmed, approval: { ...confirmed.approval, approverParticipantId: "demo-participant-A" } }).status, "draft_requires_named_owner_confirmation");
});
test("transcript corrections and binding/plan revisions invalidate old approvals", () => {
  const confirmed = { ...input, approvalVerified: true, approval: planMeetingAction(input).approvalSnapshot };
  assert.equal(planMeetingAction({ ...confirmed, segment: { ...segment, revision: 3 } }).status, "draft_requires_named_owner_confirmation");
  assert.equal(planMeetingAction({ ...confirmed, planRevision: 4 }).status, "draft_requires_named_owner_confirmation");
  assert.equal(planMeetingAction({ ...confirmed, bindingVersion: "mapping-v3",
    bindings: [{ ...input.bindings[0], version: "mapping-v3" }] }).status, "draft_requires_named_owner_confirmation");
  assert.equal(planMeetingAction({ ...confirmed, segment: { ...segment, final: false } }).status, "await_final_segment_not_truth_guarantee");
});
test("unknown task writes reconcile instead of becoming duplicate tasks after transcript changes", () => {
  assert.equal(planMeetingAction({ ...input, existingTaskState: "unknown", purposeCurrent: false }).status, "reconcile_original_task_no_duplicate");
  assert.equal(planMeetingAction({ ...input, purposeCurrent: false }).status, "do_not_publish_outside_current_purpose");
  assert.equal(planMeetingAction({ ...input, segment: { ...segment, meeting: "other" } }).status, "reject_cross_meeting_or_stream_evidence");
  assert.throws(() => planMeetingAction({ ...input, segment: { ...segment, revision: NaN } }), TypeError);
  assert.equal(attributionBudget({ meetingMinutes: 10000, pipelineRate: 0.08, postprocessing: 250,
    reviewMinutes: 2000, humanRate: 0.5, taskOps: 200 }), 2250);
});
