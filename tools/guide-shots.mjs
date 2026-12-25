// Takes the guide's screenshots, in src/assets/guide, and src/assets/tasks.png
// from two freshly started Striems: one serving the sample, and one serving
// tools/auth-sample, once make.py has written its log, with
// STRIEM_ACCESS_KEY=guide-screenshots-key. The desktop ones are taken by hand.
//
//   python3 tools/auth-sample/make.py
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/guide-shots.mjs http://localhost:8080 http://localhost:8081
import { chromium } from "playwright";

const [sample = "http://localhost:8080", auth = "http://localhost:8081"] = process.argv.slice(2);
const spray = `SignIns
| where Result == "Failure"
| summarize Failures = count(), Accounts = dcount(User) by IP = tostring(Client.IP)
| sort by Failures desc`;
const attacker = `SignIns
| where Client.IP == "203.0.113.45"
| project TimeGenerated, User, Result, App, Client
| sort by TimeGenerated desc`;
const withAddress = `SignIns
| where Client.IP == "203.0.113.45"
| extend IP = tostring(Client.IP)
| project TimeGenerated, User, Result, IP, Client
| sort by TimeGenerated desc`;

const browser = await chromium.launch();

async function open(url, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: "dark" });
  await page.goto(url);
  return page;
}
async function write(page, query, run = true) {
  await page.click(".cm-content");
  await page.keyboard.press("Control+a");
  await page.keyboard.press("Delete");
  await page.keyboard.insertText(query);
  if (!run) return;
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+Enter");
  await page.waitForTimeout(700);
}
const save = async (page, name, clip) => {
  await page.waitForTimeout(300);
  await page.screenshot({ path: `src/assets/guide/${name}.png`, clip });
};
// The part of the window right of the table list.
const main = (page) => page.evaluate(() => {
  const { x, y, width, height } = document.querySelector(".main").getBoundingClientRect();
  return { x, y, width, height };
});

await Promise.all([
  (async () => {
    const page = await open(sample, 1360, 800);
    await write(page, withAddress);
    await page.getByText("09:26:41").first().click();
    await page.getByRole("button", { name: /Tasks/ }).click();
    await page.waitForTimeout(500);
    await save(page, "../tasks");
  })(),
  (async () => {
    const page = await open(sample, 1100, 560);
    await write(page, spray);
    await save(page, "result", await main(page));

    await write(page, "SignIns\n| where ", false);
    await page.keyboard.type("Client.", { delay: 60 });
    await page.waitForTimeout(1500);
    await save(page, "complete", { ...(await main(page)), height: 226 });
    await page.keyboard.press("Escape");

    await write(page, attacker);
    await page.click(".btn.range");
    await save(page, "time", { ...(await main(page)), height: 420 });
    await page.keyboard.press("Escape");

    await page.keyboard.press("Control+k");
    await page.keyboard.type("user", { delay: 60 });
    await save(page, "palette", { ...(await page.locator(".palette").boundingBox()) });
  })(),
  (async () => {
    const page = await open(sample, 1360, 560);
    await write(page, attacker);
    await page.getByText("09:26:41").first().click();
    const row = page.locator(".inspector .node", { hasText: "User" }).first();
    await row.hover();
    const at = await page.locator(".inspector").boundingBox();
    await save(page, "details", { x: at.x, y: at.y, width: at.width, height: 250 });
  })(),
  (async () => {
    const page = await open(auth, 1000, 460);
    await save(page, "sign-in", { x: 150, y: 80, width: 700, height: 300 });
    await page.goto(`${auth}/#key=guide-screenshots-key`);
    await page.reload();
    await write(page, 'Auth\n| where process == "sshd"\n| project TimeGenerated, host, process, pid, text');
    await page.setViewportSize({ width: 1100, height: 560 });
    await save(page, "pattern", await main(page));
  })(),
]);

// Last, since it changes the progress the others show.
const page = await open(sample, 1000, 520);
for (const [id, answer] of [["spray-source", "203.0.113.45"], ["compromised-user", "iris.tan"], ["persistence", "OneSync"]]) {
  await page.evaluate(([id, answer]) => fetch(`/api/questions/${id}/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Striem-Request": "1" },
    body: JSON.stringify({ answer }),
  }), [id, answer]);
}
await page.reload();
await page.getByRole("button", { name: /Tasks/ }).click();
await save(page, "flag", { x: 0, y: 0, width: 1000, height: 362 });
await browser.close();
