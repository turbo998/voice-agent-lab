function runScenario(id) {
  const ledger = new AppointmentLedger();
  const hold = { tenant: "demo-tenant", slot: "demo-09:00", customer: "demo-customer",
    leaseId: "demo-lease", expectedRevision: 0, turn: 1, nowMs: 1000, expiresMs: 2000 };
  const confirm = { tenant: hold.tenant, slot: hold.slot, customer: hold.customer,
    leaseId: hold.leaseId, leaseRevision: 1, operationId: "demo-operation", currentTurn: 1,
    currentAuthorization: true, confirmed: true, nowMs: 1500 };
  const first = ledger.hold(hold);
  if (id === "race") return { first, second: ledger.hold({ ...hold, customer: "demo-second", leaseId: "demo-other" }),
    message: "Only one local holder. Production requires authoritative atomic writes." };
  if (id === "expired") return { first, result: ledger.confirm({ ...confirm, nowMs: 2000 }) };
  if (id === "corrected") return { first, result: ledger.confirm({ ...confirm, currentTurn: 2 }) };
  if (id === "retry") return { first: ledger.confirm(confirm), retry: ledger.confirm({ ...confirm, nowMs: 9000 }),
    state: ledger.inspect(hold) };
  if (id !== "happy") throw new Error("Unknown synthetic scenario");
  return { first, result: ledger.confirm(confirm), state: ledger.inspect(hold) };
}
function calculateCost(input) {
  return appointmentBudget({ minutes: input.minutes, voiceRate: input.voiceRate, runtimeRate: 0.02,
    heldCalls: 2000, extraHoldSeconds: input.waitSeconds, humanMinutes: 1200, humanRate: 0.5, fixed: 300 }).total;
}
