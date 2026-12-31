const pageModel=(()=>{
function upgradeEvaluationBudget({ paths, locales, scenarios, repeats, minutesPerRun, ratePerMinute, engineeringHours, hourlyRate }) {
  for (const [name, value] of Object.entries({ paths, locales, scenarios, repeats })) {
    if (!Number.isSafeInteger(value) || value < 1) throw new RangeError(`${name} must be a positive safe integer`);
  }
  for (const [name, value] of Object.entries({ minutesPerRun, ratePerMinute, engineeringHours, hourlyRate })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  }
  if (minutesPerRun === 0) throw new RangeError("Positive planned conversation duration required");
  const plannedRuns = paths * locales * scenarios * repeats;
  const plannedMinutes = plannedRuns * minutesPerRun;
  const variableCost = plannedMinutes * ratePerMinute;
  const engineeringCost = engineeringHours * hourlyRate;
  const total = variableCost + engineeringCost;
  if (![plannedRuns, plannedMinutes, variableCost, engineeringCost, total].every(Number.isFinite)) {
    throw new RangeError("Evaluation budget overflow");
  }
  return { provenance: "synthetic", plannedRuns, plannedMinutes, variableCost, engineeringCost, total,
    actualRuns: 0, actualModelCalls: 0, qualityAndLatency: null };
}

const defaults={"paths":3,"locales":3,"scenarios":8,"repeats":3,"minutesPerRun":4,"ratePerMinute":0.12,"engineeringHours":16,"hourlyRate":80};
return {
 runCase(id){const changed={baseline:{},coverage:{scenarios:16},"labor-omitted":{engineeringHours:0}}[id];
 if(!changed)throw new RangeError("Unknown evaluation plan");
 return {...upgradeEvaluationBudget({...defaults,...changed}),actualProviderCall:false};},
 budget(values){return upgradeEvaluationBudget({...defaults,...values});}
};
})();
