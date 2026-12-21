function runScenario(id) {
  const segment = { meeting: "demo-meeting", stream: "demo-stream-1", id: "demo-segment", revision: 2, final: true, speakerLabel: "Guest-1" };
  const input = { meeting: segment.meeting, stream: segment.stream, bindingVersion: "mapping-v2", assignee: "demo-participant-B",
    actionText: "Send the reviewed service summary",
    planRevision: 3, existingTaskState: "none", purposeCurrent: true, approvalVerified: false, approval: null,
    roster: ["demo-participant-A", "demo-participant-B"], segment,
    bindings: [{ meeting: segment.meeting, stream: segment.stream, label: "Guest-1", version: "mapping-v2", hostVerified: true, participantId: "demo-participant-A" }] };
  input.approval = planMeetingAction(input).approvalSnapshot;
  input.approvalVerified = true;
  if (id === "unknown") segment.speakerLabel = "Unknown";
  else if (id === "restart") { input.stream = "demo-stream-2"; segment.stream = input.stream; }
  else if (id === "correction") segment.revision = 3;
  else if (id === "pending") input.existingTaskState = "unknown";
  else if (id !== "ready") throw new Error("Unknown synthetic scenario");
  return { input, decision: planMeetingAction(input), actualTaskCreation: false };
}
function calculateCost(input) {
  return attributionBudget({ meetingMinutes: input.minutes, pipelineRate: 0.08, postprocessing: 250,
    reviewMinutes: input.reviewMinutes, humanRate: 0.5, taskOps: input.taskOps });
}
