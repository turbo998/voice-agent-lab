function number(name, value) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
}
function integer(name, value) {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`${name} must be a nonnegative safe integer`);
}

export function replayPeak({ calls, standardSlots, maximumSlots }) {
  integer("standardSlots", standardSlots);
  integer("maximumSlots", maximumSlots);
  if (standardSlots < 1 || maximumSlots < standardSlots || !Array.isArray(calls)) {
    throw new RangeError("Positive standard capacity and maximum >= standard required");
  }
  const seen = new Set();
  for (const call of calls) {
    if (typeof call.id !== "string" || !call.id || seen.has(call.id)) throw new TypeError("Unique call id required");
    seen.add(call.id);
    number("startSeconds", call.startSeconds);
    number("durationSeconds", call.durationSeconds);
    if (call.durationSeconds === 0 || !Number.isFinite(call.startSeconds + call.durationSeconds)) {
      throw new RangeError("Positive finite call duration required");
    }
  }
  const ordered = [...calls].sort((a, b) => a.startSeconds - b.startSeconds || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  let active = [];
  const admitted = [], rejected = [];
  for (const call of ordered) {
    active = active.filter(item => item.endSeconds > call.startSeconds);
    if (active.length >= maximumSlots) {
      rejected.push({ ...call, reason: "capacity_full_in_local_replay" });
      continue;
    }
    const item = { ...call, endSeconds: call.startSeconds + call.durationSeconds,
      burstTaggedAtStart: active.length >= standardSlots };
    admitted.push(item);
    active.push(item);
  }
  const changes = new Map();
  for (const call of admitted) {
    changes.set(call.startSeconds, (changes.get(call.startSeconds) ?? 0) + 1);
    changes.set(call.endSeconds, (changes.get(call.endSeconds) ?? 0) - 1);
  }
  let count = 0, previous = 0, excessSlotSeconds = 0, peak = 0;
  for (const [time, delta] of [...changes].sort(([a], [b]) => a - b)) {
    excessSlotSeconds += Math.max(0, count - standardSlots) * (time - previous);
    count += delta;
    peak = Math.max(peak, count);
    previous = time;
  }
  const admittedMinutes = admitted.reduce((sum, call) => sum + call.durationSeconds / 60, 0);
  const burstTaggedMinutes = admitted.filter(call => call.burstTaggedAtStart)
    .reduce((sum, call) => sum + call.durationSeconds / 60, 0);
  for (const value of [admittedMinutes, burstTaggedMinutes, excessSlotSeconds]) number("computed workload", value);
  return { standardSlots, maximumSlots, admitted, rejected, peak, admittedMinutes, burstTaggedMinutes,
    aboveLimitSlotMinutes: excessSlotSeconds / 60,
    scope: "Synthetic instant-admission replay; no queue, cold start, model quota or real call" };
}

export function burstReserveBudget({ wave, wavesPerMonth, monthlyMinutes, baseRate, burstRate,
  extraReservedSlots, slotMonthlyPrice, commonFixed }) {
  for (const [name, value] of Object.entries({ monthlyMinutes, baseRate, burstRate, slotMonthlyPrice, commonFixed })) {
    number(name, value);
  }
  integer("wavesPerMonth", wavesPerMonth);
  integer("extraReservedSlots", extraReservedSlots);
  if (!wave || !Array.isArray(wave.rejected) || wave.rejected.length) {
    throw new RangeError("An all-admitted wave is required for an equal-workload budget");
  }
  number("wave admitted minutes", wave.admittedMinutes);
  number("wave burst minutes", wave.burstTaggedMinutes);
  integer("wave peak", wave.peak);
  integer("wave standard slots", wave.standardSlots);
  if (wave.peak > wave.standardSlots + extraReservedSlots) {
    throw new RangeError("Reserved capacity cannot admit the same wave");
  }
  if (monthlyMinutes <= 0 || wave.admittedMinutes * wavesPerMonth > monthlyMinutes ||
    wave.burstTaggedMinutes > wave.admittedMinutes) throw new RangeError("Inconsistent monthly workload");
  const burstMinutes = wave.burstTaggedMinutes * wavesPerMonth;
  const base = monthlyMinutes * baseRate;
  const burstPremium = burstMinutes * burstRate;
  const reserveFee = extraReservedSlots * slotMonthlyPrice;
  const burstTotal = base + burstPremium + commonFixed;
  const reserveTotal = base + reserveFee + commonFixed;
  const breakEvenBurstMinutes = burstRate === 0 ? null : reserveFee / burstRate;
  const per10000Burst = burstTotal / monthlyMinutes * 10000;
  const per10000Reserve = reserveTotal / monthlyMinutes * 10000;
  for (const value of [burstMinutes, base, burstPremium, reserveFee, burstTotal, reserveTotal,
    per10000Burst, per10000Reserve,
    ...(breakEvenBurstMinutes === null ? [] : [breakEvenBurstMinutes])]) number("computed budget", value);
  return { burstMinutes, base, burstPremium, reserveFee, commonFixed, burstTotal, reserveTotal,
    per10000Burst, per10000Reserve,
    breakEvenBurstMinutes, equalServiceCapacityMustBeQualified: true };
}
