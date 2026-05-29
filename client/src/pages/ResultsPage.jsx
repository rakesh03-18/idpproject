import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Briefcase, GraduationCap, Search, Sparkles, Trophy } from "lucide-react";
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
  internships: {
    title: "Internship Results",
    subtitle: "Roles tailored from your resume and location",
    icon: GraduationCap,
    backTo: "/student/internships",
    backLabel: "Back to search",
    listLabel: "internships",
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
