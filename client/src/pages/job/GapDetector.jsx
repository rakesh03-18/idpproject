import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BackLink, Card, ErrorBox, Field } from "../../components/UI.jsx";
import { postJSON, uploadResume } from "../../lib/api.js";
import { saveResults } from "../../lib/resultsStore.js";

export function GapDetector() {
  const navigate = useNavigate();
  const [resumeFile, setResumeFile] = useState(null);
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onRun(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (!resumeFile) throw new Error("Please upload a resume (PDF or text).");
      const text = await uploadResume(resumeFile);
      const data = await postJSON("/api/gemini/gap-detect", {
        resumeText: text,
        targetRole: targetRole || undefined,
      });
      const content = data.content || "";
      if (!content.trim()) {
        setError("No gap analysis returned. Try again or change the target role.");
        return;
      }

      saveResults("gap", {
        content,
        meta: { targetRole: targetRole || undefined },
        resumePreview: text.slice(0, 900),
        resumeTruncated: text.length > 900,
      });
      navigate("/job/gap/results");
    } catch (err) {
      setError(err.message || "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="sectionTitle">
        <h2>Resume Gap Detector</h2>
        <span className="pill">Powered by Gemini</span>
      </div>
      <BackLink to="/job" label="Back to Job Helper" />

      <Card
        title="Upload resume for ATS gap analysis"
        desc="Your full analysis opens on a dedicated results page."
      >
        <form onSubmit={onRun}>
          <Field label="Resume (PDF preferred)">
            <input
              className="input"
              type="file"
              accept=".pdf,.txt"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            />
          </Field>
          <Field label="Target role (optional)">
            <input
              className="input"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="ex: Frontend Engineer, Data Analyst, Java Developer"
            />
          </Field>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btnGreen" disabled={!resumeFile || loading} type="submit">
              {loading ? "Analyzing..." : "Detect gaps"}
            </button>
          </div>
        </form>

        <ErrorBox message={error} />
      </Card>
    </div>
  );
}
