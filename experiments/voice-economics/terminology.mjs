const stages = ["recognition", "translation", "pronunciation"];
const statuses = ["pass", "fail", "pending"];

export function terminologyGate(release, results) {
  for (const field of ["id", "languagePair", "pathRevision"]) {
    if (typeof release?.[field] !== "string" || !release[field]) throw new Error(`release ${field} required`);
  }
  if (!Array.isArray(release.caseIds) || release.caseIds.length === 0 ||
      release.caseIds.some(id => typeof id !== "string" || !id) ||
      new Set(release.caseIds).size !== release.caseIds.length) throw new Error("unique planned cases required");
  if (!Array.isArray(results)) throw new Error("results required");
  const byCase = new Map();
  for (const result of results) {
    if (result.releaseId !== release.id || result.languagePair !== release.languagePair ||
        result.pathRevision !== release.pathRevision) throw new Error("evidence revision or path mismatch");
    if (!release.caseIds.includes(result.caseId) || byCase.has(result.caseId)) throw new Error("unexpected or duplicate case");
    if (stages.some(stage => !statuses.includes(result[stage]))) throw new Error("explicit stage status required");
    byCase.set(result.caseId, result);
  }
  const cases = release.caseIds.map(caseId => {
    const result = byCase.get(caseId);
    const status = !result ? "pending" : stages.some(stage => result[stage] === "fail") ? "fail" :
      stages.some(stage => result[stage] === "pending") ? "pending" : "pass";
    return { caseId, status };
  });
  return {
    releaseId: release.id, planned: cases.length,
    passed: cases.filter(c => c.status === "pass").length,
    failed: cases.filter(c => c.status === "fail").length,
    pending: cases.filter(c => c.status === "pending").length,
    ready: cases.every(c => c.status === "pass"), cases,
  };
}
