import { siteUrl } from "../lib/public-pages.mjs";
import "./globals.css";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "Carry | 个人网站",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
