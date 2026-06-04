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
  unitedarabemirates: "ae",
  uae: "ae",
};

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}


function pickBestApplyLink(job) {
  if (job?.job_apply_link) return job.job_apply_link;
  const links = job?.job_apply_links;
  if (Array.isArray(links) && links.length > 0) return links[0];
  return null;
}

function formatDisplayDate(value) {
  if (!value) return null;
  const d =
    typeof value === "string"
      ? new Date(value)
      : new Date(Number(value) * (Number(value) < 1e12 ? 1000 : 1));
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function addDays(isoOrMs, days) {
  const d =
    typeof isoOrMs === "string"
      ? new Date(isoOrMs)
      : new Date(Number(isoOrMs) * (Number(isoOrMs) < 1e12 ? 1000 : 1));
  if (Number.isNaN(d.getTime())) return null;
  d.setDate(d.getDate() + days);
  return formatDisplayDate(d.toISOString());
}

function extractApplyDeadline(text) {
  const plain = stripHtml(text);
  const patterns = [
    /(?:apply by|application deadline|last date|registration ends?|closes on|deadline)[:\s-]+([A-Za-z0-9,\s\-\/]{6,40})/i,
    /(?:before|by)\s+([0-9]{1,2}[\/\-][A-Za-z0-9\/\-]{2,20})/i,
  ];
  for (const re of patterns) {
    const m = plain.match(re);
    if (m?.[1]) return m[1].trim();
  }
  return null;
}

function buildInsight(descriptionPlain) {
  if (!descriptionPlain) return "No extra details available from the listing source.";
  const clean = descriptionPlain.slice(0, 280);
  return clean + (descriptionPlain.length > 280 ? "..." : "");
}

function normalizeSalary(job) {
  return (
    job?.job_salary_string ||
    (job?.job_min_salary && job?.job_max_salary
      ? `${job.job_min_salary} - ${job.job_max_salary}${job?.job_salary_period ? ` / ${job.job_salary_period}` : ""}`
      : job?.job_salary
        ? String(job.job_salary)
        : null)
  );
}

export function normalizeJSearchJob(job) {
  const description = job?.job_description ?? "";
  const descriptionPlain = stripHtml(description);
  const postedAt = job?.job_posted_at_datetime_utc ?? job?.job_posted_at_timestamp ?? null;
  const applyBy = extractApplyDeadline(description);
  const locationObj = normalizeLocation({
    city: job?.job_city,
    state: job?.job_state,
    country: job?.job_country,
    location: job?.job_location,
  });
  const location =
    job?.job_city || job?.job_state || job?.job_country
      ? [job?.job_city, job?.job_state, job?.job_country].filter(Boolean).join(", ")
      : job?.job_location ?? "";

  return {
    id: job?.job_id || "",
    title: job?.job_title ?? "",
    company: job?.employer_name ?? "",
    city: locationObj.displayCity,
    state: locationObj.displayState,
    country: locationObj.displayCountry,
    location,
    job_city: job?.job_city ?? "",
    job_state: job?.job_state ?? "",
    job_country: job?.job_country ?? "",
    job_location: job?.job_location ?? "",
    employer_city: job?.employer_city ?? "",
    employer_state: job?.employer_state ?? "",
    employer_country: job?.employer_country ?? "",
    locality: job?.locality ?? "",
    postedAt,
    postedDate: formatDisplayDate(postedAt) ?? formatDisplayDate(job?.job_posted_at),
    applyBy,
    estimatedApplyBy: !applyBy && postedAt ? addDays(postedAt, 21) : null,
    employmentType: job?.job_employment_type ?? "",
    remote: job?.job_is_remote ?? null,
    salary: normalizeSalary(job),
    description: descriptionPlain,
    insight: buildInsight(descriptionPlain),
    applyUrl: pickBestApplyLink(job),
    applyLink: pickBestApplyLink(job),
    source: job?.job_publisher || "JSearch",
    provider: "jsearch",
  };
}

export async function searchJSearchJobs({
  apiKey,
  jobTitle,
  location,
  employmentTypes,
  datePosted = "month",
  numPages = 1,
  limit = 10,
}) {
  const providerLocation = formatProviderLocation(location);
  const query = providerLocation ? `${jobTitle} in ${providerLocation}` : jobTitle;

  const normalized = normalizeLocation(location);
  const iso = COUNTRY_TO_ISO[normalized.country] || "in";

  const qs = new URLSearchParams();
  qs.set("query", query);
  qs.set("country", iso);
  qs.set("language", "en");
  qs.set("location", providerLocation);
  qs.set("page", "1");
  qs.set("num_pages", String(numPages));
  qs.set("date_posted", datePosted);
  if (employmentTypes) qs.set("employment_types", employmentTypes);

  const data = await fetchJsonWithRetry({
    providerName: "JSearch",
    url: `https://jsearch.p.rapidapi.com/search?${qs.toString()}`,
    options: {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": apiKey,
        "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
      },
    },
    cacheKey: `jsearch:${qs.toString()}`,
  });
  const items = Array.isArray(data?.data) ? data.data : [];
  console.log(`JSearch returned ${items.length} items for query: "${query}"`);
  return items.slice(0, limit).map(normalizeJSearchJob);
}
