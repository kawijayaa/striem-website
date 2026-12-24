# Striem website

The front page and guide for [Striem](https://github.com/kawijayaa/striem).
It is an [Astro](https://astro.build) site that builds to static files in `dist/`.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build
```

## Deploy

Push this folder to a Git repository, then:

- **Vercel:** Add New > Project, pick the repository, Deploy.
- **Netlify:** Add new project > Import an existing project, pick the
  repository, Deploy.

Neither needs settings; `vercel.json` and `netlify.toml` have them. The site's
address, <https://striem.k3ng.xyz>, is in `astro.config.mjs`. It goes into
canonical links, share previews and the commands that download the sample. Set
`SITE_URL` to build for another one.

## Edit

- The guide is Markdown in `src/content/docs/`; `order` and `group` set its place
  in the menu.
- The front page, for the app, is `src/pages/index.astro`. The page for CTF
  organizers is `src/pages/ctf.astro`.
- Colours and type are in `src/styles/site.css`.

## When Striem releases

1. Change both versions in `src/site.ts`, and the one in the guide:
   `grep -rn '2\.2\.0' src/content src/site.ts`. `desktopVersion` makes the
   download links, so the GitHub release needs `Striem-2.2.0-x86_64.AppImage`
   and `Striem-2.2.0-x64-setup.exe`, with the new version in their names.
2. Start the new version on the sample, as the quick start says.
3. `node tools/record-hunt.mjs` records the front page's query results and the
   KQL lists. `tools/screenshots.mjs` retakes the screenshots; its first lines
   say how to run it, and `tools/guide-shots.mjs` does the same for the guide's.
   `src/assets/desktop.png`, `workspace.png` and `guide/workspaces.png` show the
   desktop app and are taken by hand.
4. Once somebody has tried the app on Windows, take the preview notes out of
   `src/site.ts`, `src/pages/index.astro` and `src/components/DesktopInstall.astro`.

`tools/make-sample.py` generates the sample logs. Everything in them is made up.
