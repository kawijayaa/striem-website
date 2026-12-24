#!/usr/bin/env python3
"""Generates the sample incident in public/sample. Everything in it is made up:
addresses are from the documentation ranges and domains end in .example.

    python3 tools/make-sample.py
"""
import csv, io, json, random, zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "public" / "sample"
rng = random.Random(1117)
DAY = datetime(2026, 11, 17, tzinfo=timezone.utc)
PEOPLE = ["ada.quill", "ben.okafor", "cleo.marsh", "dev.anand", "elin.strand", "farid.nasser",
          "gwen.lloyd", "hugo.brandt", "iris.tan", "jonas.weber", "kira.holt", "liam.doyle"]
HOST = {p: f"HL-WS-{i + 1:02}" for i, p in enumerate(PEOPLE)}
ADDR = {p: f"192.0.2.{20 + i}" for i, p in enumerate(PEOPLE)}
ATTACKER, VICTIM, C2 = "203.0.113.45", "iris.tan", "cdn-sync.example"


def at(h, m=0, s=0.0):
    return DAY + timedelta(hours=h, minutes=m, seconds=s)


def work_time():
    return at(0, 0, min(max(rng.gauss(12.5, 2.4), 6.5), 19.5) * 3600)


def iso(t):
    return t.strftime("%Y-%m-%dT%H:%M:%S.") + f"{t.microsecond // 1000:03}Z"


# Sign-ins, one JSON object per line.
signins = []


def signin(t, user, ip, ok, app, agent, country):
    signins.append((t, {"CreatedAt": iso(t), "User": f"{user}@harbourlane.example", "Result": "Success" if ok else "Failure",
                        "ErrorCode": 0 if ok else 50126, "App": app,
                        "Client": {"IP": ip, "Country": country, "UserAgent": agent}}))


for _ in range(1100):
    p = rng.choice(PEOPLE)
    signin(work_time(), p, ADDR[p], rng.random() > .04, rng.choice(["Mail", "Files", "Chat", "Payroll"]), "Mozilla/5.0", "AU")
t = at(9, 2)
for _ in range(14):  # The spray: every account, slowly, from one address.
    for p in PEOPLE:
        t += timedelta(seconds=rng.uniform(4, 11))
        signin(t, p, ATTACKER, False, "Mail", "python-requests/2.32", "NL")
signin(at(9, 26, 41.2), VICTIM, ATTACKER, True, "Mail", "python-requests/2.32", "NL")
signin(at(9, 31, 8.7), VICTIM, ATTACKER, True, "Files", "Mozilla/5.0", "NL")

# Process starts, as CSV.
procs = []
NORMAL = [("explorer.exe", "outlook.exe", "outlook.exe"), ("explorer.exe", "chrome.exe", "chrome.exe --profile-directory=Default"),
          ("explorer.exe", "excel.exe", "excel.exe /dde"), ("services.exe", "svchost.exe", "svchost.exe -k netsvcs"),
          ("explorer.exe", "teams.exe", "teams.exe"), ("svchost.exe", "taskhostw.exe", "taskhostw.exe")]
for _ in range(840):
    p = rng.choice(PEOPLE)
    procs.append((work_time(), HOST[p], p, *rng.choice(NORMAL)))
for when, parent, image, line in [
    (at(9, 44, 12), "outlook.exe", "excel.exe", "excel.exe Remittance-Nov.xlsm"),
    (at(9, 44, 37), "excel.exe", "powershell.exe", "powershell.exe -w hidden -enc SQBFAFgA"),
    (at(9, 45, 3), "powershell.exe", "whoami.exe", "whoami.exe /all"),
    (at(9, 46, 20), "powershell.exe", "schtasks.exe", "schtasks.exe /create /tn OneSync /sc minute /mo 10 /tr updater.exe"),
    (at(10, 12, 55), "powershell.exe", "rar.exe", "rar.exe a -hp payroll.rar C:\\Shares\\Payroll"),
]:
    procs.append((when, HOST[VICTIM], VICTIM, parent, image, line))

# Proxy log, plain text.
proxy = []


def request(t, p, method, host, path, status, size):
    proxy.append((t, f"{t:%Y-%m-%d %H:%M:%S} {HOST[p]} {method} {host} {path} {status} {size}"))


SITES = ["news.example", "maps.example", "intranet.harbourlane.example", "mail.harbourlane.example", "weather.example"]
for _ in range(2600):
    request(work_time(), rng.choice(PEOPLE), "GET", rng.choice(SITES), rng.choice(["/", "/index", "/api/items", "/style.css"]),
            rng.choice([200] * 9 + [304, 404]), rng.randint(300, 90000))
t = at(9, 46, 30)
while t < at(17):
    request(t, VICTIM, "GET", C2, "/v1/ping", 200, 64)
    t += timedelta(minutes=10, seconds=rng.uniform(-4, 4))
request(at(10, 19, 2), VICTIM, "POST", C2, "/v1/upload", 200, 48_231_904)

MANIFEST = """\
# A made-up incident at Harbour Lane, for trying Striem.
challengeName: Harbour Lane
flag: striem{payroll_left_the_harbour}

datasets:
  - name: Identity provider sign-ins
    table: SignIns
    path: signins.ndjson
    source: identity
    timestampPath: CreatedAt
  - name: Workstation process starts
    table: Processes
    path: processes.csv
    sourcePath: Host
    timestampPath: Started
  - name: Web proxy
    table: Proxy
    path: proxy.log
    source: proxy
    pattern: '^(?P<Time>\\S+ \\S+) (?P<Host>\\S+) (?P<Method>\\S+) (?P<Site>\\S+) (?P<Path>\\S+) (?P<Status>\\d+) (?P<Bytes>\\d+)$'
    timestampPath: Time
    timestampFormat: 2006-01-02 15:04:05

questions:
  - id: spray-source
    revision: 1
    title: Find the password spray
    prompt: Which IP address failed to sign in to every account?
    acceptedAnswers: [203.0.113.45]
  - id: compromised-user
    revision: 1
    title: Name the account
    prompt: Which user did that address then sign in as?
    acceptedAnswers: [iris.tan@harbourlane.example, iris.tan]
  - id: persistence
    revision: 1
    title: Find what they left behind
    prompt: What is the name of the scheduled task created on that user's workstation?
    acceptedAnswers: [OneSync]
"""

OUT.mkdir(parents=True, exist_ok=True)
signins.sort(key=lambda r: r[0]); procs.sort(key=lambda r: r[0]); proxy.sort(key=lambda r: r[0])
rows = io.StringIO()
w = csv.writer(rows, lineterminator="\n")
w.writerow(["Started", "Host", "User", "Parent", "Image", "CommandLine"])
w.writerows((iso(r[0]), *r[1:]) for r in procs)
files = {
    "challenge.yaml": MANIFEST,
    "signins.ndjson": "".join(json.dumps(r) + "\n" for _, r in signins),
    "processes.csv": rows.getvalue(),
    "proxy.log": "".join(line + "\n" for _, line in proxy),
}
with zipfile.ZipFile(OUT / "striem-sample.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for name, text in files.items():
        info = zipfile.ZipInfo(f"striem-sample/{name}", (2026, 11, 18, 0, 0, 0))
        info.compress_type, info.external_attr = zipfile.ZIP_DEFLATED, 0o644 << 16
        z.writestr(info, text)
print({n: t.count("\n") for n, t in files.items()})
