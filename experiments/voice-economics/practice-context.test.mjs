import assert from "node:assert/strict";
import test from "node:test";
import { projectPracticeContext } from "./practice-context.mjs";

const session = { tenantId: "demo-tenant", id: "demo-session", learnerId: "demo-learner",
  phase: "practice", publicBrief: "Simulated renewal discussion",
  publicTurns: [{ speaker: "learner", text: "What is the customer's priority?", privateMetadata: "Do not forward" }],
  rubric: "Private review criteria", coachPrivateNotes: "Private teaching notes",
  reviewAllowed: true, feedbackDraft: "Unapproved draft", approvedFeedback: "Approved learning feedback" };
const grant = (purpose, extra = {}) => ({ tenantId: session.tenantId, sessionId: session.id,
  subjectId: purpose === "learner" ? session.learnerId : "demo-service",
  scopes: [{ roleplay: "practice:simulate", coach: "practice:review", learner: "practice:read-own" }[purpose]],
  ...extra });

test("roleplayer receives public context and simulation-only tools, not coach material", () => {
  const r = projectPracticeContext(session, grant("roleplay"), "roleplay");
  assert.deepEqual(Object.keys(r).sort(), ["brief", "sessionId", "tools", "turns"]);
  assert.deepEqual(r.tools, ["record_simulated_intent"]);
  assert.equal(Object.hasOwn(r.turns[0], "privateMetadata"), false);
  r.turns[0].text = "Changed copy";
  assert.notEqual(session.publicTurns[0].text, "Changed copy");
});

test("a purpose change cannot turn a simulation capability into a coaching capability", () => {
  const submitted = { ...session, phase: "submitted" };
  assert.throws(() => projectPracticeContext(submitted, grant("roleplay"), "coach"), /scope denied/);
  assert.throws(() => projectPracticeContext(session, grant("coach"), "coach"), /not authorized/);
  assert.equal(projectPracticeContext(submitted, grant("coach"), "coach").rubric, session.rubric);
  assert.throws(() => projectPracticeContext({ ...submitted, reviewAllowed: false }, grant("coach"), "coach"), /not authorized/);
});

test("learner sees only approved published feedback for their own tenant and session", () => {
  assert.equal(projectPracticeContext(session, grant("learner"), "learner").feedback, null);
  assert.equal(projectPracticeContext({ ...session, phase: "published" }, grant("learner"), "learner").feedback,
    session.approvedFeedback);
  for (const extra of [{ subjectId: "other-learner" }, { tenantId: "other-tenant" }, { sessionId: "other-session" }]) {
    assert.throws(() => projectPracticeContext(session, grant("learner", extra), "learner"), /denied/);
  }
  assert.throws(() => projectPracticeContext({ ...session, phase: "published", approvedFeedback: undefined },
    grant("learner"), "learner"), /approved feedback/);
});
