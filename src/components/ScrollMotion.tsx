import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";

export type RevealVariant = "flip-up" | "tilt-left" | "tilt-right" | "zoom-depth";

interface Reveal3DProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  delay?: number;
  variant?: RevealVariant;
  threshold?: number;
}

/**
 * Scroll-activated 3D entrance wrapper using IntersectionObserver.
 */
export function Reveal3D({
  children,
  className = "",
  style,
  delay = 0,
  variant = "flip-up",
  threshold = 0.14,
}: Reveal3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <div
      ref={ref}
      className={`reveal-3d reveal-${variant} ${visible ? "is-visible" : ""} ${className}`}
      style={{
        transitionDelay: `${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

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
  maxTilt = 9,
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
      `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`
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
            background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(56, 189, 248, 0.18), transparent 60%)`,
          }}
        />
      )}
      {children}
    </div>
  );
}

interface SpatialCube3DProps {
  scrollProgress: number;
}

const CUBE_FACES = [
  { cls: "face-front", label: "PROJECTS", sub: "01" },
  { cls: "face-back", label: "OPERATIONS", sub: "02" },
  { cls: "face-right", label: "RESEARCH", sub: "03" },
  { cls: "face-left", label: "TECHNOLOGY", sub: "04" },
  { cls: "face-top", label: "SYSTEMS", sub: "05" },
  { cls: "face-bottom", label: "IMPACT", sub: "06" },
];

/**
 * Interactive 6-face 3D spatial cube linked to scroll depth + continuous orbit.
 */
export function SpatialCube3D({ scrollProgress }: SpatialCube3DProps) {
  const [hovered, setHovered] = useState(false);
  const scrollTiltX = -18 + scrollProgress * 110;
  const scrollTiltY = 28 + scrollProgress * 220;

  return (
    <div
      className="spatial-cube-stage"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title="Scroll-linked 3D domain cube (hover to inspect)"
      aria-hidden="true"
    >
      <div
        className={`spatial-cube-scroll-wrap ${hovered ? "is-hovered" : ""}`}
        style={{
          transform: `rotateX(${scrollTiltX.toFixed(1)}deg) rotateY(${scrollTiltY.toFixed(1)}deg)`,
        }}
      >
        <div className="spatial-cube">
          {CUBE_FACES.map((face) => (
            <div key={face.cls} className={`cube-face ${face.cls}`}>
              <span className="cube-sub">{face.sub}</span>
              <span className="cube-label">{face.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Smooth 60fps rAF-throttled scroll tracker for progress bar, 3D parallax, and timeline beam.
 */
export function useScrollProgress() {
  const [state, setState] = useState({ progress: 0, scrollY: 0 });

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY || 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      setState({ progress, scrollY: y });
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
