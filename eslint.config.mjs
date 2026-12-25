import { defineConfig } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  {
    // Standalone HTML workbench. There is no Next.js router on this page.
    files: ["public/lab-assets/cloud.mjs"],
    rules: { "@next/next/no-location-assign-relative-destination": "off" },
  },
]);
