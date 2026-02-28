// Telemetry is disabled in the ACL demo submission package.
export function isTelemetryEnabled() {
  return false;
}

export async function flushTelemetryQueue() {
  return;
}

export function enqueueTelemetryEvent() {
  return false;
}

export function enqueueTelemetryEvents() {
  return 0;
}
