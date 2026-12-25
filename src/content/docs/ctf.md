---
title: Running a CTF
description: Write questions, give each team its own Striem with an access key, and keep it healthy during the event.
order: 5
group: For a CTF
---

## Write the questions

Questions go in the same [manifest](/docs/datasets/) as your logs:

```yaml
challengeName: Harbour Lane
flag: striem{payroll_left_the_harbour}
submissionCooldown: 3s

questions:
  - id: compromised-user
    revision: 1
    title: Name the account
    prompt: Which user did that address then sign in as?
    acceptedAnswers: [iris.tan@harbourlane.example, iris.tan]
```

List every form of the answer you'd accept in `acceptedAnswers`. Upper and lower case are treated the same unless you add `caseSensitive: true` to the question.

Teams wait `submissionCooldown` between guesses. After ten wrong answers to the same question the wait doubles each time, up to `maxSubmissionCooldown`, which is 2 minutes by default.

If you edit a question after teams have started, bump its `revision` to clear their progress on it. And don't share the manifest with players, since it has the answers and the flag in it.

Once a team has answered everything, the flag is at the top of their tasks:

![The task list with three solved questions, and the flag in a green box with a Copy flag button.](../../assets/guide/flag.png)

## Give each team its own

There are no accounts in Striem, and everyone on an instance shares the same progress. So each team gets its own container, with its own key and volume.

Download [compose.example.yaml](https://github.com/kawijayaa/striem/blob/main/compose.example.yaml) and put your logs in a `config/` folder next to it, with the manifest named `challenge.yaml`. Then make a key for each team:

```bash
openssl rand -hex 24
```

And start a Compose project for each:

```bash
TEAM=red PORT=8101 STRIEM_VERSION=LATEST STRIEM_ACCESS_KEY=<red-key> \
  docker compose -f compose.example.yaml -p striem-red up -d

TEAM=blue PORT=8102 STRIEM_VERSION=LATEST STRIEM_ACCESS_KEY=<blue-key> \
  docker compose -f compose.example.yaml -p striem-blue up -d
```

Write the keys down somewhere. If you restart a team's instance with a different key, they'll be signed out.

## Add HTTPS

Striem only speaks HTTP, so you'll want a reverse proxy in front of it. [Caddy](https://caddyserver.com) is the least work because it gets the certificates for you:

```
red.ctf.example {
    reverse_proxy 127.0.0.1:8101
}
blue.ctf.example {
    reverse_proxy 127.0.0.1:8102
}
```

If you use something other than Caddy, make sure it overwrites the `X-Forwarded-For` header. Striem uses it to tell players apart, and a proxy that passes on the client's own value lets them fake it.

## Hand out the links

Each team gets a link with their key at the end:

```
https://red.ctf.example/#key=<red-key>
```

Keep the `#`. Browsers don't send what comes after it, so the key stays out of your proxy's logs. Players who open the address without a key can type it in:

![Striem's sign-in page, asking for the access key from your organizers.](../../assets/guide/sign-in.png)

## Size the host

| For each team | Suggested | Least |
|---|---|---|
| Memory | 3 GB | 1 GB |
| CPUs | 4 | 1 |
| Disk | About the size of the uncompressed logs | |

You can fit more teams on a host than those numbers suggest, because an idle instance uses less than 100 MB. The first start is the slow one: importing takes about a minute for every 2 GB of logs. Start the instances a few at a time, well before the event.

## What players can't do

Queries can't touch the network, the filesystem or another team's instance. If someone writes one that eats all the memory, only that query dies.

Each client can pull 50 MiB of results every ten minutes, so it takes a long time to copy a big dataset out. To change that, add `STRIEM_RESULT_BUDGET_MB` under `environment` in the Compose file.

Striem also refuses requests from known AI crawlers and assistants. It goes by the user agent, which is easy to fake, so don't count on it to stop someone who's trying.

## During the event

Check `/api/ready` to see whether an instance has finished loading. For Prometheus there's `/metrics`, with the access key as a bearer token. The two worth an alert are `striem_queries_total{outcome="failed"}` climbing and `striem_queries_waiting` staying above zero.

A team's progress is all in `/data/progress.json`. You can copy it at any time as a backup, or stop the container and delete it to start the team over.
