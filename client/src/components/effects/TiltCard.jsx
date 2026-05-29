import { useMemo, useRef } from "react";

export function TiltCard({ children, className = "" }) {
  const ref = useRef(null);
  const st = useMemo(() => ({ rx: 0, ry: 0 }), []);

  function onMove(e) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    st.ry = (px - 0.5) * 10;
    st.rx = (0.5 - py) * 8;
    el.style.transform = `perspective(900px) rotateX(${st.rx}deg) rotateY(${st.ry}deg) translateY(-2px)`;
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`card will-change-transform ${className}`}
      style={{ transform: "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)" }}
    >
      {children}
    </div>
  );
}

