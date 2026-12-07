import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  maxTilt?: number;
  glare?: boolean;
}

/**
 * Interactive 3D perspective card with cursor-tracked rotateX/rotateY and specular glare.
 */
export function TiltCard3D({
  children,
  className = "",
  style,
  maxTilt = 10,
  glare = true,
}: TiltCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState(
    "perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)"
  );
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotY = (px - 0.5) * (maxTilt * 2);
    const rotX = (0.5 - py) * (maxTilt * 2);

    setTransform(
      `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`
    );
    setGlarePos({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    setTransform(
      "perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)"
    );
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-card-3d ${className}`}
      style={{ transform, ...style }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {glare && (
        <div
          className="tilt-glare"
          aria-hidden="true"
          style={{
            opacity: glarePos.opacity,
            background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(56, 189, 248, 0.24), transparent 58%)`,
          }}
        />
      )}
      {children}
    </div>
  );
}

interface CountUpProps {
  end: number;
  suffix?: string;
}

/**
 * Scroll-triggered GSAP numeric counter.
 */
export function CountUpMetric({ end, suffix = "" }: CountUpProps) {
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = `${end}${suffix}`;
      return;
    }

    const obj = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        val: end,
        duration: 1.5,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 92%",
          once: true,
        },
        onUpdate: () => {
          el.textContent = `${Math.round(obj.val)}${suffix}`;
        },
      });
    });

    return () => ctx.revert();
  }, [end, suffix]);

  return <span ref={spanRef}>0{suffix}</span>;
}

/**
 * Scroll-velocity reactive kinetic motion graphics ticker.
 */
export function KineticMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tween = gsap.to(track, {
        xPercent: -50,
        repeat: -1,
        duration: 24,
        ease: "none",
      });

      ScrollTrigger.create({
        trigger: track,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const vel = Math.min(4.5, 1 + Math.abs(self.getVelocity()) / 450);
          gsap.to(tween, { timeScale: vel, duration: 0.2, overwrite: true });
          gsap.to(tween, {
            timeScale: 1,
            duration: 0.8,
            delay: 0.15,
            overwrite: "auto",
          });
        },
      });
    });

    return () => ctx.revert();
  }, []);

  const items = [
    "PROJECTS × OPERATIONS",
    "B2B REVENUE SYSTEMS",
    "WEBGL & TYPESCRIPT",
    "MARKET RESEARCH",
    "AI WORKFLOW AUTOMATION",
    "CRM ARCHITECTURE",
    "EXECUTION DISCIPLINE",
  ];

  return (
    <div className="marquee-band" aria-hidden="true">
      <div className="marquee-track" ref={trackRef}>
        {[...items, ...items].map((label, i) => (
          <span key={`${label}-${i}`} className="marquee-item">
            <span className="marquee-dot">◆</span>
            <span>{label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const HUD_SECTIONS = [
  { id: "top", code: "00", label: "Intro" },
  { id: "about", code: "01", label: "Approach" },
  { id: "projects", code: "02", label: "Systems" },
  { id: "experience", code: "03", label: "Career" },
  { id: "capabilities", code: "04", label: "Skills" },
  { id: "contact", code: "05", label: "Connect" },
];

export function SectionHud({ activeId }: { activeId: string }) {
  return (
    <aside className="section-hud" aria-label="Section jump telemetry">
      {HUD_SECTIONS.map((sec) => {
        const isActive = activeId === sec.id;
        return (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            className={`hud-dot-link ${isActive ? "active" : ""}`}
            title={`${sec.code} · ${sec.label}`}
            aria-label={`Jump to ${sec.label}`}
          >
            <span className="hud-code">{sec.code}</span>
            <span className="hud-pip" />
          </a>
        );
      })}
    </aside>
  );
}

/**
 * Smooth 60fps rAF-throttled scroll tracker for progress HUD and active section detection.
 */
export function useScrollProgress() {
  const [state, setState] = useState({
    progress: 0,
    scrollY: 0,
    activeSection: "top",
  });

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY || 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;

      let activeSection = "top";
      const marker = y + window.innerHeight * 0.35;
      for (const sec of HUD_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= marker) {
          activeSection = sec.id;
        }
      }

      setState({ progress, scrollY: y, activeSection });
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return state;
}
