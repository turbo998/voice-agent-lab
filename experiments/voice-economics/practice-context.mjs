const scopes = {
  roleplay: "practice:simulate",
  coach: "practice:review",
  learner: "practice:read-own",
};

// capability is a server-verified grant, never a model argument or client role claim.
export function projectPracticeContext(session, capability, purpose) {
  if (!Object.hasOwn(scopes, purpose)) throw new Error("unknown practice purpose");
  if (!session?.tenantId || !session?.id || !session?.learnerId ||
      !capability?.subjectId || capability.tenantId !== session.tenantId ||
      capability.sessionId !== session.id || !Array.isArray(capability.scopes) ||
      !capability.scopes.includes(scopes[purpose])) {
    throw new Error("practice scope denied");
  }
  if (!["practice", "submitted", "published"].includes(session.phase)) throw new Error("invalid practice phase");
  if (typeof session.publicBrief !== "string" || !Array.isArray(session.publicTurns)) throw new Error("public context required");
  const turns = session.publicTurns.map(turn => {
    if (!["learner", "roleplayer"].includes(turn?.speaker) || typeof turn.text !== "string") {
      throw new Error("invalid public turn");
    }
    return { speaker: turn.speaker, text: turn.text };
  });
  const shared = { sessionId: session.id, brief: session.publicBrief, turns };
  if (purpose === "learner") {
    if (capability.subjectId !== session.learnerId) throw new Error("learner ownership denied");
    const feedback = session.phase === "published" ? session.approvedFeedback : null;
    if (session.phase === "published" && typeof feedback !== "string") throw new Error("approved feedback required");
    return structuredClone({ ...shared, feedback });
  }
  if (purpose === "roleplay") {
    if (session.phase !== "practice") throw new Error("simulation is no longer active");
    return structuredClone({ ...shared, tools: ["record_simulated_intent"] });
  }
  if (session.phase === "practice" || session.reviewAllowed !== true) throw new Error("review not authorized");
  if (typeof session.rubric !== "string") throw new Error("review rubric required");
  return structuredClone({ ...shared, rubric: session.rubric, notes: session.coachPrivateNotes,
    tools: ["save_feedback_draft"] });
}
