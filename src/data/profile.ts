export type ProjectCategory =
  | "all"
  | "automation"
  | "systems"
  | "crm"
  | "finance";

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, "all">;
  categoryLabel: string;
  language: string;
  license?: string;
  stars?: number;
  forks?: number;
  featured?: boolean;
  summary: string;
  impact: string;
  highlights: string[];
  stack: string[];
  repoUrl: string;
  liveUrl?: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  dates: string;
  tag: string;
  metric?: string;
  bullets: string[];
}

export interface ThinkingStep {
  id: string;
  index: string;
  title: string;
  short: string;
  businessAngle: string;
  engineeringAngle: string;
}

export const PROFILE = {
  name: "Yuvaraj Govindarajan",
  shortName: "Yuvaraj G.",
  handle: "gyuv",
  tagline: "TURNING COMPLEXITY INTO CLARITY",
  headline:
    "I turn complex work into structured, measurable systems — connecting people, process, data, and technology.",
  roleBadges: [
    "Sales Manager",
    "Operations & Market Research",
    "Systems Builder",
  ],
  location: "Chennai, India",
  email: "yraj470@gmail.com",
  phone: "+91 86677 87663",
  github: "https://github.com/gyuv",
  linkedin: "https://www.linkedin.com/in/yuvaraj-govindarajan",
  hackerrank: "https://www.hackerrank.com/Yuvi2",
  avatarUrl: "https://avatars.githubusercontent.com/u/47356679?v=4",
  bio: "Project management, B2B software sales, and operations professional with 5+ years of commercial execution — paired with hands-on software engineering across TypeScript, Python, C#, and Swift. Promoted to Sales Manager in 14 months, 2× Amazon Award recipient, and builder of open-source desktop, AI, and finance tools.",
  snapshotStats: [
    { label: "Years in Sales & Ops", value: "5+", detail: "IT, Real Estate & EdTech" },
    { label: "Public & Built Repos", value: "39+", detail: "TypeScript, Python, C#, Swift" },
    { label: "Fast-Track Promotion", value: "14mo", detail: "Senior RM → Sales Manager" },
    { label: "Amazon Awards", value: "2×", detail: "Spot Award & Star Award" },
  ],
};

export const PILLARS = [
  {
    symbol: "◉",
    title: "Projects",
    items: ["Planning", "Coordination", "Execution", "Delivery"],
    note: "End-to-end ownership from discovery through stakeholder sign-off.",
  },
  {
    symbol: "◇",
    title: "Operations",
    items: ["Workflow", "Process", "Efficiency", "Improvement"],
    note: "Spotting friction in how work actually happens and systematizing it.",
  },
  {
    symbol: "◎",
    title: "Research",
    items: ["Questions", "Evidence", "Analysis", "Insights"],
    note: "Market intelligence, funnel diagnostics, and evidence-backed decisions.",
  },
  {
    symbol: "◆",
    title: "Technology",
    items: ["TypeScript", "Python & C#", "Automation", "AI Tooling"],
    note: "Shipping practical tools where execution discipline meets code.",
  },
];

export const THINKING_PIPELINE: ThinkingStep[] = [
  {
    id: "discover",
    index: "01",
    title: "Discover",
    short: "context · people · constraints",
    businessAngle:
      "Shadow real workflows, interview account stakeholders, and map commercial bottlenecks before proposing changes.",
    engineeringAngle:
      "Inspect APIs, OS constraints, and user failure modes directly instead of assuming requirements on paper.",
  },
  {
    id: "research",
    index: "02",
    title: "Research",
    short: "data · evidence · patterns",
    businessAngle:
      "Audit CRM funnel drop-offs, lead source conversion rates, and market research signals to isolate high-leverage gaps.",
    engineeringAngle:
      "Benchmark protocols, test edge cases (TLS, rate limits, offline formats), and verify assumptions with real data.",
  },
  {
    id: "structure",
    index: "03",
    title: "Structure",
    short: "process · priorities · ownership",
    businessAngle:
      "Define clear stage gates, SLAs, reporting cadences, and commercial ownership across sales and delivery teams.",
    engineeringAngle:
      "Model clean state machines, SQLite/PostgreSQL schemas, and modular plugin boundaries that survive scale.",
  },
  {
    id: "execute",
    index: "04",
    title: "Execute",
    short: "plan · coordinate · deliver",
    businessAngle:
      "Drive C-level demos, proposal negotiations, and cross-functional rollouts with consistent pipeline discipline.",
    engineeringAngle:
      "Ship cross-platform desktop apps, PWAs, native macOS utilities, and automated CI/CD release pipelines.",
  },
  {
    id: "measure",
    index: "05",
    title: "Measure",
    short: "telemetry · conversion · ROI",
    businessAngle:
      "Track repeat business (+20%), lead conversion lifts (+10–20%), and churn reduction via Power BI & CRM telemetry.",
    engineeringAngle:
      "Verify coverage metrics, unit/integration suites, and structured audit logs instead of relying on guesswork.",
  },
  {
    id: "improve",
    index: "06",
    title: "Improve",
    short: "simplify · automate · document",
    businessAngle:
      "Turn one-off wins into repeatable playbooks, CRM automations, and self-serve reporting templates.",
    engineeringAngle:
      "Eliminate manual steps with checkpointing, self-updating releases, and crystal-clear documentation.",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "mappulse",
    title: "MapPulse",
    subtitle: "Tile-by-Tile Business Lead Discovery & Enrichment",
    category: "automation",
    categoryLabel: "Automation & Data",
    language: "TypeScript",
    license: "MIT",
    featured: true,
    summary:
      "Free, open-source cross-platform desktop app that bypasses Google Maps' 100-result cap using adaptive quadtree tile splitting and website contact enrichment.",
    impact: "224 unique leads & 88 verified emails in 106s (Dubai benchmark)",
    highlights: [
      "Adaptive circle-clipped tile grid that subdivides crowded tiles into 4 until full area coverage is reached.",
      "Extracts 30+ fields plus emails from mailto, JSON-LD, Cloudflare-obfuscated text, and /contact pages with MX checks.",
      "SQLite checkpointing per tile/lead for crash-safe pause/resume, plus failure classification (429, CAPTCHA, consent).",
      "Swappable browser engines (Patchright / Camoufox), HTTP clients (impit Chrome-TLS), exporters (CSV/HubSpot/Sheets), and optional MCP server.",
    ],
    stack: ["TypeScript", "Electron", "SQLite", "Patchright", "MCP Server"],
    repoUrl: "https://github.com/gyuv/mappulse",
    liveUrl: "https://gyuv.github.io/mappulse/",
  },
  {
    id: "webtel-ai-crm",
    title: "Webtel AI CRM & LeadForge",
    subtitle: "Full-Funnel B2B Sales Assistant & Source Attribution",
    category: "crm",
    categoryLabel: "CRM & Business Ops",
    language: "TypeScript",
    featured: true,
    summary:
      "Purpose-built B2B CRM and AI sales assistant tracking every lead from origin source through demos, Indian FY GST quotations, and closed revenue.",
    impact: "Source → Demo → Quotation → Revenue attribution + plain-English AI analytics",
    highlights: [
      "First-class Lead Source modeling with monotonic highestStageRank funnel tracking and conversion analytics.",
      "Indian financial-year GST quotation builder (WT/Q/2026-27/…) with printable PDF output and multi-tier discounts.",
      "Context-grounded AI Sales Assistant (pitch, WhatsApp, objection handling, demo plan) plus read-only AI analytics.",
      "Includes LeadForge companion for lead intelligence, pain-point mapping, and outreach execution.",
    ],
    stack: ["Next.js 15", "React 19", "PostgreSQL", "Prisma 6", "OpenAI SDK"],
    repoUrl: "https://github.com/gyuv/WEBTEL-AI-CRM",
    liveUrl: "https://webtel-ai-crm.vercel.app",
  },
  {
    id: "pocha",
    title: "Pocha",
    subtitle: "Privacy-First Subscription & Renewal Ledger",
    category: "finance",
    categoryLabel: "Finance & Mobile",
    language: "TypeScript",
    featured: true,
    summary:
      "Offline-first personal finance ledger built as an iOS Web App (PWA) and native Android APK to track subscriptions, trials, and bills with zero cloud lock-in.",
    impact: "Time-aware BillingSegment[] engine · 150 presets · 153 ISO currencies",
    highlights: [
      "Immutable BillingSegment[] timeline preserves historical price hikes, pauses, and trial conversions.",
      "Interactive renewal calendar, 6-month cashflow forecast, budget cap alerts, and SVG category distribution chart.",
      "4-digit SHA-256 privacy PIN lock and AES-256-GCM encrypted backups (PBKDF2 120k iterations).",
      "Offline Service Worker for iOS Safari PWA + Capacitor 6 Android shell with native local notifications.",
    ],
    stack: ["React 19", "TypeScript", "Vite", "Capacitor 6", "Web Crypto"],
    repoUrl: "https://github.com/gyuv/Pocha",
  },
  {
    id: "youtube-ai-agent",
    title: "Lumen Cloud",
    subtitle: "Cloud-Hosted YouTube Automation Studio",
    category: "automation",
    categoryLabel: "Automation & AI",
    language: "JavaScript",
    license: "MIT",
    stars: 4,
    forks: 50,
    featured: true,
    summary:
      "Browser-managed studio that plans, scripts, voices, renders, and schedules YouTube Shorts and long-form videos using free cloud infrastructure.",
    impact: "4★ · 50 forks on GitHub · Zero local machine uptime required",
    highlights: [
      "Gemini topic discovery & script generation with scene-by-scene repair and live preview before rendering.",
      "Microsoft Edge neural TTS voices (including Indian English & Hindi) with word-timed captions.",
      "Automated 1080p video assembly on GitHub Actions using Remotion and publishing via YouTube Data API v3.",
      "Built-in video/playlist transcript researcher with search highlighting and one-click production launch.",
    ],
    stack: ["Next.js", "Supabase", "Gemini", "Remotion", "GitHub Actions"],
    repoUrl: "https://github.com/gyuv/youtube-ai-agent",
    liveUrl: "https://youtube-ai-agent-cloud.vercel.app",
  },
  {
    id: "dsc-sync",
    title: "DSC-Sync",
    subtitle: "Multi-User USB Digital Signature Bridge over RDP",
    category: "systems",
    categoryLabel: "Desktop & Systems",
    language: "C#",
    featured: true,
    summary:
      "Self-contained .NET 8 NativeAOT bridge allowing 15+ simultaneous RDP users on Windows Server 2019 to use local USB DSC tokens for GST, MCA V3, Income Tax, and PDF signing.",
    impact: "Zero-config RDP Virtual Channel · <1s hot-swap · 34 automated tests",
    highlights: [
      "Relays emSigner loopback ports per RDS session via PID-to-session socket lookup and automatic leader election.",
      "NativeAOT PKCS#11 v2.40 module (DSC-Sync-P11.dll) forwards RSA/PSS signing operations to the local physical token.",
      "MITM-resistant pairing with HMAC-SHA256 nonces and TLS certificate channel binding.",
      "Includes WPF tray dashboard, Quick PDF Signer, health auto-fix, and Excel usage audit reports.",
    ],
    stack: ["C# / .NET 8", "NativeAOT", "PKCS#11", "RDP DVC", "WPF"],
    repoUrl: "https://github.com/gyuv/DSC-SYNC",
  },
  {
    id: "apk-runner",
    title: "Apk-Runner",
    subtitle: "Zero-Dependency Cross-Platform Android App Runner",
    category: "systems",
    categoryLabel: "Desktop & Systems",
    language: "Python",
    stars: 1,
    summary:
      "Pure Python (~30 KB, zero external packages) CLI and local web dashboard to inspect, unpack, and run Android APKs/XAPKs across macOS, Windows, and Linux.",
    impact: "Turns Android APKs into native macOS .app bundles with icons & Launchpad integration",
    highlights: [
      "Automatically selects Mac.apk native execution on Apple Silicon or hardware-accelerated emulator + scrcpy.",
      "Parses APK resources.arsc and adaptive icons offline to generate standalone macOS .app launchers.",
      "Local 127.0.0.1 stdlib dashboard with drag-and-drop install, orientation control, and shared folder sync.",
    ],
    stack: ["Python Stdlib", "Android SDK", "scrcpy", "macOS AppKit/CLI"],
    repoUrl: "https://github.com/gyuv/Apk-Runner",
  },
  {
    id: "taskmatrix-ai",
    title: "TaskMatrix AI",
    subtitle: "18-Tool Zero-Server Privacy Ops Suite",
    category: "finance",
    categoryLabel: "Finance & Productivity",
    language: "TypeScript",
    summary:
      "Enterprise-grade browser suite running 18 legal, finance, security, developer, and media utilities 100% locally via Web APIs with zero outbound data transfer.",
    impact: "18 client-side tools · BigNumber.js exact tax math · PDF.js + Web Crypto",
    highlights: [
      "Document & Legal Ops: rasterizing PDF Redactor, PDF Editor with e-signatures, LCS Contract Diff, NDA/MSA generator.",
      "Finance Ops: exact-precision Invoice & Tax Engine, real-time Meeting Cost Ticker, Freelance Pay Estimator.",
      "Security & Dev: EXIF stripper, AES-256-GCM Vault, JWT debugger, SQL formatter, SVG optimizer, CIDR calculator.",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "PDF.js", "BigNumber.js"],
    repoUrl: "https://github.com/gyuv/TaxFlow",
    liveUrl: "https://tax-flow-six-umber.vercel.app",
  },
  {
    id: "winremoteops",
    title: "WinRemoteOps",
    subtitle: "Agentless macOS Fleet Monitor for Windows VMs",
    category: "systems",
    categoryLabel: "Desktop & Systems",
    language: "TypeScript",
    summary:
      "macOS Electron desktop app for monitoring and managing remote Windows servers over WinRM/PowerShell, SSH, jump hosts, or Tailscale without installing agents.",
    impact: "Live 60s Recharts telemetry · Keychain-encrypted credentials · Self-updating DMG",
    highlights: [
      "Continuous TCP latency checks, radial CPU/RAM/disk gauges, and 3s-refresh top-10 process manager with inline Kill.",
      "Command Center with multi-step Smart Boost, network reset, disk cleanup, and Tailscale one-paste VM onboarding.",
      "Supports TLS certificate pinning, SSH fallback, and Jump Host routing for VMs behind shared public IPs.",
    ],
    stack: ["Electron", "React", "TypeScript", "WinRM / SSH", "Recharts"],
    repoUrl: "https://github.com/gyuv/VM-Manager",
  },
  {
    id: "antigravity-macos",
    title: "Antigravity Code for macOS",
    subtitle: "Native Universal SwiftUI Autonomous Coding Agent",
    category: "automation",
    categoryLabel: "Automation & AI",
    language: "Swift",
    summary:
      "Native Universal 2 macOS SwiftUI desktop app and agcode CLI implementing a ReAct coding agent loop on top of the Gemini function-calling API.",
    impact: "Universal arm64 + x86_64 SwiftUI app + PTY terminal + Review/Turbo approval gates",
    highlights: [
      "Shared AntigravityCore engine powering both the SwiftUI inspector GUI and the agcode terminal REPL.",
      "Full PTY command execution (openpty + posix_spawn), unified diff patching, and JSONL audit logging.",
      "Risk-classified Review / Turbo / Auto permission modes with macOS Keychain and Vertex AI credential support.",
    ],
    stack: ["Swift 5.9", "SwiftUI", "Gemini SSE API", "PTY / POSIX", "macOS Keychain"],
    repoUrl: "https://github.com/gyuv/antigravity_overloaded_mac",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "Sales Manager",
    company: "Webtel Electrosoft Ltd",
    dates: "Aug 2025 — Present",
    tag: "Current Role",
    metric: "Promoted in 14 months",
    bullets: [
      "Spearheads prospecting and business development for B2B software sales, setting up stakeholder meetings to expand the enterprise pipeline.",
      "Owns a portfolio of key accounts, driving recurring revenue growth through upselling, add-on packages, and renewals.",
      "Leads corporate B2B sales cycles end-to-end, presenting to and negotiating directly with C-level executives.",
      "Prepares commercial proposals and leads negotiations through to signed enterprise agreements.",
    ],
  },
  {
    role: "Senior Relationship Manager",
    company: "Webtel Electrosoft Ltd",
    dates: "Jun 2024 — Jul 2025",
    tag: "Promoted from",
    metric: "+20% repeat business · +10% conversion",
    bullets: [
      "Integrated CRM tools and automated lead-tracking workflows, lifting lead conversion by 10%.",
      "Applied client-behavior data analysis to target outreach, increasing repeat business by 20%.",
      "Partnered with engineering and delivery teams on software rollouts, improving reporting accuracy.",
    ],
  },
  {
    role: "Portfolio Manager — Data-Driven Real Estate Solutions",
    company: "Square Yards",
    dates: "May 2023 — Dec 2023",
    tag: "Real Estate",
    metric: "+20% lead generation",
    bullets: [
      "Built Power BI dashboards tracking market trends and property performance to guide client investment decisions.",
      "Ran SEO and digital acquisition initiatives that grew qualified lead generation by 20%.",
      "Negotiated complex property transactions backed by client data insights and CRM reporting.",
    ],
  },
  {
    role: "Senior Presales Associate — EdTech Solutions",
    company: "BYJU'S",
    dates: "Dec 2021 — Feb 2023",
    tag: "EdTech",
    metric: "+20% conversion · −5% churn",
    bullets: [
      "Delivered data-backed product presentations that improved lead conversion by 20%.",
      "Monitored sales pipelines and forecasted demand through structured CRM dashboards.",
      "Collaborated with technical teams to resolve product issues quickly, cutting customer churn by 5%.",
    ],
  },
  {
    role: "Freelance IT Consultant",
    company: "Independent · Chennai",
    dates: "Apr 2020 — Nov 2021",
    tag: "Consulting",
    bullets: [
      "Designed SEO-driven digital marketing campaigns expanding lead pipelines for SMB clients.",
      "Advised small businesses on CRM adoption to streamline customer interaction lifecycles.",
      "Built practical workflow automations that eliminated repetitive manual reporting and follow-up tasks.",
    ],
  },
  {
    role: "Digital Associate — Software Testing & QA",
    company: "Amazon Development Center",
    dates: "Aug 2018 — Mar 2020",
    tag: "Foundation",
    metric: "Spot Award & Star Award",
    bullets: [
      "Executed manual functional and regression testing, surfacing critical defects to protect customer experience.",
      "Designed and ran test suites alongside developers to verify fixes and accelerate release quality.",
      "Earned Amazon's Spot Award for building a QA team productivity tool and Star Award for top defect resolution.",
    ],
  },
];

export const SKILL_GROUPS = [
  {
    title: "Sales & Account Leadership",
    accent: "sky",
    items: [
      "B2B / SaaS Sales",
      "Business Development",
      "Pipeline Management",
      "C-Level Engagement",
      "Contract Negotiation",
      "Account Retention & Upselling",
    ],
  },
  {
    title: "CRM, Operations & Research",
    accent: "amber",
    items: [
      "Salesforce",
      "HubSpot",
      "Zoho CRM",
      "LeadSquared",
      "Market Research",
      "Workflow Automation",
    ],
  },
  {
    title: "Data & Business Intelligence",
    accent: "emerald",
    items: [
      "Power BI",
      "Microsoft Excel",
      "Google Analytics",
      "SQL / SQLite",
      "Funnel Attribution",
      "Demand Forecasting",
    ],
  },
  {
    title: "Engineering & Systems",
    accent: "violet",
    items: [
      "TypeScript / React / Next.js",
      "Python",
      "C# / .NET",
      "Swift / SwiftUI",
      "Electron & Capacitor",
      "Git / GitHub Actions",
    ],
  },
];

export const PRINCIPLES = [
  { quote: "Clarity over complexity.", note: "Make the structure obvious to everyone in the room." },
  { quote: "Systems over heroics.", note: "Repeatable processes outlast last-minute saves." },
  { quote: "Evidence over assumptions.", note: "Let CRM telemetry, logs, and market data decide." },
  { quote: "Automation over repetition.", note: "If a workflow happens weekly, script or checkpoint it." },
  { quote: "Documentation over memory.", note: "Write down decisions so teams move without bottlenecks." },
  { quote: "Progress over perfection.", note: "Ship measurable improvements, test, and iterate." },
];

export const EDUCATION = [
  {
    degree: "B.E., Electronics & Communication Engineering",
    school: "Rajalakshmi Engineering College",
    dates: "2015 — 2018",
  },
  {
    degree: "Diploma, Electronics & Communication Engineering",
    school: "Panimalar Polytechnic College",
    dates: "2012 — 2015",
  },
];

export const AWARDS = [
  "Amazon Spot Award — recognized for designing & building a QA team productivity tool.",
  "Amazon Star Award — recognized for top defect-resolution performance.",
  "Fast-Track Promotion — Senior Relationship Manager to Sales Manager in 14 months at Webtel.",
  "Sustained Commercial Lift — 20%+ lead conversion or repeat-business gains across three consecutive roles.",
];
