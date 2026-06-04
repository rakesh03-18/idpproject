import { normalizeLocation } from "../locationUtils.js";
import { fetchJsonWithRetry } from "../requestUtils.js";

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeRemotiveJob(job) {
  const description = job?.description ?? "";
  const descriptionPlain = stripHtml(description);
  const locationObj = normalizeLocation(job?.candidate_required_location || "");

  return {
    id: job?.id ? `remotive-${job.id}` : "",
    title: job?.title ?? "",
    company: job?.company_name ?? "",
    city: locationObj.displayCity,
    state: locationObj.displayState,
    country: locationObj.displayCountry,
    location: job?.candidate_required_location ?? "Remote",
    candidate_required_location: job?.candidate_required_location ?? "",
    locality: job?.locality ?? "",
    postedAt: job?.publication_date ?? null,
    postedDate: job?.publication_date ? new Date(job.publication_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null,
    applyBy: null,
    estimatedApplyBy: null,
    employmentType: job?.job_type ?? "",
    remote: true,
    salary: job?.salary ?? null,
    description: descriptionPlain,
    insight: descriptionPlain.slice(0, 280) + (descriptionPlain.length > 280 ? "..." : ""),
    applyUrl: job?.url ?? null,
    applyLink: job?.url ?? null,
    source: "Remotive",
    provider: "remotive",
  };
}

export async function searchRemotiveJobs({ jobTitle, limit = 10 }) {
  const query = encodeURIComponent(jobTitle);
  const url = `https://remotive.com/api/remote-jobs?search=${query}&limit=${limit}`;
  const data = await fetchJsonWithRetry({
    providerName: "Remotive",
    url,
    cacheKey: `remotive:${jobTitle}:${limit}`,
  });
  const items = Array.isArray(data?.jobs) ? data.jobs : [];
  console.log(`Remotive returned ${items.length} items for query: "${jobTitle}"`);
  return items.slice(0, limit).map(normalizeRemotiveJob);
}
