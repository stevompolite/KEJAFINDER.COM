import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/owner", "/dashboard", "/login", "/reset-password", "/api/"],
      },
    ],
    sitemap: "https://kejafinder-com-5c9b.vercel.app/sitemap.xml",
  };
}
