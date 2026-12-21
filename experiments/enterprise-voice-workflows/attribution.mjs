function attributionText(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > 200) throw new TypeError(`${field} must be a nonempty bounded string`);
}
function attributionInt(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(`${field} must be a nonnegative safe integer`);
}
export function planMeetingAction(input) {
  for (const field of ["meeting", "stream", "bindingVersion", "assignee", "actionText"]) attributionText(input[field], field);
  attributionInt(input.planRevision, "planRevision");
  if (!["none", "pending", "unknown", "created"].includes(input.existingTaskState)) throw new TypeError("Explicit task attempt state required");
  if (typeof input.purposeCurrent !== "boolean" || typeof input.approvalVerified !== "boolean") throw new TypeError("Explicit purpose and approval verification required");
  if (!Array.isArray(input.roster) || input.roster.some(id => typeof id !== "string" || !id)) throw new TypeError("Explicit current participant IDs required");
  if (!Array.isArray(input.bindings)) throw new TypeError("Explicit speaker bindings required");
  if (input.existingTaskState !== "none") return { status: "reconcile_original_task_no_duplicate", taskCreated: false };
  if (!input.purposeCurrent) return { status: "do_not_publish_outside_current_purpose", taskCreated: false };
  const segment = input.segment;
  for (const field of ["meeting", "stream", "id"]) attributionText(segment[field], field);
  attributionInt(segment.revision, "segment.revision");
  if (typeof segment.final !== "boolean") throw new TypeError("Explicit segment finality required");
  if (segment.speakerLabel !== null) attributionText(segment.speakerLabel, "speakerLabel");
  if (segment.meeting !== input.meeting || segment.stream !== input.stream) return { status: "reject_cross_meeting_or_stream_evidence", taskCreated: false };
  if (!segment.final) return { status: "await_final_segment_not_truth_guarantee", taskCreated: false };
  if (segment.speakerLabel === null || segment.speakerLabel.toLowerCase() === "unknown") return { status: "keep_speaker_unattributed", taskCreated: false };
  const matches = input.bindings.filter(binding => binding.meeting === input.meeting && binding.stream === input.stream
    && binding.label === segment.speakerLabel && binding.version === input.bindingVersion && binding.hostVerified === true);
  if (matches.length !== 1 || !input.roster.includes(matches[0].participantId)) return { status: "verify_unique_current_speaker_binding", taskCreated: false };
  if (!input.roster.includes(input.assignee)) return { status: "verify_named_action_owner", taskCreated: false };
  const snapshot = { meeting: input.meeting, stream: input.stream, segmentId: segment.id,
    segmentRevision: segment.revision, bindingVersion: input.bindingVersion, planRevision: input.planRevision,
    assignee: input.assignee, actionText: input.actionText, approverParticipantId: input.assignee };
  if (!input.approvalVerified || !input.approval || Object.entries(snapshot).some(([field, value]) => input.approval[field] !== value)) {
    return { status: "draft_requires_named_owner_confirmation", speakerParticipantId: matches[0].participantId,
      suggestedAssignee: input.assignee, approvalSnapshot: snapshot, taskCreated: false };
  }
  return { status: "ready_for_authoritative_task_api_not_created", speakerParticipantId: matches[0].participantId,
    confirmedAssignee: input.assignee, approvalSnapshot: snapshot, taskCreated: false };
}
export function attributionBudget(input) {
  for (const field of ["meetingMinutes", "pipelineRate", "postprocessing", "reviewMinutes", "humanRate", "taskOps"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const total = input.meetingMinutes * input.pipelineRate + input.postprocessing + input.reviewMinutes * input.humanRate + input.taskOps;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
