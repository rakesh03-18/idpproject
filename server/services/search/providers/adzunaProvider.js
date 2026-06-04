import { formatProviderLocation, normalizeLocation } from "../locationUtils.js";
import { fetchJsonWithRetry } from "../requestUtils.js";

const COUNTRY_TO_ISO = {
  india: "in",
  usa: "us",
  canada: "ca",
  brazil: "br",
  unitedkingdom: "gb",
  uk: "gb",
  germany: "de",
  france: "fr",
  australia: "au",
  singapore: "sg",
};

export function normalizeAdzunaJob(job) {
  const description = job.description || "";
  const locationObj = normalizeLocation({
    city: job.location?.area?.[2] || "",
    state: job.location?.area?.[1] || "",
    country: job.location?.area?.[0] || "",
    location: job.location?.display_name || "",
  });

  const salary =
    job.salary_min && job.salary_max
      ? `${job.salary_min} - ${job.salary_max} / year`
      : job.salary_min
        ? `${job.salary_min} / year`
        : null;

  return {
    id: job.id ? String(job.id) : "",
    title: job.title || "",
    company: job.company?.display_name || "",
    city: locationObj.displayCity,
    state: locationObj.displayState,
    country: locationObj.displayCountry,
    location: job.location?.display_name || "",
    postedAt: job.created || null,
    postedDate: job.created
      ? new Date(job.created).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : null,
    applyBy: null,
    estimatedApplyBy: null,
    employmentType: job.contract_type || "",
    remote: job.location?.display_name?.toLowerCase().includes("remote") || false,
    salary,
    description,
    insight: description.slice(0, 280) + (description.length > 280 ? "..." : ""),
    applyUrl: job.redirect_url || null,
    applyLink: job.redirect_url || null,
    source: "Adzuna",
    provider: "adzuna",
  };
}

export async function searchAdzunaJobs({
  apiKey,
  jobTitle,
  location,
  limit = 10,
}) {
  const { appId, appKey } = apiKey || {};
  if (!appId || !appKey) {
    throw new Error("Adzuna API credentials missing");
  }

  const normalized = normalizeLocation(location);
  const countryCode = COUNTRY_TO_ISO[normalized.country] || "in";

  const url = `https://api.adzuna.com/v1/api/jobs/${countryCode}/search/1?app_id=${appId}&app_key=${appKey}&what=${encodeURIComponent(jobTitle)}&where=${encodeURIComponent(location || "")}&results_per_page=${limit}&content-type=application/json`;

  const data = await fetchJsonWithRetry({
    providerName: "Adzuna",
    url,
    options: { method: "GET" },
    cacheKey: `adzuna:${countryCode}:${jobTitle}:${location}:${limit}`,
  });

  const items = Array.isArray(data?.results) ? data.results : [];
  console.log(`Adzuna returned ${items.length} items for query: "${jobTitle}" in "${location}"`);
  return items.map(normalizeAdzunaJob);
}
