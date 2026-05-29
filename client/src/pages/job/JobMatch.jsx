import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BackLink, Card, ErrorBox, Field } from "../../components/UI.jsx";
import { postJSON, safeJsonParse, uploadResume } from "../../lib/api.js";
import { saveResults } from "../../lib/resultsStore.js";

export function JobMatch() {
  const navigate = useNavigate();
  const [location, setLocation] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onRun(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (!resumeFile) throw new Error("Please upload a resume (PDF or text).");
      const loc = location.trim();
      const text = await uploadResume(resumeFile);

      const insights = await postJSON("/api/groq/resume-insights", { resumeText: text });
      const insightsRaw = insights.content || "";

      let parsed = safeJsonParse(insightsRaw);
      const roles = parsed?.roles;
      const skills = parsed?.top_skills;
      const autoQuery =
        Array.isArray(roles) && roles[0]
          ? `${roles[0]}${Array.isArray(skills) && skills[0] ? ` ${skills[0]}` : ""}`.trim()
          : "software engineer";

      const q = (query || autoQuery).trim();
      if (!q) throw new Error("Query is required.");

      const data = await postJSON("/api/search/jobs", { location: loc, query: q });
      const items = data.items || [];
      if (!items.length) {
        setError("No jobs found for this query/location. Try another city or search query.");
        return;
      }

      saveResults("jobs", {
        items,
        meta: { location: loc, query: q },
        insightsRaw,
        resumePreview: text.slice(0, 1200),
        resumeTruncated: text.length > 1200,
      });
      navigate("/job/match/results");
    } catch (err) {
      setError(err.message || "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="sectionTitle">
        <h2>Job Match</h2>
        <span className="pill">Resume → Groq insights → JSearch jobs</span>
      </div>
      <BackLink to="/job" label="Back to Job Helper" />

      <Card title="Upload resume and find jobs" desc="Matching jobs open on a dedicated results page.">
        <form onSubmit={onRun}>
          <Field label="Location">
            <input
              className="input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Bengaluru, India"
            />
          </Field>
          <Field label="Resume (PDF preferred)">
            <input
              className="input"
              type="file"
              accept=".pdf,.txt"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            />
          </Field>
          <Field label="Search query (optional)">
            <input
              className="input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ex: data analyst python (auto-filled from resume if empty)"
            />
          </Field>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btnGreen" disabled={!location || !resumeFile || loading} type="submit">
              {loading ? "Working..." : "Get jobs"}
            </button>
          </div>
        </form>

        <ErrorBox message={error} />
      </Card>
    </div>
  );
}
