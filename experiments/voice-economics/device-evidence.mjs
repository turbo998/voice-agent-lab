export function assessDeviceReport(scope, evidence, nowMs, maxAgeSeconds) {
  if (!Number.isFinite(nowMs) || !Number.isFinite(maxAgeSeconds) || maxAgeSeconds < 0) {
    throw new RangeError("explicit finite clock and nonnegative freshness policy required");
  }
  if (!scope?.deviceId || !scope.configurationId || !Array.isArray(scope.approvedConfigurations) ||
      evidence?.deviceId !== scope.deviceId || evidence.property !== "notificationsEnabled") {
    throw new Error("device or property scope mismatch");
  }
  if (!["desired", "reported"].includes(evidence.source) || typeof evidence.value !== "boolean" ||
      typeof evidence.observationClockTrusted !== "boolean") throw new Error("explicit typed report required");
  const unknown = reason => ({ status: "unverified", value: null, reason });
  if (evidence.source === "desired") return { status: "requested_not_reported", value: null, reason: "desired_is_not_device_confirmation" };
  if (evidence.configurationId !== scope.configurationId ||
      !scope.approvedConfigurations.includes(evidence.configurationId)) return unknown("configuration_not_verified");
  if (evidence.observedAtMs === null) return unknown("observation_time_missing");
  if (!Number.isFinite(evidence.observedAtMs) || !Number.isFinite(evidence.receivedAtMs)) {
    throw new Error("explicit observation and receipt clocks required");
  }
  if (!evidence.observationClockTrusted) return unknown("observation_clock_untrusted");
  if (evidence.observedAtMs > evidence.receivedAtMs || evidence.receivedAtMs > nowMs) return unknown("clock_inconsistent");
  const ageSeconds = (nowMs - evidence.observedAtMs) / 1000;
  if (ageSeconds > maxAgeSeconds) return unknown("observation_stale");
  return { status: "recent_report", value: evidence.value, observedAtMs: evidence.observedAtMs,
    ageSeconds, reason: "last_reported_snapshot_not_physical_now_guarantee" };
}
