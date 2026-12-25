// Takes the share images in public from the built site.
//
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/screenshots.mjs http://localhost:4321
import { chromium } from "playwright";

const site = process.argv[2] ?? "http://localhost:4321";
const browser = await chromium.launch();
await Promise.all([["", "share"], ["/ctf/", "share-ctf"]].map(async ([path, name]) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await page.goto(site + path);
  await page.evaluate(() => document.fonts.ready);
  // Buttons do nothing in a picture, and without them the note fits.
  await page.addStyleTag({ content: ".act { display: none !important } .note { display: block !important }" });
  await page.screenshot({ path: `public/${name}.png` });
}));
await browser.close();
