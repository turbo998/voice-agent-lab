function number(name, value, minimum = 0) {
  if (!Number.isFinite(value) || value < minimum) {
    throw new RangeError(`${name} must be finite and >= ${minimum}`);
  }
}

export function erlangC({ arrivalsPerHour, handlingMinutes, agents, targetSeconds }) {
  number("arrivalsPerHour", arrivalsPerHour);
  number("handlingMinutes", handlingMinutes, Number.MIN_VALUE);
  number("targetSeconds", targetSeconds);
  if (!Number.isSafeInteger(agents) || agents < 1) throw new RangeError("agents must be a positive integer");
  const offeredLoad = arrivalsPerHour * handlingMinutes / 60;
  number("offeredLoad", offeredLoad);
  const occupancy = offeredLoad / agents;
  if (occupancy >= 1) {
    return { stable: false, offeredLoad, occupancy, probabilityWait: null, serviceLevel: null, meanWaitSeconds: null };
  }
  let blocking = 1;
  for (let n = 1; n <= agents; n++) blocking = offeredLoad * blocking / (n + offeredLoad * blocking);
  const probabilityWait = blocking / (1 - occupancy + occupancy * blocking);
  return {
    stable: true, offeredLoad, occupancy, probabilityWait,
    serviceLevel: 1 - probabilityWait * Math.exp(-(agents - offeredLoad) * targetSeconds / (handlingMinutes * 60)),
    meanWaitSeconds: probabilityWait * handlingMinutes * 60 / (agents - offeredLoad),
  };
}

export function staffForTarget(input) {
  const { targetServiceLevel, maxOccupancy, maxAgents = 10000 } = input;
  number("targetServiceLevel", targetServiceLevel);
  number("maxOccupancy", maxOccupancy, Number.MIN_VALUE);
  if (targetServiceLevel >= 1 || maxOccupancy > 1) throw new RangeError("targetServiceLevel < 1 and maxOccupancy <= 1 required");
  if (!Number.isSafeInteger(maxAgents) || maxAgents < 1) throw new RangeError("maxAgents must be a positive integer");
  for (let agents = 1; agents <= maxAgents; agents++) {
    const result = erlangC({ ...input, agents });
    if (result.stable && result.occupancy <= maxOccupancy && result.serviceLevel >= targetServiceLevel) {
      return { agents, ...result };
    }
  }
  throw new RangeError("staffing target not met within maxAgents");
}

export function contactBudget(input) {
  const { contacts, aiMinutesPerContact, transferFraction, humanMinutesPerTransfer,
    overlapMinutesPerTransfer, aiRate, mediaRate, humanRate, fixedCost, warmReserveCost } = input;
  for (const [key, value] of Object.entries({ contacts, aiMinutesPerContact, transferFraction,
    humanMinutesPerTransfer, overlapMinutesPerTransfer, aiRate, mediaRate, humanRate, fixedCost, warmReserveCost })) {
    number(key, value);
  }
  if (transferFraction > 1) throw new RangeError("transferFraction must be <= 1");
  if (contacts === 0 || aiMinutesPerContact === 0) throw new RangeError("positive contacts and AI duration required");
  if (overlapMinutesPerTransfer > humanMinutesPerTransfer) throw new RangeError("overlap cannot exceed human interval");
  const transfers = contacts * transferFraction;
  const initialAiMinutes = contacts * aiMinutesPerContact;
  const humanMinutes = transfers * humanMinutesPerTransfer;
  const overlapMinutes = transfers * overlapMinutesPerTransfer;
  const customerMinutes = initialAiMinutes + humanMinutes;
  const aiSessionMinutes = initialAiMinutes + overlapMinutes;
  const items = {
    ai: aiSessionMinutes * aiRate, media: customerMinutes * mediaRate,
    human: humanMinutes * humanRate, fixed: fixedCost, warmReserve: warmReserveCost,
  };
  const total = Object.values(items).reduce((sum, value) => sum + value, 0);
  number("total cost", total);
  return { contacts, transfers, initialAiMinutes, humanMinutes, overlapMinutes, customerMinutes,
    aiSessionMinutes, items, total, perCustomerMinute: total / customerMinutes,
    per10000CustomerMinutes: total / customerMinutes * 10000 };
}
