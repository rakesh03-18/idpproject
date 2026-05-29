import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BackLink, Card, ErrorBox, Field } from "../../components/UI.jsx";
import { postJSON } from "../../lib/api.js";
import { saveResults } from "../../lib/resultsStore.js";

export function Hackathons() {
  const navigate = useNavigate();
  const [location, setLocation] = useState("");
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSearch(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const loc = location.trim();
      const kw = keyword.trim() || undefined;
      const data = await postJSON("/api/search/hackathons", {
        location: loc,
        keyword: kw,
      });
      const items = data.items || [];
      if (!items.length) {
        setError(
          "No hackathons found. Try location format: 'Bengaluru, India' or keyword like AI / Web3."
        );
        return;
      }
      saveResults("hackathons", {
        items,
        meta: { location: loc, keyword: kw },
      });
      navigate("/student/hackathons/results");
    } catch (err) {
      setError(err.message || "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="sectionTitle">
        <h2>Hackathons Finder</h2>
        <span className="pill">Uses JSearch query "hackathon"</span>
      </div>
      <BackLink to="/student" label="Back to Student Helper" />

      <Card
        title="Search hackathons"
        desc="Tip: use city + country (ex: Bengaluru, India). Results open on a dedicated page after search."
      >
        <form onSubmit={onSearch}>
          <Field label="Location">
            <input
              className="input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Bengaluru, India (city + country works best)"
            />
          </Field>
          <Field label="Keyword (optional)">
            <input className="input" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="AI / Web / Web3 / Cyber..." />
          </Field>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btnPrimary" disabled={!location || loading} type="submit">
              {loading ? "Searching..." : "Search hackathons"}
            </button>
          </div>
        </form>

        <ErrorBox message={error} />
      </Card>
    </div>
  );
}
