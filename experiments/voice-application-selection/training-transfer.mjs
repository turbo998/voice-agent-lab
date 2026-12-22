function cohortEvidence(input) {
  const { assigned, preObserved, preSucceeded, postObserved, postSucceeded } = input;
  for (const [name, value] of Object.entries({ assigned, preObserved, preSucceeded, postObserved, postSucceeded })) {
    if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`${name} requires a nonnegative whole count`);
  }
  if (assigned === 0 || preObserved > assigned || postObserved > assigned
    || preSucceeded > preObserved || postSucceeded > postObserved) throw new RangeError("inconsistent cohort evidence");
  const wave = (observed, succeeded) => ({
    observedRate: observed === 0 ? null : succeeded / observed,
    knownSucceededShare: succeeded / assigned,
    possibleSucceededShare: (succeeded + assigned - observed) / assigned,
    unknown: assigned - observed, coverage: observed / assigned,
  });
  return { assigned, pre: wave(preObserved, preSucceeded), post: wave(postObserved, postSucceeded) };
}

export function trainingTransferEvidence({ practice, comparison, numericalTarget }) {
  if (!Number.isFinite(numericalTarget) || numericalTarget < 0 || numericalTarget > 1) {
    throw new RangeError("numericalTarget must be an explicit fraction in [0,1]");
  }
  const p = cohortEvidence(practice), c = cohortEvidence(comparison);
  const rates = [p.pre.observedRate, p.post.observedRate, c.pre.observedRate, c.post.observedRate];
  const completerOnlyContrast = rates.some(value => value === null) ? null
    : (p.post.observedRate - p.pre.observedRate) - (c.post.observedRate - c.pre.observedRate);
  const descriptiveBounds = {
    lower: (p.post.knownSucceededShare - p.pre.possibleSucceededShare)
      - (c.post.possibleSucceededShare - c.pre.knownSucceededShare),
    upper: (p.post.possibleSucceededShare - p.pre.knownSucceededShare)
      - (c.post.knownSucceededShare - c.pre.possibleSucceededShare),
  };
  return { provenance: "synthetic", practice: p, comparison: c, completerOnlyContrast, descriptiveBounds,
    numericalTargetForHumanReview: numericalTarget,
    causalEffectEstablished: false, actualLearningImpact: null, confidenceInterval: null, pValue: null,
    actualLearnersStudied: 0, providerCalls: 0 };
}

export function trainingPilotBudget(input) {
  const { practiceLearners, comparisonLearners, practiceMinutesPerLearner, comparisonStudyMinutesPerLearner,
    assessmentsPerLearner, learnerMinutesPerAssessment, reviewMinutesPerAssessment, voicePerMinute,
    reviewerPerMinute, learnerOpportunityPerMinute, curriculum, integration, operations,
    comparisonMaterials, mentorMinutes, mentorPerMinute } = input;
  for (const [name, value] of Object.entries({ practiceLearners, comparisonLearners, practiceMinutesPerLearner,
    comparisonStudyMinutesPerLearner, assessmentsPerLearner, learnerMinutesPerAssessment,
    reviewMinutesPerAssessment, voicePerMinute, reviewerPerMinute, learnerOpportunityPerMinute,
    curriculum, integration, operations, comparisonMaterials, mentorMinutes, mentorPerMinute })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  }
  if (![practiceLearners, comparisonLearners, assessmentsPerLearner].every(Number.isSafeInteger)) {
    throw new RangeError("learner and assessment counts must be whole");
  }
  const assigned = practiceLearners + comparisonLearners;
  const practiceMinutes = practiceLearners * practiceMinutesPerLearner;
  const assessments = assigned * assessmentsPerLearner;
  const learnerMinutes = practiceMinutes + comparisonLearners * comparisonStudyMinutesPerLearner
    + assessments * learnerMinutesPerAssessment;
  const voice = practiceMinutes * voicePerMinute;
  const independentReview = assessments * reviewMinutesPerAssessment * reviewerPerMinute;
  const mentor = mentorMinutes * mentorPerMinute;
  const plannedCash = voice + independentReview + mentor + curriculum + integration + operations + comparisonMaterials;
  const learnerOpportunity = learnerMinutes * learnerOpportunityPerMinute;
  const plannedEconomicTotal = plannedCash + learnerOpportunity;
  if (!Number.isFinite(plannedEconomicTotal)) throw new RangeError("budget exceeds supported numeric range");
  return { provenance: "synthetic", assigned, practiceMinutes, assessments, learnerMinutes, voice, independentReview,
    mentor, plannedCash, learnerOpportunity, plannedEconomicTotal,
    perAssignedLearner: assigned === 0 ? null : plannedEconomicTotal / assigned,
    actualContractTco: null, actualCostPerLearningGain: null };
}

export const transferEvidenceInput = {
  practice: { assigned: 100, preObserved: 100, preSucceeded: 40, postObserved: 80, postSucceeded: 56 },
  comparison: { assigned: 100, preObserved: 100, preSucceeded: 45, postObserved: 90, postSucceeded: 54 },
  numericalTarget: 0.1,
};
export const transferBudgetInput = {
  practiceLearners: 100, comparisonLearners: 100, practiceMinutesPerLearner: 100,
  comparisonStudyMinutesPerLearner: 100, assessmentsPerLearner: 2, learnerMinutesPerAssessment: 5,
  reviewMinutesPerAssessment: 5, voicePerMinute: 0.08, reviewerPerMinute: 0.5,
  learnerOpportunityPerMinute: 0.4, curriculum: 1200, integration: 600, operations: 300,
  comparisonMaterials: 200, mentorMinutes: 1000, mentorPerMinute: 0.5,
};
