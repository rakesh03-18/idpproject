import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, GraduationCap, Sparkles, Trophy } from "lucide-react";
import { TiltCard } from "../components/effects/TiltCard.jsx";

export function Home() {
  return (
    <div className="hero">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-[68ch]">
          <span className="pill">
            <Sparkles size={14} /> NEXORA AI • Your AI-Powered Career Universe
          </span>
          <h1 className="h1">
            A premium AI career ecosystem for students & professionals.
          </h1>
          <p className="lead">
            Discover hackathons, internships, jobs, resume intelligence, and next-generation growth tools—inside a futuristic, startup-grade platform.
          </p>
          <div className="row mt-4">
            <Link className="btnPrimary" to="/student">
              Enter Student Mode <ArrowRight size={16} />
            </Link>
            <Link className="btnGreen" to="/job">
              Enter Job Mode <ArrowRight size={16} />
            </Link>
            <Link className="btn" to="/features">
              Explore AI Features
            </Link>
          </div>
          <div className="row mt-3">
            <span className="pill">Glassmorphism + Neon Glow</span>
            <span className="pill">Animated transitions</span>
            <span className="pill">No fake buttons</span>
          </div>
        </div>

        <div className="glass-strong relative mt-2 w-full max-w-[520px] overflow-hidden rounded-3xl p-5">
          <div
            className="absolute inset-0 opacity-80"
            style={{
              background:
                "radial-gradient(520px 220px at 20% 0%, var(--card-glow-1), transparent 60%)," +
                "radial-gradient(520px 220px at 85% 30%, var(--card-glow-2), transparent 60%)",
            }}
          />
          <div className="relative">
            <div className="text-xs font-semibold text-[color:var(--text-muted)]">LIVE CAPABILITIES</div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="surface-panel p-3">
                <div className="row">
                  <Trophy size={16} className="text-amber-300" />
                  <div className="text-sm font-bold">Hackathons</div>
                </div>
                <div className="mt-1 text-xs text-[color:var(--text-muted)]">Find events + links</div>
              </div>
              <div className="surface-panel p-3">
                <div className="row">
                  <GraduationCap size={16} className="text-sky-300" />
                  <div className="text-sm font-bold">Internships</div>
                </div>
                <div className="mt-1 text-xs text-[color:var(--text-muted)]">Resume-based</div>
              </div>
              <div className="surface-panel p-3">
                <div className="row">
                  <Briefcase size={16} className="icon-job" />
                  <div className="text-sm font-bold">Jobs</div>
                </div>
                <div className="mt-1 text-xs text-[color:var(--text-muted)]">Top 10 matches</div>
              </div>
              <div className="surface-panel p-3">
                <div className="row">
                  <Sparkles size={16} className="text-violet-300" />
                  <div className="text-sm font-bold">Gap Detector</div>
                </div>
                <div className="mt-1 text-xs text-[color:var(--text-muted)]">ATS improvements</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid2 mt-8">
        <TiltCard>
          <div className="row justify-between">
            <div className="row">
              <GraduationCap size={18} className="text-sky-300" />
              <div className="text-lg font-extrabold tracking-tight">Student Mode</div>
            </div>
            <span className="pill">For students</span>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            Explore internships, hackathons, and mentor-style AI guidance for learning and growth.
          </p>
          <div className="mt-4 grid gap-2 text-sm text-[color:var(--text-muted)]">
            <div className="row"><Trophy size={16} className="text-amber-300" /> Find Hackathons</div>
            <div className="row"><GraduationCap size={16} className="text-sky-300" /> Find Internships</div>
            <div className="row"><Sparkles size={16} className="text-violet-300" /> Student Clone</div>
          </div>
          <div className="row mt-5">
            <Link className="btnPrimary" to="/student">
              Enter Student Mode <ArrowRight size={16} />
            </Link>
          </div>
        </TiltCard>

        <TiltCard className="card-job">
          <div className="row justify-between">
            <div className="row">
              <Briefcase size={18} className="icon-job" />
              <div className="text-lg font-extrabold tracking-tight">Job Mode</div>
            </div>
            <span className="pill">For professionals</span>
          </div>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            Find jobs, detect resume gaps, and upgrade your ATS performance with AI guidance.
          </p>
          <div className="mt-4 grid gap-2 text-sm text-[color:var(--text-muted)]">
            <div className="row"><Briefcase size={16} className="icon-job" /> Find Jobs</div>
            <div className="row"><Sparkles size={16} className="icon-job" /> Resume Gap Detection</div>
          </div>
          <div className="row mt-5">
            <Link className="btnGreen" to="/job">
              Enter Job Mode <ArrowRight size={16} />
            </Link>
          </div>
        </TiltCard>
      </div>
    </div>
  );
}

