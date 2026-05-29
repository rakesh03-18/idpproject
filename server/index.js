import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { PDFParse } from "pdf-parse";
import { z } from "zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: "2mb" }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

function requireEnv(name) {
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

  const qs = new URLSearchParams();
  qs.set("query", query);
  if (location) qs.set("location", location);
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
  return items.map(normalizeJSearchJob).slice(0, num);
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
    const base = keyword ? `${keyword.trim()} ` : "";
    const items = await jsearchSearchMany({
      location: location.trim(),
      date_posted: "month",
      num: 10,
      queries: [
        `${base}hackathon`,
        `${base}coding hackathon`,
        `${base}hackathon registration`,
        "hackathon",
      ],
    });

    let filtered = filterRecent(items, 30);
    if (filtered.length === 0 && items.length > 0) {
      filtered = items.slice(0, 10);
    }

    res.json({ items: filtered.slice(0, 10) });
  } catch (e) {
    res.status(500).json({ error: e?.message ?? "Hackathon search failed" });
  }
});

app.post("/api/search/internships", async (req, res) => {
  try {
    const schema = z.object({
      location: z.string().min(2),
      focus: z.string().min(2),
    });
    const { location, focus } = schema.parse(req.body);
    const focusClean = focus.trim();

    let items = await jsearchSearchMany({
      location: location.trim(),
      date_posted: "month",
      num: 10,
      queries: [
        `${focusClean} internship`,
        `intern ${focusClean}`,
        `${focusClean} intern`,
        "internship",
      ],
    });

    if (items.length === 0) {
      items = await jsearchSearchMany({
        location: location.trim(),
        employment_types: "INTERN",
        date_posted: "month",
        num: 10,
        queries: [`${focusClean} internship`, "internship"],
      });
    }

    res.json({ items });
  } catch (e) {
    res.status(500).json({ error: e?.message ?? "Internship search failed" });
  }
});

app.post("/api/search/jobs", async (req, res) => {
  try {
    const schema = z.object({
      location: z.string().min(2),
      query: z.string().min(2),
    });
    const { location, query } = schema.parse(req.body);
    const items = await jsearchSearch({ query, location, date_posted: "month", num: 10 });
    res.json({ items });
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

const port = Number(process.env.PORT || 5174);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${port}`);
});

