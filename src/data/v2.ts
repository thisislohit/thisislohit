// Lohit 2.0: personal and independent work, built with AI agents
// (agentic engineering). Images live in public/v2/.

export interface V2Project {
  id: string;
  name: string;
  /** who it is for or published by */
  by?: string;
  headline: string;
  summary: string;
  points: string[];
  stack: string[];
  accent: string;
  /** phone screenshots (portrait) */
  shots?: string[];
  /** app icons shown in a row */
  icons?: { src: string; label: string }[];
}

export interface V2Site {
  name: string;
  url: string;
  image: string;
  summary: string;
  stack: string[];
}

export const v2Projects: V2Project[] = [
  {
    id: "potatopos",
    name: "PotatoPOS",
    by: "MasterOps Technologies Ltd",
    headline: "A whole restaurant platform. Six apps, one backend.",
    summary:
      "Multi-tenant restaurant SaaS: the till, self-service kiosk, kitchen and collection displays, delivery driver and customer apps, all on one NestJS API, with a Next.js back office.",
    points: ["6 Flutter apps in one Melos monorepo", "NestJS API on PostgreSQL 17", "Next.js back office", "Docker Compose behind nginx / Caddy"],
    stack: ["Flutter", "NestJS", "PostgreSQL", "Next.js", "Docker"],
    accent: "#e9a23b",
    icons: [
      { src: "/v2/potatopos-operator.png", label: "Operator" },
      { src: "/v2/potatopos-kiosk.png", label: "Kiosk" },
      { src: "/v2/potatopos-kitchen.png", label: "Kitchen" },
      { src: "/v2/potatopos-collection.png", label: "Collection" },
      { src: "/v2/potatopos-driver.png", label: "Driver" },
    ],
  },
  {
    id: "potato-master",
    name: "Potato Master",
    by: "Spotlight Eats",
    headline: "Food safety and operations for restaurant groups.",
    summary:
      "Replaces paper checklists for multi-site UK restaurant groups: opening and closing routines, compliance, rotas, payroll and live revenue across every venue, with Bluetooth temperature sensors and label printers.",
    points: ["Live dashboard across venues", "Compliance checklists and temperature logs", "Rotas, leave and payroll", "Bluetooth sensors and label printers"],
    stack: ["React", "TypeScript", "MySQL", "Flutter"],
    accent: "#8b5cf6",
    shots: ["/v2/potatomaster-venues.jpg", "/v2/potatomaster-compliance.jpg", "/v2/potatomaster-rota.jpg"],
  },
];

export const v2Sites: V2Site[] = [
  {
    name: "Zia Pizza",
    url: "https://www.ziapizza.co.uk/",
    image: "/v2/site-ziapizza.jpg",
    summary: "Stone-baked pizza in Salisbury and Westbury: menus, locations, offers, loyalty, table booking and online ordering.",
    stack: ["Next.js", "nginx"],
  },
  {
    name: "The Lamb on the Strand",
    url: "https://www.thelambonthestrand.co.uk/",
    image: "/v2/site-lamb.jpg",
    summary: "A Trowbridge pub: dining, Sunday roast, seasonal menus, online ordering and table booking.",
    stack: ["nginx"],
  },
  {
    name: "The Sponsor Finder",
    url: "https://thesponsorfinder.com/",
    image: "/v2/site-sponsor.jpg",
    summary: "Search 126,000+ UK visa-sponsoring employers with hiring signals, job listings and SOC codes.",
    stack: ["Next.js", "nginx"],
  },
];

export const v2Stack: { group: string; items: string[] }[] = [
  { group: "Apps", items: ["Flutter", "Unity", "AR (EasyAR)", "Swift / SwiftUI", "React", "Next.js"] },
  { group: "Backend", items: ["Node.js", "NestJS", "Express", "REST APIs"] },
  { group: "Data", items: ["PostgreSQL", "MySQL", "SQL", "Firebase"] },
  { group: "Ship", items: ["Docker", "nginx", "Caddy", "Linux VPS"] },
  { group: "AI", items: ["Claude Code", "Agentic workflows", "Playwright tests"] },
];

export const v2Steps = [
  { title: "Plan", text: "I set the architecture, data model and the rules the agents follow." },
  { title: "Build with Claude", text: "Agents write most of the code, one reviewed change at a time." },
  { title: "Test", text: "Every change runs against type checks, linters and end-to-end tests." },
  { title: "Ship", text: "Docker images, behind nginx, on my own servers and domains." },
];

export const v2More: { name: string; platform: string; summary: string; stack: string[] }[] = [
  {
    name: "RupeeRadar",
    platform: "iPhone",
    summary: "Private, offline-first personal finance: works out what you can actually spend from real balances, cards, EMIs and money owed to friends.",
    stack: ["Swift 6", "SwiftUI", "SwiftData", "Swift Charts"],
  },
  {
    name: "Bike Ride Tracker",
    platform: "iPhone",
    summary: "Local-first GPS tracker for motorcycle and bicycle rides: live speed cockpit, routes on a map and ride history.",
    stack: ["SwiftUI", "Core Location", "MapKit", "Supabase"],
  },
  {
    name: "NoiseWatch",
    platform: "iPhone",
    summary: "A companion app for a smartwatch: connects over Bluetooth LE, reads Apple Health activity, runs workouts and reminders.",
    stack: ["SwiftUI", "Core Bluetooth", "HealthKit"],
  },
  {
    name: "Lyrics Engine",
    platform: "macOS",
    summary: "Synced lyrics for whatever is playing, in a floating window over your desktop, with a search panel to pick the right version.",
    stack: ["Swift", "AppKit", "LRCLIB API"],
  },
  {
    name: "Dream House",
    platform: "Web",
    summary: "A house designed as an architect's sketchbook: a hand-drawn 3D model with camera tours, floor plans and a material board.",
    stack: ["React", "React Three Fiber", "Vite"],
  },
];

export const v2Numbers = [
  { value: "11", label: "products built with AI agents" },
  { value: "4", label: "platforms: iOS, Android, macOS, web" },
  { value: "6", label: "apps in one PotatoPOS monorepo" },
  { value: "3", label: "websites live on real domains" },
];
