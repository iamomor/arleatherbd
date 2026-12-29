import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://arleatherbd.vercel.app";
  const paths = ["", "/shop", "/categories", "/size-guide", "/about", "/contact",
    "/track", "/terms", "/privacy", "/refund", "/delivery"];
  return paths.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 }));
}
