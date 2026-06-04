const CITY_ALIASES = {
  bangalore: "bengaluru",
  bengaluru: "bengaluru",
  gurgaon: "gurugram",
  gurugram: "gurugram",
};

const CITY_DISPLAY = {
  bengaluru: "Bengaluru",
  gurugram: "Gurugram",
};

const CITY_STATE = {
  bengaluru: "karnataka",
  mumbai: "maharashtra",
  pune: "maharashtra",
  delhi: "delhi",
  noida: "uttar pradesh",
  gurugram: "haryana",
  gurgaon: "haryana",
  hyderabad: "telangana",
  chennai: "tamil nadu",
  kolkata: "west bengal",
  ahmedabad: "gujarat",
  jaipur: "rajasthan",
  chandigarh: "chandigarh",
};

const STATE_ALIASES = {
  ka: "karnataka",
  karnataka: "karnataka",
  mh: "maharashtra",
  maharashtra: "maharashtra",
  dl: "delhi",
  delhi: "delhi",
  up: "uttar pradesh",
  "uttar pradesh": "uttar pradesh",
  hr: "haryana",
  haryana: "haryana",
  ts: "telangana",
  telangana: "telangana",
  tn: "tamil nadu",
  "tamil nadu": "tamil nadu",
  wb: "west bengal",
  "west bengal": "west bengal",
  gj: "gujarat",
  gujarat: "gujarat",
  rj: "rajasthan",
  rajasthan: "rajasthan",
};

const COUNTRY_ALIASES = {
  in: "india",
  ind: "india",
  india: "india",
  br: "brazil",
  brazil: "brazil",
  us: "usa",
  usa: "usa",
  "u.s.": "usa",
  "u.s.a.": "usa",
  "united states": "usa",
  "united states of america": "usa",
  ca: "canada",
  canada: "canada",
  de: "germany",
  germany: "germany",
  fr: "france",
  france: "france",
  au: "australia",
  australia: "australia",
  sg: "singapore",
  singapore: "singapore",
};

function cleanText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\bbangalore\b/g, "bengaluru")
    .replace(/\bgurgaon\b/g, "gurugram")
    .replace(/\bu\.s\.a?\b/g, "usa")
    .replace(/[()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function titleCase(value) {
  return String(value || "")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function normalizeCountry(value) {
  const clean = cleanText(value);
  return COUNTRY_ALIASES[clean] || clean;
}

function normalizeState(value) {
  const clean = cleanText(value);
  return STATE_ALIASES[clean] || clean;
}

function normalizeCity(value) {
  const clean = cleanText(value);
  return CITY_ALIASES[clean] || clean;
}

function parseLocationParts(value) {
  return cleanText(value)
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

function uniqueValues(values) {
  return [...new Set(values.map((value) => String(value || "").trim()).filter(Boolean))];
}

export function getLocationFieldValues(input = {}) {
  if (typeof input === "string") return [input];
  return uniqueValues([
    input.location,
    input.locality,
    input.city,
    input.state,
    input.country,
    input.job_location,
    input.job_city,
    input.job_state,
    input.job_country,
    input.employer_city,
    input.employer_state,
    input.employer_country,
    input.candidate_required_location,
    input.remote === true ? "remote" : "",
  ]);
}

function getLocationSearchText(input = {}) {
  return cleanText(getLocationFieldValues(input).join(" "));
}

function levenshtein(a, b) {
  const left = cleanText(a);
  const right = cleanText(b);
  if (!left || !right) return Number.POSITIVE_INFINITY;
  if (left === right) return 0;

  const dp = Array.from({ length: left.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= right.length; j += 1) dp[0][j] = j;

  for (let i = 1; i <= left.length; i += 1) {
    for (let j = 1; j <= right.length; j += 1) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  return dp[left.length][right.length];
}

function isFuzzyPlaceMatch(a, b) {
  const left = normalizeCity(a);
  const right = normalizeCity(b);
  if (!left || !right) return false;
  if (left === right) return true;
  if (left.length < 5 || right.length < 5) return false;
  return levenshtein(left, right) <= 2;
}

export function normalizeLocation(input = {}) {
  const raw =
    typeof input === "string"
      ? { location: input }
      : {
          city: input.city || input.job_city,
          state: input.state || input.job_state,
          country: input.country || input.job_country,
          location: input.location || input.job_location,
          locality: input.locality,
          employer_city: input.employer_city,
          candidate_required_location: input.candidate_required_location,
        };

  const locationFields = getLocationFieldValues(input);
  const parts = parseLocationParts(raw.location || locationFields.join(", "));
  const firstPart = raw.city || raw.employer_city || raw.locality || parts[0] || "";

  // Check if the location is just a country name
  const firstPartClean = cleanText(firstPart);
  const isCountryOnly = COUNTRY_ALIASES[firstPartClean] || false;

  let city = "";
  let country = "";

  if (isCountryOnly) {
    country = COUNTRY_ALIASES[firstPartClean];
  } else {
    city = normalizeCity(firstPart);
    const lastPart = raw.country || (parts.length > 1 ? parts[parts.length - 1] : "");
    country = normalizeCountry(lastPart);
  }

  if (STATE_ALIASES[city] && !raw.city && !raw.employer_city && !raw.locality) {
    city = "";
  }

  if (STATE_ALIASES[country]) {
    country = "";
  }

  const stateGuess =
    raw.state ||
    parts.find((part) => STATE_ALIASES[part]) ||
    (STATE_ALIASES[firstPartClean] ? firstPartClean : "") ||
    CITY_STATE[city] ||
    "";

  // Infer country as India if it's a known Indian city and country is empty
  if (!country && (CITY_STATE[city] || STATE_ALIASES[stateGuess])) {
    country = "india";
  }

  return {
    city,
    state: normalizeState(stateGuess),
    country,
    text: getLocationSearchText(input),
    displayCity: city ? (CITY_DISPLAY[city] || titleCase(city)) : "",
    displayState: stateGuess ? titleCase(normalizeState(stateGuess)) : "",
    displayCountry: country === "india" ? "India" : country === "usa" ? "USA" : titleCase(country),
  };
}

export function buildLocationSearchOrder(input) {
  const normalized = normalizeLocation(input);
  const variants = [];

  if (typeof input === "string" && input.trim()) {
    variants.push(input.trim());
  }

  if (normalized.city) {
    variants.push(normalized.displayCity);
  }

  if (normalized.state) {
    variants.push(titleCase(normalized.state));
  }

  if (normalized.country) {
    variants.push(normalized.displayCountry);
  }

  if (normalized.city && CITY_STATE[normalized.city]) {
    variants.push(`${normalized.displayCity}, India`);
    variants.push("India");
  }

  variants.push("Remote");

  return [...new Set(variants.filter(Boolean))];
}

function containsWholePlace(text, place) {
  if (!text || !place) return false;
  const escaped = String(place).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(text);
}

function buildJobId(job) {
  return [
    job.source || job.provider,
    job.title,
    job.company,
    job.location,
    job.applyUrl || job.applyLink,
  ]
    .filter(Boolean)
    .join("|")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeJobShape(job) {
  const normalized = normalizeLocation(job);
  const source = job.source || job.provider || "Unknown";
  const applyUrl = job.applyUrl || job.applyLink || null;
  const shaped = {
    id: job.id || buildJobId({ ...job, source, applyUrl }),
    title: job.title || "",
    company: job.company || "",
    location: job.location || getLocationFieldValues(job).join(", ") || "",
    country: job.country || normalized.displayCountry,
    city: job.city || normalized.displayCity,
    state: job.state || normalized.displayState,
    salary: job.salary || null,
    description: job.description || "",
    insight: job.insight || "",
    applyUrl,
    applyLink: applyUrl,
    source,
    provider: job.provider || source.toLowerCase(),
    postedAt: job.postedAt || null,
    postedDate: job.postedDate || null,
    remote: job.remote === true,
    employmentType: job.employmentType || "",
    applyBy: job.applyBy || null,
    estimatedApplyBy: job.estimatedApplyBy || null,
    job_city: job.job_city || "",
    job_state: job.job_state || "",
    job_country: job.job_country || "",
    job_location: job.job_location || "",
    employer_city: job.employer_city || "",
    employer_state: job.employer_state || "",
    employer_country: job.employer_country || "",
    candidate_required_location: job.candidate_required_location || "",
    locality: job.locality || "",
  };

  return {
    ...shaped,
    id: shaped.id || buildJobId(shaped),
  };
}

export function calculateLocationScore(job, userLocation) {
  const target = normalizeLocation(userLocation);
  const actual = normalizeLocation(job);
  const actualText = actual.text || getLocationSearchText(job);
  let score = 0;

  if (!target.city && !target.state && !target.country) return -100;

  const targetCountry = target.country || (target.city || target.state ? "india" : "");
  if (targetCountry && actual.country && actual.country !== targetCountry) {
    score -= 100;
  }

  if (
    target.city &&
    (actual.city === target.city ||
      containsWholePlace(actualText, target.city) ||
      isFuzzyPlaceMatch(actual.city, target.city))
  ) {
    score += 100;
  }

  const targetState = target.state || CITY_STATE[target.city] || "";
  if (targetState && (actual.state === targetState || containsWholePlace(actualText, targetState))) {
    score += 50;
  }

  if (target.country && actual.country === target.country && !target.city && !target.state) {
    score += 20;
  }

  if (!target.city && !target.state && target.country && containsWholePlace(actualText, target.country)) {
    score += 20;
  }

  return score;
}

export function getLocationRankBucket(job, userLocation) {
  const target = normalizeLocation(userLocation);
  const actual = normalizeLocation(job);
  const actualText = actual.text || getLocationSearchText(job);
  const targetState = target.state || CITY_STATE[target.city] || "";

  if (!userLocation || !String(userLocation).trim()) {
    return job.remote === true ? 4 : 5;
  }

  if (
    target.city &&
    (actual.city === target.city ||
      containsWholePlace(actualText, target.city) ||
      isFuzzyPlaceMatch(actual.city, target.city))
  ) {
    return 1;
  }

  if (targetState && (actual.state === targetState || containsWholePlace(actualText, targetState))) {
    return 2;
  }

  if (target.country && actual.country === target.country) {
    return 3;
  }

  if (job.remote === true || containsWholePlace(actualText, "remote")) {
    return 4;
  }

  return 5;
}

export function filterJobsByLocation(jobs, userLocation) {
  const scored = jobs
    .map((job) => ({
      ...job,
      locationScore: calculateLocationScore(job, userLocation),
      locationRank: getLocationRankBucket(job, userLocation),
    }))
    .filter((job) => job.locationScore > 0)
    .sort((a, b) => {
      if (a.locationRank !== b.locationRank) return a.locationRank - b.locationRank;
      return b.locationScore - a.locationScore;
    });

  console.log("User Location:", userLocation);
  for (const job of jobs.slice(0, 10)) {
    console.log("API Location:", getLocationFieldValues(job).join(" | ") || job.location || "");
  }
  console.log("Filtered Jobs:", scored.length);

  return scored;
}

export function rankJobsByRelevance(jobs, userLocation) {
  return jobs
    .map((job) => ({
      ...job,
      locationScore: calculateLocationScore(job, userLocation),
      locationRank: getLocationRankBucket(job, userLocation),
      providerWeight:
        job.provider === "jooble" ? 30 : job.provider === "jsearch" ? 20 : job.provider === "remotive" ? 15 : job.provider === "adzuna" ? 25 : job.provider === "serpapi" ? 25 : 0,
    }))
    .sort((a, b) => {
      if (a.locationRank !== b.locationRank) return a.locationRank - b.locationRank;
      if ((b.locationScore || 0) !== (a.locationScore || 0)) {
        return (b.locationScore || 0) - (a.locationScore || 0);
      }
      if ((b.providerWeight || 0) !== (a.providerWeight || 0)) {
        return (b.providerWeight || 0) - (a.providerWeight || 0);
      }
      const aDate = a.postedAt ? Date.parse(a.postedAt) || 0 : 0;
      const bDate = b.postedAt ? Date.parse(b.postedAt) || 0 : 0;
      return bDate - aDate;
    });
}

export function removeDuplicateJobs(jobs) {
  const seen = new Set();
  const out = [];

  for (const job of jobs) {
    const key = [
      cleanText(job.title),
      cleanText(job.company),
      cleanText(job.location || getLocationFieldValues(job).join(" ")),
    ]
      .filter(Boolean)
      .join("|")
      .toLowerCase();

    if (seen.has(key)) continue;
    seen.add(key);
    out.push(job);
  }

  return out;
}

export function formatProviderLocation(location) {
  const normalized = normalizeLocation(location);
  if (!normalized.city) return location;
  if (normalized.country === "india") return `${normalized.displayCity}, India`;
  if (!normalized.country && CITY_STATE[normalized.city]) return `${normalized.displayCity}, India`;
  return location;
}
