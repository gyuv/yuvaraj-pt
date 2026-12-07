# Yuvaraj Govindarajan (`@gyuv`) — Portfolio

**Live Site:** [gyuv.github.io/yuvaraj-pt](https://gyuv.github.io/yuvaraj-pt/)

Personal portfolio website for **Yuvaraj Govindarajan** — B2B Sales Manager, Operations Strategist, and Systems Builder from Chennai, India.

Built with **React 19**, **TypeScript**, **Vite**, and a custom precision-systems design system featuring dark/light themes, a `⌘K` / `Ctrl+K` command palette, an interactive 6-stage thinking pipeline, filterable project architecture inspection modals, and live GitHub profile telemetry.

## Highlights

- **3D Scroll-Activated Experience**: Scroll-progress HUD, 3D perspective parallax background grid, scroll-linked rotating 6-face domain cube (`SpatialCube3D`), cursor-tracked 3D tilt cards with specular glare (`TiltCard3D`), 3D viewport entrance reveals (`Reveal3D`), and a scroll-driven career timeline spine.
- **Grounded Profile & Career Arc**: Synthesizes verified career history (Webtel Electrosoft Ltd, Square Yards, BYJU'S, Freelance IT Consulting, Amazon Development Center) alongside real public repositories from [`github.com/gyuv`](https://github.com/gyuv).
- **Interactive Execution Loop**: Click through *Discover → Research → Structure → Execute → Measure → Improve* to see how commercial operations and software engineering reinforce each other.
- **Shipped Systems Showcase**: Filterable cards for *MapPulse*, *Webtel AI CRM & LeadForge*, *Pocha*, *Lumen Cloud*, *DSC-Sync*, *Apk-Runner*, *TaskMatrix AI*, *WinRemoteOps*, and *Antigravity Code for macOS*, with deep-dive architecture modals.
- **Command Palette (`⌘K` / `Ctrl+K`)**: Instant navigation, project inspection, clipboard email copy, and theme switching.
- **Zero-Config Hosting**: Configured with `base: './'` and an automated `.github/workflows/deploy.yml` workflow for GitHub Pages, and works out of the box on Vercel or Cloudflare Pages.

## Local Development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production bundle in dist/
npm run preview  # preview production bundle
```

## Deploying to GitHub Pages

1. Push to `main`.
2. In your repository settings on GitHub, open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` workflow builds `dist/` and deploys automatically.
