import { isPreview, siteUrl } from "../lib/public-pages.mjs";

export default function robots() {
  if (isPreview) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/", "/lab", "/lab-assets/"] },
    sitemap: siteUrl + "/sitemap.xml",
  };
}
