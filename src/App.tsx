import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  MapPin,
  Phone,
  Sparkles,
  Star,
  Terminal,
} from "lucide-react";
import { CommandPalette } from "./components/CommandPalette";
import { Navbar } from "./components/Navbar";
import { ProjectModal } from "./components/ProjectModal";
import {
  Reveal3D,
  SpatialCube3D,
  TiltCard3D,
  useScrollProgress,
} from "./components/ScrollMotion";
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
  const [inspectedProject, setInspectedProject] = useState<ProjectItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [liveGitHub, setLiveGitHub] = useState<GitHubLiveStats>({
    publicRepos: 39,
    followers: 1,
  });

  const { progress, scrollY } = useScrollProgress();
  const timelineRef = useRef<HTMLDivElement>(null);
  const [timelineFill, setTimelineFill] = useState(0.2);

  useEffect(() => {
    const el = timelineRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const viewportMid = window.innerHeight * 0.68;
    const ratio = (viewportMid - rect.top) / Math.max(1, rect.height);
    setTimelineFill(Math.min(1, Math.max(0.08, ratio)));
  }, [scrollY]);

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
        // Keep verified static snapshot when offline or rate-limited
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "all") return PROJECTS;
    return PROJECTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const activeStep = useMemo(
    () =>
      THINKING_PIPELINE.find((step) => step.id === activeStepId) ??
      THINKING_PIPELINE[0],
    [activeStepId]
  );

  const gridRotateX = 24 + progress * 16;
  const gridShiftY = -(scrollY * 0.08) % 52;

  return (
    <div id="top">
      {/* Top Scroll Progress Bar */}
      <div className="scroll-progress-track" aria-hidden="true">
        <div
          className="scroll-progress-fill"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* 3D Parallax Perspective Background */}
      <div className="bg-canvas" aria-hidden="true">
        <div
          className="bg-grid-3d"
          style={{
            transform: `rotateX(${gridRotateX.toFixed(2)}deg) translate3d(0, ${gridShiftY.toFixed(1)}px, 0)`,
          }}
        />
        <div
          className="bg-orb bg-orb-sky"
          style={{
            transform: `translate3d(${(progress * 90).toFixed(1)}px, ${(progress * -70).toFixed(1)}px, 0)`,
          }}
        />
        <div
          className="bg-orb bg-orb-amber"
          style={{
            transform: `translate3d(${(progress * -80).toFixed(1)}px, ${(progress * -90).toFixed(1)}px, 0)`,
          }}
        />
      </div>

      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main>
        {/* HERO */}
        <section className="hero">
          <div className="container hero-grid">
            <Reveal3D variant="tilt-left" className="hero-left">
              <div className="status-pill">
                <span className="pulse-dot" />
                <span>{PROFILE.tagline}</span>
              </div>

              <h1 className="hero-title">
                Building clarity across{" "}
                <span className="accent-text">B2B growth, operations &amp; software.</span>
              </h1>

              <p className="hero-lead">{PROFILE.headline}</p>
              <p className="hero-sub">{PROFILE.bio}</p>

              <div className="hero-roles">
                {PROFILE.roleBadges.map((badge) => (
                  <span key={badge} className="role-chip">
                    {badge}
                  </span>
                ))}
              </div>

              <div className="hero-cta">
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
            </Reveal3D>

            {/* 3D INTERACTIVE SYSTEM DOSSIER CARD */}
            <Reveal3D variant="tilt-right" delay={120}>
              <TiltCard3D maxTilt={8}>
                <aside className="dossier-card" aria-label="Profile telemetry card">
                  <div className="dossier-top depth-layer-1" style={{ justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                      <div className="avatar-wrap">
                        <img
                          src={PROFILE.avatarUrl}
                          alt={`${PROFILE.name} GitHub avatar`}
                          className="avatar"
                          width={70}
                          height={70}
                        />
                        <span className="avatar-badge" title="Verified GitHub Profile">
                          <CheckCircle2 size={14} />
                        </span>
                      </div>
                      <div className="dossier-meta">
                        <h2>{PROFILE.name}</h2>
                        <div className="dossier-handle">
                          github.com/{PROFILE.handle} · Sales Manager
                        </div>
                        <div className="dossier-loc">
                          <MapPin size={13} />
                          <span>{PROFILE.location}</span>
                        </div>
                      </div>
                    </div>

                    <SpatialCube3D scrollProgress={progress} />
                  </div>

                  <div className="stats-grid depth-layer-2">
                    <div className="stat-tile">
                      <div className="stat-value">{PROFILE.snapshotStats[0].value}</div>
                      <div className="stat-label">{PROFILE.snapshotStats[0].label}</div>
                      <div className="stat-detail">{PROFILE.snapshotStats[0].detail}</div>
                    </div>
                    <div className="stat-tile">
                      <div className="stat-value">{liveGitHub.publicRepos}+</div>
                      <div className="stat-label">Public GitHub Repos</div>
                      <div className="stat-detail">TypeScript, Python, C#, Swift</div>
                    </div>
                    <div className="stat-tile">
                      <div className="stat-value">{PROFILE.snapshotStats[2].value}</div>
                      <div className="stat-label">{PROFILE.snapshotStats[2].label}</div>
                      <div className="stat-detail">{PROFILE.snapshotStats[2].detail}</div>
                    </div>
                    <div className="stat-tile">
                      <div className="stat-value">{PROFILE.snapshotStats[3].value}</div>
                      <div className="stat-label">{PROFILE.snapshotStats[3].label}</div>
                      <div className="stat-detail">{PROFILE.snapshotStats[3].detail}</div>
                    </div>
                  </div>

                  <div className="dossier-footer depth-layer-1">
                    <span className="live-signal">
                      <Terminal size={13} color="var(--accent-bright)" />
                      <span>PROJECTS × OPS × RESEARCH × TECH</span>
                    </span>
                    <span>SCROLL DEPTH {Math.round(progress * 100)}%</span>
                  </div>
                </aside>
              </TiltCard3D>
            </Reveal3D>
          </div>
        </section>

        {/* PILLARS + THINKING LOOP */}
        <section id="about" className="section">
          <div className="container">
            <Reveal3D variant="flip-up" className="section-header">
              <div>
                <span className="section-index">01 · WHAT I BRING</span>
                <h2 className="section-title">Execution discipline meets engineering leverage</h2>
                <p className="section-desc">
                  My work sits where commercial ownership, market research, and practical software
                  engineering reinforce each other.
                </p>
              </div>
            </Reveal3D>

            <div className="pillars-grid" style={{ marginBottom: "34px" }}>
              {PILLARS.map((pillar, idx) => (
                <Reveal3D
                  key={pillar.title}
                  variant="flip-up"
                  delay={idx * 85}
                >
                  <TiltCard3D maxTilt={7} style={{ height: "100%" }}>
                    <article className="pillar-card" style={{ height: "100%" }}>
                      <span className="pillar-symbol depth-layer-1" aria-hidden="true">
                        {pillar.symbol}
                      </span>
                      <h3 className="pillar-title depth-layer-1">{pillar.title}</h3>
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
                </Reveal3D>
              ))}
            </div>

            <Reveal3D variant="zoom-depth" delay={120}>
              <div className="pipeline-shell">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                    marginBottom: "18px",
                  }}
                >
                  <div>
                    <span className="section-index" style={{ marginBottom: "4px" }}>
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

                <div className="pipeline-steps" role="tablist" aria-label="Problem solving pipeline">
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
                      {activeStep.index} · {activeStep.title} — Commercial &amp; Operations Lens
                    </div>
                    <p>{activeStep.businessAngle}</p>
                  </div>
                  <div className="angle-box">
                    <div className="angle-label amber">
                      {activeStep.index} · {activeStep.title} — Engineering &amp; Systems Lens
                    </div>
                    <p>{activeStep.engineeringAngle}</p>
                  </div>
                </div>
              </div>
            </Reveal3D>
          </div>
        </section>

        {/* PROJECTS SHOWCASE */}
        <section id="projects" className="section">
          <div className="container">
            <Reveal3D variant="flip-up" className="section-header">
              <div>
                <span className="section-index">03 · SHIPPED SYSTEMS &amp; REPOSITORIES</span>
                <h2 className="section-title">Proof-of-work across desktop, web, AI &amp; mobile</h2>
                <p className="section-desc">
                  Selected public repositories from{" "}
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--accent-bright)", textDecoration: "underline" }}
                  >
                    github.com/{PROFILE.handle}
                  </a>
                  . Hover cards for 3D depth or click Architecture to inspect details.
                </p>
              </div>

              <div className="filter-bar" role="group" aria-label="Filter projects by category">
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
            </Reveal3D>

            <div className="projects-grid">
              {filteredProjects.map((project, idx) => (
                <Reveal3D
                  key={project.id}
                  variant={idx % 3 === 0 ? "tilt-left" : idx % 3 === 2 ? "tilt-right" : "flip-up"}
                  delay={(idx % 3) * 90}
                >
                  <TiltCard3D maxTilt={7} style={{ height: "100%" }}>
                    <article className="project-card">
                      <div>
                        <div className="project-top-row depth-layer-1">
                          <span className="cat-badge">{project.categoryLabel}</span>
                          <span className="lang-meta">
                            <span>{project.language}</span>
                            {typeof project.stars === "number" && project.stars > 0 && (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "3px" }}>
                                <Star size={12} /> {project.stars}
                              </span>
                            )}
                            {typeof project.forks === "number" && project.forks > 0 && (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "3px" }}>
                                <GitFork size={12} /> {project.forks}
                              </span>
                            )}
                          </span>
                        </div>

                        <h3 className="project-title depth-layer-1">{project.title}</h3>
                        <div className="project-subtitle">{project.subtitle}</div>
                        <p className="project-summary">{project.summary}</p>
                        <div className="impact-callout">{project.impact}</div>
                      </div>

                      <div>
                        <div className="stack-row" style={{ marginBottom: "14px" }}>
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
                </Reveal3D>
              ))}
            </div>

            <Reveal3D variant="zoom-depth" delay={100}>
              <div
                className="card-panel"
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
                  <span style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginLeft: "8px" }}>
                    Consistent structured coding practice alongside commercial operations leadership.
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
            </Reveal3D>
          </div>
        </section>

        {/* EXPERIENCE */}
        <section id="experience" className="section">
          <div className="container">
            <Reveal3D variant="flip-up" className="section-header">
              <div>
                <span className="section-index">04 · CAREER TRAJECTORY</span>
                <h2 className="section-title">From Amazon QA &amp; tooling to B2B Sales leadership</h2>
                <p className="section-desc">
                  6 roles across IT, software sales, real estate analytics, and edtech — anchored in
                  measurable conversion lifts, CRM discipline, and technical depth.
                </p>
              </div>
            </Reveal3D>

            <div className="timeline-wrap" ref={timelineRef}>
              <div className="timeline-rail" aria-hidden="true">
                <div
                  className="timeline-rail-fill"
                  style={{ transform: `scaleY(${timelineFill})` }}
                />
              </div>

              <div className="timeline">
                {EXPERIENCE.map((item, idx) => (
                  <Reveal3D
                    key={`${item.company}-${item.role}`}
                    variant={idx % 2 === 0 ? "tilt-left" : "flip-up"}
                    delay={idx * 65}
                    className="exp-card-wrap"
                  >
                    <span className="exp-node-dot" aria-hidden="true" />
                    <article className="exp-card">
                      <div className="exp-head">
                        <div>
                          <h3 className="exp-role">{item.role}</h3>
                          <div className="exp-company">
                            {item.company} ·{" "}
                            <span style={{ color: "var(--text-soft)" }}>{item.tag}</span>
                          </div>
                        </div>
                        <div className="exp-right">
                          <span className="exp-dates">{item.dates}</span>
                          {item.metric && <span className="exp-metric">{item.metric}</span>}
                        </div>
                      </div>
                      <ul className="exp-bullets">
                        {item.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    </article>
                  </Reveal3D>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CAPABILITIES, PRINCIPLES, EDUCATION & AWARDS */}
        <section id="capabilities" className="section">
          <div className="container">
            <Reveal3D variant="flip-up" className="section-header">
              <div>
                <span className="section-index">05 · CAPABILITY MAP &amp; PRINCIPLES</span>
                <h2 className="section-title">Skills, operating principles &amp; credentials</h2>
              </div>
            </Reveal3D>

            <div className="two-col" style={{ marginBottom: "22px" }}>
              {SKILL_GROUPS.map((group, idx) => (
                <Reveal3D
                  key={group.title}
                  variant={idx % 2 === 0 ? "tilt-left" : "tilt-right"}
                  delay={idx * 70}
                >
                  <div className="card-panel" style={{ height: "100%" }}>
                    <h3>{group.title}</h3>
                    <div className="skills-wrap">
                      {group.items.map((skill) => (
                        <span key={skill} className="skill-chip">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </Reveal3D>
              ))}
            </div>

            <div className="principles-grid" style={{ marginBottom: "22px" }}>
              {PRINCIPLES.map((item, idx) => (
                <Reveal3D key={item.quote} variant="zoom-depth" delay={idx * 65}>
                  <TiltCard3D maxTilt={6} style={{ height: "100%" }}>
                    <div className="principle-card" style={{ height: "100%" }}>
                      <p className="principle-quote depth-layer-1">{item.quote}</p>
                      <p className="principle-note">{item.note}</p>
                    </div>
                  </TiltCard3D>
                </Reveal3D>
              ))}
            </div>

            <div className="two-col">
              <Reveal3D variant="tilt-left" delay={60}>
                <div className="card-panel" style={{ height: "100%" }}>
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
              </Reveal3D>

              <Reveal3D variant="tilt-right" delay={120}>
                <div className="card-panel" style={{ height: "100%" }}>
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
              </Reveal3D>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="section">
          <div className="container">
            <Reveal3D variant="zoom-depth">
              <TiltCard3D maxTilt={4}>
                <div className="contact-box">
                  <div className="depth-layer-1">
                    <span className="section-index">06 · CONNECT</span>
                    <h2 className="section-title" style={{ marginBottom: "10px" }}>
                      Interested in B2B growth, operations, or building practical systems?
                    </h2>
                    <p style={{ color: "var(--text-muted)", margin: "0 0 22px", maxWidth: "52ch" }}>
                      Always open to conversations around revenue &amp; operations leadership, CRM
                      transformation, or collaborative software projects. Let&apos;s build something
                      useful.
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                      <a href={`mailto:${PROFILE.email}`} className="btn btn-primary">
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
                        <span className="contact-row-text">{PROFILE.email}</span>
                      </span>
                      <span className="cmd-hint">{copiedEmail ? "Copied!" : "Copy"}</span>
                    </button>

                    <a href={`tel:${PROFILE.phone.replace(/\s+/g, "")}`} className="contact-row">
                      <span className="contact-row-left">
                        <Phone size={16} color="var(--accent-bright)" />
                        <span className="contact-row-text">{PROFILE.phone}</span>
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
                        <span className="contact-row-text">github.com/{PROFILE.handle}</span>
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
                        <span className="contact-row-text">in/yuvaraj-govindarajan</span>
                      </span>
                      <ExternalLink size={14} color="var(--text-soft)" />
                    </a>
                  </div>
                </div>
              </TiltCard3D>
            </Reveal3D>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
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
