import { Link, NavLink } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { MouseGlow } from "./effects/MouseGlow.jsx";

export function Layout({ children }) {
  const isMac = useMemo(() => navigator.platform.toLowerCase().includes("mac"), []);
  const VALID_THEMES = [
    "orange-white",
    "cosmic-flame",
    "electric-mint",
    "rose-galaxy",
    "golden-prism",
    "plasma-violet",
    "ocean-dream",
  ];

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("nexora_theme");
    return VALID_THEMES.includes(saved) ? saved : "orange-white";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("nexora_theme", theme);
    window.dispatchEvent(new Event("nexora-theme"));
  }, [theme]);

  return (
    <>
      <MouseGlow />
      <div className="relative min-h-screen">
        <div className="blob left-[6%] top-[-5%] h-72 w-72 rounded-full" style={{ background: "var(--blob-1)" }} />
        <div className="blob right-[2%] top-[10%] h-80 w-80 rounded-full" style={{ background: "var(--blob-2)", animationDelay: "1.8s" }} />
        <div className="blob left-[20%] bottom-[-10%] h-96 w-96 rounded-full" style={{ background: "var(--blob-3)", animationDelay: "3.2s" }} />

        <header
          className="sticky top-0 z-10 border-b backdrop-blur-xl"
          style={{ borderColor: "var(--card-border)", background: "var(--nav-bg)" }}
        >
          <div className="mx-auto flex w-[min(1140px,calc(100%-32px))] items-center justify-between py-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="glass flex h-10 w-10 items-center justify-center rounded-2xl">
                <span className="text-sm font-black tracking-tight">NX</span>
              </div>
              <div className="leading-tight">
                <div className="text-sm font-bold tracking-tight">NEXORA AI</div>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Your AI-Powered Career Universe
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <select
                className="btn inline-flex"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                aria-label="Select website theme"
              >
                <option value="orange-white">Orange & White</option>
                <option value="cosmic-flame">Cosmic Flame</option>
                <option value="electric-mint">Electric Mint</option>
                <option value="rose-galaxy">Rose Galaxy</option>
                <option value="golden-prism">Golden Prism</option>
                <option value="plasma-violet">Plasma Violet</option>
                <option value="ocean-dream">Ocean Dream</option>
              </select>
              <NavLink className="btn hidden md:inline-flex" to="/features">
                AI Features
              </NavLink>
              <NavLink className="btn" to="/student">
                Student
              </NavLink>
              <NavLink
                className={({ isActive }) => (isActive ? "btnGreen" : "btn")}
                to="/job"
              >
                Jobs
              </NavLink>
              <NavLink className="btnCandy hidden md:inline-flex" to="/features">
                Get Started
              </NavLink>
            </div>
          </div>
        </header>

        <main id="main" className="mx-auto w-[min(1140px,calc(100%-32px))] py-8">
          <div className="subgrid">{children}</div>
          <div
            className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-6 text-xs"
            style={{ borderColor: "var(--card-border)", color: "var(--text-muted)" }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill">Server-side keys</span>
              <span className="pill">No fake buttons</span>
              <span className="pill">
                Stop dev server:{" "}
                <span className="font-mono" style={{ color: "var(--text-main)" }}>
                  {isMac ? "Cmd" : "Ctrl"}+C
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="pill">Vite + React</span>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

