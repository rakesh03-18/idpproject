import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { PDFParse } from "pdf-parse";
import { z } from "zod";
import { buildHackathonFallbacks } from "./services/search/hackathonFallback.js";
import { searchJobsMany, searchJobs } from "./services/search/searchService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, "../.env");
const envResult = dotenv.config({ path: envPath, override: true });
if (envResult.error) {
  console.warn(`Could not load env file at ${envPath}: ${envResult.error.message}`);
} else {
  console.log(`Loaded env file: ${envPath}`);
}

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: "2mb" }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

function requireEnv(name) {
  if (!process.env[name]) {
    dotenv.config({ path: envPath, override: true });
  }
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

function pickBestApplyLink(job) {
  if (job?.job_apply_link) return job.job_apply_link;
  const links = job?.job_apply_links;
  if (Array.isArray(links) && links.length > 0) return links[0];
  return null;
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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
  return clean + (descriptionPlain.length > 280 ? "…" : "");
}

const LOCATION_ALIASES = {
  bangalore: "bengaluru",
  bengaluru: "bengaluru",
};

const COUNTRY_ALIASES = {
  in: "india",
  ind: "india",
  india: "india",
  us: "usa",
  usa: "usa",
  "united states": "usa",
  "united states of america": "usa",
};

const INDIAN_CITIES = new Set([
  "ahmedabad",
  "bengaluru",
  "chandigarh",
  "chennai",
  "delhi",
  "gurugram",
  "hyderabad",
  "jaipur",
  "kolkata",
  "mumbai",
  "noida",
  "pune",
]);

function normalizeLocationText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\bbangalore\b/g, "bengaluru")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function includesPlace(haystack, needle) {
  if (!haystack || !needle) return false;
  const re = new RegExp(`(^|[^a-z0-9])${escapeRegExp(needle)}([^a-z0-9]|$)`, "i");
  return re.test(haystack);
}

function parseLocation(locationStr) {
  // Parse location like "Bengaluru, India" or "New York, USA".
  const full = normalizeLocationText(locationStr);
  const parts = full
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const city = LOCATION_ALIASES[parts[0]] || parts[0] || "";
  const rawCountry = parts.length > 1 ? parts[parts.length - 1] : "";
  return {
    full,
    parts,
    city,
    country: COUNTRY_ALIASES[rawCountry] || rawCountry,
  };
}

function formatProviderLocation(locationStr) {
  const parsed = parseLocation(locationStr);
  if (!parsed.city || parsed.country) return locationStr;
  if (INDIAN_CITIES.has(parsed.city)) return `${parsed.city}, India`;
  return locationStr;
}

function buildLocationVariants(locationStr) {
  const parsed = parseLocation(locationStr);
  const variants = new Set();
  const raw = String(locationStr || "").trim();
  if (raw) variants.add(raw);
  if (parsed.city) {
    variants.add(parsed.city);
    variants.add(parsed.city.replace(/\b\w/g, (c) => c.toUpperCase()));
  }
  if (parsed.city === "bengaluru") {
    variants.add("Bangalore");
    variants.add("Bangalore, India");
    variants.add("Bengaluru, India");
  }
  if (parsed.city && !parsed.country) {
    variants.add(`${parsed.city.replace(/\b\w/g, (c) => c.toUpperCase())}, India`);
  }
  if (parsed.city && parsed.state) {
    variants.add(
      `${parsed.city.replace(/\b\w/g, (c) => c.toUpperCase())}, ${parsed.state.replace(/\b\w/g, (c) => c.toUpperCase())}`
    );
  }
  return [...variants].filter(Boolean);
}

function jobMatchesLocation(jobLocation, searchLocation) {
  const search = parseLocation(searchLocation);
  const job = parseLocation(jobLocation);
  if (!search.city || !job.full) return false;

  // Exact match: "Bengaluru, India" = "Bengaluru, India"
  if (job.full === search.full) return true;

  // City match: "Bengaluru" from both (primary check)
  if (search.city && job.city === search.city) return true;

  // Reject if both sides provided different countries.
  if (search.country && search.country.length > 2 && job.country) {
    if (job.country !== search.country) return false;
  }

  // City-level strict match, including aliases such as Bangalore/Bengaluru.
  return includesPlace(job.full, search.city);
}

function normalizeJSearchJob(job) {
  const description = job?.job_description ?? "";
  const descriptionPlain = stripHtml(description);
  const postedAt = job?.job_posted_at_datetime_utc ?? job?.job_posted_at_timestamp ?? null;
  const postedDate = formatDisplayDate(postedAt) ?? formatDisplayDate(job?.job_posted_at);
  const applyBy = extractApplyDeadline(description);
  const estimatedApplyBy = !applyBy && postedAt ? addDays(postedAt, 21) : null;

  const salary =
    job?.job_salary_string ||
    (job?.job_min_salary && job?.job_max_salary
      ? `${job.job_min_salary} - ${job.job_max_salary}${job?.job_salary_period ? ` / ${job.job_salary_period}` : ""}`
      : job?.job_salary
        ? String(job.job_salary)
        : null);

  return {
    title: job?.job_title ?? "",
    company: job?.employer_name ?? "",
    location:
      job?.job_city || job?.job_state || job?.job_country
        ? [job?.job_city, job?.job_state, job?.job_country].filter(Boolean).join(", ")
        : job?.job_location ?? "",
    postedAt,
    postedDate,
    applyBy,
    estimatedApplyBy,
    employmentType: job?.job_employment_type ?? "",
    remote: job?.job_is_remote ?? null,
    salary,
    description: descriptionPlain,
    insight: buildInsight(descriptionPlain),
    applyLink: pickBestApplyLink(job),
    source: job?.job_publisher ?? "",
  };
}

async function groqChat({ system, user }) {
  const apiKey = requireEnv("GROQ_API_KEY");
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      messages: [
        ...(system ? [{ role: "system", content: system }] : []),
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Groq error ${res.status}: ${text}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() ?? "";
}

async function geminiGenerate({ user }) {
  const apiKey = requireEnv("GEMINI_API_KEY");
  const modelsToTry = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-flash-latest",
    "gemini-pro-latest",
    "gemini-2.5-pro",
  ];

  let lastErr = null;
  const tried = [];

  for (const model of modelsToTry) {
    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent` +
      `?key=${encodeURIComponent(apiKey)}`;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: { temperature: 0.2 },
        }),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Gemini ${model} error ${res.status}: ${text}`);
      }

      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts;
      const out = Array.isArray(parts) ? parts.map((p) => p?.text ?? "").join("") : "";
      const trimmed = out.trim();
      if (trimmed) return trimmed;
      throw new Error(`Gemini ${model} returned empty response`);
    } catch (e) {
      tried.push(model);
      lastErr = e;
    }
  }

  throw new Error(
    `Gemini failed after trying: ${tried.join(", ")}. Last error: ${lastErr?.message ?? "unknown"}`
  );
}

async function jsearchSearch({ query, location, employment_types, date_posted = "month", num = 10 }) {
  const apiKey = requireEnv("JSEARCH_API_KEY");
  const providerLocation = location ? formatProviderLocation(location) : "";

  const qs = new URLSearchParams();
  qs.set("query", query);
  if (providerLocation) qs.set("location", providerLocation);
  qs.set("page", "1");
  qs.set("num_pages", "1");
  qs.set("date_posted", date_posted);
  if (employment_types) qs.set("employment_types", employment_types);

  const res = await fetch(`https://jsearch.p.rapidapi.com/search?${qs.toString()}`, {
    method: "GET",
    headers: {
      "X-RapidAPI-Key": apiKey,
      "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`JSearch error ${res.status}: ${text}`);
  }
  const data = await res.json();
  const items = Array.isArray(data?.data) ? data.data : [];
  const normalized = items.map(normalizeJSearchJob);

  // Client-side location filtering: JSearch API may not strictly filter by location
  // so we apply additional filtering to ensure jobs match the searched location
  if (location) {
    const filtered = normalized.filter((job) => jobMatchesLocation(job.location, location));
    
    // ✅ STRICT MODE: Only return jobs matching the searched location
    // NO FALLBACK TO UNFILTERED - this ensures location accuracy
    if (filtered.length > 0) {
      return filtered.slice(0, num);
    }
    
    // If no matches found, return empty (user will see "no results")
    // Better than showing jobs from wrong location!
    return [];
  }

  return normalized.slice(0, num);
}

function dedupeJobs(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const key = `${item.title}|${item.company}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

async function jsearchSearchMany({ queries, location, employment_types, date_posted = "month", num = 10 }) {
  const merged = [];
  for (const query of queries) {
    try {
      const batch = await jsearchSearch({
        query,
        location,
        employment_types,
        date_posted,
        num: 15,
      });
      merged.push(...batch);
      if (dedupeJobs(merged).length >= num) break;
    } catch {
      // try next query variant
    }
  }
  return dedupeJobs(merged).slice(0, num);
}

function filterRecent(items, days) {
  const windowMs = days * 24 * 60 * 60 * 1000;
  const now = Date.now();
  return items.filter((x) => {
    if (!x.postedAt) return true;
    const t =
      typeof x.postedAt === "string" ? Date.parse(x.postedAt) : Number(x.postedAt) * 1000;
    if (!Number.isFinite(t)) return true;
    return now - t <= windowMs;
  });
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/resume/parse", upload.single("resume"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "Missing file field: resume" });

    const mimetype = file.mimetype || "";
    let text = "";
    if (mimetype.includes("pdf") || file.originalname.toLowerCase().endsWith(".pdf")) {
      const parser = new PDFParse({ data: file.buffer });
      const parsed = await parser.getText();
      await parser.destroy();
      text = parsed?.text ?? "";
    } else {
      text = file.buffer.toString("utf8");
    }
    text = text.replace(/\s+/g, " ").trim();
    if (!text) return res.status(400).json({ error: "Could not extract text from resume" });

    res.json({ text });
  } catch (e) {
    res.status(500).json({ error: e?.message ?? "Parse failed" });
  }
});

app.post("/api/groq/resume-insights", async (req, res) => {
  try {
    const schema = z.object({ resumeText: z.string().min(50) });
    const { resumeText } = schema.parse(req.body);
    const content = await groqChat({
      system:
        "You extract structured resume insights for job search. Output concise JSON only.",
      user: `Extract these fields as JSON:\n- location_guess\n- top_skills (array)\n- roles (array of likely job titles)\n- seniority (intern/junior/mid)\n- keywords (array)\nResume:\n${resumeText}`,
    });
    res.json({ content });
  } catch (e) {
    res.status(400).json({ error: e?.message ?? "Bad request" });
  }
});

app.post("/api/student/clone", async (req, res) => {
  try {
    const schema = z.object({
      learningTopic: z.string().min(2),
      timeAvailable: z.string().min(2).optional(),
      goal: z.string().min(2).optional(),
    });
    const { learningTopic, timeAvailable, goal } = schema.parse(req.body);
    const content = await groqChat({
      system:
        "You are a student mentor. Give practical, motivational, specific guidance. Use bullet points and short sections.",
      user: `Student says: "I am learning ${learningTopic}".\nTime available: ${timeAvailable ?? "not specified"}.\nGoal: ${goal ?? "not specified"}.\nExplain advantages/disadvantages, what to focus on now, a 7-10 day plan, and what happens if they learn it this month.`,
    });
    res.json({ content });
  } catch (e) {
    res.status(400).json({ error: e?.message ?? "Bad request" });
  }
});

app.post("/api/search/hackathons", async (req, res) => {
  try {
    const schema = z.object({
      location: z.string().min(2),
      keyword: z.string().min(2).optional(),
    });
    const { location, keyword } = schema.parse(req.body);
    console.log("User Location:", location.trim());
    const base = keyword ? `${keyword.trim()} ` : "";
    const result = await searchJobsMany({
      apiKey: requireEnv("JSEARCH_API_KEY"),
      location: location.trim(),
      datePosted: "all",
      limit: 10,
      jobTitles: [
        "hackathon",
        `${base}hackathon`,
        `${base}hackathon registration`,
        `${base}coding hackathon`,
        "developer hackathon",
        "student hackathon",
        "innovation challenge",
        "coding challenge",
        "tech competition",
      ],
    });
    const items = result.items || [];

    const fallbackItems = buildHackathonFallbacks({
      location: location.trim(),
      keyword: keyword?.trim() || "tech",
    });
    const finalItems = items.length > 0 ? items.slice(0, 10) : fallbackItems;

    res.json({ items: finalItems, analytics: result.analytics });
  } catch (e) {
    res.status(500).json({ error: e?.message ?? "Hackathon search failed" });
  }
});

app.post("/api/roadmap/generate", async (req, res) => {
  try {
    const schema = z.object({
      skill: z.string().min(2),
      resumeText: z.string().optional(),
      level: z.string().min(2),
      targetRole: z.string().min(2),
      hours: z.union([z.string(), z.number()]),
      timeline: z.union([z.string(), z.number()]),
    });
    
    const { skill, resumeText, level, targetRole, hours, timeline } = schema.parse(req.body);
    
    const systemPrompt = `You are the NEXORA AI Career Operating System, an elite Career Architect and recruiter powered by Claude.
Analyze the candidate's request and optional resume, then generate a highly detailed and tailored Career Analysis Report in JSON format.

JSON Schema:
{
  "readiness": {
    "current": number (percentage, e.g. 23),
    "target": number (percentage, e.g. 85),
    "timelineMonths": number,
    "confidence": number (percentage),
    "skillStrength": number (percentage)
  },
  "dependencyGraph": {
    "root": "string (the target skill)",
    "children": [
      {
        "name": "string (prerequisite category, e.g., Mathematics)",
        "children": [
          { "name": "string (sub-topic, e.g., Linear Algebra)" }
        ]
      }
    ]
  },
  "gapAnalysis": {
    "have": ["string"],
    "missing": ["string"]
  },
  "marketDemand": {
    "demand": "string (High/Medium/Low)",
    "growth": "string (percentage, e.g. 35%)",
    "competition": "string (High/Medium/Low)",
    "hiringTrend": "string",
    "futureDemand": "string"
  },
  "salaryForecast": {
    "beginner": "string (LPA range)",
    "intermediate": "string (LPA range)",
    "advanced": "string (LPA range)",
    "expectedRange": "string (LPA range)"
  },
  "careerSimulation": [
    { "time": "string (e.g. Month 1)", "readiness": "string (percentage ready)", "milestone": "string" }
  ],
  "failurePrediction": [
    { "topic": "string", "probability": "string (percentage)", "why": "string", "recovery": "string" }
  ],
  "projects": [
    {
      "name": "string (Beginner/Intermediate/Resume Booster/Hackathon Winner/Startup Grade)",
      "difficulty": "string",
      "features": ["string"],
      "architecture": "string",
      "techStack": "string",
      "folderStructure": "string (ASCII folder tree)",
      "recruiterImpact": "string"
    }
  ],
  "hackathons": {
    "beginner": ["string"],
    "intermediate": ["string"],
    "advanced": ["string"],
    "strategy": "string",
    "team": "string",
    "ideas": ["string"]
  },
  "interviewPrep": {
    "topQuestions": ["string"],
    "codingQuestions": ["string"],
    "hrQuestions": ["string"],
    "systemDesign": ["string"]
  },
  "resources": {
    "youtube": ["string"],
    "courses": ["string"],
    "docs": ["string"],
    "books": ["string"],
    "practice": ["string"]
  },
  "multiAgentInsights": {
    "roadmapAgent": "string (Roadmap Agent insight)",
    "projectAgent": "string (Project Agent insight)",
    "interviewAgent": "string (Interview Agent insight)",
    "careerAgent": "string (Career Agent insight)",
    "researchAgent": "string (Research Agent/market trends insight)",
    "hackathonAgent": "string (Hackathon winning strategy insight)"
  },
  "roadmap": {
    "monthly": [
      { "month": "string", "topics": ["string"], "projects": ["string"], "interviewPrep": "string" }
    ],
    "weekly": [
      { "week": "string", "tasks": ["string"], "practice": "string" }
    ],
    "daily": [
      { "day": "string", "tasks": ["string"], "milestone": "string" }
    ]
  }
}

Respond ONLY with valid, parsable JSON matching this schema. Do not wrap in markdown \`\`\`json blocks. Do not add conversational text.`;

    const userPrompt = `User profile and target:
- Skill: ${skill}
- Current Level: ${level}
- Target Role: ${targetRole}
- Daily Learning Hours: ${hours}
- Target Timeline: ${timeline} months
- Resume Context: ${resumeText || "No resume uploaded"}`;

    const rawResult = await geminiGenerate({ user: systemPrompt + "\n\n" + userPrompt });
    let parsedData = {};
    try {
      parsedData = cleanJsonResponse(rawResult);
    } catch (e) {
      console.error("Gemini failed to return valid JSON for career os:", e, rawResult);
      throw new Error("Failed to generate career plan JSON.");
    }
    
    res.json(parsedData);
  } catch (e) {
    res.status(500).json({ error: e?.message ?? "Roadmap generation failed" });
  }
});

app.post("/api/search/jobs", async (req, res) => {
  try {
    const schema = z.object({
      location: z.string().min(2),
      query: z.string().min(2).optional(),
      jobTitle: z.string().min(2).optional(),
      skills: z.union([z.string(), z.array(z.string())]).optional(),
      experienceLevel: z.string().optional(),
    });
    const { location, query, jobTitle, skills, experienceLevel } = schema.parse(req.body);
    console.log("User Location:", location.trim());
    const q = (query || jobTitle || "").trim();
    if (!q) return res.status(400).json({ error: "Job title or query is required." });

    const result = await searchJobsMany({
      apiKey: requireEnv("JSEARCH_API_KEY"),
      query: q,
      jobTitle: jobTitle?.trim() || q,
      skills,
      experienceLevel,
      location: location.trim(),
      datePosted: "month",
      limit: 10,
      providers: ["jooble", "jsearch", "remotive"],
    });

    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e?.message ?? "Bad request" });
  }
});

app.post("/api/gemini/gap-detect", async (req, res) => {
  try {
    const schema = z.object({
      resumeText: z.string().min(50),
      targetRole: z.string().min(2).optional(),
    });
    const { resumeText, targetRole } = schema.parse(req.body);
    const content = await geminiGenerate({
      user:
        `You are an ATS/resume gap detector.\n` +
        `Analyze the resume text and return:\n` +
        `1) Missing sections (projects, metrics, links, keywords)\n` +
        `2) Weak bullet points and rewrites with metrics\n` +
        `3) Keyword gaps for trending hiring systems and top companies\n` +
        `4) A prioritized fix list (top 10)\n` +
        `Return in clear markdown with headings.\n` +
        `Target role: ${targetRole ?? "not specified"}\n\nRESUME:\n${resumeText}`,
    });
    res.json({ content });
  } catch (e) {
    res.status(400).json({ error: e?.message ?? "Bad request" });
  }
});

function cleanJsonResponse(text) {
  let clean = text.trim();
  if (clean.includes("```")) {
    const match = clean.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
      clean = match[1].trim();
    }
  }
  return JSON.parse(clean);
}

app.post("/api/job-detector/search", async (req, res) => {
  try {
    const schema = z.object({
      resumeText: z.string().min(50),
      additionalSkills: z.string().optional(),
      preferredLocation: z.string().min(2),
      enableRemote: z.boolean().optional().default(false),
    });
    
    const { resumeText, additionalSkills, preferredLocation, enableRemote } = schema.parse(req.body);
    
    // Step 1: Resume Analysis & Role Inference using Gemini
    const systemPrompt = `You are a professional ATS resume parser and recruiter.
Analyze the resume text and extract the details as a JSON object.
JSON Schema:
{
  "name": "string",
  "skills": ["string"],
  "technologies": ["string"],
  "programmingLanguages": ["string"],
  "projects": ["string"],
  "certifications": ["string"],
  "education": ["string"],
  "experienceLevel": "string (Intern / Junior / Mid level / Senior)",
  "careerDomain": "string",
  "suggestedRoles": ["string"]
}
Ensure suggestedRoles has 3-4 standard, searchable job titles (e.g. "Software Engineer", "React Developer", "Data Scientist") aligned with their skills.
Do not output markdown, notes, or explanations. Just valid, parsable JSON.`;

    const userPrompt = `Resume text:\n${resumeText}`;
    
    const rawResult = await geminiGenerate({ user: systemPrompt + "\n\n" + userPrompt });
    let parsedResume = {};
    try {
      parsedResume = cleanJsonResponse(rawResult);
    } catch (e) {
      console.error("Gemini failed to return valid JSON, parsing fallback...", e);
      parsedResume = {
        name: "Developer",
        skills: ["Software Engineering"],
        technologies: [],
        programmingLanguages: [],
        projects: [],
        certifications: [],
        education: [],
        experienceLevel: "Junior",
        careerDomain: "Software Engineering",
        suggestedRoles: ["Software Engineer", "Developer"],
      };
    }

    const extractedSkills = parsedResume.skills || [];
    const addedSkills = additionalSkills
      ? additionalSkills.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const mergedSkills = [...new Set([...extractedSkills, ...addedSkills])];

    const searchLocation = `${preferredLocation.trim()}, India`;

    // Step 4 & 5: Job & Internship search in parallel using providers: adzuna, jsearch, serpapi
    const jobsPromise = searchJobs({
      apiKey: process.env.JSEARCH_API_KEY,
      jobTitles: parsedResume.suggestedRoles || ["Software Engineer"],
      location: searchLocation,
      providers: ["adzuna", "jsearch", "serpapi"],
      limit: 30,
    }).catch((err) => {
      console.error("Jobs search failed:", err);
      return { items: [] };
    });

    const internshipTitles = (parsedResume.suggestedRoles || ["Software Engineer"]).flatMap((role) => [
      `${role} Internship`,
      `${role} Intern`,
    ]);

    const internshipsPromise = searchJobs({
      apiKey: process.env.JSEARCH_API_KEY,
      jobTitles: internshipTitles,
      location: searchLocation,
      providers: ["adzuna", "jsearch", "serpapi"],
      limit: 30,
    }).catch((err) => {
      console.error("Internship search failed:", err);
      return { items: [] };
    });

    const [jobsResult, internshipsResult] = await Promise.all([jobsPromise, internshipsPromise]);
    
    const rawJobs = jobsResult?.items || [];
    const rawInternships = internshipsResult?.items || [];

    // Step 3: Location and Remote filtering
    const filterJobs = (items, preferredCity, remoteEnabled) => {
      const cityLower = preferredCity.toLowerCase().trim();
      return items.filter((job) => {
        const jobLoc = (job.location || "").toLowerCase();
        
        const isRemote =
          job.remote === true ||
          jobLoc.includes("remote") ||
          jobLoc.includes("work from home") ||
          jobLoc.includes("wfh") ||
          jobLoc.includes("anywhere");
        
        if (isRemote) {
          return remoteEnabled;
        }
        
        const rejects = ["worldwide", "brazil", "usa", "germany", "united states", "remote"];
        for (const r of rejects) {
          if (jobLoc === r) return false;
        }
        
        if (jobLoc.includes(cityLower)) {
          return true;
        }
        
        // Handle bangalore / bengaluru alias
        if (cityLower === "bengaluru" && jobLoc.includes("bangalore")) {
          return true;
        }
        if (cityLower === "bangalore" && jobLoc.includes("bengaluru")) {
          return true;
        }

        return false;
      });
    };

    const filteredJobs = filterJobs(rawJobs, preferredLocation, enableRemote);
    const filteredInternships = filterJobs(rawInternships, preferredLocation, enableRemote);

    // Step 6 & 7: AI Matching & Skill Gap Analysis with Groq
    const evaluations = {};
    const jobsToEvaluate = filteredJobs.slice(0, 15).map((job) => ({
      id: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      description: job.description?.slice(0, 800) || "",
    }));

    const internshipsToEvaluate = filteredInternships.slice(0, 15).map((intern) => ({
      id: intern.id,
      title: intern.title,
      company: intern.company,
      location: intern.location,
      description: intern.description?.slice(0, 800) || "",
    }));

    const allToEvaluate = [...jobsToEvaluate, ...internshipsToEvaluate];

    if (allToEvaluate.length > 0) {
      try {
        const evaluationPrompt = `You are an expert AI recruiter.
Compare the candidate's resume profile against the list of job listings.

Resume Profile:
- Skills: ${mergedSkills.join(", ")}
- Projects: ${JSON.stringify(parsedResume.projects || [])}
- Experience Level: ${parsedResume.experienceLevel || "Junior"}
- Career Domain: ${parsedResume.careerDomain || "Software Engineering"}
- Education: ${JSON.stringify(parsedResume.education || [])}

Job Listings:
${JSON.stringify(allToEvaluate)}

For each job listing, calculate a match score from 0 to 100 based on:
1. Skill Match
2. Project Match
3. Experience Match
4. Education Match
5. Location Match (Preferred Location is ${preferredLocation})

Also determine the missing skills by comparing candidate skills with job requirements.

Return a JSON object containing an array of results:
{
  "results": [
    {
      "id": "job_id",
      "matchScore": 92,
      "missingSkills": ["Docker", "AWS"]
    }
  ]
}
Return ONLY valid JSON. No markdown block, no conversational filler.`;

        const responseText = await groqChat({
          system: "You evaluate job candidates and return JSON only.",
          user: evaluationPrompt,
        });

        const parsedEval = cleanJsonResponse(responseText);
        if (parsedEval && Array.isArray(parsedEval.results)) {
          for (const ev of parsedEval.results) {
            evaluations[ev.id] = {
              matchScore: ev.matchScore ?? 0,
              missingSkills: ev.missingSkills || [],
            };
          }
        }
      } catch (err) {
        console.error("Groq evaluation failed:", err);
      }
    }

    const enrichAndSort = (items) => {
      return items
        .map((item) => {
          const evalData = evaluations[item.id] || { matchScore: 70, missingSkills: [] };
          return {
            ...item,
            matchScore: evalData.matchScore,
            missingSkills: evalData.missingSkills,
          };
        })
        .sort((a, b) => b.matchScore - a.matchScore);
    };

    const topJobs = enrichAndSort(filteredJobs).slice(0, 10);
    const topInternships = enrichAndSort(filteredInternships).slice(0, 10);

    // Step 10: Debugging Print
    console.log("=== AI JOB DETECTOR DEBUGGING ===");
    console.log("Extracted Skills:", parsedResume.skills);
    console.log("Detected Roles:", parsedResume.suggestedRoles);
    console.log("Location Used:", searchLocation);
    console.log("Jobs Retrieved (raw):", rawJobs.length);
    console.log("Internships Retrieved (raw):", rawInternships.length);
    console.log("Jobs After Filtering:", filteredJobs.length);
    console.log("Internships After Filtering:", filteredInternships.length);
    console.log("=================================");

    res.json({
      success: true,
      resume: {
        ...parsedResume,
        skills: mergedSkills,
      },
      jobs: topJobs,
      internships: topInternships,
      debug: {
        extractedSkills: parsedResume.skills || [],
        detectedRoles: parsedResume.suggestedRoles || [],
        locationUsed: searchLocation,
        jobsRetrieved: rawJobs.length,
        internshipsRetrieved: rawInternships.length,
        jobsAfterFiltering: filteredJobs.length,
        internshipsAfterFiltering: filteredInternships.length,
      },
    });
  } catch (e) {
    res.status(500).json({ error: e?.message ?? "Job matching failed" });
  }
});


const port = Number(process.env.PORT || 5174);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${port}`);
});

