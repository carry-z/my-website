import { publicPaths, siteUrl } from "../lib/public-pages.mjs";

export default function sitemap() {
  return publicPaths.map(path => ({ url: new URL(path, siteUrl).href }));
}
