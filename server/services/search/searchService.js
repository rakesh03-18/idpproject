import {
  filterJobsByLocation,
  normalizeJobShape,
  rankJobsByRelevance,
  removeDuplicateJobs,
} from "./locationUtils.js";
import { searchJSearchJobs } from "./providers/jsearchProvider.js";
import { searchJoobleJobs } from "./providers/joobleProvider.js";
import { searchRemotiveJobs } from "./providers/remotiveProvider.js";
import { searchAdzunaJobs } from "./providers/adzunaProvider.js";
import { searchSerpApiJobs } from "./providers/serpapiProvider.js";

const PROVIDERS = {
  jooble: {
    label: "Jooble",
    weight: 30,
    search: searchJoobleJobs,
    getApiKey: () => process.env.JOOBLE_API_KEY,
  },
  jsearch: {
    label: "JSearch",
    weight: 20,
    search: searchJSearchJobs,
    getApiKey: ({ apiKey }) => apiKey,
  },
  remotive: {
    label: "Remotive",
    weight: 15,
    search: searchRemotiveJobs,
    getApiKey: () => null,
  },
  adzuna: {
    label: "Adzuna",
    weight: 25,
    search: searchAdzunaJobs,
    getApiKey: () => {
      const appId = process.env.ADZUNA_APP_ID || process.env.adzunz_api_id;
      const appKey = process.env.ADZUNA_APP_KEY || process.env.adzuna_api_key;
      if (!appId || !appKey) return null;
      return { appId, appKey };
    },
  },
  serpapi: {
    label: "SerpAPI",
    weight: 25,
    search: searchSerpApiJobs,
    getApiKey: () => process.env.SERP_API_KEY || process.env.serp_api_key,
  },
};

const searchCache = new Map();
const SEARCH_CACHE_TTL_MS = 5 * 60 * 1000;

function getCachedSearch(cacheKey) {
  const cached = searchCache.get(cacheKey);
  if (!cached) return null;
  if (Date.now() > cached.expiresAt) {
    searchCache.delete(cacheKey);
    return null;
  }
  return cached.value;
}

function setCachedSearch(cacheKey, value) {
  searchCache.set(cacheKey, {
    value,
    expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
  });
}

function cleanPart(value) {
  return String(value || "").trim();
}

export function buildJobSearchQueries({ query, jobTitle, skills, experienceLevel, jobTitles }) {
  const bases = Array.isArray(jobTitles) && jobTitles.length > 0 ? jobTitles : [query || jobTitle];
  const skillText = Array.isArray(skills) ? skills.join(" ") : skills;
  const expText = cleanPart(experienceLevel);

  const expanded = [];
  for (const base of bases) {
    const rawBase = cleanPart(base);
    if (!rawBase) continue;
    const withSkills = [rawBase, cleanPart(skillText), expText].filter(Boolean).join(" ");
    expanded.push(rawBase);
    expanded.push(`${rawBase} jobs`);
    expanded.push(`${rawBase} developer`);
    expanded.push(`${rawBase} engineer`);
    expanded.push(`${rawBase} specialist`);
    if (withSkills && withSkills !== rawBase) {
      expanded.push(withSkills);
      expanded.push(`${withSkills} jobs`);
    }
  }

  return [...new Set(expanded.map((item) => item.replace(/\s+/g, " ").trim()).filter(Boolean))];
}

function emptyProviderStats(providerNames) {
  return Object.fromEntries(
    providerNames.map((providerName) => [
      providerName,
      {
        label: PROVIDERS[providerName]?.label || providerName,
        status: "Skipped",
        total: 0,
        failures: [],
      },
    ])
  );
}

function logProviderStatus(providerLabel, status, reason) {
  console.log(`Provider: ${providerLabel}`);
  console.log(`Status: ${status}`);
  if (reason) console.log(`Reason: ${reason}`);
}

function buildCacheKey(input) {
  return JSON.stringify({
    query: input.query || "",
    jobTitle: input.jobTitle || "",
    skills: input.skills || "",
    experienceLevel: input.experienceLevel || "",
    location: input.location || "",
    employmentTypes: input.employmentTypes || "",
    datePosted: input.datePosted || "month",
    limit: input.limit || 10,
    providers: input.providers || [],
    jobTitles: input.jobTitles || [],
  }).toLowerCase();
}

export async function searchJobs({
  apiKey,
  query,
  jobTitle,
  skills,
  experienceLevel,
  location,
  employmentTypes,
  datePosted = "month",
  limit = 10,
  providers = ["jooble", "jsearch", "remotive"],
  jobTitles,
}) {
  const providerNames = providers.filter((providerName) => PROVIDERS[providerName]);
  const cacheKey = buildCacheKey({
    query,
    jobTitle,
    skills,
    experienceLevel,
    location,
    employmentTypes,
    datePosted,
    limit,
    providers: providerNames,
    jobTitles,
  });
  const cached = getCachedSearch(cacheKey);
  if (cached) {
    console.log("Search cache hit");
    return cached;
  }

  const queries = buildJobSearchQueries({ query, jobTitle, skills, experienceLevel, jobTitles });
  const providerStats = emptyProviderStats(providerNames);

  const tasks = providerNames.flatMap((providerName) => {
    const provider = PROVIDERS[providerName];
    return queries.map(async (expandedQuery) => {
      try {
        const providerApiKey = provider.getApiKey({ apiKey });
        if (providerName !== "remotive" && !providerApiKey) {
          throw new Error(`Missing API key for ${provider.label}`);
        }

        const items = await provider.search({
          apiKey: providerApiKey,
          jobTitle: expandedQuery,
          location,
          employmentTypes,
          datePosted,
          limit: Math.max(limit, 20),
        });

        return {
          providerName,
          providerLabel: provider.label,
          status: "fulfilled",
          items: items.map((job) =>
            normalizeJobShape({
              ...job,
              provider: providerName,
              source: provider.label,
              providerWeight: provider.weight,
            })
          ),
        };
      } catch (err) {
        return {
          providerName,
          providerLabel: provider.label,
          status: "rejected",
          reason: err?.message || String(err),
          items: [],
        };
      }
    });
  });

  const providerResults = await Promise.all(tasks);
  const merged = [];

  for (const result of providerResults) {
    const stats = providerStats[result.providerName];
    if (!stats) continue;

    if (result.status === "rejected") {
      stats.failures.push(result.reason);
      logProviderStatus(result.providerLabel, "Failed", result.reason);
      continue;
    }

    stats.status = "Success";
    stats.total += result.items.length;
    merged.push(...result.items);
  }

  for (const [providerName, stats] of Object.entries(providerStats)) {
    if (stats.status === "Skipped" && stats.failures.length > 0) stats.status = "Failed";
    if (stats.status === "Success" && stats.failures.length > 0) stats.status = "Partial Success";
    if (stats.status === "Skipped") stats.status = stats.total > 0 ? "Success" : "No Results";
    if (stats.failures.length === 0) {
      logProviderStatus(stats.label, stats.status);
    }
    console.log(`Total jobs from ${stats.label}: ${stats.total}`);
  }

  const deduped = removeDuplicateJobs(merged);
  const duplicatesRemoved = merged.length - deduped.length;
  const filtered = location && String(location).trim() ? filterJobsByLocation(deduped, location) : deduped;
  const ranked = rankJobsByRelevance(filtered, location).slice(0, limit);

  console.log(`Total jobs merged: ${merged.length}`);
  console.log(`Total duplicates removed: ${duplicatesRemoved}`);
  console.log(`Total jobs after filtering: ${filtered.length}`);

  const output = {
    items: ranked,
    analytics: {
      providers: providerStats,
      expandedQueries: queries,
      totalMerged: merged.length,
      duplicatesRemoved,
      totalAfterFiltering: filtered.length,
    },
  };

  setCachedSearch(cacheKey, output);
  return output;
}

export async function searchJobsMany({
  apiKey,
  jobTitles,
  query,
  jobTitle,
  skills,
  experienceLevel,
  location,
  employmentTypes,
  datePosted = "month",
  limit = 10,
  providers = ["jooble", "jsearch", "remotive"],
}) {
  return searchJobs({
    apiKey,
    query,
    jobTitle,
    skills,
    experienceLevel,
    location,
    employmentTypes,
    datePosted,
    limit,
    providers,
    jobTitles,
  });
}
