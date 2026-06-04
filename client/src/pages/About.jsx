import { Sparkles, Star, Zap } from "lucide-react";

export function About() {
  return (
    <div className="hero">
      <span className="pill">
        <Sparkles size={14} /> NEXORA AI
      </span>
      <h1 className="h1">Your AI-Powered Career Universe</h1>
      <p className="lead">
        NEXORA AI is a premium career ecosystem for students and professionals—built to discover
        opportunities faster, understand your resume smarter, and move with confidence.
      </p>

      <div className="grid2">
        <div className="card">
          <div className="row">
            <Zap size={18} className="text-sky-300" />
            <div className="text-base font-bold">Speed</div>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            One flow: upload resume → extract insights → search opportunities → apply.
          </p>
        </div>
        <div className="card">
          <div className="row">
            <Star size={18} className="text-violet-300" />
            <div className="text-base font-bold">Clarity</div>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            Resume gap detector highlights ATS weaknesses and fix priorities.
          </p>
        </div>
      </div>

      <div className="card mt-4">
        <div className="row">
          <Sparkles size={18} className="text-emerald-300" />
          <div className="text-base font-bold">Two modes</div>
          <span className="pill">Student Mode</span>
          <span className="pill">Job Mode</span>
        </div>
        <p className="mt-3 text-sm text-[color:var(--text-muted)]">
          Student Mode focuses on hackathons, custom learning roadmaps, and a mentor-style student clone. Job
          Mode focuses on job matching and ATS gap analysis.
        </p>
      </div>
    </div>
  );
}

