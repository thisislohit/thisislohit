import type { NextConfig } from "next";

// The site is a single scrolling page now; the old per-section routes
// land on their section instead of 404ing.
const nextConfig: NextConfig = {
  redirects() {
    return [
      { source: "/about", destination: "/", permanent: false },
      { source: "/work", destination: "/#work", permanent: false },
      { source: "/experience", destination: "/#work", permanent: false },
      { source: "/contact", destination: "/#contact", permanent: false },
    ];
  },
};

export default nextConfig;
