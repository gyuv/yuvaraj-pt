import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Copy, Search, SunMoon } from "lucide-react";
import { PROFILE, PROJECTS, type ProjectItem } from "../data/profile";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onToggleTheme: () => void;
  onCopyEmail: () => void;
  onInspectProject: (project: ProjectItem) => void;
}

interface ActionEntry {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onToggleTheme,
  onCopyEmail,
  onInspectProject,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const actions = useMemo<ActionEntry[]>(() => {
    const base: ActionEntry[] = [
      {
        id: "nav-about",
        label: "Jump to Approach & Thinking Pipeline",
        hint: "#about",
        run: () => {
          document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "nav-projects",
        label: "Jump to Shipped Systems & Repositories",
        hint: "#projects",
        run: () => {
          document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "nav-experience",
        label: "Jump to Career Trajectory",
        hint: "#experience",
        run: () => {
          document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "nav-contact",
        label: "Jump to Connect",
        hint: "#contact",
        run: () => {
          document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "copy-email",
        label: `Copy Email (${PROFILE.email})`,
        hint: "Clipboard",
        run: () => {
          onCopyEmail();
          onClose();
        },
      },
      {
        id: "toggle-theme",
        label: "Toggle Dark / Light Theme",
        hint: "Appearance",
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: "open-github",
        label: "Open GitHub Profile (@gyuv)",
        hint: "External",
        run: () => {
          window.open(PROFILE.github, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "open-linkedin",
        label: "Open LinkedIn Profile",
        hint: "External",
        run: () => {
          window.open(PROFILE.linkedin, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
    ];

    const projectActions: ActionEntry[] = PROJECTS.map((project) => ({
      id: `proj-${project.id}`,
      label: `Inspect ${project.title} — ${project.subtitle}`,
      hint: project.language,
      run: () => {
        onClose();
        onInspectProject(project);
      },
    }));

    return [...base, ...projectActions];
  }, [onClose, onCopyEmail, onInspectProject, onToggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
    );
  }, [actions, query]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      onClick={onClose}
    >
      <div className="cmd-card" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-input-wrap">
          <Search size={17} color="var(--text-muted)" />
          <input
            ref={inputRef}
            className="cmd-input"
            placeholder="Search projects, sections, or actions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="kbd">ESC</span>
        </div>

        <div className="cmd-list">
          {filtered.length === 0 ? (
            <div style={{ padding: "18px", color: "var(--text-muted)", fontSize: "0.88rem" }}>
              No matching commands found.
            </div>
          ) : (
            filtered.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className="cmd-item"
                onClick={entry.run}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  {entry.id === "copy-email" ? (
                    <Copy size={14} />
                  ) : entry.id === "toggle-theme" ? (
                    <SunMoon size={14} />
                  ) : (
                    <ArrowUpRight size={14} />
                  )}
                  {entry.label}
                </span>
                <span className="cmd-hint">{entry.hint}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
