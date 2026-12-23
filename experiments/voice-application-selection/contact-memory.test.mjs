import assert from "node:assert/strict";
import test from "node:test";
import { contactMemoryBudgetInput, contactMemoryInput, contactMemoryPlan, reviewContactMemory } from "./contact-memory.mjs";

test("phone-keyed matching and approved memory never establish account authority", () => {
  assert.equal(reviewContactMemory({ ...contactMemoryInput, trustedSubjectBound: false }).status, "hold-context-review");
  assert.equal(reviewContactMemory({ ...contactMemoryInput, requestedUse: "authorization" }).status, "memory-never-grants-authorization");
  assert.equal(reviewContactMemory({ ...contactMemoryInput, requestedUse: "account-fact" }).status, "read-current-authoritative-business-system");
});

test("reading, saving, clearing and future product prerequisites remain independent", () => {
  const off = reviewContactMemory({ ...contactMemoryInput, savingEnabled: false });
  assert.equal(off.status, "review-approved-continuity-context");
  assert.equal(off.providerProfileSavePrerequisitesMet, false);
  const cleared = reviewContactMemory({ ...contactMemoryInput, memory: "cleared" });
  assert.equal(cleared.status, "no-stored-context-to-use");
  assert.equal(cleared.enterpriseSaveReviewReady, true);
  assert.equal(cleared.otherCopiesDeletionConfirmed, false);
});

test("web, ZDR and missing/redaction-failed transcripts cannot inherit phone automatic-save capability", () => {
  for (const mutation of [{ channel: "web" }, { storagePolicy: "zdr" }, { transcript: "missing" },
    { transcript: "redaction-failed" }, { conversationState: "active" }, { channel: "sms", smsAutoCloseConfigured: false }]) {
    assert.equal(reviewContactMemory({ ...contactMemoryInput, ...mutation }).providerProfileSavePrerequisitesMet, false);
  }
  assert.equal(reviewContactMemory({ ...contactMemoryInput, currentCorrection: true }).status, "prefer-current-correction-for-this-task");
});

test("save runs, processed backfill conversations and custom merges are distinct billed units", () => {
  const r = contactMemoryPlan(contactMemoryBudgetInput);
  assert.equal(r.writeComponents, 14);
  assert.equal(r.specified, 614);
  assert.equal(contactMemoryPlan({ ...contactMemoryBudgetInput, backfillConversations: null }).specified, null);
  assert.throws(() => contactMemoryPlan({ ...contactMemoryBudgetInput, customFieldMerges: undefined }));
  assert.throws(() => reviewContactMemory({ ...contactMemoryInput, trustedSubjectBound: undefined }));
});
