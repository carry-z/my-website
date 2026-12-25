export const siteUrl = "https://www.carryz.top";
export const publicPaths = ["/", "/tools", "/timer"];
export const isPreview = process.env.VERCEL_ENV === "preview";

export function publicMetadata(path, title, description) {
  const url = new URL(path, siteUrl).href;
  return {
    title, description,
    alternates: { canonical: url },
    robots: { index: !isPreview, follow: !isPreview },
    openGraph: { type: "website", siteName: "曾富 · Carry", locale: "zh_CN", url, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}
