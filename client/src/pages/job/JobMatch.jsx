import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BackLink, Card, ErrorBox, Field } from "../../components/UI.jsx";
import { postJSON, uploadResume } from "../../lib/api.js";
import { saveResults } from "../../lib/resultsStore.js";
import { Sparkles } from "lucide-react";

export function JobMatch() {
  const navigate = useNavigate();
  const [location, setLocation] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [skills, setSkills] = useState("");
  const [enableRemote, setEnableRemote] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onRun(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (!resumeFile) {
        throw new Error("Please upload a resume file (PDF or text) to begin.");
      }
      if (!location.trim()) {
        throw new Error("Please enter your preferred location.");
      }

      // Parse the resume to text first
      const resumeText = await uploadResume(resumeFile);

      // Perform matching search and analysis
      const data = await postJSON("/api/job-detector/search", {
        resumeText,
        additionalSkills: skills.trim(),
        preferredLocation: location.trim(),
        enableRemote,
      });

      if (!data.success) {
        throw new Error(data.error || "Search failed");
      }

      saveResults("jobs", {
        resume: data.resume,
        jobs: data.jobs || [],
        internships: data.internships || [],
        debug: data.debug,
        meta: {
          location: location.trim(),
          skills: skills.trim(),
          enableRemote,
        },
      });

      navigate("/job/match/results");
    } catch (err) {
      setError(err.message || "An error occurred during matching.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="sectionTitle">
        <h2>AI Job Detector</h2>
        <span className="pill">Adzuna + JSearch + SerpAPI</span>
      </div>
      <BackLink to="/job" label="Back to Job Helper" />

      <Card
        title="Find matching jobs & internships"
        desc="Upload your resume, set preferred location, and the system automatically determines roles, retrieves listings, scores match fit, and maps skill gaps."
      >
        <form onSubmit={onRun}>
          <Field label="Resume (PDF or text - Required)">
            <input
              className="input"
              type="file"
              accept=".pdf,.txt"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              required
            />
          </Field>
          
          <Field label="Skills (Optional - Comma separated for additional skills)">
            <input
              className="input"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="e.g. Docker, AWS, Kubernetes"
            />
          </Field>
          
          <Field label="Preferred Location (Required)">
            <input
              className="input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Bengaluru"
              required
            />
          </Field>

          <div className="row" style={{ marginTop: 16, gap: 8 }}>
            <input
              type="checkbox"
              id="enableRemote"
              checked={enableRemote}
              onChange={(e) => setEnableRemote(e.target.checked)}
              style={{ width: 18, height: 18, cursor: "pointer", accentColor: "var(--color-green, #10b981)" }}
            />
            <label htmlFor="enableRemote" style={{ fontSize: 14, fontWeight: "600", cursor: "pointer", color: "var(--text-main)" }}>
              Enable remote jobs
            </label>
          </div>

          <div className="row" style={{ marginTop: 20 }}>
            <button
              className="btnGreen"
              disabled={!location || !resumeFile || loading}
              type="submit"
            >
              {loading ? (
                <span className="row gap-2">
                  <Sparkles size={16} className="animate-pulse" /> Matching...
                </span>
              ) : (
                "Get matching opportunities"
              )}
            </button>
          </div>
        </form>

        <ErrorBox message={error} />
      </Card>
    </div>
  );
}
