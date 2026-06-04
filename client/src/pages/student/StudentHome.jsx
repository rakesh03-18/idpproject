import { Link } from "react-router-dom";
import { BackLink, Card } from "../../components/UI.jsx";
import { GraduationCap, Sparkles, Trophy } from "lucide-react";
import { TiltCard } from "../../components/effects/TiltCard.jsx";

export function StudentHome() {
  return (
    <div>
      <div className="sectionTitle">
        <h2 className="text-lg font-extrabold tracking-tight">Student Mode</h2>
        <span className="pill">NEXORA AI • Student Ecosystem</span>
      </div>
      <BackLink to="/" label="Back to home" />

      <div className="mt-4 grid2">
        <TiltCard>
          <div className="row justify-between">
            <div className="row">
              <Trophy size={18} className="text-amber-300" />
              <div className="text-lg font-extrabold tracking-tight">Find Hackathons</div>
            </div>
            <span className="pill">Live</span>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            Enter your location → get hackathons posted in last ~10 days with registration links.
          </p>
          <div className="row mt-5">
            <Link className="btnPrimary" to="/student/hackathons">
              Launch Hackathon Finder
            </Link>
          </div>
        </TiltCard>

        <TiltCard>
          <div className="row justify-between">
            <div className="row">
              <Sparkles size={18} className="text-sky-300" />
              <div className="text-lg font-extrabold tracking-tight">AI Career Operating System</div>
            </div>
            <span className="pill">Flagship</span>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            Simulate your career path, analyze skill gaps, generate tailored roadmaps, and build startup-grade projects.
          </p>
          <div className="row mt-5">
            <Link className="btnPrimary" to="/student/roadmap">
              Launch Career OS
            </Link>
          </div>
        </TiltCard>

        <TiltCard>
          <div className="row justify-between">
            <div className="row">
              <Sparkles size={18} className="text-violet-300" />
              <div className="text-lg font-extrabold tracking-tight">Student Clone</div>
            </div>
            <span className="pill">Live</span>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            AI mentor: advantages/disadvantages, what to focus on now, and a 7–10 day plan.
          </p>
          <div className="row mt-5">
            <Link className="btnPrimary" to="/student/clone">
              Open Student Clone
            </Link>
          </div>
        </TiltCard>
      </div>

      <div className="grid2 mt-4">
        <Card
          title="AI Learning Roadmap"
          desc="Premium roadmap UI concept tile (no backend changes)."
          badge="Concept"
        >
          <div className="row">
            <span className="pill">Personalized paths</span>
            <span className="pill">Milestones</span>
            <span className="pill">Daily focus</span>
          </div>
        </Card>
        <Card
          title="Skill Development Tracker"
          desc="Dashboard-style progress UI concept tile (no backend changes)."
          badge="Concept"
        >
          <div className="row">
            <span className="pill">Progress bars</span>
            <span className="pill">Streaks</span>
            <span className="pill">Weekly review</span>
          </div>
        </Card>
      </div>
    </div>
  );
}

