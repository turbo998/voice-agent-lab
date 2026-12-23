const states = ["not_invited", "declined", "abandoned", "ambiguous", "answered"];

export function summarizeSurvey(contract, plannedIds, rows) {
  if (!contract?.questionRevision || contract.scale !== "1-5" || !Array.isArray(plannedIds) ||
      plannedIds.some(id => typeof id !== "string" || !id) || new Set(plannedIds).size !== plannedIds.length) {
    throw new Error("explicit question, scale and unique eligible IDs required");
  }
  if (!Array.isArray(rows)) throw new Error("survey rows required");
  const seen = new Set(), counts = Object.fromEntries(states.map(s => [s, 0]));
  let totalRating = 0, topTwo = 0;
  for (const row of rows) {
    if (!plannedIds.includes(row.id) || seen.has(row.id)) throw new Error("unexpected or duplicate survey result");
    if (row.questionRevision !== contract.questionRevision || !states.includes(row.state)) {
      throw new Error("survey revision or state mismatch");
    }
    if (row.state === "answered") {
      if (!Number.isInteger(row.rating) || row.rating < 1 || row.rating > 5 || row.customerConfirmed !== true) {
        throw new Error("confirmed 1-5 customer rating required");
      }
      totalRating += row.rating;
      if (row.rating >= 4) topTwo++;
    } else if (row.rating !== null) {
      throw new Error("nonresponses require null rating");
    }
    counts[row.state]++;
    seen.add(row.id);
  }
  const eligible = plannedIds.length, unobserved = eligible - rows.length;
  const invitedKnown = rows.length - counts.not_invited;
  const answered = counts.answered, unknownRating = eligible - answered;
  return {
    eligible, counts, unobserved, invitedKnown, answered, topTwo,
    invitationRate: eligible === 0 || unobserved > 0 ? null : invitedKnown / eligible,
    responseAmongInvited: invitedKnown === 0 || unobserved > 0 ? null : answered / invitedKnown,
    responseAmongEligible: eligible === 0 ? null : answered / eligible,
    respondentMean: answered === 0 ? null : totalRating / answered,
    respondentTopTwoShare: answered === 0 ? null : topTwo / answered,
    hypotheticalEligibleTopTwoBounds: eligible === 0 ? null :
      { lower: topTwo / eligible, upper: (topTwo + unknownRating) / eligible },
  };
}
