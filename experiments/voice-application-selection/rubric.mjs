export function evaluateRubric(items) {
  if (!Array.isArray(items) || items.length === 0) throw new TypeError("A nonempty rubric is required");
  const ids = new Set();
  const missing = [];
  let weighted = 0;
  let weight = 0;
  for (const item of items) {
    if (typeof item.id !== "string" || !item.id || ids.has(item.id)) {
      throw new TypeError("Rubric IDs must be nonempty and unique");
    }
    ids.add(item.id);
    if (!Number.isFinite(item.weight) || item.weight <= 0) throw new TypeError("Weights must be positive and finite");
    if (item.score !== null && (!Number.isFinite(item.score) || item.score < 0 || item.score > 1)) {
      throw new TypeError("Score must be null or a finite value between zero and one");
    }
    if (item.score === null || typeof item.evidence !== "string" || !item.evidence.trim()) missing.push(item.id);
    else weighted += item.score * item.weight;
    weight += item.weight;
  }
  if (!Number.isFinite(weight) || !Number.isFinite(weighted)) throw new RangeError("Rubric exceeds numeric range");
  return { complete: missing.length === 0, score: missing.length ? null : weighted / weight, missing,
    action: missing.length ? "collect_evidence_and_review" : "coach_review_required" };
}
