function historyTurns(turns, retained) {
  const window = Math.min(retained, turns - 1);
  return window * (turns - 1) - window * (window - 1) / 2;
}

function summaryRefreshes(turns, retained, every) {
  const first = retained + 1;
  return first >= turns ? 0 : 1 + Math.floor((turns - 1 - first) / every);
}

export function longSessionBudget(input) {
  for (const [name, value] of Object.entries(input)) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  }
  const { cases, minutesPerCase, turns, nativeRetainedTurns, cascadeRetainedTurns, summaryEveryTurns,
    freshAudioTokens, outputAudioTokens, baseTextTokens, freshTextTokens, outputTextTokens, summaryTextTokens,
    cachedHistoryShare, audioInputPerMillion, cachedAudioInputPerMillion, audioOutputPerMillion,
    textInputPerMillion, cachedTextInputPerMillion, textOutputPerMillion, summaryInputTokens,
    sttPerMinute, ttsCharactersPerTurn, ttsPerMillionCharacters, mediaPerMinute, operations,
    humanReviewMinutes, humanReviewPerMinute, durationAudioPerMinute, delegatedTurnShare,
    delegationInputTokens, delegationCachedTokens, delegationOutputTokens } = input;
  const required = { cases, minutesPerCase, turns, nativeRetainedTurns, cascadeRetainedTurns, summaryEveryTurns,
    freshAudioTokens, outputAudioTokens, baseTextTokens, freshTextTokens, outputTextTokens, summaryTextTokens,
    cachedHistoryShare, audioInputPerMillion, cachedAudioInputPerMillion, audioOutputPerMillion,
    textInputPerMillion, cachedTextInputPerMillion, textOutputPerMillion, summaryInputTokens, sttPerMinute,
    ttsCharactersPerTurn, ttsPerMillionCharacters, mediaPerMinute, operations, humanReviewMinutes,
    humanReviewPerMinute, durationAudioPerMinute, delegatedTurnShare, delegationInputTokens,
    delegationCachedTokens, delegationOutputTokens };
  if (Object.values(required).some(value => value === undefined)) throw new TypeError("all workload and price inputs are required");
  for (const [name, value] of Object.entries({ cases, turns, summaryEveryTurns })) {
    if (!Number.isSafeInteger(value) || value === 0) throw new RangeError(`${name} must be a positive safe integer`);
  }
  for (const value of [nativeRetainedTurns, cascadeRetainedTurns]) {
    if (!Number.isSafeInteger(value)) throw new RangeError("retained turns must be safe integers");
  }
  if (minutesPerCase === 0 || cachedHistoryShare > 1 || delegatedTurnShare > 1
    || delegationCachedTokens > delegationInputTokens) throw new RangeError("invalid duration, fraction or cached-token count");
  const minutes = cases * minutesPerCase;
  const common = minutes * mediaPerMinute + operations + humanReviewMinutes * humanReviewPerMinute;
  const refreshCost = (retained) => {
    const calls = summaryRefreshes(turns, retained, summaryEveryTurns) * cases;
    return { calls, cost: calls * (summaryInputTokens * textInputPerMillion
      + summaryTextTokens * textOutputPerMillion) / 1e6 };
  };
  const native = retained => {
    const historyAudio = historyTurns(turns, retained) * (freshAudioTokens + outputAudioTokens) * cases;
    const freshAudio = turns * freshAudioTokens * cases;
    const cachedAudio = historyAudio * cachedHistoryShare;
    const uncachedAudio = freshAudio + historyAudio - cachedAudio;
    const textInput = (turns * (baseTextTokens + freshTextTokens)
      + Math.max(0, turns - retained - 1) * summaryTextTokens) * cases;
    const summary = refreshCost(retained);
    const model = (uncachedAudio * audioInputPerMillion + cachedAudio * cachedAudioInputPerMillion
      + turns * outputAudioTokens * cases * audioOutputPerMillion + textInput * textInputPerMillion) / 1e6;
    return { historyAudio, freshAudio, cachedAudio, uncachedAudio, textInput, summaryCalls: summary.calls,
      summaryCost: summary.cost, modelCost: model, total: model + summary.cost + common };
  };
  const cascadeInput = (turns * (baseTextTokens + freshTextTokens)
    + historyTurns(turns, cascadeRetainedTurns) * (freshTextTokens + outputTextTokens)
    + Math.max(0, turns - cascadeRetainedTurns - 1) * summaryTextTokens) * cases;
  const cascadeSummary = refreshCost(cascadeRetainedTurns);
  const cascadeModel = (cascadeInput * textInputPerMillion + turns * outputTextTokens * cases * textOutputPerMillion) / 1e6;
  const sttCost = minutes * sttPerMinute;
  const ttsCost = turns * ttsCharactersPerTurn * cases / 1e6 * ttsPerMillionCharacters;
  const delegatedCalls = cases * turns * delegatedTurnShare;
  const delegationCost = delegatedCalls * ((delegationInputTokens - delegationCachedTokens) * textInputPerMillion
    + delegationCachedTokens * cachedTextInputPerMillion + delegationOutputTokens * textOutputPerMillion) / 1e6;
  return {
    provenance: "synthetic", providerCalls: 0, measuredAudioLatencyMs: null, modelQuality: null,
    minutes, common, unboundedNative: native(turns - 1), boundedNative: native(nativeRetainedTurns),
    cascade: { textInput: cascadeInput, modelCost: cascadeModel, sttCost, ttsCost,
      summaryCost: cascadeSummary.cost, total: cascadeModel + sttCost + ttsCost + cascadeSummary.cost + common },
    durationDelegated: { delegatedCalls, delegationCost, audioCost: minutes * durationAudioPerMinute,
      total: minutes * durationAudioPerMinute + delegationCost + common },
  };
}

export const longSessionInput = {
  cases: 400, minutesPerCase: 25, turns: 50, nativeRetainedTurns: 4, cascadeRetainedTurns: 10,
  summaryEveryTurns: 10, freshAudioTokens: 500, outputAudioTokens: 750,
  baseTextTokens: 1000, freshTextTokens: 100, outputTextTokens: 120, summaryTextTokens: 500,
  cachedHistoryShare: 0.8, audioInputPerMillion: 32, cachedAudioInputPerMillion: 5,
  audioOutputPerMillion: 64, textInputPerMillion: 2, cachedTextInputPerMillion: 0.2,
  textOutputPerMillion: 10, summaryInputTokens: 3000, sttPerMinute: 0.02,
  ttsCharactersPerTurn: 600, ttsPerMillionCharacters: 20, mediaPerMinute: 0.01,
  operations: 500, humanReviewMinutes: 1000, humanReviewPerMinute: 0.5,
  durationAudioPerMinute: 0.12, delegatedTurnShare: 0.2, delegationInputTokens: 3000,
  delegationCachedTokens: 1000, delegationOutputTokens: 200,
};
