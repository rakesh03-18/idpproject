import { formatProviderLocation, normalizeLocation } from "../locationUtils.js";
import { fetchJsonWithRetry } from "../requestUtils.js";

export function normalizeSerpApiJob(job) {
  const description = job.description || "";
  const locationObj = normalizeLocation(job.location || "");

  // Extract apply link from apply_options or fallbacks
  let applyLink = null;
  if (Array.isArray(job.apply_options) && job.apply_options.length > 0) {
    applyLink = job.apply_options[0].link;
  }
  if (!applyLink) {
    applyLink = job.source_link || job.share_link || null;
  }

  // Extract posted date info
  let postedDate = null;
  if (job.detected_extensions?.posted_at) {
    postedDate = job.detected_extensions.posted_at;
  } else if (Array.isArray(job.extensions) && job.extensions.length > 0) {
    postedDate = job.extensions[0];
  }

  return {
    id: job.job_id || "",
    title: job.title || "",
    company: job.company_name || "",
    city: locationObj.displayCity,
    state: locationObj.displayState,
    country: locationObj.displayCountry,
    location: job.location || "",
    postedAt: null,
    postedDate,
    applyBy: null,
    estimatedApplyBy: null,
    employmentType: job.detected_extensions?.schedule_type || "",
    remote: job.location?.toLowerCase().includes("remote") || false,
    salary: null,
    description,
    insight: description.slice(0, 280) + (description.length > 280 ? "..." : ""),
    applyUrl: applyLink,
    applyLink,
    source: job.via || "Google Jobs via SerpAPI",
    provider: "serpapi",
  };
}

export async function searchSerpApiJobs({
  apiKey,
  jobTitle,
  location,
  limit = 10,
}) {
  if (!apiKey) {
    throw new Error("SerpAPI API key missing");
  }

  const normalized = normalizeLocation(location);
  const gl = normalized.country === "india" ? "in" : normalized.country === "usa" ? "us" : "in";

  const query = location ? `${jobTitle} in ${location}` : jobTitle;
  const url = `https://serpapi.com/search.json?engine=google_jobs&q=${encodeURIComponent(query)}&hl=en&gl=${gl}&api_key=${apiKey}`;

  const data = await fetchJsonWithRetry({
    providerName: "SerpAPI",
    url,
    options: { method: "GET" },
    cacheKey: `serpapi:${query}:${gl}:${limit}`,
  });

  const items = Array.isArray(data?.jobs_results) ? data.jobs_results : [];
  console.log(`SerpAPI returned ${items.length} items for query: "${query}"`);
  return items.slice(0, limit).map(normalizeSerpApiJob);
}
