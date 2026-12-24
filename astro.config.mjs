import { defineConfig } from "astro/config";
import { theme } from "./src/highlight.mjs";

// The address goes into canonical links and share previews. Vercel and
// Netlify provide it during their builds; SITE_URL overrides both.
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL, URL: NETLIFY_URL } = process.env;

export default defineConfig({
  site:
    SITE_URL ||
    (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`) ||
    NETLIFY_URL ||
    "http://localhost:4321",
  markdown: { shikiConfig: { theme } },
});
