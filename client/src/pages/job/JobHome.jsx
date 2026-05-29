import { Link } from "react-router-dom";
import { BackLink, Card } from "../../components/UI.jsx";
import { Briefcase, FileSearch, Sparkles } from "lucide-react";
import { TiltCard } from "../../components/effects/TiltCard.jsx";

export function JobHome() {
  return (
    <div>
      <div className="sectionTitle">
        <h2 className="text-lg font-extrabold tracking-tight">Job Mode</h2>
        <span className="pill">NEXORA AI • Professional Suite</span>
      </div>
      <BackLink to="/" label="Back to home" />

      <div className="mt-4 grid2">
        <TiltCard className="card-job">
          <div className="row justify-between">
            <div className="row">
              <Briefcase size={18} className="icon-job" />
              <div className="text-lg font-extrabold tracking-tight">Find Jobs</div>
            </div>
            <span className="pill">Live</span>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            Upload resume → extract insights → search top jobs in your location with direct apply links.
          </p>
          <div className="row mt-5">
            <Link className="btnGreen" to="/job/match">
              Launch Job Match
            </Link>
          </div>
        </TiltCard>

        <TiltCard className="card-job">
          <div className="row justify-between">
            <div className="row">
              <FileSearch size={18} className="icon-job" />
              <div className="text-lg font-extrabold tracking-tight">Resume Gap Detector</div>
            </div>
            <span className="pill">Live</span>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            Upload resume → Gemini analyzes ATS gaps + trending keywords + prioritized fix list.
          </p>
          <div className="row mt-5">
            <Link className="btnGreen" to="/job/gap">
              Detect Resume Gaps
            </Link>
          </div>
        </TiltCard>
      </div>

      <div className="grid2 mt-4">
        <Card
          title="Smart Matching Visuals"
          desc="Premium dashboard UI tile (no backend changes)."
          badge="Concept"
        >
          <div className="row">
            <span className="pill">Match %</span>
            <span className="pill">Keyword fit</span>
            <span className="pill">Confidence</span>
          </div>
        </Card>
        <Card
          title="ATS Score Checker"
          desc="Circular score + breakdown UI tile (no backend changes)."
          badge="Concept"
        >
          <div className="row">
            <Sparkles size={16} className="text-sky-300" />
            <span className="pill">Sections</span>
            <span className="pill">Keywords</span>
            <span className="pill">Impact</span>
          </div>
        </Card>
      </div>
    </div>
  );
}

