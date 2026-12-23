const forbiddenOverrides = new Set([
  "agent.prompt.llm", "agent.prompt.reasoning_effort", "agent.prompt.thinking_budget",
  "agent.prompt.enable_parallel_tool_calls", "agent.prompt.cascade_timeout_seconds",
  "tts.model_id", "tts.expressive_mode", "asr.provider", "agent.prompt.max_tokens",
]);

export function reviewRealtimeMode(plan) {
  if (!["mini", "max"].includes(plan?.model) || !["builtin", "custom", "bedrock"].includes(plan.llmBinding) ||
      ![true, false, null].includes(plan.workspaceEnabled) || !Array.isArray(plan.workflowOverrides) ||
      plan.workflowOverrides.some(x => typeof x !== "string") ||
      !Array.isArray(plan.agents) || !Array.isArray(plan.transfers)) throw new Error("explicit mode-change contract required");
  if (plan.maxTokens !== null && (!Number.isSafeInteger(plan.maxTokens) || plan.maxTokens < 1)) {
    throw new RangeError("maxTokens must be a positive integer or null");
  }
  const agents = new Map();
  for (const agent of plan.agents) {
    if (!agent?.id || !["custom", "realtime"].includes(agent.mode) || agents.has(agent.id)) {
      throw new Error("unique typed prospective agents required");
    }
    agents.set(agent.id, agent);
  }
  if (agents.get(plan.focusId)?.mode !== "realtime") throw new Error("focus agent must be prospective realtime mode");
  const blockers = [];
  if (plan.workspaceEnabled !== true) blockers.push(plan.workspaceEnabled === false ?
    "workspace_rollout_not_enabled" : "workspace_eligibility_unverified");
  if (plan.llmBinding !== "builtin") blockers.push("custom_or_bedrock_binding_requires_change");
  if (plan.model === "max" && plan.maxTokens !== null && plan.maxTokens < 1024) blockers.push("max_requires_1024_or_unlimited");
  for (const field of plan.workflowOverrides) if (forbiddenOverrides.has(field)) blockers.push(`managed_override:${field}`);
  for (const edge of plan.transfers) {
    const from = agents.get(edge.from), to = agents.get(edge.to);
    if (!from || !to) throw new Error("transfer references an unknown agent");
    if (from.mode !== to.mode) blockers.push(`cross_mode_transfer:${edge.from}->${edge.to}`);
  }
  return { localChecksPassed: blockers.length === 0, publishingPerformed: false, blockers,
    providerValidationRequired: true, governanceAndRegionVerified: false,
    storedManagedSettings: "ignored_not_deleted", returnToCustom: "stored_settings_reactivate" };
}

export function modeBudget(input) {
  const { minutes, platformRate, inputTokens, cachedInputTokens, outputTokens,
    inputPerMillion, cachedPerMillion, outputPerMillion } = input;
  for (const [key, value] of Object.entries({ minutes, platformRate, inputTokens, cachedInputTokens,
    outputTokens, inputPerMillion, cachedPerMillion, outputPerMillion })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${key} must be finite and nonnegative`);
  }
  if (cachedInputTokens > inputTokens) throw new RangeError("cached input is a subset of total input");
  const costs = { platform: minutes * platformRate,
    uncachedInput: (inputTokens - cachedInputTokens) / 1e6 * inputPerMillion,
    cachedInput: cachedInputTokens / 1e6 * cachedPerMillion,
    output: outputTokens / 1e6 * outputPerMillion };
  const total = Object.values(costs).reduce((a, v) => a + v, 0);
  if (!Number.isFinite(total)) throw new RangeError("mode budget overflow");
  return { costs, total, per10000Minutes: minutes === 0 ? null : total / minutes * 10000 };
}
