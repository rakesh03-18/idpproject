import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BackLink, Card, ErrorBox, Field } from "../../components/UI.jsx";
import { postJSON, uploadResume } from "../../lib/api.js";
import { saveResults } from "../../lib/resultsStore.js";
import { Sparkles, Terminal } from "lucide-react";

export function RoadmapGenerator() {
  const navigate = useNavigate();
  const [skill, setSkill] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [level, setLevel] = useState("Beginner");
  const [targetRole, setTargetRole] = useState("");
  const [hours, setHours] = useState("3");
  const [timeline, setTimeline] = useState("6");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onRun(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!skill.trim()) {
        throw new Error("Please specify a core skill to build your roadmap.");
      }
      if (!targetRole.trim()) {
        throw new Error("Please specify your target role.");
      }

      let resumeText = "";
      if (resumeFile) {
        resumeText = await uploadResume(resumeFile);
      }

      const data = await postJSON("/api/roadmap/generate", {
        skill: skill.trim(),
        resumeText,
        level,
        targetRole: targetRole.trim(),
        hours: Number(hours),
        timeline: Number(timeline),
      });

      saveResults("roadmap", {
        report: data,
        meta: {
          skill: skill.trim(),
          level,
          targetRole: targetRole.trim(),
          hours,
          timeline,
          hasResume: !!resumeFile,
        },
      });

      navigate("/student/roadmap/results");
    } catch (err) {
      setError(err.message || "Failed to generate AI roadmap.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="sectionTitle">
        <h2>AI Career Operating System</h2>
        <span className="pill">
          <Terminal size={14} /> Nexora AI Career Architect
        </span>
      </div>
      <BackLink to="/student" label="Back to Student Mode" />

      <Card
        title="Initialize Your AI Career Roadmap"
        desc="Let the AI Career Architect simulate your future, map skills, identify gaps, forecast salaries, and design a customized project portfolio."
      >
        <form onSubmit={onRun}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Core Skill Focus (e.g. Machine Learning, Frontend)">
              <input
                className="input"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                placeholder="e.g. Machine Learning"
                required
              />
            </Field>

            <Field label="Target Career Role (e.g. AI Engineer, React Architect)">
              <input
                className="input"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. AI Engineer"
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ marginTop: 12 }}>
            <Field label="Current Skill Level">
              <select
                className="input"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                style={{ background: "var(--bg-surface)", color: "var(--text-main)" }}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </Field>

            <Field label="Daily Learning Commitment (Hours)">
              <input
                className="input"
                type="number"
                min="1"
                max="24"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                required
              />
            </Field>

            <Field label="Target Timeline (Months)">
              <input
                className="input"
                type="number"
                min="1"
                max="48"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                required
              />
            </Field>
          </div>

          <Field label="Resume Context (Optional - Upload PDF/TXT for custom gap analysis)">
            <input
              className="input"
              type="file"
              accept=".pdf,.txt"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            />
          </Field>

          <div className="row" style={{ marginTop: 24 }}>
            <button
              className="btnPrimary"
              disabled={!skill || !targetRole || loading}
              type="submit"
              style={{ padding: "12px 24px", fontSize: "15px", fontWeight: "bold" }}
            >
              {loading ? (
                <span className="row gap-2">
                  <Sparkles size={16} className="animate-spin" /> Simulating Career Path...
                </span>
              ) : (
                "Deploy Career OS"
              )}
            </button>
          </div>
        </form>

        <ErrorBox message={error} />
      </Card>
    </div>
  );
}
