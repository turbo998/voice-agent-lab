import { brandBudget } from "../enterprise-voice-workflows/brand.mjs";

function number(name, value) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
}

export function voiceContinuityBudget(input) {
  const { connectedMinutes, spokenFraction, locales, channels, samplesPerCell,
    generationsPerSample, audioSecondsPerSample, reviewSecondsPerSample, humanRate,
    qaConnectedMinutesPerPath, native, cascade } = input;
  for (const [name, value] of Object.entries({ connectedMinutes, spokenFraction,
    audioSecondsPerSample, reviewSecondsPerSample, humanRate, qaConnectedMinutesPerPath })) number(name, value);
  for (const [name, value] of Object.entries({ locales, channels, samplesPerCell, generationsPerSample })) {
    if (!Number.isSafeInteger(value) || value < 1) throw new RangeError(`${name} must be a positive safe integer`);
  }
  if (connectedMinutes === 0 || spokenFraction > 1 || audioSecondsPerSample === 0 ||
    reviewSecondsPerSample < audioSecondsPerSample) throw new RangeError("Invalid duration, fraction or review budget");
  const cellsPerPath = locales * channels;
  const generationsPerPath = cellsPerPath * samplesPerCell * generationsPerSample;
  const qaAudioMinutesPerPath = generationsPerPath * audioSecondsPerSample / 60;
  const reviewMinutesPerPath = generationsPerPath * reviewSecondsPerSample / 60;
  const customerOutputMinutes = connectedMinutes * spokenFraction;
  if (qaConnectedMinutesPerPath < qaAudioMinutesPerPath) {
    throw new RangeError("QA connected budget cannot be shorter than its planned output audio");
  }
  const make = (profile, billableVoiceMinutes) => {
    number("otherConnectedRate", profile.otherConnectedRate);
    const otherConnected = connectedMinutes * profile.otherConnectedRate;
    const first = brandBudget({ outputMinutes: billableVoiceMinutes, normalizedRate: profile.voiceRate,
      preparation: profile.preparation, training: 0, hosting: profile.hosting,
      qaMinutes: reviewMinutesPerPath, humanRate }) + otherConnected;
    const recurring = first - profile.preparation;
    const per10000ConnectedMinutes = first / connectedMinutes * 10000;
    for (const value of [first, recurring, per10000ConnectedMinutes]) number("computed cost", value);
    return { billableVoiceMinutes, voiceCost: billableVoiceMinutes * profile.voiceRate,
      reviewCost: reviewMinutesPerPath * humanRate, otherConnected, preparation: profile.preparation,
      hosting: profile.hosting, firstPeriod: first, recurringPeriod: recurring, per10000ConnectedMinutes };
  };
  const nativeBudget = make(native, connectedMinutes + qaConnectedMinutesPerPath);
  const cascadeBudget = make(cascade, customerOutputMinutes + qaAudioMinutesPerPath);
  for (const value of [cellsPerPath, generationsPerPath, qaAudioMinutesPerPath,
    reviewMinutesPerPath, customerOutputMinutes]) number("computed workload", value);
  return { cellsPerPath, generationsPerPath, qaAudioMinutesPerPath,
    reviewMinutesPerPath, customerOutputMinutes, native: nativeBudget, cascade: cascadeBudget,
    scope: "Synthetic per-path QA and budget; no cloned voice, generation or listening measurements" };
}
