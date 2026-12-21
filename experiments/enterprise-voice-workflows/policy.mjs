function policyText(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > 200) throw new TypeError(`${field} must be a nonempty bounded string`);
}
function policyInt(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(`${field} must be a nonnegative safe integer`);
}
export function selectPolicyEvidence(input) {
  for (const field of ["tenant", "product", "market", "applicableVersion", "permissionEpoch", "queryPermissionEpoch"]) {
    policyText(input[field], field);
  }
  for (const field of ["policyAsOfMs", "currentTurn", "resultTurn"]) policyInt(input[field], field);
  if (typeof input.queryPermissionFilteringVerified !== "boolean") throw new TypeError("Explicit permission-filter verification required");
  for (const field of ["authorizedDocIds", "allowedSourceLocales", "requiredFacts"]) {
    if (!Array.isArray(input[field]) || input[field].some(value => typeof value !== "string" || !value.trim())) {
      throw new TypeError(`${field} must be an explicit string array`);
    }
  }
  if (!input.allowedSourceLocales.length || !input.requiredFacts.length) throw new TypeError("Source locales and required facts cannot be empty");
  if (!Array.isArray(input.documents)) throw new TypeError("documents must be an explicit array");
  if (!input.queryPermissionFilteringVerified || input.permissionEpoch !== input.queryPermissionEpoch) {
    return { status: "requery_with_current_permissions_before_model", facts: [], citations: [] };
  }
  if (input.currentTurn !== input.resultTurn) return { status: "discard_obsolete_answer_plan", facts: [], citations: [] };
  const authorized = new Set(input.authorizedDocIds);
  const rejected = [];
  const eligible = [];
  for (const doc of input.documents) {
    for (const field of ["id", "tenant", "product", "market", "locale", "version", "factKey", "normalizedValue"]) policyText(doc[field], field);
    for (const field of ["effectiveFromMs", "effectiveToMs"]) policyInt(doc[field], field);
    if (typeof doc.approved !== "boolean" || doc.effectiveToMs <= doc.effectiveFromMs) throw new TypeError("Valid approved policy interval required");
    const reason = !authorized.has(doc.id) ? "not_in_authorized_query_result"
      : !["tenant", "product", "market"].every(key => doc[key] === input[key]) ? "business_scope_mismatch"
        : doc.version !== input.applicableVersion ? "policy_version_mismatch"
          : !input.allowedSourceLocales.includes(doc.locale) ? "source_locale_not_approved"
            : !doc.approved || input.policyAsOfMs < doc.effectiveFromMs || input.policyAsOfMs >= doc.effectiveToMs ? "not_applicable_approved_policy" : null;
    if (reason) rejected.push({ id: doc.id, reason }); else eligible.push(doc);
  }
  const values = new Map();
  for (const doc of eligible) {
    const fact = values.get(doc.factKey);
    if (fact && fact.value !== doc.normalizedValue) {
      return { status: "conflicting_current_evidence_requires_review", conflict: doc.factKey, facts: [], citations: [], rejected };
    }
    if (fact) fact.citations.push(doc.id);
    else values.set(doc.factKey, { key: doc.factKey, value: doc.normalizedValue, citations: [doc.id] });
  }
  const missing = input.requiredFacts.filter(key => !values.has(key));
  if (missing.length) return { status: "insufficient_current_evidence", missing, facts: [], citations: [], rejected };
  const facts = [...values.values()];
  return { status: "draft_grounded_explanation_not_business_approval", facts,
    citations: [...new Set(facts.flatMap(x => x.citations))], rejected };
}
export function policyBudget(input) {
  for (const field of ["minutes", "voiceRuntimeRate", "queries", "queryRate", "indexFixed",
    "refreshCost", "humanMinutes", "humanRate"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const total = input.minutes * input.voiceRuntimeRate + input.queries * input.queryRate
    + input.indexFixed + input.refreshCost + input.humanMinutes * input.humanRate;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
