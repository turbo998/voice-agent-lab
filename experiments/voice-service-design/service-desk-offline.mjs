const pageModel=(()=>{
function nonnegative(name, value) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
}

function serviceDeskBudget(input) {
  const { contacts, dialogueMinutesPerContact, backendTasksPerContact, waitSecondsPerTask,
    sessionRate, runtimeRate, backendTaskBudget, operationsHours, hourlyRate, fixedMonthly,
    arrivalsPerHour, reserveFraction } = input;
  for (const [name, value] of Object.entries({ contacts, dialogueMinutesPerContact,
    backendTasksPerContact, waitSecondsPerTask, runtimeRate, backendTaskBudget,
    operationsHours, hourlyRate, fixedMonthly, arrivalsPerHour, reserveFraction })) {
    nonnegative(name, value);
  }
  if (!Number.isSafeInteger(contacts) || contacts < 1) throw new RangeError("contacts must be a positive integer");
  if (dialogueMinutesPerContact === 0 || reserveFraction >= 1) {
    throw new RangeError("positive dialogue duration and reserveFraction < 1 required");
  }
  if (sessionRate !== null) nonnegative("sessionRate", sessionRate);
  const backendTasks = contacts * backendTasksPerContact;
  const dialogueMinutes = contacts * dialogueMinutesPerContact;
  const waitMinutes = backendTasks * waitSecondsPerTask / 60;
  const connectedMinutes = dialogueMinutes + waitMinutes;
  const meanConnectedMinutes = connectedMinutes / contacts;
  const offeredSessions = arrivalsPerHour * meanConnectedMinutes / 60;
  const plannedSessionSlots = Math.ceil(offeredSessions / (1 - reserveFraction));
  const costs = {
    session: sessionRate === null ? null : connectedMinutes * sessionRate,
    runtime: connectedMinutes * runtimeRate,
    backend: backendTasks * backendTaskBudget,
    operations: operationsHours * hourlyRate,
    fixed: fixedMonthly,
  };
  const total = sessionRate === null ? null : Object.values(costs).reduce((sum, value) => sum + value, 0);
  for (const [name, value] of Object.entries({ backendTasks, dialogueMinutes, waitMinutes,
    connectedMinutes, meanConnectedMinutes, offeredSessions, plannedSessionSlots, ...costs, total })) {
    if (value !== null) nonnegative(name, value);
  }
  return {
    status: total === null ? "quote_required" : "synthetic_budget",
    contacts, backendTasks, dialogueMinutes, waitMinutes, connectedMinutes,
    meanConnectedMinutes, offeredSessions, plannedSessionSlots, costs, total,
    per10000ConnectedMinutes: total === null ? null : total / connectedMinutes * 10000,
    perContact: total === null ? null : total / contacts,
  };
}

const defaults={"contacts":2000,"dialogueMinutesPerContact":5,"backendTasksPerContact":2,"waitSecondsPerTask":0,"runtimeRate":0.015,"backendTaskBudget":0.02,"operationsHours":8,"hourlyRate":80,"fixedMonthly":200,"arrivalsPerHour":150,"reserveFraction":0.25,"waitingModel":"sequential_nonoverlapping_extra_wait_per_task","capacityModel":"Little_law_mean_with_headroom_not_queue_SLA","quoteScope":"Direct vendor audio session only; no negotiated or Azure price inferred"};
const profiles=[{"id":"openai-live-direct","sessionRate":0.05},{"id":"gemini-duplex-direct","sessionRate":0.09},{"id":"controlled-cascade","sessionRate":0.03},{"id":"azure-live","sessionRate":null}];
return {
 runCase(id){const profile=profiles.find(x=>x.id===id);if(!profile)throw new RangeError("Unknown profile");
 return {profile:id,...serviceDeskBudget({...defaults,sessionRate:profile.sessionRate}),actualProviderCall:false};},
 budget(values){return serviceDeskBudget({...defaults,...values});}
};
})();
