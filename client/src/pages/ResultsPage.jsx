import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Briefcase, GraduationCap, Search, Sparkles, Trophy, MapPin, Wallet } from "lucide-react";
import { BackLink, ErrorBox, ResultsList } from "../components/UI.jsx";
import { loadResults } from "../lib/resultsStore.js";

const KIND_CONFIG = {
  hackathons: {
    title: "Hackathon Results",
    subtitle: "Opportunities matched to your search",
    icon: Trophy,
    backTo: "/student/hackathons",
    backLabel: "Back to search",
    listLabel: "hackathons",
  },
  roadmap: {
    title: "AI Career Operating System",
    subtitle: "Your simulated career path and readiness report",
    icon: Sparkles,
    backTo: "/student/roadmap",
    backLabel: "Back to setup",
    listLabel: "roadmap",
  },
  jobs: {
    title: "Job Match Results",
    subtitle: "Best matches from your resume profile",
    icon: Briefcase,
    backTo: "/job/match",
    backLabel: "Back to search",
    listLabel: "jobs",
    jobAccent: true,
  },
  gap: {
    title: "Resume Gap Analysis",
    subtitle: "ATS improvements and keyword guidance",
    icon: Sparkles,
    backTo: "/job/gap",
    backLabel: "Back to search",
    textOnly: true,
    jobAccent: true,
  },
  clone: {
    title: "Mentor Guidance",
    subtitle: "Your personalized learning plan",
    icon: Sparkles,
    backTo: "/student/clone",
    backLabel: "Back to search",
    textOnly: true,
  },
};

function MetaChip({ label, value }) {
  if (!value) return null;
  return (
    <span className="results-meta-chip">
      <b>{label}</b> {value}
    </span>
  );
}

export function ResultsPage({ kind }) {
  const navigate = useNavigate();
  const config = KIND_CONFIG[kind];
  const data = loadResults(kind);

  useEffect(() => {
    if (!data && config) {
      navigate(config.backTo, { replace: true });
    }
  }, [data, config, navigate]);

  if (!config || !data) return null;

  if (kind === "jobs") {
    const jobs = data.jobs || [];
    const internships = data.internships || [];
    const resume = data.resume || {};
    const debug = data.debug || {};

    return (
      <div className="results-page">
        <div className="results-hero results-hero-job">
          <div className="row justify-between gap-3 flex-wrap">
            <div className="row">
              <div className="results-hero-icon">
                <Briefcase size={22} className="icon-job" />
              </div>
              <div>
                <h2 className="results-hero-title">AI Job Detector Hub</h2>
                <p className="results-hero-sub">Automatically matched from your resume and location</p>
              </div>
            </div>
            <Link className="btnGreen" to="/job/match">
              <Search size={16} /> Match new resume
            </Link>
          </div>
        </div>

        {/* Resume Profile Info Card */}
        <div className="card mt-6" style={{ background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
          <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8, color: "var(--color-green, #10b981)" }}>
            <Sparkles size={18} /> Resume Profile Extracted
          </h3>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <b style={{ color: "var(--text-muted)" }}>Name:</b> <span style={{ color: "var(--text-main)", fontWeight: "600" }}>{resume.name || "N/A"}</span>
            </div>
            <div>
              <b style={{ color: "var(--text-muted)" }}>Experience Level:</b> <span style={{ color: "var(--text-main)", fontWeight: "600" }}>{resume.experienceLevel || "N/A"}</span>
            </div>
            <div>
              <b style={{ color: "var(--text-muted)" }}>Career Domain:</b> <span style={{ color: "var(--text-main)", fontWeight: "600" }}>{resume.careerDomain || "N/A"}</span>
            </div>
          </div>
          <div className="mt-3 text-sm">
            <b style={{ color: "var(--text-muted)" }}>Suggested Search Roles:</b>{" "}
            {Array.isArray(resume.suggestedRoles) && resume.suggestedRoles.length > 0 ? (
              resume.suggestedRoles.map((r, i) => (
                <span key={i} className="pill" style={{ marginRight: 6 }}>{r}</span>
              ))
            ) : "N/A"}
          </div>
          <div className="mt-3 text-sm">
            <b style={{ color: "var(--text-muted)" }}>Merged Skills:</b>{" "}
            <div className="flex flex-wrap gap-1 mt-1">
              {Array.isArray(resume.skills) && resume.skills.length > 0 ? (
                resume.skills.map((s, i) => (
                  <span key={i} className="pill text-xs" style={{ background: "rgba(255, 255, 255, 0.05)" }}>{s}</span>
                ))
              ) : "N/A"}
            </div>
          </div>
        </div>

        {/* Results Columns */}
        <div className="grid md:grid-cols-2 gap-6 mt-6">
          {/* Top 10 Jobs Column */}
          <div className="results-panel">
            <div className="results-panel-head" style={{ borderBottom: "2px solid var(--color-green, #10b981)" }}>
              <Briefcase size={18} style={{ color: "var(--color-green, #10b981)" }} />
              Top 10 Jobs
            </div>
            <div className="mt-3 grid gap-4">
              {jobs.length === 0 ? (
                <div className="contentBox" style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No matching jobs found in selected location.
                </div>
              ) : (
                jobs.map((job, idx) => (
                  <div key={idx} className="resultItem" style={{ borderLeft: "4px solid var(--color-green, #10b981)", position: "relative" }}>
                    <div style={{ position: "absolute", top: 12, right: 12, display: "flex", gap: 6, alignItems: "center" }}>
                      <span className="pill" style={{ background: "rgba(16, 185, 129, 0.15)", color: "#10b981", fontWeight: "bold" }}>
                        {job.matchScore}% Fit
                      </span>
                    </div>
                    <h4 style={{ margin: "0 0 4px 0", fontSize: 16, fontWeight: "700", color: "var(--text-main)", maxWidth: "80%" }}>{job.title}</h4>
                    <div className="text-xs text-[color:var(--text-muted)] font-semibold">{job.company}</div>
                    
                    <div className="mt-3 grid gap-1 text-xs text-[color:var(--text-muted)]">
                      <div className="row gap-1"><MapPin size={12} /> {job.location}</div>
                      {job.salary && <div className="row gap-1"><Wallet size={12} /> {job.salary}</div>}
                    </div>

                    {/* Missing Skills */}
                    <div className="mt-3">
                      <div className="text-xs font-bold text-amber-400" style={{ marginBottom: 4 }}>Missing Skills:</div>
                      {Array.isArray(job.missingSkills) && job.missingSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {job.missingSkills.map((sk, i) => (
                            <span key={i} className="pill text-xs" style={{ background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}>{sk}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-green-400">None! Ready to apply.</span>
                      )}
                    </div>

                    <div className="row mt-4">
                      {job.applyLink ? (
                        <a className="btnGreen w-full text-center" href={job.applyLink} target="_blank" rel="noreferrer">
                          Apply Now
                        </a>
                      ) : (
                        <span className="pill">No apply link</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top 10 Internships Column */}
          <div className="results-panel">
            <div className="results-panel-head" style={{ borderBottom: "2px solid var(--color-primary, #6366f1)" }}>
              <GraduationCap size={18} style={{ color: "var(--color-primary, #6366f1)" }} />
              Top 10 Internships
            </div>
            <div className="mt-3 grid gap-4">
              {internships.length === 0 ? (
                <div className="contentBox" style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No matching jobs found in selected location.
                </div>
              ) : (
                internships.map((intern, idx) => (
                  <div key={idx} className="resultItem" style={{ borderLeft: "4px solid var(--color-primary, #6366f1)", position: "relative" }}>
                    <div style={{ position: "absolute", top: 12, right: 12, display: "flex", gap: 6, alignItems: "center" }}>
                      <span className="pill" style={{ background: "rgba(99, 102, 241, 0.15)", color: "#6366f1", fontWeight: "bold" }}>
                        {intern.matchScore}% Fit
                      </span>
                    </div>
                    <h4 style={{ margin: "0 0 4px 0", fontSize: 16, fontWeight: "700", color: "var(--text-main)", maxWidth: "80%" }}>{intern.title}</h4>
                    <div className="text-xs text-[color:var(--text-muted)] font-semibold">{intern.company}</div>
                    
                    <div className="mt-3 grid gap-1 text-xs text-[color:var(--text-muted)]">
                      <div className="row gap-1"><MapPin size={12} /> {intern.location}</div>
                      {intern.salary && <div className="row gap-1"><Wallet size={12} /> {intern.salary}</div>}
                    </div>

                    {/* Missing Skills */}
                    <div className="mt-3">
                      <div className="text-xs font-bold text-amber-400" style={{ marginBottom: 4 }}>Missing Skills:</div>
                      {Array.isArray(intern.missingSkills) && intern.missingSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {intern.missingSkills.map((sk, i) => (
                            <span key={i} className="pill text-xs" style={{ background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}>{sk}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-green-400">None! Ready to apply.</span>
                      )}
                    </div>

                    <div className="row mt-4">
                      {intern.applyLink ? (
                        <a className="btnPrimary w-full text-center" href={intern.applyLink} target="_blank" rel="noreferrer">
                          Apply Now
                        </a>
                      ) : (
                        <span className="pill">No apply link</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Debugging Console Panel */}
        <div className="card mt-6" style={{ background: "#0a0c10", border: "1px solid #1f242e", padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, borderBottom: "1px solid #1f242e", paddingBottom: 8, color: "#9ca3af", fontSize: 13, fontWeight: "bold" }}>
            <span style={{ color: "#ef4444" }}>●</span>
            <span style={{ color: "#fbbf24" }}>●</span>
            <span style={{ color: "#34d399" }}>●</span>
            <span style={{ marginLeft: 8, fontFamily: "monospace" }}>job-detector-logs.sh</span>
          </div>
          <div style={{ fontFamily: "monospace", color: "#38bdf8", fontSize: 13, lineHeight: 1.6, marginTop: 12 }}>
            <div><span style={{ color: "#4b5563" }}>$</span> cat extracted_skills.log</div>
            <div style={{ color: "#a7f3d0", paddingLeft: 12 }}>{JSON.stringify(debug.extractedSkills || [])}</div>
            
            <div className="mt-3"><span style={{ color: "#4b5563" }}>$</span> cat detected_roles.log</div>
            <div style={{ color: "#fef08a", paddingLeft: 12 }}>{JSON.stringify(debug.detectedRoles || [])}</div>
            
            <div className="mt-3"><span style={{ color: "#4b5563" }}>$</span> cat location_used.log</div>
            <div style={{ color: "#e9d5ff", paddingLeft: 12 }}>"{debug.locationUsed || "Bengaluru India"}"</div>
            
            <div className="mt-3"><span style={{ color: "#4b5563" }}>$</span> cat provider_search_metrics.log</div>
            <div style={{ paddingLeft: 12 }}>
              <div>Jobs Retrieved (raw count): <span style={{ color: "#f87171" }}>{debug.jobsRetrieved ?? 0}</span></div>
              <div>Internships Retrieved (raw count): <span style={{ color: "#f87171" }}>{debug.internshipsRetrieved ?? 0}</span></div>
              <div>Jobs After Filtering (preferred location + remote): <span style={{ color: "#4ade80", fontWeight: "bold" }}>{debug.jobsAfterFiltering ?? 0}</span></div>
              <div>Internships After Filtering (preferred location + remote): <span style={{ color: "#4ade80", fontWeight: "bold" }}>{debug.internshipsAfterFiltering ?? 0}</span></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "roadmap") {
    const report = data.report || {};
    const meta = data.meta || {};
    
    // Extracted parts of the report JSON
    const readiness = report.readiness || { current: 0, target: 100, confidence: 50, skillStrength: 50 };
    const dependencyGraph = report.dependencyGraph || { root: meta.skill, children: [] };
    const gapAnalysis = report.gapAnalysis || { have: [], missing: [] };
    const marketDemand = report.marketDemand || { demand: "Medium", growth: "10%", competition: "Medium", hiringTrend: "Stable", futureDemand: "Medium" };
    const salaryForecast = report.salaryForecast || { beginner: "N/A", intermediate: "N/A", advanced: "N/A", expectedRange: "N/A" };
    const careerSimulation = report.careerSimulation || [];
    const failurePrediction = report.failurePrediction || [];
    const projects = report.projects || [];
    const hackathons = report.hackathons || { beginner: [], intermediate: [], advanced: [], strategy: "", team: "", ideas: [] };
    const interviewPrep = report.interviewPrep || { topQuestions: [], codingQuestions: [], hrQuestions: [], systemDesign: [] };
    const resources = report.resources || { youtube: [], courses: [], docs: [], books: [], practice: [] };
    const multiAgent = report.multiAgentInsights || {};
    const roadmap = report.roadmap || { monthly: [], weekly: [], daily: [] };

    return (
      <div className="results-page">
        {/* Hero Header */}
        <div className="results-hero">
          <div className="row justify-between gap-3 flex-wrap">
            <div className="row">
              <div className="results-hero-icon" style={{ background: "rgba(99, 102, 241, 0.15)", color: "#6366f1" }}>
                <Sparkles size={22} className="icon-job" />
              </div>
              <div>
                <h2 className="results-hero-title">AI Career Operating System</h2>
                <p className="results-hero-sub">Flagship Career Architect Report: {meta.skill} &rarr; {meta.targetRole}</p>
              </div>
            </div>
            <Link className="btnPrimary" to="/student/roadmap">
              <Search size={16} /> New simulation
            </Link>
          </div>
        </div>

        {/* Back Link */}
        <BackLink to="/student/roadmap" label="Back to setup" />

        {/* SECTION 1: CAREER READINESS SCORE & SECTION 4: MARKET DEMAND */}
        <div className="grid2 mt-6">
          <div className="card">
            <h3 style={{ margin: 0, color: "var(--color-green, #10b981)", display: "flex", alignItems: "center", gap: 8 }}>
              <Sparkles size={18} /> Career Readiness Score
            </h3>
            <p className="text-sm text-[color:var(--text-muted)] mt-1">Simulated metrics comparing your profile vs target industry expectations.</p>
            
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 36, fontWeight: "800", color: "var(--color-green, #10b981)" }}>{readiness.current}%</div>
                <div className="text-xs text-[color:var(--text-muted)] font-semibold mt-1">Current Readiness</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 36, fontWeight: "800", color: "var(--color-primary, #6366f1)" }}>{readiness.target}%</div>
                <div className="text-xs text-[color:var(--text-muted)] font-semibold mt-1">Target Readiness</div>
              </div>
            </div>

            <div className="mt-4">
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: "bold" }}>
                <span>Skill Strength</span>
                <span>{readiness.skillStrength}%</span>
              </div>
              <div style={{ height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 3, marginTop: 4, overflow: "hidden" }}>
                <div style={{ width: `${readiness.skillStrength}%`, height: "100%", background: "var(--color-green, #10b981)" }}></div>
              </div>
            </div>

            <div className="mt-3">
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: "bold" }}>
                <span>Confidence Rating</span>
                <span>{readiness.confidence}%</span>
              </div>
              <div style={{ height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 3, marginTop: 4, overflow: "hidden" }}>
                <div style={{ width: `${readiness.confidence}%`, height: "100%", background: "var(--color-primary, #6366f1)" }}></div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ margin: 0, color: "var(--color-primary, #6366f1)", display: "flex", alignItems: "center", gap: 8 }}>
              <Trophy size={18} className="text-amber-300" /> Market Demand Analysis
            </h3>
            <p className="text-sm text-[color:var(--text-muted)] mt-1">Hiring indicators and future forecast for {meta.targetRole} roles.</p>
            
            <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
              <div className="surface-panel p-2">
                <div className="text-[color:var(--text-muted)] text-xs">Industry Demand</div>
                <div className="font-bold text-base text-sky-300 mt-0.5">{marketDemand.demand}</div>
              </div>
              <div className="surface-panel p-2">
                <div className="text-[color:var(--text-muted)] text-xs">Market Growth</div>
                <div className="font-bold text-base text-emerald-300 mt-0.5">{marketDemand.growth}</div>
              </div>
              <div className="surface-panel p-2">
                <div className="text-[color:var(--text-muted)] text-xs">Competition Level</div>
                <div className="font-bold text-base text-amber-300 mt-0.5">{marketDemand.competition}</div>
              </div>
              <div className="surface-panel p-2">
                <div className="text-[color:var(--text-muted)] text-xs">Future Outlook</div>
                <div className="font-bold text-base text-violet-300 mt-0.5">{marketDemand.futureDemand}</div>
              </div>
            </div>
            <div className="mt-3 text-xs text-[color:var(--text-muted)]">
              <b style={{ color: "var(--text-main)" }}>Hiring Trend:</b> {marketDemand.hiringTrend}
            </div>
          </div>
        </div>

        {/* Gaps, Salary and Failure Prediction */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="card">
            <h3 style={{ margin: 0, color: "var(--color-orange, #ff5f00)", fontSize: 16 }}>Skill Gap Analysis</h3>
            <div className="mt-3">
              <div className="text-xs font-bold text-green-400 mb-1.5">✓ You Have:</div>
              {gapAnalysis.have && gapAnalysis.have.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {gapAnalysis.have.map((s, i) => (
                    <span key={i} className="pill text-xs" style={{ background: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}>{s}</span>
                  ))}
                </div>
              ) : <div className="text-xs text-[color:var(--text-muted)]">No skills logged in profile.</div>}
            </div>
            <div className="mt-4">
              <div className="text-xs font-bold text-amber-400 mb-1.5">✗ Missing (Skill Gap):</div>
              {gapAnalysis.missing && gapAnalysis.missing.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {gapAnalysis.missing.map((s, i) => (
                    <span key={i} className="pill text-xs" style={{ background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}>{s}</span>
                  ))}
                </div>
              ) : <div className="text-xs text-green-400">None! You possess all required skills.</div>}
            </div>
          </div>

          <div className="card">
            <h3 style={{ margin: 0, color: "var(--color-green, #10b981)", fontSize: 16 }}>Salary Forecast (India)</h3>
            <p className="text-xs text-[color:var(--text-muted)] mt-1">Average annual salary estimates for {meta.skill} roles.</p>
            <div className="mt-3 grid gap-2 text-xs">
              <div className="row justify-between p-1.5 surface-panel">
                <span>Beginner Level:</span>
                <span className="font-bold text-green-300">{salaryForecast.beginner}</span>
              </div>
              <div className="row justify-between p-1.5 surface-panel">
                <span>Intermediate Level:</span>
                <span className="font-bold text-sky-300">{salaryForecast.intermediate}</span>
              </div>
              <div className="row justify-between p-1.5 surface-panel">
                <span>Advanced Level:</span>
                <span className="font-bold text-violet-300">{salaryForecast.advanced}</span>
              </div>
              <div className="row justify-between p-1.5 surface-panel" style={{ borderLeft: "3px solid var(--color-green, #10b981)" }}>
                <span>Expected Range:</span>
                <span className="font-bold text-emerald-400">{salaryForecast.expectedRange}</span>
              </div>
            </div>
          </div>

          <div className="card" style={{ borderColor: "rgba(239, 68, 68, 0.2)" }}>
            <h3 style={{ margin: 0, color: "#ef4444", fontSize: 16, display: "flex", alignItems: "center", gap: 6 }}>
              <span>⚠️</span> Failure Prediction
            </h3>
            <p className="text-xs text-[color:var(--text-muted)] mt-1">Core areas where learners lose velocity and fail.</p>
            <div className="mt-3 grid gap-2">
              {failurePrediction && failurePrediction.length > 0 ? (
                failurePrediction.map((f, i) => (
                  <div key={i} className="p-2 text-xs" style={{ background: "rgba(239, 68, 68, 0.05)", borderRadius: 8, border: "1px solid rgba(239, 68, 68, 0.08)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", color: "var(--text-main)" }}>
                      <span>{f.topic}</span>
                      <span style={{ color: "#ef4444" }}>{f.probability} Fail Rate</span>
                    </div>
                    <div className="text-[color:var(--text-muted)] mt-1"><b>Why:</b> {f.why}</div>
                    <div style={{ color: "#34d399", marginTop: 4 }}><b>Recovery Plan:</b> {f.recovery}</div>
                  </div>
                ))
              ) : <div className="text-xs text-green-400">Low failure risks simulated!</div>}
            </div>
          </div>
        </div>

        {/* Dependency Tree */}
        <div className="card mt-6">
          <h3 style={{ margin: 0, color: "var(--color-primary, #6366f1)" }}>Skill Dependency Tree</h3>
          <p className="text-sm text-[color:var(--text-muted)] mt-1">Roadmap nodes outlining prerequisites and hierarchical dependencies.</p>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
            <div className="surface-panel p-3" style={{ borderLeft: "4px solid var(--color-primary, #6366f1)" }}>
              <div style={{ fontWeight: "bold", color: "var(--text-main)" }}>Root Focus</div>
              <div style={{ fontSize: 16, fontWeight: "800", color: "#6366f1", marginTop: 4 }}>{dependencyGraph.root}</div>
            </div>
            {dependencyGraph.children && dependencyGraph.children.map((node, i) => (
              <div key={i} className="surface-panel p-3">
                <div style={{ fontWeight: "bold", color: "#818cf8" }}>├── {node.name}</div>
                {node.children && node.children.length > 0 && (
                  <div className="mt-2 pl-4 text-xs text-[color:var(--text-muted)] grid gap-1">
                    {node.children.map((sub, j) => (
                      <div key={j}>&bull; {sub.name}</div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Milestone Timeline */}
        <div className="card mt-6">
          <h3 style={{ margin: 0, color: "var(--color-green, #10b981)" }}>Career Milestones Timeline</h3>
          <p className="text-sm text-[color:var(--text-muted)] mt-1">Month-by-month readiness forecast simulation.</p>
          <div className="mt-5 relative pl-6 border-l-2 border-[color:var(--border-strong)]" style={{ marginLeft: 12 }}>
            {careerSimulation && careerSimulation.map((sim, i) => (
              <div key={i} className="mb-5 relative">
                <div style={{ position: "absolute", left: -31, top: 4, width: 10, height: 10, borderRadius: "50%", background: "var(--color-green, #10b981)" }}></div>
                <div className="text-xs font-bold text-green-400">{sim.time} &bull; {sim.readiness}</div>
                <div style={{ fontSize: 14, fontWeight: "bold", color: "var(--text-main)", marginTop: 2 }}>{sim.milestone}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Project Strategy */}
        <div className="card mt-6">
          <h3 style={{ margin: 0, color: "var(--color-primary, #6366f1)" }}>Project Portfolio Strategy</h3>
          <p className="text-sm text-[color:var(--text-muted)] mt-1">5 Tailored projects to maximize resume and portfolio impact.</p>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-4">
            {projects && projects.map((proj, i) => (
              <div key={i} className="surface-panel p-3" style={{ background: "rgba(255,255,255,0.015)", minHeight: "260px" }}>
                <span className="pill text-xs" style={{ background: "rgba(99, 102, 241, 0.15)", color: "#6366f1" }}>{proj.difficulty}</span>
                <h4 style={{ margin: "8px 0 4px 0", fontSize: 13, fontWeight: "bold", color: "var(--text-main)" }}>{proj.name}</h4>
                <div className="text-[11px] text-[color:var(--text-muted)] mt-1"><b>Stack:</b> {proj.techStack}</div>
                <div className="text-[11px] text-[color:var(--text-muted)] mt-1"><b>Arch:</b> {proj.architecture}</div>
                <div className="text-[11px] text-[color:var(--text-muted)] mt-2"><b>Features:</b></div>
                <ul className="pl-3 text-[11px] text-[color:var(--text-muted)] list-disc">
                  {proj.features && proj.features.slice(0, 3).map((f, j) => <li key={j}>{f}</li>)}
                </ul>
                <div className="text-[11px] text-amber-400 mt-2"><b>Impact:</b> {proj.recruiterImpact}</div>
                <pre style={{ margin: "8px 0 0 0", padding: 6, background: "#0a0c10", borderRadius: 4, color: "#34d399", fontSize: 9, fontFamily: "monospace", overflow: "auto", maxHeight: 80 }}>{proj.folderStructure}</pre>
              </div>
            ))}
          </div>
        </div>

        {/* Hackathon and Interview Prep */}
        <div className="grid2 mt-6">
          <div className="card">
            <h3 style={{ margin: 0, color: "var(--color-primary, #6366f1)" }}>Hackathon Competitions</h3>
            <p className="text-xs text-[color:var(--text-muted)] mt-1">Target events to build credentials and network.</p>
            <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
              <div className="surface-panel p-2">
                <div className="font-bold text-amber-300">Beginner</div>
                <div className="mt-1 text-[color:var(--text-muted)]">{hackathons.beginner?.join(", ") || "None"}</div>
              </div>
              <div className="surface-panel p-2">
                <div className="font-bold text-sky-300">Intermediate</div>
                <div className="mt-1 text-[color:var(--text-muted)]">{hackathons.intermediate?.join(", ") || "None"}</div>
              </div>
              <div className="surface-panel p-2">
                <div className="font-bold text-violet-300">Advanced</div>
                <div className="mt-1 text-[color:var(--text-muted)]">{hackathons.advanced?.join(", ") || "None"}</div>
              </div>
            </div>
            <div className="mt-4 text-xs text-[color:var(--text-muted)]">
              <div className="mb-2"><b>Strategy:</b> {hackathons.strategy}</div>
              <div><b>Team Structure:</b> {hackathons.team}</div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ margin: 0, color: "var(--color-green, #10b981)" }}>Interview Preparation Engine</h3>
            <p className="text-xs text-[color:var(--text-muted)] mt-1">Core interview questions aligned to target roles.</p>
            <div className="mt-3 text-xs grid gap-3 max-h-[220px] overflow-y-auto">
              <div>
                <b style={{ color: "var(--color-green, #10b981)" }}>Coding Challenges:</b>
                <div className="text-[color:var(--text-muted)] pl-2">{interviewPrep.codingQuestions?.map((q, idx) => <div key={idx}>&bull; {q}</div>)}</div>
              </div>
              <div>
                <b style={{ color: "var(--color-primary, #6366f1)" }}>System Design:</b>
                <div className="text-[color:var(--text-muted)] pl-2">{interviewPrep.systemDesign?.map((q, idx) => <div key={idx}>&bull; {q}</div>)}</div>
              </div>
              <div>
                <b style={{ color: "var(--color-orange, #ff5f00)" }}>Top Tech Questions:</b>
                <div className="text-[color:var(--text-muted)] pl-2">{interviewPrep.topQuestions?.map((q, idx) => <div key={idx}>&bull; {q}</div>)}</div>
              </div>
              <div>
                <b style={{ color: "var(--text-main)" }}>HR Situational:</b>
                <div className="text-[color:var(--text-muted)] pl-2">{interviewPrep.hrQuestions?.map((q, idx) => <div key={idx}>&bull; {q}</div>)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* council */}
        <div className="card mt-6" style={{ background: "rgba(255, 255, 255, 0.015)" }}>
          <h3 style={{ margin: 0, color: "var(--color-green, #10b981)", display: "flex", alignItems: "center", gap: 6 }}>
            <span>🤖</span> Multi-Agent Council
          </h3>
          <p className="text-sm text-[color:var(--text-muted)] mt-1">Specialist agent recommendations for your path.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-xs">
            <div className="surface-panel p-3" style={{ borderLeft: "3px solid var(--color-primary, #6366f1)" }}>
              <div style={{ fontWeight: "bold", color: "#818cf8" }}>Roadmap Agent</div>
              <p className="text-[color:var(--text-muted)] mt-1">{multiAgent.roadmapAgent}</p>
            </div>
            <div className="surface-panel p-3" style={{ borderLeft: "3px solid var(--color-green, #10b981)" }}>
              <div style={{ fontWeight: "bold", color: "#34d399" }}>Project Agent</div>
              <p className="text-[color:var(--text-muted)] mt-1">{multiAgent.projectAgent}</p>
            </div>
            <div className="surface-panel p-3" style={{ borderLeft: "3px solid var(--color-orange, #ff5f00)" }}>
              <div style={{ fontWeight: "bold", color: "#f97316" }}>Interview Agent</div>
              <p className="text-[color:var(--text-muted)] mt-1">{multiAgent.interviewAgent}</p>
            </div>
            <div className="surface-panel p-3" style={{ borderLeft: "3px solid var(--text-main)" }}>
              <div style={{ fontWeight: "bold", color: "var(--text-main)" }}>Career Agent</div>
              <p className="text-[color:var(--text-muted)] mt-1">{multiAgent.careerAgent}</p>
            </div>
            <div className="surface-panel p-3" style={{ borderLeft: "3px solid #38bdf8" }}>
              <div style={{ fontWeight: "bold", color: "#38bdf8" }}>Research Agent</div>
              <p className="text-[color:var(--text-muted)] mt-1">{multiAgent.researchAgent}</p>
            </div>
            <div className="surface-panel p-3" style={{ borderLeft: "3px solid #fbbf24" }}>
              <div style={{ fontWeight: "bold", color: "#fbbf24" }}>Hackathon Agent</div>
              <p className="text-[color:var(--text-muted)] mt-1">{multiAgent.hackathonAgent}</p>
            </div>
          </div>
        </div>

        {/* resources */}
        <div className="card mt-6">
          <h3 style={{ margin: 0, color: "var(--text-main)" }}>Resource Engine</h3>
          <p className="text-sm text-[color:var(--text-muted)] mt-1">Curated links and books for high quality learning.</p>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-4 text-xs">
            <div className="surface-panel p-2">
              <div className="font-bold text-red-400">YouTube Playlists</div>
              <div className="mt-1 text-[color:var(--text-muted)]">{resources.youtube?.map((y, idx) => <div key={idx}>&bull; {y}</div>)}</div>
            </div>
            <div className="surface-panel p-2">
              <div className="font-bold text-sky-400">Online Courses</div>
              <div className="mt-1 text-[color:var(--text-muted)]">{resources.courses?.map((c, idx) => <div key={idx}>&bull; {c}</div>)}</div>
            </div>
            <div className="surface-panel p-2">
              <div className="font-bold text-green-400">Documentation</div>
              <div className="mt-1 text-[color:var(--text-muted)]">{resources.docs?.map((d, idx) => <div key={idx}>&bull; {d}</div>)}</div>
            </div>
            <div className="surface-panel p-2">
              <div className="font-bold text-amber-400">Recommended Books</div>
              <div className="mt-1 text-[color:var(--text-muted)]">{resources.books?.map((b, idx) => <div key={idx}>&bull; {b}</div>)}</div>
            </div>
            <div className="surface-panel p-2">
              <div className="font-bold text-violet-400">Practice Platforms</div>
              <div className="mt-1 text-[color:var(--text-muted)]">{resources.practice?.map((p, idx) => <div key={idx}>&bull; {p}</div>)}</div>
            </div>
          </div>
        </div>

        {/* final roadmap */}
        <div className="card mt-6" style={{ background: "rgba(99, 102, 241, 0.02)", borderColor: "rgba(99, 102, 241, 0.15)" }}>
          <h3 style={{ margin: 0, color: "var(--color-primary, #6366f1)", fontSize: 20, display: "flex", alignItems: "center", gap: 8 }}>
            <Sparkles size={20} /> Deep Learning Roadmap
          </h3>
          <p className="text-sm text-[color:var(--text-muted)] mt-1">Extremely structured monthly, weekly, and daily learning breakdown.</p>
          
          <div className="mt-5">
            <h4 style={{ margin: 0, fontSize: 14, color: "var(--text-main)", borderBottom: "1px dashed rgba(255,255,255,0.08)", paddingBottom: 6 }}>Monthly Milestone Goals</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
              {roadmap.monthly && roadmap.monthly.map((m, idx) => (
                <div key={idx} className="surface-panel p-3">
                  <div className="font-bold" style={{ color: "var(--color-primary, #6366f1)" }}>{m.month}</div>
                  <div className="text-xs text-[color:var(--text-muted)] mt-1"><b>Topics:</b> {m.topics?.join(", ")}</div>
                  <div className="text-xs text-[color:var(--text-muted)] mt-1"><b>Projects:</b> {m.projects?.join(", ")}</div>
                  <div className="text-xs text-green-400 mt-1"><b>Interview Prep:</b> {m.interviewPrep}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h4 style={{ margin: 0, fontSize: 14, color: "var(--text-main)", borderBottom: "1px dashed rgba(255,255,255,0.08)", paddingBottom: 6 }}>Weekly Tasks Breakdown</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-3">
              {roadmap.weekly && roadmap.weekly.map((w, idx) => (
                <div key={idx} className="surface-panel p-3 text-xs">
                  <div className="font-bold text-sky-300">{w.week}</div>
                  <ul className="pl-4 text-[color:var(--text-muted)] mt-1 list-disc">
                    {w.tasks?.map((t, idx2) => <li key={idx2}>{t}</li>)}
                  </ul>
                  <div className="text-emerald-400 mt-2"><b>Practice:</b> {w.practice}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h4 style={{ margin: 0, fontSize: 14, color: "var(--text-main)", borderBottom: "1px dashed rgba(255,255,255,0.08)", paddingBottom: 6 }}>Daily Task Schedule</h4>
            <div className="grid grid-cols-1 md:grid-cols-6 gap-3 mt-3">
              {roadmap.daily && roadmap.daily.slice(0, 18).map((d, idx) => (
                <div key={idx} className="surface-panel p-2.5 text-xs">
                  <div className="font-bold text-violet-300">{d.day}</div>
                  <ul className="pl-3 text-[color:var(--text-muted)] mt-1 list-disc" style={{ paddingLeft: 10 }}>
                    {d.tasks?.map((t, idx2) => <li key={idx2}>{t}</li>)}
                  </ul>
                  <div className="text-green-400 mt-2" style={{ fontSize: 10 }}><b>Milestone:</b> {d.milestone}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const Icon = config.icon;
  const items = data.items || [];
  const count = config.textOnly ? (data.content ? 1 : 0) : items.length;
  const searchBtnClass = config.jobAccent ? "btnGreen" : "btnPrimary";

  return (
    <div className="results-page">
      <div className={`results-hero ${config.jobAccent ? "results-hero-job" : ""}`}>
        <div className="row justify-between gap-3 flex-wrap">
          <div className="row">
            <div className="results-hero-icon">
              <Icon size={22} className="icon-job" />
            </div>
            <div>
              <h2 className="results-hero-title">{config.title}</h2>
              <p className="results-hero-sub">{config.subtitle}</p>
            </div>
          </div>
          <span className="results-count-pill">
            {config.textOnly ? "Report ready" : `${count} ${config.listLabel} found`}
          </span>
        </div>

        {data.meta ? (
          <div className="results-meta-row mt-4">
            <MetaChip label="Location" value={data.meta.location} />
            <MetaChip label="Keyword" value={data.meta.keyword} />
            <MetaChip label="Focus" value={data.meta.focus} />
            <MetaChip label="Query" value={data.meta.query} />
            <MetaChip label="Role" value={data.meta.targetRole} />
            <MetaChip label="Topic" value={data.meta.learningTopic} />
            <MetaChip label="Time" value={data.meta.timeAvailable} />
            <MetaChip label="Goal" value={data.meta.goal} />
          </div>
        ) : null}
      </div>

      <BackLink to={config.backTo} label={config.backLabel} />

      <div className="row mt-4 gap-2 flex-wrap">
        <Link className={searchBtnClass} to={config.backTo}>
          <Search size={16} /> New search
        </Link>
      </div>

      {data.error ? <ErrorBox message={data.error} /> : null}

      {data.insightsRaw ? (
        <div className="results-panel mt-5">
          <div className="results-panel-head">
            <Sparkles size={16} className="icon-job" />
            Resume insights
          </div>
          <div className="contentBox">{data.insightsRaw}</div>
        </div>
      ) : null}

      {data.resumePreview ? (
        <div className="results-panel mt-5">
          <div className="results-panel-head">Resume preview</div>
          <div className="contentBox">
            {data.resumePreview}
            {data.resumeTruncated ? "\n\n... (truncated)" : ""}
          </div>
        </div>
      ) : null}

      {config.textOnly ? (
        data.content ? (
          <div className="results-panel mt-5">
            <div className="contentBox results-report">{data.content}</div>
          </div>
        ) : (
          <div className="contentBox mt-5">No analysis content available.</div>
        )
      ) : (
        <div className="results-panel mt-5">
          <div className="results-panel-head">
            <Icon size={16} className="icon-job" />
            {count ? `Showing ${count} results` : "No matches"}
          </div>
          <ResultsList
            items={items}
            emptyLabel={`No ${config.listLabel} found. Try a different location or keyword.`}
          />
        </div>
      )}
    </div>
  );
}
