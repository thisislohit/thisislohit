// The apps shown on the phone as the page scrolls, oldest first.
// Every fact here comes from the resume (2026-08-25); headlines are short
// restatements of it, not new claims.
//
// Screenshots: until real ones exist, each app draws a placeholder screen
// (see `kind`). To use real screenshots, drop portrait PNG/JPGs into
// public/apps/<id>/ (e.g. public/apps/grafterr-go/1.png) and list them in
// `screenshots`. The phone steps through them in order.

export type ScreenKind = "pos" | "pay" | "display" | "list" | "dashboard" | "map";

export interface StoreLinks {
  appStore?: string;
  playStore?: string;
}

export interface AppShowcase {
  id: string;
  name: string;
  company: string;
  period: string;
  headline: string;
  summary: string;
  features: string[];
  stack: string[];
  /** placeholder accent, also tints the glow behind the phone */
  accent: string;
  /** which placeholder screen to draw while there is no screenshot */
  kind: ScreenKind;
  /** real screens, status bar already cropped off; the phone steps
   *  through them while this app's chapter scrolls by */
  screenshots?: string[];
  /** colour behind the drawn 9:41 status bar, matched to the screenshots */
  screenBg?: string;
  /** per-screenshot override of screenBg, for screens whose top isn't that colour (a sheet over a dimmed page, a tinted header) */
  shotBg?: Record<string, string>;
  /** "light" = light app, so the status bar is drawn in black */
  screenTone?: "light" | "dark";
  /** per-screenshot override of screenTone for apps mixing dark headers and light sheets */
  shotTone?: Record<string, "light" | "dark">;
  /** where it ships; with both iOS and Android (and screenshots) the iPhone
   *  gets an Android phone standing behind it */
  platforms?: ("iOS" | "Android" | "Windows")[];
  /** "tablet": landscape tablet app, shown on a 3D tablet instead of the phone */
  device?: "phone" | "tablet";
  /** the same app on a tablet (landscape, 2560 × 1600, clean status bar baked in) */
  tabletShots?: string[];
  /** the same app on Windows (2560 × 1600, inside its window) */
  desktopShots?: string[];
  store?: StoreLinks;
}

export const apps: AppShowcase[] = [
  {
    id: "grafterr-pos",
    name: "Grafterr POS",
    company: "FIN Infocom",
    period: "Apr 2023 – Jul 2025",
    headline: "The whole till. Offline-first.",
    summary:
      "A full point of sale for hospitality: menu management, order processing, Stripe payments and printing over Bluetooth, LAN or USB, with real-time sync that keeps working when the network doesn't.",
    features: ["Menu management", "Order processing", "Stripe payments", "Bluetooth / LAN / USB printing", "Offline-first sync"],
    stack: ["Flutter 3", "BLoC", "Hive", "Firebase", "Native Android"],
    accent: "#0071e3",
    kind: "pos",
    screenshots: [
      "/apps/grafterr-pos/home.jpg",
      "/apps/grafterr-pos/menu.jpg",
      "/apps/grafterr-pos/order.jpg",
      "/apps/grafterr-pos/cart.jpg",
      "/apps/grafterr-pos/detail.jpg",
      "/apps/grafterr-pos/pay.jpg",
      "/apps/grafterr-pos/options.jpg",
      "/apps/grafterr-pos/orders.jpg",
      "/apps/grafterr-pos/printers.jpg",
      "/apps/grafterr-pos/connect.jpg",
    ],
    screenBg: "#ffffff",
    shotBg: {
      "/apps/grafterr-pos/detail.jpg": "#757575",
      "/apps/grafterr-pos/pay.jpg": "#fbeae1",
      "/apps/grafterr-pos/options.jpg": "#746b67",
    },
    screenTone: "light",
    platforms: ["iOS", "Android"],
  },
  {
    id: "grafterr-go",
    name: "Grafterr GO!",
    company: "FIN Infocom",
    period: "Apr 2023 – Jul 2025",
    headline: "Tap to Pay. Right on the phone.",
    summary:
      "A high-availability payment app with Stripe Tap to Pay and hardware terminal pairing, making payments more reliable on Android and iOS.",
    features: ["Stripe Tap to Pay", "Terminal pairing", "Native Android bridge", "Resilient payment flow"],
    stack: ["Flutter 3", "BLoC", "Stripe SDK", "Native Java"],
    accent: "#30d158",
    kind: "pay",
    screenshots: [
      "/apps/grafterr-go/home.jpg",
      "/apps/grafterr-go/checkout.jpg",
      "/apps/grafterr-go/charge.jpg",
      "/apps/grafterr-go/tap-to-pay.jpg",
      "/apps/grafterr-go/nfc.jpg",
    ],
    screenBg: "#ffffff",
    screenTone: "light",
    shotBg: { "/apps/grafterr-go/home.jpg": "#f9f9f9" },
    platforms: ["iOS", "Android"],
  },
  {
    id: "collection-display",
    name: "Collection Display",
    company: "FIN Infocom",
    period: "Apr 2023 – Jul 2025",
    headline: "Orders, live on every screen.",
    summary:
      "Real-time order status and promotions on tablets and screens. Owned end to end: UI, architecture, testing and deployment.",
    features: ["Real-time order updates", "Offline synchronization", "Push notifications"],
    stack: ["Flutter 3", "GetX", "Dio", "Firebase", "FCM"],
    accent: "#ff9f0a",
    kind: "display",
    device: "tablet",
    platforms: ["Android"],
    // captured on the Android tablet emulator, against a test location
    screenshots: [
      "/apps/collection-display/lanes.jpg",
      "/apps/collection-display/order.jpg",
      "/apps/collection-display/ready.jpg",
      "/apps/collection-display/staff.jpg",
    ],
  },
  {
    id: "grafterr-driver",
    name: "Grafterr Driver",
    company: "FIN Infocom",
    period: "Apr 2023 – Jul 2025",
    headline: "Every delivery, cash to commission.",
    summary:
      "The delivery driver's app: assigned orders, navigation, cash and card collection on the doorstep, and a live shift summary of earnings, cash due and distance.",
    features: ["Assigned order queue", "Cash on delivery with live change", "Shift commission and float", "Background location tracking"],
    stack: ["Flutter", "Google Maps"],
    accent: "#1f7a8c",
    kind: "map",
    platforms: ["iOS", "Android"],
    // captured on the Android emulator against a test location; the app is
    // a centred phone column there, so each shot is padded below in the
    // app's own background to phone proportions
    screenshots: [
      "/apps/grafterr-driver/orders.jpg",
      "/apps/grafterr-driver/cash.jpg",
      "/apps/grafterr-driver/paid.jpg",
      "/apps/grafterr-driver/delivered.jpg",
      "/apps/grafterr-driver/commission.jpg",
    ],
    screenBg: "#ffffff",
    screenTone: "light",
    shotBg: { "/apps/grafterr-driver/paid.jpg": "#757575" },
  },
  {
    id: "sevaki",
    name: "Sevaki Partner",
    company: "Abilio IT Solutions",
    period: "Aug 2025 – Jan 2026",
    headline: "Clean architecture, end to end.",
    summary: "Built with Clean Architecture and Flutter BLoC, focused on modular, maintainable and testable app development.",
    features: ["Clean Architecture", "Flutter BLoC", "Modular, testable layers"],
    stack: ["Flutter", "BLoC", "Clean Architecture"],
    accent: "#bf5af2",
    kind: "list",
    screenshots: [
      "/apps/sevaki/home.jpg",
      "/apps/sevaki/ongoing.jpg",
      "/apps/sevaki/job.jpg",
      "/apps/sevaki/proofs.jpg",
      "/apps/sevaki/hub.jpg",
      "/apps/sevaki/training.jpg",
    ],
    screenBg: "#ffffff",
    screenTone: "light",
    platforms: ["iOS", "Android"],
  },
  {
    id: "earnivo",
    name: "Earnivo",
    company: "Abilio IT Solutions",
    period: "Aug 2025 – Jan 2026",
    headline: "Fresh cuts, 30-minute delivery.",
    summary: "Built with Clean Architecture and Flutter BLoC — product discovery, custom cut modes, scheduled delivery slots, and cart checkout.",
    features: ["Custom cut & slot booking", "Catalog, detail & cart flow", "iOS & Android release"],
    stack: ["Flutter", "BLoC", "Clean Architecture"],
    accent: "#b88a44",
    kind: "list",
    screenshots: [
      "/apps/earnivo/home.jpg",
      "/apps/earnivo/detail.jpg",
      "/apps/earnivo/cart.jpg",
      "/apps/earnivo/cuts.jpg",
      "/apps/earnivo/slot.jpg",
    ],
    screenBg: "#fffdf9",
    screenTone: "light",
    shotBg: {
      "/apps/earnivo/home.jpg": "#800000",
      "/apps/earnivo/detail.jpg": "#dfd6d9",
      "/apps/earnivo/cuts.jpg": "#757373",
    },
    shotTone: {
      "/apps/earnivo/home.jpg": "dark",
      "/apps/earnivo/cuts.jpg": "dark",
    },
    platforms: ["iOS", "Android"],
  },
  {
    id: "finmkt",
    name: "FinMkt",
    company: "Crowdnetic Technologies",
    period: "Jan 2026 – Present",
    headline: "One codebase. Every client's brand.",
    summary:
      "A white-label Flutter platform: a Melos monorepo, config-driven client branding on design tokens, and Fastlane-automated releases for every client.",
    features: ["White-label platform", "Melos monorepo", "Design-token branding", "Fastlane multi-client releases"],
    stack: ["Flutter", "Melos", "Design Tokens", "Fastlane"],
    accent: "#64d2ff",
    kind: "dashboard",
  },
];

export const sideProject: AppShowcase & { repoUrl: string } = {
  id: "bus-tracking",
  name: "Bus Tracking",
  company: "College project",
  period: "First Flutter app · Open source",
  headline: "Where's the bus? Ask the riders.",
  summary:
    "My first Flutter application and college project — a crowd-sourced bus tracker that averages the live GPS of passengers already on board to estimate arrival for riders still waiting.",
  features: ["Crowd-sourced GPS averaging", "Passenger & Waiting modes", "Firebase Auth + Realtime Database", "Google Maps live tracking"],
  stack: ["Flutter", "Firebase", "Google Maps API"],
  accent: "#6c3ce9",
  kind: "map",
  platforms: ["Android"],
  repoUrl: "https://github.com/thisislohit/bus-tracking-flutter",
};

/** Companies in order of appearance, for the journey's progress rail. */
export const companies = apps.reduce<{ name: string; period: string; first: number; count: number }[]>((acc, a, i) => {
  const last = acc[acc.length - 1];
  if (last && last.name === a.company) last.count++;
  else acc.push({ name: a.company, period: a.period, first: i, count: 1 });
  return acc;
}, []);
