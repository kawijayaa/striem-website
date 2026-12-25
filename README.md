# Striem website

The front page and guide for [Striem](https://github.com/kawijayaa/striem).
It is an [Astro](https://astro.build) site that builds to static files in `dist/`.

[![The front page: "Point KQL at a pile of logs" above a chart of sign-ins](.github/screenshot.png)](https://striem.k3ng.xyz)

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

The site takes the version from Striem's latest release each time it builds:
the downloads, the Docker commands and the guide. In the guide's code blocks
it is written `LATEST`. A build stops if the release lacks
`Striem-<version>-x86_64.AppImage`, `Striem-<version>-x64-setup.exe` or its
Docker image, and the site that is up stays up. `STRIEM_VERSION=2.2.0` builds
for a given one.

Publishing a release in the Striem repository starts a build, through a
Netlify build hook. These still need a person:

1. Start the new version on the sample, as the quick start says.
2. `node tools/record-hunt.mjs` records the front page's query results and the
   KQL lists. Then change the version named in `src/content/docs/kql.md`.
3. If the interface changed, `tools/guide-shots.mjs` retakes the screenshots;
   its first lines say how to run it. `tools/screenshots.mjs` does the same for
   the share images. `src/assets/desktop.png`, `workspace.png` and
   `guide/workspaces.png` show the desktop app and are taken by hand.
4. Once somebody has tried the app on Windows, take the preview notes out of
   `src/release.mjs`, `src/pages/index.astro` and
   `src/components/DesktopInstall.astro`, and retake `.github/screenshot.png`
   by hand.

`tools/make-sample.py` generates the sample logs. Everything in them is made up.
