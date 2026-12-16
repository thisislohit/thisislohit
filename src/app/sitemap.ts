import type { MetadataRoute } from "next";

// One page. Swap the URL to https://thisislohit.dev once the domain is
// pointed (same as layout.tsx's metadataBase).
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://thisislohit.netlify.app", lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: "https://thisislohit.netlify.app/v2", lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
  ];
}
