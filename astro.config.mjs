import { defineConfig } from "astro/config";
import { theme } from "./src/highlight.mjs";
import { check, version } from "./src/release.mjs";

// The address goes into canonical links, share previews and commands.
const site = process.env.SITE_URL || "https://striem.k3ng.xyz";

export default defineConfig({
  integrations: [{ name: "release", hooks: { "astro:build:start": check } }],
  site,
  // Hosts redirect /ctf to /ctf/, so links have the slash. This makes one
  // without it fail in the dev server.
  trailingSlash: "always",
  markdown: {
    shikiConfig: {
      theme,
      // Commands in the guide write the site's address as SITE and Striem's
      // version as LATEST. Naming the version renders the guide again when it
      // changes, instead of using Astro's cache.
      transformers: [{
        name: `striem-${version}`,
        preprocess: (code) => code.replaceAll("SITE/", new URL("/", site).href).replaceAll("LATEST", version),
      }],
    },
  },
});
