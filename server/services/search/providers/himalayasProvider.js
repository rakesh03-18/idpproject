import { normalizeLocation } from "../locationUtils.js";

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeHimalayasJob(job) {
  const description = job?.description ?? "";
  const descriptionPlain = stripHtml(description);
  const locationObj = normalizeLocation("Remote");

  return {
    title: job?.title ?? "",
    company: job?.companyName ?? "",
    city: locationObj.displayCity,
    state: locationObj.displayState,
    country: locationObj.displayCountry,
    location: "Remote",
    postedAt: job?.publishedAt ?? null,
    postedDate: job?.publishedAt ? new Date(job.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null,
    applyBy: null,
    estimatedApplyBy: null,
    employmentType: "",
    remote: true,
    salary: job?.salaryRange ?? null,
    description: descriptionPlain,
    insight: descriptionPlain.slice(0, 280) + (descriptionPlain.length > 280 ? "..." : ""),
    applyLink: job?.applicationLink ?? null,
    source: "Himalayas",
    provider: "himalayas",
  };
}

export async function searchHimalayasJobs({ jobTitle }) {
  try {
    const res = await fetch(`https://himalayas.app/jobs/api`);
    if (!res.ok) return [];
    const data = await res.json();
    const items = Array.isArray(data?.jobs) ? data.jobs : [];
    
    // Himalayas doesn't support server-side search by title, so we filter here
    const filtered = items.filter(job => 
      job.title.toLowerCase().includes(jobTitle.toLowerCase()) ||
      (job.description && job.description.toLowerCase().includes(jobTitle.toLowerCase()))
    );

    return filtered.map(normalizeHimalayasJob);
  } catch (err) {
    console.error("Himalayas search failed:", err);
    return [];
  }
}
