import { Brain, Briefcase, FileSearch, Sparkles, Trophy } from "lucide-react";

export function Features() {
  return (
    <div className="hero">
      <span className="pill">
        <Brain size={14} /> AI Features
      </span>
      <h1 className="h1">Intelligence that feels premium</h1>
      <p className="lead">
        These features are powered by your existing backend workflows (resume parsing, job search,
        and AI analysis). UI here is redesigned for a startup-level experience.
      </p>

      <div className="grid2">
        <div className="card">
          <div className="row">
            <Trophy size={18} className="text-amber-300" />
            <div className="text-base font-bold">Hackathon Finder</div>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            Discover hackathons near you with direct registration links.
          </p>
        </div>
        <div className="card">
          <div className="row">
            <Sparkles size={18} className="text-sky-300" />
            <div className="text-base font-bold">AI Career Operating System</div>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            Build dependency trees, evaluate skill gaps, forecast salaries, and design custom roadmap plans.
          </p>
        </div>
        <div className="card card-job">
          <div className="row">
            <Briefcase size={18} className="icon-job" />
            <div className="text-base font-bold">Job Matching</div>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            Find 10 best jobs and apply fast with curated links.
          </p>
        </div>
        <div className="card card-job">
          <div className="row">
            <FileSearch size={18} className="icon-job" />
            <div className="text-base font-bold">Resume Gap Detector</div>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            ATS gaps, missing keywords, bullet rewrites, and a prioritized fix list.
          </p>
        </div>
      </div>
    </div>
  );
}

