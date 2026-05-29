import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BackLink, Card, ErrorBox, Field } from "../../components/UI.jsx";
import { focusFromInsights, postJSON, uploadResume } from "../../lib/api.js";
import { saveResults } from "../../lib/resultsStore.js";

export function Internships() {
  const navigate = useNavigate();
  const [location, setLocation] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [focus, setFocus] = useState("");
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

      let insightsContent = "";
      try {
        const insights = await postJSON("/api/groq/resume-insights", { resumeText: text });
        insightsContent = insights.content || "";
      } catch (groqErr) {
        insightsContent = `Resume insights skipped (${groqErr.message}). Continuing with internship search...`;
      }

      const chosenFocus = focusFromInsights(insightsContent, focus);
      const data = await postJSON("/api/search/internships", {
        location: loc,
        focus: chosenFocus,
      });
      const items = data.items || [];
      if (!items.length) {
        setError("No internships found. Try location like 'Bengaluru, India' or change focus to 'software'.");
        return;
      }

      saveResults("internships", {
        items,
        meta: { location: loc, focus: chosenFocus },
        insightsRaw: insightsContent,
        resumePreview: text.slice(0, 1200),
        resumeTruncated: text.length > 1200,
      });
      navigate("/student/internships/results");
    } catch (err) {
      setError(err.message || "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="sectionTitle">
        <h2>Internships Finder</h2>
        <span className="pill">Resume → Groq insights → JSearch internships</span>
      </div>
      <BackLink to="/student" label="Back to Student Helper" />

      <Card
        title="Upload resume and search"
        desc="We extract your resume text, get insights, then search internships. Results open on a new page."
      >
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
          <Field label="Focus (optional, overrides auto-suggestion)">
            <input
              className="input"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              placeholder="ex: Data Analyst, Python, React"
            />
          </Field>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btnPrimary" disabled={!location || !resumeFile || loading} type="submit">
              {loading ? "Working..." : "Get internships"}
            </button>
          </div>
        </form>

        <ErrorBox message={error} />
      </Card>
    </div>
  );
}
