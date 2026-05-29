export async function postJSON(path, body) {
  let res;
  try {
    res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(
      "Cannot reach API server. Run `npm run dev` in project root and open http://localhost:5173"
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

export async function uploadResume(file) {
  const fd = new FormData();
  fd.set("resume", file);
  const res = await fetch("/api/resume/parse", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Upload failed (${res.status})`);
  return data.text;
}

export function safeJsonParse(maybeJson) {
  if (!maybeJson) return null;
  const fenced = maybeJson.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = (fenced ? fenced[1] : maybeJson).trim();
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function focusFromInsights(insightsRaw, manualFocus) {
  if (manualFocus?.trim()) return manualFocus.trim();
  const parsed = safeJsonParse(insightsRaw);
  if (!parsed) return "software";
  if (Array.isArray(parsed.roles) && parsed.roles[0]) return String(parsed.roles[0]);
  if (Array.isArray(parsed.top_skills) && parsed.top_skills[0]) return String(parsed.top_skills[0]);
  if (typeof parsed.location_guess === "string" && parsed.location_guess.length > 1) {
    // keep software default for role search
  }
  return "software";
}

