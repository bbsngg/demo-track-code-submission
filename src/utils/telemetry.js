export const TELEMETRY_ENABLED_KEY = 'telemetry-enabled';
export const TELEMETRY_SETTINGS_EVENT = 'telemetrySettingsChanged';

// Telemetry is disabled in the ACL demo submission package.
export const isTelemetryEnabled = () => false;

export const ensureTelemetryDefaultEnabled = () => {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem(TELEMETRY_ENABLED_KEY, 'false');
};

export const setTelemetryEnabled = () => {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem(TELEMETRY_ENABLED_KEY, 'false');
  window.dispatchEvent(new Event(TELEMETRY_SETTINGS_EVENT));
};
