import { Link } from "react-router-dom";
import { Building2, Calendar, Clock, MapPin, Sparkles, Wallet } from "lucide-react";

export function Card({ title, desc, children, badge }) {
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2 style={{ margin: 0 }}>{title}</h2>
        {badge ? <span className="pill">{badge}</span> : null}
      </div>
      {desc ? <p>{desc}</p> : null}
      {children}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div style={{ marginTop: 12 }}>
      <div className="label">{label}</div>
      {children}
    </div>
  );
}

export function ErrorBox({ message }) {
  if (!message) return null;
  return <div className="error">{message}</div>;
}

function DetailRow({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="detail-row">
      <Icon size={14} className="mt-0.5 shrink-0" style={{ color: "var(--icon-accent, #ff5f00)" }} />
      <span>
        <b style={{ color: "var(--text-main)" }}>{label}:</b> {value}
      </span>
    </div>
  );
}

export function ResultsList({ items, emptyLabel }) {
  if (!items) return null;
  if (items.length === 0) return <div className="contentBox">{emptyLabel ?? "No results."}</div>;
  return (
    <div className="results">
      {items.map((x, idx) => (
        <div className="resultItem" key={`${x.title}-${x.company}-${idx}`}>
          <div className="row justify-between gap-2">
            <strong className="text-base">{x.title || "Untitled"}</strong>
            {x.source ? <span className="pill">{x.source}</span> : null}
          </div>

          <div className="mt-2 grid gap-1.5">
            <DetailRow icon={Building2} label="Company" value={x.company} />
            <DetailRow icon={MapPin} label="City" value={x.city} />
            <DetailRow icon={MapPin} label="Country" value={x.country} />
            <DetailRow icon={MapPin} label="Location" value={x.location} />
            <DetailRow icon={Calendar} label="Posted on" value={x.postedDate} />
            <DetailRow icon={Clock} label="Apply by" value={x.applyBy} />
            <DetailRow
              icon={Clock}
              label="Estimated last date"
              value={!x.applyBy ? x.estimatedApplyBy : null}
            />
            <DetailRow icon={Wallet} label="Salary" value={x.salary} />
            {x.employmentType ? (
              <DetailRow icon={Sparkles} label="Type" value={x.employmentType} />
            ) : null}
            {x.remote === true ? (
              <DetailRow icon={MapPin} label="Mode" value="Remote friendly" />
            ) : null}
          </div>

          {x.insight ? (
            <div className="insight-box">
              <div
                className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide"
                style={{ color: "var(--icon-accent, #ff5f00)" }}
              >
                <Sparkles size={12} /> Quick insight
              </div>
              {x.insight}
            </div>
          ) : null}

          <div className="row mt-4">
            {x.applyLink ? (
              <a className="btnPrimary" href={x.applyLink} target="_blank" rel="noreferrer">
                Open registration / apply link
              </a>
            ) : (
              <span className="pill">No apply link from source</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function BackLink({ to, label }) {
  return (
    <div style={{ marginTop: 6 }}>
      <Link className="btnGhost" to={to}>
        ← {label}
      </Link>
    </div>
  );
}
