import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/launch/Nav";
import { SmoothScroll } from "@/components/launch/SmoothScroll";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

// Deployed on Netlify for now; swap to https://thisislohit.dev once the
// domain is pointed (sitemap.ts and robots.ts use the same URL).
const SITE_URL = "https://thisislohit.netlify.app";
const TITLE = "Kuntamukkala Lohit Satya Sai — Flutter Engineer";
const DESCRIPTION =
  "Kuntamukkala Lohit Satya Sai, a Hyderabad-based Flutter engineer building payments and hospitality apps that have to work: point of sale, Tap to Pay, live order screens and white-label platforms.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: browser extensions (Grammarly, password
    // managers, dark-mode tools) add attributes to <html>/<body> before React
    // loads. It applies to these two tags' own attributes only.
    <html lang="en" className={`${inter.variable} antialiased`} suppressHydrationWarning>
      <body className="bg-ink font-sans text-fg" suppressHydrationWarning>
        <SmoothScroll />
        <Nav />
        <main className="overflow-x-clip">{children}</main>
      </body>
    </html>
  );
}
