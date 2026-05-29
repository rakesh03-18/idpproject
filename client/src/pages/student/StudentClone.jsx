import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BackLink, Card, ErrorBox, Field } from "../../components/UI.jsx";
import { postJSON } from "../../lib/api.js";
import { saveResults } from "../../lib/resultsStore.js";

export function StudentClone() {
  const navigate = useNavigate();
  const [learningTopic, setLearningTopic] = useState("");
  const [timeAvailable, setTimeAvailable] = useState("");
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onRun(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const topic = learningTopic.trim();
      const data = await postJSON("/api/student/clone", {
        learningTopic: topic,
        timeAvailable: timeAvailable || undefined,
        goal: goal || undefined,
      });
      const content = data.content || "";
      if (!content.trim()) {
        setError("No guidance returned. Try a more specific learning topic.");
        return;
      }

      saveResults("clone", {
        content,
        meta: {
          learningTopic: topic,
          timeAvailable: timeAvailable || undefined,
          goal: goal || undefined,
        },
      });
      navigate("/student/clone/results");
    } catch (err) {
      setError(err.message || "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="sectionTitle">
        <h2>Student Clone (Mentor)</h2>
        <span className="pill">Powered by Groq</span>
      </div>
      <BackLink to="/student" label="Back to Student Helper" />

      <Card
        title="Tell what you’re learning"
        desc='Example: "Python for data analysis". Your mentor plan opens on a new page.'
      >
        <form onSubmit={onRun}>
          <Field label="What are you learning?">
            <input
              className="input"
              value={learningTopic}
              onChange={(e) => setLearningTopic(e.target.value)}
              placeholder="Python / Java / DSA / React / ML..."
            />
          </Field>
          <Field label="Time available (optional)">
            <input
              className="input"
              value={timeAvailable}
              onChange={(e) => setTimeAvailable(e.target.value)}
              placeholder="ex: 2 hours/day"
            />
          </Field>
          <Field label="Goal (optional)">
            <input
              className="input"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="ex: internship in 30 days"
            />
          </Field>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btnPrimary" disabled={!learningTopic || loading} type="submit">
              {loading ? "Thinking..." : "Generate guidance"}
            </button>
          </div>
        </form>

        <ErrorBox message={error} />
      </Card>
    </div>
  );
}
