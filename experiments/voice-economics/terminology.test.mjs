import assert from "node:assert/strict";
import test from "node:test";
import { terminologyGate } from "./terminology.mjs";

const release = { id: "terms-v2", languagePair: "en->zh-CN", pathRevision: "cascade-v3",
  caseIds: ["brand", "ambiguous", "negation"] };
const result = (caseId, extra = {}) => ({ releaseId: release.id, languagePair: release.languagePair,
  pathRevision: release.pathRevision, caseId, recognition: "pass", translation: "pass", pronunciation: "pass", ...extra });

test("correct recognition cannot hide a translation failure or missing pronunciation", () => {
  const r = terminologyGate(release, [result("brand"), result("ambiguous", { translation: "fail" }),
    result("negation", { pronunciation: "pending" })]);
  assert.deepEqual([r.passed, r.failed, r.pending, r.ready], [1, 1, 1, false]);
  assert.equal(terminologyGate(release, [result("brand")]).pending, 2);
});

test("revision, language direction, path and duplicate evidence never inherit approval", () => {
  for (const extra of [{ releaseId: "terms-v1" }, { languagePair: "zh-CN->en" }, { pathRevision: "native-v1" }]) {
    assert.throws(() => terminologyGate(release, [result("brand", extra)]), /mismatch/);
  }
  assert.throws(() => terminologyGate(release, [result("brand"), result("brand")]), /duplicate/);
  assert.throws(() => terminologyGate(release, [result("brand", { translation: undefined })]), /explicit/);
});

test("complete evidence releases only that exact contract, independent of input order", () => {
  const rows = release.caseIds.map(id => result(id));
  assert.equal(terminologyGate(release, rows).ready, true);
  assert.deepEqual(terminologyGate(release, rows), terminologyGate(release, rows.toReversed()));
});
