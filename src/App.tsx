import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  GitFork,
  Github,
  Linkedin,
  Mail,
  Phone,
  Sparkles,
  Star,
  Terminal,
} from "lucide-react";
import { CommandPalette } from "./components/CommandPalette";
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
  const [webglMetrics, setWebglMetrics] = useState({ camZ: 11.2, velocity: 0 });

  const { progress, activeSection } = useScrollProgress();
  const mainRef = useRef<HTMLDivElement>(null);
  const projectsGridRef = useRef<HTMLDivElement>(null);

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

  // GSAP ScrollTrigger cinematic choreography
  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Hero kinetic stagger entrance
      gsap.from(".hero-stagger", {
        y: 46,
        opacity: 0,
        rotationX: 22,
        transformPerspective: 1100,
        duration: 0.95,
        stagger: 0.1,
        ease: "power4.out",
      });

      gsap.from(".hero-dossier-anim", {
        x: 60,
        y: 30,
        opacity: 0,
        rotationY: -18,
        scale: 0.92,
        transformPerspective: 1200,
        duration: 1.1,
        delay: 0.25,
        ease: "power3.out",
      });

      // Scroll-scrubbed Hero 3D depth recession
      gsap.to(".hero-grid", {
        y: -55,
        scale: 0.94,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      // Section headers + laser dividers
      gsap.utils.toArray<HTMLElement>(".gsap-header").forEach((header) => {
        gsap.from(header, {
          y: 55,
          opacity: 0,
          rotationX: 22,
          transformPerspective: 1100,
          duration: 0.8,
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
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: line,
            start: "top 92%",
            toggleActions: "play none none reverse",
          },
        });
      });

      // 4 Pillars 3D fan-in
      gsap.from(".gsap-pillar", {
        y: 80,
        opacity: 0,
        rotationX: 30,
        rotationY: -14,
        scale: 0.85,
        transformPerspective: 1100,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".pillars-grid",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      // Interactive thinking loop shell + SVG circuit draw
      gsap.from(".gsap-pipeline", {
        y: 70,
        opacity: 0,
        scale: 0.9,
        rotationX: 16,
        transformPerspective: 1200,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".gsap-pipeline",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".circuit-line", {
        strokeDashoffset: 1000,
        duration: 1.4,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".gsap-pipeline",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      // Scroll-scrubbed career timeline plasma rail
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

      // Experience cards alternating 3D swing-in
      gsap.utils.toArray<HTMLElement>(".gsap-exp-card").forEach((card, idx) => {
        gsap.from(card, {
          x: idx % 2 === 0 ? -65 : 65,
          y: 35,
          opacity: 0,
          rotationY: idx % 2 === 0 ? 16 : -16,
          transformPerspective: 1100,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        });
      });

      // Capability panels & principles 3D wave
      gsap.from(".gsap-cap-panel", {
        y: 60,
        opacity: 0,
        rotationX: 18,
        scale: 0.92,
        transformPerspective: 1100,
        duration: 0.75,
        stagger: 0.09,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#capabilities",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".gsap-principle", {
        y: 50,
        opacity: 0,
        scale: 0.86,
        rotationX: 22,
        transformPerspective: 1000,
        duration: 0.7,
        stagger: 0.07,
        ease: "back.out(1.4)",
        scrollTrigger: {
          trigger: ".principles-grid",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      // Contact portal 3D zoom-in
      gsap.from(".gsap-contact", {
        y: 70,
        opacity: 0,
        scale: 0.88,
        rotationX: 20,
        transformPerspective: 1200,
        duration: 0.9,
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

  const filteredProjects = useMemo(() => {
    if (activeCategory === "all") return PROJECTS;
    return PROJECTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  // Animate project cards whenever category filter changes or grid mounts
  useEffect(() => {
    const grid = projectsGridRef.current;
    if (!grid) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = grid.querySelectorAll(".gsap-project-card");
      gsap.fromTo(
        cards,
        {
          y: 70,
          opacity: 0,
          rotationX: 24,
          scale: 0.88,
          transformPerspective: 1100,
        },
        {
          y: 0,
          opacity: 1,
          rotationX: 0,
          scale: 1,
          duration: 0.75,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: {
            trigger: grid,
            start: "top 85%",
            once: true,
          },
        }
      );
    }, grid);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [activeCategory]);

  const activeStep = useMemo(
    () =>
      THINKING_PIPELINE.find((step) => step.id === activeStepId) ??
      THINKING_PIPELINE[0],
    [activeStepId]
  );

  return (
    <div id="top" ref={mainRef}>
      {/* Top Scroll Progress Bar */}
      <div className="scroll-progress-track" aria-hidden="true">
        <div
          className="scroll-progress-fill"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* Real Full-Viewport Three.js WebGL 3D Scene */}
      <WebGLScene theme={theme} onMetrics={setWebglMetrics} />

      {/* Floating Right-Edge Chapter Telemetry HUD */}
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
              <div className="status-pill hero-stagger">
                <span className="pulse-dot" />
                <span>{PROFILE.tagline}</span>
              </div>

              <h1 className="hero-title hero-stagger">
                Building clarity across{" "}
                <span className="accent-text">
                  B2B growth, operations &amp; software.
                </span>
              </h1>

              <p className="hero-lead hero-stagger">{PROFILE.headline}</p>
              <p className="hero-sub hero-stagger">{PROFILE.bio}</p>

              <div className="hero-roles hero-stagger">
                {PROFILE.roleBadges.map((badge) => (
                  <span key={badge} className="role-chip">
                    {badge}
                  </span>
                ))}
              </div>

              <div className="hero-cta hero-stagger">
                <a href="#projects" className="btn btn-primary">
                  Explore Shipped Systems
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
            </div>

            {/* OPEN 3D HOLOGRAPHIC STAGE */}
            <div className="hero-dossier-anim">
              <aside
                className="hero-3d-viewport"
                aria-label="Interactive 3D holographic viewport"
              >
                <span className="hud-corner hud-tl" aria-hidden="true" />
                <span className="hud-corner hud-tr" aria-hidden="true" />
                <span className="hud-corner hud-bl" aria-hidden="true" />
                <span className="hud-corner hud-br" aria-hidden="true" />

                <svg
                  className="hud-reticle-svg"
                  viewBox="0 0 400 400"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="165"
                    stroke="rgba(56, 189, 248, 0.28)"
                    strokeWidth="1"
                    strokeDasharray="8 10"
                    className="hud-ring-spin"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r="128"
                    stroke="rgba(245, 158, 11, 0.25)"
                    strokeWidth="1"
                    strokeDasharray="4 14"
                    className="hud-ring-spin-rev"
                  />
                </svg>

                <div className="hero-hud-top">
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div className="avatar-wrap">
                      <img
                        src={PROFILE.avatarUrl}
                        alt={`${PROFILE.name} GitHub avatar`}
                        className="avatar"
                        style={{ width: "48px", height: "48px", borderRadius: "12px" }}
                        width={48}
                        height={48}
                      />
                      <span className="avatar-badge" title="Verified GitHub Profile">
                        <CheckCircle2 size={12} />
                      </span>
                    </div>
                    <div>
                      <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.95rem" }}>
                        {PROFILE.name}
                      </div>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--accent-bright)" }}>
                        @{PROFILE.handle} · {PROFILE.location}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", color: "var(--text-muted)", textAlign: "right" }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                      <Terminal size={12} color="var(--accent-bright)" />
                      <span>Z:{webglMetrics.camZ}</span>
                    </div>
                    <div>VEL:{webglMetrics.velocity}</div>
                  </div>
                </div>

                <div className="drag-hint-badge">
                  DRAG TO ORBIT 3D CORE · SCROLL TO FLY
                </div>

                <div className="hero-hud-bottom">
                  <div className="hero-stat-pill">
                    <div className="stat-value">
                      <CountUpMetric end={5} suffix="+" />
                    </div>
                    <div className="stat-label">Yrs Exp</div>
                  </div>
                  <div className="hero-stat-pill">
                    <div className="stat-value">
                      <CountUpMetric end={liveGitHub.publicRepos} suffix="+" />
                    </div>
                    <div className="stat-label">Repos</div>
                  </div>
                  <div className="hero-stat-pill">
                    <div className="stat-value">
                      <CountUpMetric end={14} suffix="mo" />
                    </div>
                    <div className="stat-label">Promo</div>
                  </div>
                  <div className="hero-stat-pill">
                    <div className="stat-value">
                      <CountUpMetric end={2} suffix="×" />
                    </div>
                    <div className="stat-label">Awards</div>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* SCROLL-VELOCITY KINETIC MARQUEE */}
        <KineticMarquee />

        {/* PILLARS + THINKING LOOP */}
        <section id="about" className="section">
          <div className="container">
            <div className="section-header gsap-header">
              <div style={{ width: "100%" }}>
                <span className="section-index">01 · WHAT I BRING</span>
                <h2 className="section-title">
                  Execution discipline meets engineering leverage
                </h2>
                <p className="section-desc">
                  My work sits where commercial ownership, market research, and
                  practical software engineering reinforce each other.
                </p>
                <div className="laser-divider" aria-hidden="true" />
              </div>
            </div>

            <div className="pillars-grid" style={{ marginBottom: "34px" }}>
              {PILLARS.map((pillar) => (
                <div key={pillar.title} className="gsap-pillar">
                  <TiltCard3D maxTilt={9} style={{ height: "100%" }}>
                    <article
                      className="pillar-card hud-card-frame"
                      style={{ height: "100%" }}
                    >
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

            <div className="pipeline-shell gsap-pipeline hud-card-frame">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginBottom: "14px",
                }}
              >
                <div>
                  <span
                    className="section-index"
                    style={{ marginBottom: "4px" }}
                  >
                    02 · HOW I THINK (INTERACTIVE LOOP)
                  </span>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: "var(--font-display)",
                      fontSize: "1.2rem",
                    }}
                  >
                    Problem → Impact operating model
                  </h3>
                </div>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                  }}
                >
                  Select any stage to inspect business &amp; technical execution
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
                    <stop offset="100%" stopColor="#f59e0b" />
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

        {/* PROJECTS SHOWCASE */}
        <section id="projects" className="section">
          <div className="container">
            <div className="section-header gsap-header">
              <div>
                <span className="section-index">
                  03 · SHIPPED SYSTEMS &amp; REPOSITORIES
                </span>
                <h2 className="section-title">
                  Proof-of-work across desktop, web, AI &amp; mobile
                </h2>
                <p className="section-desc">
                  Selected public repositories from{" "}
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
                  </a>
                  . Hover cards for 3D depth or click Architecture to inspect
                  details.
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

            <div className="projects-grid" ref={projectsGridRef}>
              {filteredProjects.map((project) => (
                <div key={project.id} className="gsap-project-card">
                  <TiltCard3D maxTilt={8} style={{ height: "100%" }}>
                    <article className="project-card hud-card-frame">
                      <div>
                        <div className="project-top-row depth-layer-1">
                          <span className="cat-badge">
                            {project.categoryLabel}
                          </span>
                          <span className="lang-meta">
                            <span>{project.language}</span>
                            {typeof project.stars === "number" &&
                              project.stars > 0 && (
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "3px",
                                  }}
                                >
                                  <Star size={12} /> {project.stars}
                                </span>
                              )}
                            {typeof project.forks === "number" &&
                              project.forks > 0 && (
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "3px",
                                  }}
                                >
                                  <GitFork size={12} /> {project.forks}
                                </span>
                              )}
                          </span>
                        </div>

                        <h3 className="project-title depth-layer-1">
                          {project.title}
                        </h3>
                        <div className="project-subtitle">
                          {project.subtitle}
                        </div>
                        <p className="project-summary">{project.summary}</p>
                        <div className="impact-callout">{project.impact}</div>
                      </div>

                      <div>
                        <div
                          className="stack-row"
                          style={{ marginBottom: "14px" }}
                        >
                          {project.stack.slice(0, 4).map((tech) => (
                            <span key={tech} className="stack-tag">
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="project-actions">
                          <div className="action-links">
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="small-btn"
                            >
                              <Github size={14} />
                              Code
                            </a>
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="small-btn"
                              >
                                <ExternalLink size={14} />
                                Live
                              </a>
                            )}
                          </div>

                          <button
                            type="button"
                            className="inspect-btn"
                            onClick={() => setInspectedProject(project)}
                          >
                            Architecture
                            <ArrowRight size={13} />
                          </button>
                        </div>
                      </div>
                    </article>
                  </TiltCard3D>
                </div>
              ))}
            </div>

            <div
              className="card-panel hud-card-frame"
              style={{
                marginTop: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "14px",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.75rem",
                    color: "var(--accent-bright)",
                    marginBottom: "4px",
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
                    fontSize: "0.9rem",
                    marginLeft: "8px",
                  }}
                >
                  Consistent structured coding practice alongside commercial
                  operations leadership.
                </span>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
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

        {/* EXPERIENCE */}
        <section id="experience" className="section">
          <div className="container">
            <div className="section-header gsap-header">
              <div style={{ width: "100%" }}>
                <span className="section-index">04 · CAREER TRAJECTORY</span>
                <h2 className="section-title">
                  From Amazon QA &amp; tooling to B2B Sales leadership
                </h2>
                <p className="section-desc">
                  6 roles across IT, software sales, real estate analytics, and
                  edtech — anchored in measurable conversion lifts, CRM
                  discipline, and technical depth.
                </p>
                <div className="laser-divider" aria-hidden="true" />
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
                    <article className="exp-card hud-card-frame">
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

        {/* CAPABILITIES, PRINCIPLES, EDUCATION & AWARDS */}
        <section id="capabilities" className="section">
          <div className="container">
            <div className="section-header gsap-header">
              <div style={{ width: "100%" }}>
                <span className="section-index">
                  05 · CAPABILITY MAP &amp; PRINCIPLES
                </span>
                <h2 className="section-title">
                  Skills, operating principles &amp; credentials
                </h2>
                <div className="laser-divider" aria-hidden="true" />
              </div>
            </div>

            <div className="two-col" style={{ marginBottom: "22px" }}>
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="card-panel hud-card-frame gsap-cap-panel"
                  style={{ height: "100%" }}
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

            <div className="principles-grid" style={{ marginBottom: "22px" }}>
              {PRINCIPLES.map((item) => (
                <div key={item.quote} className="gsap-principle">
                  <TiltCard3D maxTilt={8} style={{ height: "100%" }}>
                    <div
                      className="principle-card hud-card-frame"
                      style={{ height: "100%" }}
                    >
                      <p className="principle-quote depth-layer-1">
                        {item.quote}
                      </p>
                      <p className="principle-note">{item.note}</p>
                    </div>
                  </TiltCard3D>
                </div>
              ))}
            </div>

            <div className="two-col">
              <div
                className="card-panel hud-card-frame gsap-cap-panel"
                style={{ height: "100%" }}
              >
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

              <div
                className="card-panel hud-card-frame gsap-cap-panel"
                style={{ height: "100%" }}
              >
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

        {/* CONTACT */}
        <section id="contact" className="section">
          <div className="container">
            <div className="gsap-contact">
              <TiltCard3D maxTilt={5}>
                <div className="contact-box hud-card-frame">
                  <div className="depth-layer-1">
                    <span className="section-index">06 · CONNECT</span>
                    <h2
                      className="section-title"
                      style={{ marginBottom: "10px" }}
                    >
                      Interested in B2B growth, operations, or building
                      practical systems?
                    </h2>
                    <p
                      style={{
                        color: "var(--text-muted)",
                        margin: "0 0 22px",
                        maxWidth: "52ch",
                      }}
                    >
                      Always open to conversations around revenue &amp;
                      operations leadership, CRM transformation, or
                      collaborative software projects. Let&apos;s build
                      something useful.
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
