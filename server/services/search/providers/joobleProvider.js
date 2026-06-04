import { normalizeLocation } from "../locationUtils.js";
import { fetchJsonWithRetry } from "../requestUtils.js";

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDisplayDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function buildInsight(descriptionPlain) {
  if (!descriptionPlain) return "No extra details available from the listing source.";
  const clean = descriptionPlain.slice(0, 280);
  return clean + (descriptionPlain.length > 280 ? "..." : "");
}

export function normalizeJoobleJob(job) {
  const descriptionPlain = stripHtml(job?.snippet ?? "");
  const locationObj = normalizeLocation(job?.location || "");

  return {
    id: job?.id || "",
    title: job?.title ?? "",
    company: job?.company ?? "",
    city: locationObj.displayCity,
    state: locationObj.displayState,
    country: locationObj.displayCountry,
    location: job?.location ?? "",
    locality: job?.locality ?? "",
    employer_city: job?.employer_city ?? "",
    candidate_required_location: job?.candidate_required_location ?? "",
    postedAt: job?.updated ?? null,
    postedDate: formatDisplayDate(job?.updated),
    applyBy: null,
    estimatedApplyBy: null,
    employmentType: job?.type ?? "",
    remote: job?.location && String(job.location).toLowerCase().includes("remote") ? true : null,
    salary: job?.salary ?? null,
    description: descriptionPlain,
    insight: buildInsight(descriptionPlain),
    applyUrl: job?.link ?? null,
    applyLink: job?.link ?? null,
    source: job?.source || "Jooble",
    provider: "jooble",
  };
}

export async function searchJoobleJobs({
  apiKey,
  jobTitle,
  location,
  limit = 10,
}) {
  const url = `https://jooble.org/api/${apiKey}`;
  const body = {
    keywords: jobTitle,
    location: location || "",
  };

  const data = await fetchJsonWithRetry({
    providerName: "Jooble",
    url,
    options: {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
    cacheKey: `jooble:${JSON.stringify(body)}`,
  });

  const items = Array.isArray(data?.jobs) ? data.jobs : [];
  console.log(`Jooble returned ${items.length} items for query: "${jobTitle}" in "${location}"`);
  return items.slice(0, limit).map(normalizeJoobleJob);
}
