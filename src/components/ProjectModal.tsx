import { useEffect } from "react";
import { ExternalLink, GitFork, Github, Star, X } from "lucide-react";
import type { ProjectItem } from "../data/profile";

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "16px",
            marginBottom: "16px",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <span className="cat-badge">{project.categoryLabel}</span>
              <span className="lang-meta">{project.language}</span>
              {project.license && <span className="lang-meta">· {project.license}</span>}
              {typeof project.stars === "number" && project.stars > 0 && (
                <span className="lang-meta">
                  <Star size={13} /> {project.stars}
                </span>
              )}
              {typeof project.forks === "number" && project.forks > 0 && (
                <span className="lang-meta">
                  <GitFork size={13} /> {project.forks}
                </span>
              )}
            </div>
            <h3
              id="modal-project-title"
              style={{
                margin: 0,
                fontFamily: "var(--font-display)",
                fontSize: "1.45rem",
              }}
            >
              {project.title}
            </h3>
            <p style={{ margin: "4px 0 0", color: "var(--accent-bright)", fontSize: "0.92rem" }}>
              {project.subtitle}
            </p>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close project details"
          >
            <X size={16} />
          </button>
        </div>

        <p style={{ color: "var(--text-muted)", margin: "0 0 16px", fontSize: "0.95rem" }}>
          {project.summary}
        </p>

        <div className="impact-callout" style={{ marginBottom: "18px" }}>
          SIGNAL // {project.impact}
        </div>

        <div style={{ marginBottom: "18px" }}>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.74rem",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: "var(--text-soft)",
              marginBottom: "10px",
            }}
          >
            Architecture &amp; Key Capabilities
          </div>
          <ul className="exp-bullets">
            {project.highlights.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </div>

        <div className="stack-row" style={{ marginBottom: "22px" }}>
          {project.stack.map((tech) => (
            <span key={tech} className="stack-tag">
              {tech}
            </span>
          ))}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            <Github size={16} />
            View Repository
          </a>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <ExternalLink size={16} />
              Open Live Site
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
