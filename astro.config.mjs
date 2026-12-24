import { defineConfig } from "astro/config";
import { theme } from "./src/highlight.mjs";

// The address goes into canonical links, share previews and commands.
const site = process.env.SITE_URL || "https://striem.k3ng.xyz";

export default defineConfig({
  site,
  markdown: {
    shikiConfig: {
      theme,
      // Commands in the guide write the site's address as SITE.
      transformers: [{ preprocess: (code) => code.replaceAll("SITE/", `${site}/`) }],
    },
  },
});
