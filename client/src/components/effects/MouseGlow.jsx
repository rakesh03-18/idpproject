import { useEffect, useRef } from "react";

export function MouseGlow() {
  const raf = useRef(0);

  useEffect(() => {
    const el = document.documentElement;
    function onMove(e) {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        el.style.setProperty("--mx", `${e.clientX}px`);
        el.style.setProperty("--my", `${e.clientY}px`);
      });
    }
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{
        background:
          "radial-gradient(420px 320px at var(--mx, 50%) var(--my, 30%), var(--mouse-glow-1, rgba(79,140,255,0.18)), transparent 60%)," +
          "radial-gradient(520px 420px at calc(var(--mx, 50%) + 120px) calc(var(--my, 30%) + 60px), var(--mouse-glow-2, rgba(139,92,246,0.14)), transparent 62%)",
      }}
    />
  );
}

