---
title: Server reference
description: Environment variables, HTTP API, stored data, upgrades and building Striem from source.
order: 7
group: For a CTF
---

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `STRIEM_CONFIG` | required | The manifest |
| `STRIEM_ADDR` | `:8080` | Listen address |
| `STRIEM_DATA_DIR` | `/data` in the image, otherwise `./data` | Imported logs and progress |
| `STRIEM_ACCESS_KEY` | unset | Key every visitor must have, at least 16 characters |
| `STRIEM_SECURE_COOKIES` | `false` | Trust `X-Forwarded-Proto: https` for the access cookie |
| `STRIEM_CLIENT_IP_HEADER` | unset | Header in which a trusted proxy puts the client's address |
| `STRIEM_RESULT_BUDGET_MB` | `50` | MiB of results each client can receive per ten minutes. `0` turns it off. |
| `STRIEM_QUERY_WORKERS` | 2 to 4 | Queries that run at once |
| `STRIEM_MAX_INPUT_BYTES` | `4294967296` | Largest input file after decompression |
| `GOMEMLIMIT` | `2GiB`, or ⅔ of the container's memory if less | Memory all queries share |
| `STRIEM_LOG_LEVEL` | `info` | `debug`, `info`, `warn` or `error` |
| `STRIEM_LOG_FORMAT` | `text` | `text` or `json` |

Leave `STRIEM_CLIENT_IP_HEADER` unset if anyone can reach Striem without going through your proxy, because they could put whatever they like in it.

## A long-running container

For anything you plan to keep running, use a volume for the data and lock the container down:

```bash
docker run -d --name striem --restart unless-stopped -p 127.0.0.1:8080:8080 \
  -v striem-data:/data -v "/path/to/config:/config:ro" \
  -e STRIEM_CONFIG=/config/challenge.yaml \
  -e STRIEM_ACCESS_KEY="$KEY" \
  --read-only --cap-drop ALL --security-opt no-new-privileges:true \
  --memory 3g --cpus 4 --pids-limit 256 ghcr.io/kawijayaa/striem:LATEST
```

The image has a health check built in, so `docker ps` shows it as healthy once the logs are loaded.

## Stored data

The only file worth backing up is `/data/progress.json`, which has the solved questions. The imported logs in `/data/segments` can always be rebuilt from the originals. Don't point two servers at the same data directory.

## Upgrading

Pin the version you've tested, and check the [changelog](https://github.com/kawijayaa/striem/blob/main/CHANGELOG.md) before you change it. The `latest` tag follows releases, while `main` is whatever was merged last.

If you have an event running on version 1, finish it there. Version 2 can't read its progress.

## HTTP API

| Route | Purpose |
|---|---|
| `GET /api/health` | The server is up |
| `GET /api/ready` | 200 once the logs are loaded, 503 before |
| `GET /metrics` | Prometheus metrics |
| `GET /api/schema` | Tables, columns, functions, operators and the version |
| `POST /api/query` | Run a query |
| `POST /api/query/validate` | Check a query without running it |
| `GET /api/questions` | Tasks and progress |
| `POST /api/questions/{id}/answer` | `{"answer": "..."}` |

POST requests need the first two headers here. Drop `Authorization` if you haven't set an access key.

```bash
curl http://localhost:8080/api/query \
  -H "Content-Type: application/json" \
  -H "X-Striem-Request: 1" \
  -H "Authorization: Bearer $KEY" \
  -d '{"query": "SignIns | summarize count() by Result"}'
```

You get back `columns` and `rows`, with whole numbers beyond 2^53 as strings. Add `"timeRange": {"start": "...", "end": "..."}` to limit the time.

## Building from source

You'll need Go 1.27 or later and Node.js 22. The interface gets compiled into the binary, so build that first:

```bash
git clone https://github.com/kawijayaa/striem.git
cd striem/web && npm ci && npm run build && cd ..
STRIEM_CONFIG=/path/to/challenge.yaml go run ./cmd/striem
```

If you only want the image, `docker build -t striem .` does all of it.
