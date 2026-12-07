import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Award,
  Check,
  Copy,
  ExternalLink,
  GitFork,
  Github,
  Linkedin,
  Mail,
  Phone,
  Sparkles,
  Star,
} from "lucide-react";
import { CommandPalette } from "./components/CommandPalette";
import { Hero3DCore } from "./components/Hero3DCore";
import { Navbar } from "./components/Navbar";
import { ProjectModal } from "./components/ProjectModal";
import {
  CountUpMetric,
  KineticMarquee,
  SectionHud,
  TiltCard3D,
  useScrollProgress,
} from "./components/ScrollMotion";
import { WebGLScene } from "./components/WebGLScene";
import {
  AWARDS,
  EDUCATION,
  EXPERIENCE,
  PILLARS,
  PRINCIPLES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  THINKING_PIPELINE,
  type ProjectCategory,
  type ProjectItem,
} from "./data/profile";

gsap.registerPlugin(ScrollTrigger);

interface GitHubLiveStats {
  publicRepos: number;
  followers: number;
}

const FILTER_OPTIONS: { id: ProjectCategory; label: string }[] = [
  { id: "all", label: "All Systems" },
  { id: "automation", label: "Automation & AI" },
  { id: "crm", label: "CRM & Business Ops" },
  { id: "systems", label: "Desktop & Systems" },
  { id: "finance", label: "Finance & Productivity" },
];

export function App() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof document !== "undefined") {
      const current = document.documentElement.getAttribute("data-theme");
      if (current === "light" || current === "dark") return current;
    }
    return "dark";
  });

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>("all");
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    PROJECTS[0].id
  );
  const [activeStepId, setActiveStepId] = useState<string>("structure");
  const [inspectedProject, setInspectedProject] = useState<ProjectItem | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [liveGitHub, setLiveGitHub] = useState<GitHubLiveStats>({
    publicRepos: 39,
    followers: 1,
  });

  const { progress, activeSection } = useScrollProgress();
  const mainRef = useRef<HTMLDivElement>(null);
  const spotlightStageRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("gyuv-theme", next);
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      showToast(`Copied ${PROFILE.email} to clipboard`);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  }, [showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("https://api.github.com/users/gyuv")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.public_repos === "number") {
          setLiveGitHub({
            publicRepos: data.public_repos,
            followers: typeof data.followers === "number" ? data.followers : 1,
          });
        }
      })
      .catch(() => {
        // Keep verified static snapshot
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "all") return PROJECTS;
    return PROJECTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  // Keep selected project valid when category filter changes
  useEffect(() => {
    if (!filteredProjects.some((p) => p.id === selectedProjectId)) {
      if (filteredProjects[0]) setSelectedProjectId(filteredProjects[0].id);
    }
  }, [filteredProjects, selectedProjectId]);

  const activeProject = useMemo(
    () =>
      filteredProjects.find((p) => p.id === selectedProjectId) ??
      filteredProjects[0] ??
      PROJECTS[0],
    [filteredProjects, selectedProjectId]
  );

  // Smooth GSAP reveal when switching spotlight project
  useEffect(() => {
    const el = spotlightStageRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.45, y: 14, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.38, ease: "power3.out" }
      );
    }, el);
    return () => ctx.revert();
  }, [activeProject.id]);

  // GSAP ScrollTrigger Choreography
  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 38,
        opacity: 0,
        rotationX: 16,
        transformPerspective: 1100,
        duration: 0.85,
        stagger: 0.08,
        ease: "power4.out",
      });

      gsap.from(".hero-orb-stage", {
        scale: 0.92,
        opacity: 0,
        duration: 1.0,
        delay: 0.15,
        ease: "power3.out",
      });

      gsap.utils.toArray<HTMLElement>(".gsap-header").forEach((header) => {
        gsap.from(header, {
          y: 44,
          opacity: 0,
          rotationX: 14,
          transformPerspective: 1100,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: header,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        });
      });

      gsap.utils.toArray<HTMLElement>(".laser-divider").forEach((line) => {
        gsap.from(line, {
          scaleX: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: line,
            start: "top 92%",
            toggleActions: "play none none reverse",
          },
        });
      });

      gsap.from(".gsap-pillar", {
        y: 55,
        opacity: 0,
        rotationX: 20,
        scale: 0.92,
        transformPerspective: 1100,
        duration: 0.7,
        stagger: 0.09,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".pillars-grid",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".gsap-pipeline", {
        y: 50,
        opacity: 0,
        scale: 0.95,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".gsap-pipeline",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".circuit-line", {
        strokeDashoffset: 1000,
        duration: 1.3,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".gsap-pipeline",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".gsap-spotlight", {
        y: 55,
        opacity: 0,
        scale: 0.96,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".gsap-spotlight",
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.fromTo(
        ".timeline-rail-fill",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".timeline-wrap",
            start: "top 72%",
            end: "bottom 65%",
            scrub: 0.35,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>(".gsap-exp-card").forEach((card) => {
        gsap.from(card, {
          x: 42,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        });
      });

      gsap.from(".gsap-principle", {
        y: 40,
        opacity: 0,
        scale: 0.92,
        duration: 0.65,
        stagger: 0.06,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".principles-grid",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".gsap-cap-panel", {
        y: 45,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".gsap-cap-panel",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".gsap-contact", {
        y: 55,
        opacity: 0,
        scale: 0.94,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#contact",
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const activeStep = useMemo(
    () =>
      THINKING_PIPELINE.find((step) => step.id === activeStepId) ??
      THINKING_PIPELINE[0],
    [activeStepId]
  );

  return (
    <div id="top" ref={mainRef}>
      {/* Top Scroll Progress */}
      <div className="scroll-progress-track" aria-hidden="true">
        <div
          className="scroll-progress-fill"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* Subtle Ambient Deep-Space WebGL Particle Field */}
      <WebGLScene theme={theme} />

      {/* Right-Edge Section Telemetry HUD */}
      <SectionHud activeId={activeSection} />

      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main>
        {/* HERO */}
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-left">
              <div className="hero-eyebrow hero-stagger">
                <img
                  src={PROFILE.avatarUrl}
                  alt={PROFILE.name}
                  width={22}
                  height={22}
                  style={{ borderRadius: "999px", objectFit: "cover" }}
                />
                <span className="pulse-dot" />
                <span>
                  {PROFILE.name.toUpperCase()} · @{PROFILE.handle} ·{" "}
                  {PROFILE.location.toUpperCase()}
                </span>
              </div>

              <h1 className="hero-title hero-stagger">
                Turning complexity into{" "}
                <span className="accent-text">measurable systems.</span>
              </h1>

              <p className="hero-lead hero-stagger">{PROFILE.headline}</p>
              <p className="hero-sub hero-stagger">{PROFILE.bio}</p>

              <div className="hero-cta hero-stagger">
                <a href="#projects" className="btn btn-primary">
                  Explore Flagship Systems
                  <ArrowRight size={16} />
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  <Github size={16} />
                  GitHub (@{PROFILE.handle})
                </a>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={copyEmail}
                >
                  {copiedEmail ? <Check size={16} /> : <Copy size={16} />}
                  {copiedEmail ? "Email Copied" : PROFILE.email}
                </button>
              </div>

              <div className="hero-metrics-strip hero-stagger">
                <div className="hero-metric-cell">
                  <div className="metric-num">
                    <CountUpMetric end={5} suffix="+" />
                  </div>
                  <div className="metric-lbl">Years Exp</div>
                  <div className="metric-sub">B2B Sales &amp; Ops</div>
                </div>
                <div className="hero-metric-cell">
                  <div className="metric-num">
                    <CountUpMetric end={liveGitHub.publicRepos} suffix="+" />
                  </div>
                  <div className="metric-lbl">Repositories</div>
                  <div className="metric-sub">TS · Py · C# · Swift</div>
                </div>
                <div className="hero-metric-cell">
                  <div className="metric-num">
                    <CountUpMetric end={14} suffix="mo" />
                  </div>
                  <div className="metric-lbl">Promotion</div>
                  <div className="metric-sub">Sr. RM → Sales Mgr</div>
                </div>
                <div className="hero-metric-cell">
                  <div className="metric-num">
                    <CountUpMetric end={2} suffix="×" />
                  </div>
                  <div className="metric-lbl">Amazon Awards</div>
                  <div className="metric-sub">Spot &amp; Star</div>
                </div>
              </div>
            </div>

            {/* DEDICATED STUDIO-LIT 3D ORBITAL SCULPTURE */}
            <Hero3DCore theme={theme} />
          </div>
        </section>

        {/* KINETIC MARQUEE */}
        <KineticMarquee />

        {/* 01 · APPROACH & EXECUTION LOOP */}
        <section id="about" className="section">
          <div className="container">
            <div className="section-header gsap-header">
              <div style={{ width: "100%" }}>
                <span className="section-index">01 · WHAT I BRING</span>
                <h2 className="section-title">
                  Execution discipline meets engineering leverage
                </h2>
                <p className="section-desc">
                  Working at the intersection of commercial ownership, market
                  research, and practical software engineering.
                </p>
                <div className="laser-divider" aria-hidden="true" />
              </div>
            </div>

            <div className="pillars-grid">
              {PILLARS.map((pillar) => (
                <div key={pillar.title} className="gsap-pillar">
                  <TiltCard3D maxTilt={7} style={{ height: "100%" }}>
                    <article className="pillar-card glass-surface">
                      <span
                        className="pillar-symbol depth-layer-1"
                        aria-hidden="true"
                      >
                        {pillar.symbol}
                      </span>
                      <h3 className="pillar-title depth-layer-1">
                        {pillar.title}
                      </h3>
                      <div className="pillar-tags">
                        {pillar.items.map((item) => (
                          <span key={item} className="mini-tag">
                            {item}
                          </span>
                        ))}
                      </div>
                      <p className="pillar-note">{pillar.note}</p>
                    </article>
                  </TiltCard3D>
                </div>
              ))}
            </div>

            <div className="pipeline-shell glass-surface gsap-pipeline">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginBottom: "12px",
                }}
              >
                <div>
                  <span
                    className="section-index"
                    style={{ marginBottom: "4px" }}
                  >
                    INTERACTIVE EXECUTION LOOP
                  </span>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: "var(--font-display)",
                      fontSize: "1.25rem",
                    }}
                  >
                    Problem → Impact operating model
                  </h3>
                </div>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.74rem",
                    color: "var(--text-muted)",
                  }}
                >
                  Select any stage to compare commercial vs. systems lenses
                </span>
              </div>

              <svg
                className="circuit-svg"
                viewBox="0 0 1000 28"
                fill="none"
                aria-hidden="true"
              >
                <path
                  className="circuit-line"
                  d="M 10 14 L 180 14 L 200 6 L 400 6 L 420 22 L 640 22 L 660 14 L 990 14"
                  stroke="url(#circuitGrad)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient
                    id="circuitGrad"
                    x1="0"
                    y1="0"
                    x2="1000"
                    y2="0"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="50%" stopColor="#a78bfa" />
                    <stop offset="100%" stopColor="#fbbf24" />
                  </linearGradient>
                </defs>
              </svg>

              <div
                className="pipeline-steps"
                role="tablist"
                aria-label="Problem solving pipeline"
              >
                {THINKING_PIPELINE.map((step) => {
                  const isActive = step.id === activeStep.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`pipeline-node ${isActive ? "active" : ""}`}
                      onClick={() => setActiveStepId(step.id)}
                    >
                      <div className="node-idx">{step.index}</div>
                      <div className="node-title">{step.title}</div>
                      <div className="node-short">{step.short}</div>
                    </button>
                  );
                })}
              </div>

              <div className="pipeline-detail" role="tabpanel">
                <div className="angle-box">
                  <div className="angle-label">
                    {activeStep.index} · {activeStep.title} — Commercial &amp;
                    Operations Lens
                  </div>
                  <p>{activeStep.businessAngle}</p>
                </div>
                <div className="angle-box">
                  <div className="angle-label amber">
                    {activeStep.index} · {activeStep.title} — Engineering &amp;
                    Systems Lens
                  </div>
                  <p>{activeStep.engineeringAngle}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 02 · INTERACTIVE SPLIT SPOTLIGHT PROJECTS SHOWCASE */}
        <section id="projects" className="section">
          <div className="container">
            <div className="section-header gsap-header">
              <div>
                <span className="section-index">
                  02 · SHIPPED SYSTEMS &amp; REPOSITORIES
                </span>
                <h2 className="section-title">
                  Interactive system architecture spotlight
                </h2>
                <p className="section-desc">
                  Select any system from{" "}
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: "var(--accent-bright)",
                      textDecoration: "underline",
                    }}
                  >
                    github.com/{PROFILE.handle}
                  </a>{" "}
                  to inspect its architecture, measurable outcome, and live build.
                </p>
              </div>

              <div
                className="filter-bar"
                role="group"
                aria-label="Filter projects by category"
              >
                {FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`filter-pill ${activeCategory === opt.id ? "active" : ""}`}
                    onClick={() => setActiveCategory(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="spotlight-layout gsap-spotlight">
              <div
                className="spotlight-list"
                role="listbox"
                aria-label="Flagship projects"
              >
                {filteredProjects.map((project, idx) => {
                  const isActive = project.id === activeProject.id;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      className={`spotlight-row ${isActive ? "active" : ""}`}
                      onClick={() => setSelectedProjectId(project.id)}
                    >
                      <div className="row-left">
                        <span className="row-idx">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div className="row-title">{project.title}</div>
                          <div className="row-sub">{project.subtitle}</div>
                        </div>
                      </div>
                      <span className="row-lang">{project.language}</span>
                    </button>
                  );
                })}
              </div>

              <TiltCard3D maxTilt={5}>
                <div
                  ref={spotlightStageRef}
                  className="spotlight-stage glass-surface"
                >
                  <div>
                    <div className="stage-top-meta depth-layer-1">
                      <span className="cat-badge">
                        {activeProject.categoryLabel}
                      </span>
                      <span className="lang-meta">
                        <span>{activeProject.language}</span>
                        {activeProject.license && (
                          <span>· {activeProject.license}</span>
                        )}
                        {typeof activeProject.stars === "number" &&
                          activeProject.stars > 0 && (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "3px",
                              }}
                            >
                              <Star size={13} /> {activeProject.stars}
                            </span>
                          )}
                        {typeof activeProject.forks === "number" &&
                          activeProject.forks > 0 && (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "3px",
                              }}
                            >
                              <GitFork size={13} /> {activeProject.forks}
                            </span>
                          )}
                      </span>
                    </div>

                    <h3 className="stage-title depth-layer-1">
                      {activeProject.title}
                    </h3>
                    <div className="stage-subtitle">
                      {activeProject.subtitle}
                    </div>
                    <p className="stage-summary">{activeProject.summary}</p>
                    <div className="impact-callout">
                      SIGNAL // {activeProject.impact}
                    </div>

                    <ul className="exp-bullets">
                      {activeProject.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="stack-row" style={{ marginBottom: "18px" }}>
                      {activeProject.stack.map((tech) => (
                        <span key={tech} className="stack-tag">
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="stage-actions">
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <a
                          href={activeProject.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="small-btn"
                        >
                          <Github size={14} />
                          Source Code
                        </a>
                        {activeProject.liveUrl && (
                          <a
                            href={activeProject.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="small-btn"
                          >
                            <ExternalLink size={14} />
                            Live Demo
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        className="inspect-btn"
                        onClick={() => setInspectedProject(activeProject)}
                      >
                        Full Architecture Modal
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </TiltCard3D>
            </div>

            <div className="hackerrank-strip glass-surface">
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.72rem",
                    color: "var(--accent-bright)",
                    marginBottom: "3px",
                  }}
                >
                  PROBLEM SOLVING NOTEBOOK
                </div>
                <strong style={{ fontFamily: "var(--font-display)" }}>
                  HackerRank Solutions &amp; Algorithmic Foundations
                </strong>
                <span
                  style={{
                    color: "var(--text-muted)",
                    fontSize: "0.88rem",
                    marginLeft: "8px",
                  }}
                >
                  Consistent structured problem-solving alongside commercial leadership.
                </span>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <a
                  href="https://github.com/gyuv/HackerRank-Solutions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="small-btn"
                >
                  <Github size={14} />
                  HackerRank-Solutions
                </a>
                <a
                  href={PROFILE.hackerrank}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="small-btn"
                >
                  <ExternalLink size={14} />
                  HackerRank Profile
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 03 · STICKY EDITORIAL CAREER TRAJECTORY */}
        <section id="experience" className="section">
          <div className="container career-split">
            <div className="career-sticky gsap-header">
              <span className="section-index">03 · CAREER TRAJECTORY</span>
              <h2 className="section-title">
                From Amazon QA to B2B Sales leadership
              </h2>
              <p className="section-desc">
                Six roles across enterprise software, data-driven real estate,
                and edtech — anchored in measurable conversion lifts and
                technical depth.
              </p>

              <div className="career-highlights">
                <div className="highlight-pill-card">
                  <div className="highlight-pill-val">+20% Lift</div>
                  <div className="highlight-pill-lbl">
                    Repeat business &amp; lead conversion gains across 3 consecutive roles
                  </div>
                </div>
                <div className="highlight-pill-card">
                  <div className="highlight-pill-val">14 Months</div>
                  <div className="highlight-pill-lbl">
                    Fast-track promotion from Senior RM to Sales Manager at Webtel
                  </div>
                </div>
                <div className="highlight-pill-card">
                  <div className="highlight-pill-val">Spot &amp; Star</div>
                  <div className="highlight-pill-lbl">
                    2× Amazon Awards for QA productivity tooling &amp; defect resolution
                  </div>
                </div>
              </div>
            </div>

            <div className="timeline-wrap">
              <div className="timeline-rail" aria-hidden="true">
                <div className="timeline-rail-fill" />
              </div>

              <div className="timeline">
                {EXPERIENCE.map((item) => (
                  <div
                    key={`${item.company}-${item.role}`}
                    className="exp-card-wrap gsap-exp-card"
                  >
                    <span className="exp-node-dot" aria-hidden="true" />
                    <article className="exp-card glass-surface">
                      <div className="exp-head">
                        <div>
                          <h3 className="exp-role">{item.role}</h3>
                          <div className="exp-company">
                            {item.company} ·{" "}
                            <span style={{ color: "var(--text-soft)" }}>
                              {item.tag}
                            </span>
                          </div>
                        </div>
                        <div className="exp-right">
                          <span className="exp-dates">{item.dates}</span>
                          {item.metric && (
                            <span className="exp-metric">{item.metric}</span>
                          )}
                        </div>
                      </div>
                      <ul className="exp-bullets">
                        {item.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    </article>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 04 · PRINCIPLES, CAPABILITIES & CREDENTIALS */}
        <section id="capabilities" className="section">
          <div className="container">
            <div className="section-header gsap-header">
              <div style={{ width: "100%" }}>
                <span className="section-index">
                  04 · PRINCIPLES &amp; CAPABILITY MAP
                </span>
                <h2 className="section-title">
                  Operating philosophy, stack &amp; recognition
                </h2>
                <div className="laser-divider" aria-hidden="true" />
              </div>
            </div>

            <div className="principles-grid">
              {PRINCIPLES.map((item, idx) => (
                <div key={item.quote} className="gsap-principle">
                  <TiltCard3D maxTilt={6} style={{ height: "100%" }}>
                    <div className="principle-card glass-surface">
                      <div className="principle-num">
                        {String(idx + 1).padStart(2, "0")}
                      </div>
                      <p className="principle-quote depth-layer-1">
                        {item.quote}
                      </p>
                      <p className="principle-note">{item.note}</p>
                    </div>
                  </TiltCard3D>
                </div>
              ))}
            </div>

            <div className="two-col" style={{ marginBottom: "18px" }}>
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="card-panel glass-surface gsap-cap-panel"
                >
                  <h3>{group.title}</h3>
                  <div className="skills-wrap">
                    {group.items.map((skill) => (
                      <span key={skill} className="skill-chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="two-col">
              <div className="card-panel glass-surface gsap-cap-panel">
                <h3>Education</h3>
                <ul className="list-clean">
                  {EDUCATION.map((edu) => (
                    <li key={edu.degree} className="edu-item">
                      <div className="edu-degree">{edu.degree}</div>
                      <div className="edu-meta">
                        {edu.school} · {edu.dates}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card-panel glass-surface gsap-cap-panel">
                <h3>Recognition &amp; Highlights</h3>
                <ul className="list-clean">
                  {AWARDS.map((award) => (
                    <li key={award} className="award-item">
                      <Award size={16} className="award-icon" />
                      <span>{award}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 05 · CONTACT PORTAL */}
        <section id="contact" className="section">
          <div className="container">
            <div className="gsap-contact">
              <TiltCard3D maxTilt={4}>
                <div className="contact-box glass-surface">
                  <div className="depth-layer-1">
                    <span className="section-index">05 · CONNECT</span>
                    <h2
                      className="section-title"
                      style={{ marginBottom: "12px" }}
                    >
                      Let&apos;s build something useful.
                    </h2>
                    <p
                      style={{
                        color: "var(--text-muted)",
                        margin: "0 0 24px",
                        maxWidth: "50ch",
                      }}
                    >
                      Open to conversations around B2B revenue leadership,
                      operations &amp; CRM systems, or collaborative software
                      projects.
                    </p>
                    <div
                      style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}
                    >
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="btn btn-primary"
                      >
                        <Mail size={16} />
                        Send an Email
                      </a>
                      <a
                        href={PROFILE.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                      >
                        <Linkedin size={16} />
                        Connect on LinkedIn
                      </a>
                    </div>
                  </div>

                  <div className="contact-links depth-layer-1">
                    <button
                      type="button"
                      className="contact-row"
                      onClick={copyEmail}
                      style={{ color: "var(--text)", textAlign: "left" }}
                    >
                      <span className="contact-row-left">
                        <Mail size={16} color="var(--accent-bright)" />
                        <span className="contact-row-text">
                          {PROFILE.email}
                        </span>
                      </span>
                      <span className="cmd-hint">
                        {copiedEmail ? "Copied!" : "Copy"}
                      </span>
                    </button>

                    <a
                      href={`tel:${PROFILE.phone.replace(/\s+/g, "")}`}
                      className="contact-row"
                    >
                      <span className="contact-row-left">
                        <Phone size={16} color="var(--accent-bright)" />
                        <span className="contact-row-text">
                          {PROFILE.phone}
                        </span>
                      </span>
                      <span className="cmd-hint">Call</span>
                    </a>

                    <a
                      href={PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-row"
                    >
                      <span className="contact-row-left">
                        <Github size={16} color="var(--accent-bright)" />
                        <span className="contact-row-text">
                          github.com/{PROFILE.handle}
                        </span>
                      </span>
                      <ExternalLink size={14} color="var(--text-soft)" />
                    </a>

                    <a
                      href={PROFILE.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-row"
                    >
                      <span className="contact-row-left">
                        <Linkedin size={16} color="var(--accent-bright)" />
                        <span className="contact-row-text">
                          in/yuvaraj-govindarajan
                        </span>
                      </span>
                      <ExternalLink size={14} color="var(--text-soft)" />
                    </a>
                  </div>
                </div>
              </TiltCard3D>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div
            style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
          >
            <Sparkles size={14} color="var(--accent-bright)" />
            <span>
              {PROFILE.name} (@{PROFILE.handle}) · {PROFILE.location}
            </span>
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.76rem" }}>
            Press ⌘K / Ctrl+K for Quick Jump
          </div>
        </div>
      </footer>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onToggleTheme={toggleTheme}
        onCopyEmail={copyEmail}
        onInspectProject={(project) => setInspectedProject(project)}
      />

      <ProjectModal
        project={inspectedProject}
        onClose={() => setInspectedProject(null)}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={15} color="var(--emerald)" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
