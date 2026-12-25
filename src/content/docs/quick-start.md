---
title: Try the server
description: Run the CTF server with Docker on a sample challenge and answer the first question.
order: 4
group: For a CTF
---

This is the server for CTFs. If you just want to look through some logs, get the [desktop app](/docs/desktop/) instead.

You'll need [Docker](https://docs.docker.com/get-started/get-docker/). The sample is a fictional break-in at a company called Harbour Lane, small enough to load in a second.

## Get the sample

It's three logs and a manifest, all plain text:

- [signins.ndjson](/sample/signins.ndjson), sign-ins from an identity provider
- [processes.csv](/sample/processes.csv), programs started on workstations
- [proxy.log](/sample/proxy.log), web requests as plain text
- [challenge.yaml](/sample/challenge.yaml), the manifest that tells Striem how to read them. It has the answers in it.

This puts all four in a `striem-sample` folder. On Linux or macOS:

```bash
mkdir -p striem-sample
curl --output-dir striem-sample \
  -O "SITE/sample/{challenge.yaml,signins.ndjson,processes.csv,proxy.log}"
```

In PowerShell on Windows:

```powershell
curl.exe --create-dirs --output-dir striem-sample `
  -O "SITE/sample/{challenge.yaml,signins.ndjson,processes.csv,proxy.log}"
```

## Start Striem

Run this from the same place. On Linux or macOS:

```bash
docker run --rm -p 127.0.0.1:8080:8080 \
  -v "$PWD/striem-sample:/config:ro" \
  -e STRIEM_CONFIG=/config/challenge.yaml \
  ghcr.io/kawijayaa/striem:LATEST
```

In PowerShell on Windows:

```powershell
docker run --rm -p 127.0.0.1:8080:8080 `
  -v "${PWD}/striem-sample:/config:ro" `
  -e STRIEM_CONFIG=/config/challenge.yaml `
  ghcr.io/kawijayaa/striem:LATEST
```

Open [localhost:8080](http://localhost:8080) once the log says `msg=ready`. You can ignore the warning about the missing access key, since only your own machine can reach that port.

## Answer the first question

The questions are under **Tasks**, and the first one wants the IP address that failed to sign in to every account. Replace what's in the editor with this and press <kbd>Ctrl+Enter</kbd>:

```kusto
SignIns
| where Result == "Failure"
| summarize Failures = count(), Accounts = dcount(User) by IP = tostring(Client.IP)
| sort by Failures desc
```

![The query in the editor with its results below. The first row is 203.0.113.45, with 168 failures against 12 accounts.](../../assets/guide/result.png)

The address with 12 accounts next to it is your answer.

For the second question, look for the same address with a `Result` of `Success`. That gives you a user. They're in the `Processes` table too, without the `@harbourlane.example`, and what ran on their machine has the third answer.

## Stop it

Press <kbd>Ctrl+C</kbd> in the terminal. Your answers go with the container, because of `--rm`. If you want to keep them, use the [longer command](/docs/reference/#a-long-running-container) that stores its data in a volume.

## If it doesn't start

### The manifest can't be opened

The container runs as an unprivileged user, which can't read files that only you have access to. `chmod -R a+rX striem-sample` fixes that. If you're on Fedora or anything else with SELinux, change `:ro` to `:ro,z` as well.

### The port is in use

Pick another one with `-p 127.0.0.1:9000:8080` and open [localhost:9000](http://localhost:9000) instead.
