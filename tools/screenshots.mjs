// Takes src/assets/tasks.png from a freshly started Striem serving the sample,
// and the share images in public from the built site.
//
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/screenshots.mjs http://localhost:8080 http://localhost:4321
import { chromium } from "playwright";

const [striem = "http://localhost:8080", site = "http://localhost:4321"] = process.argv.slice(2);
const query = `SignIns
| where Client.IP == "203.0.113.45"
| extend IP = tostring(Client.IP)
| project TimeGenerated, User, Result, IP, Client
| sort by TimeGenerated desc`;

const browser = await chromium.launch();
await Promise.all([
  (async () => {
    const page = await browser.newPage({ viewport: { width: 1360, height: 800 }, deviceScaleFactor: 2, colorScheme: "dark" });
    await page.goto(striem);
    await page.click(".cm-content");
    await page.keyboard.press("Control+a");
    await page.keyboard.press("Delete");
    await page.keyboard.insertText(query);
    await page.keyboard.press("Escape");
    await page.keyboard.press("Control+Enter");
    await page.getByText("09:26:41").first().click();
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: /Tasks/ }).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: "src/assets/tasks.png" });
  })(),
  ...[["", "share"], ["/ctf/", "share-ctf"]].map(async ([path, name]) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
    await page.goto(site + path);
    await page.evaluate(() => document.fonts.ready);
    // The buttons change when the app is released, and do nothing in a picture.
    await page.addStyleTag({ content: ".act { visibility: hidden }" });
    await page.screenshot({ path: `public/${name}.png` });
  }),
]);
await browser.close();
