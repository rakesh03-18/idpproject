const PREFIX = "nexora_results_";

export function saveResults(kind, payload) {
  sessionStorage.setItem(
    PREFIX + kind,
    JSON.stringify({ ...payload, savedAt: Date.now() })
  );
}

export function loadResults(kind) {
  const raw = sessionStorage.getItem(PREFIX + kind);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearResults(kind) {
  sessionStorage.removeItem(PREFIX + kind);
}
