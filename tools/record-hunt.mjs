// Runs the landing page's queries on a Striem serving the sample, and saves
// what it answers to src/data/hunt.json. The page shows only recorded output.
//
//   node tools/record-hunt.mjs http://localhost:8080
import { mkdir, writeFile } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:8080";
const queries = {
  // One bar on the page per sign-in, in ten-minute columns.
  pile: `SignIns
| extend Attacker = Client.IP == "203.0.113.45", Failed = Result == "Failure"
| summarize Ok = countif(not(Attacker) and not(Failed)), Failed = countif(not(Attacker) and Failed),
    AttackerFailed = countif(Attacker and Failed), AttackerOk = countif(Attacker and not(Failed))
    by TimeGenerated = bin(TimeGenerated, 10m)
| sort by TimeGenerated asc`,
  success: `SignIns
| where Client.IP == "203.0.113.45"
| where Result == "Success"
| project TimeGenerated, User, App`,
};

const out = {};
for (const [name, query] of Object.entries(queries)) {
  const response = await fetch(`${base}/api/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Striem-Request": "1" },
    body: JSON.stringify({ query }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`${name}: ${JSON.stringify(body)}`);
  out[name] = { query, columns: body.columns, rows: body.rows };
}
await mkdir("src/data", { recursive: true });
await writeFile("src/data/hunt.json", JSON.stringify(out, null, 1) + "\n");

// The KQL page lists what this version's schema reports.
const { version, operators, functions, aggregates } = await (await fetch(`${base}/api/schema`)).json();
await writeFile("src/data/kql.json", JSON.stringify({ version, operators, functions, aggregates }) + "\n");
