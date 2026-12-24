#!/usr/bin/env python3
"""Writes a made-up auth.log beside a manifest with the pattern from the guide,
for the "Plain text" and sign-in screenshots."""
import random
from datetime import datetime, timedelta
from pathlib import Path

rng, here, t = random.Random(7), Path(__file__).parent, datetime(2026, 11, 17, 8, 2, 11)
lines = []
for _ in range(400):
    t += timedelta(seconds=rng.uniform(5, 90))
    pid = rng.randint(900, 32000)
    process, text = rng.choice([
        (f"sshd[{pid}]", f"Failed password for root from 203.0.113.{rng.choice([45, 45, 61])} port {rng.randint(30000, 60000)} ssh2"),
        (f"sshd[{pid}]", f"Accepted publickey for deploy from 192.0.2.24 port {rng.randint(30000, 60000)} ssh2"),
        (f"CRON[{pid}]", "pam_unix(cron:session): session opened for user root by (uid=0)"),
        ("sudo", "deploy : TTY=pts/0 ; PWD=/srv ; USER=root ; COMMAND=/usr/bin/systemctl restart nginx"),
    ])
    lines.append(f"{t:%b} {t.day:2} {t:%H:%M:%S} web01 {process}: {text}\n")
(here / "auth.log").write_text("".join(lines))
