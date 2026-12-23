function valid(name, value) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
}

export function compareOwnership(input) {
  const { minutesPerMonth, months, hourlyRate, commonRate, build, managed } = input;
  for (const [name, value] of Object.entries({ minutesPerMonth, months, hourlyRate, commonRate })) valid(name, value);
  if (months === 0) throw new RangeError("positive planning horizon required");
  function cost(profile) {
    for (const key of ["setupHours", "operationsHoursPerMonth", "fixedPerMonth", "platformRate"]) valid(key, profile?.[key]);
    const setup = profile.setupHours * hourlyRate;
    const fixedPerMonth = profile.operationsHoursPerMonth * hourlyRate + profile.fixedPerMonth;
    const variablePerMonth = minutesPerMonth * (profile.platformRate + commonRate);
    const horizonTotal = setup + months * (fixedPerMonth + variablePerMonth);
    const averagePerMonth = horizonTotal / months;
    return { setup, fixedPerMonth, variablePerMonth, horizonTotal, averagePerMonth,
      per10000Minutes: minutesPerMonth === 0 ? null : averagePerMonth / minutesPerMonth * 10000 };
  }
  const buildCost = cost(build), managedCost = cost(managed);
  const fixedPremiumPerMonth = (buildCost.setup - managedCost.setup) / months +
    buildCost.fixedPerMonth - managedCost.fixedPerMonth;
  const buildVariableAdvantage = managed.platformRate - build.platformRate;
  const crossover = fixedPremiumPerMonth > 0 && buildVariableAdvantage > 0 ?
    fixedPremiumPerMonth / buildVariableAdvantage : null;
  const result = { build: buildCost, managed: managedCost, fixedPremiumPerMonth, buildVariableAdvantage,
    buildMinusManaged: buildCost.horizonTotal - managedCost.horizonTotal,
    higherFixedLowerVariableCrossover: crossover,
    crossoverStatus: crossover === null ? "no_positive_crossover_of_this_type" : "modeled_threshold_not_vendor_fact" };
  const values = [fixedPremiumPerMonth, buildVariableAdvantage, result.buildMinusManaged,
    ...Object.values(buildCost), ...Object.values(managedCost), crossover];
  if (values.some(value => value !== null && !Number.isFinite(value))) throw new RangeError("ownership scenario overflow");
  return result;
}
