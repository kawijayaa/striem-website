---
title: Loading your own logs
description: Write the manifest that tells Striem which files to read, which tables to make and how to read timestamps.
order: 6
group: For a CTF
---

This is how you load logs on the server. The [desktop app](/docs/desktop/#open-files) doesn't need any of it.

To load your own, put them in a folder with a YAML file that lists them. That file is the manifest, and a small one looks like this:

```yaml
challengeName: Office intrusion

datasets:
  - name: Sysmon on workstation 01
    table: Sysmon
    path: workstation-01.evtx
    source: workstation-01
    timestampPath: Event.System.TimeCreated.SystemTime

  - name: CloudTrail
    table: CloudTrail
    path: cloudtrail/*.json.gz
    source: aws
    recordsPath: Records
    timestampPath: eventTime
```

Then run the command from the [quick start](/docs/quick-start/) with your folder instead of `striem-sample`, and your manifest's name in `STRIEM_CONFIG`. If you leave out `questions` and `flag`, as here, you just get the workspace.

## Dataset settings

| Setting | What it does |
|---|---|
| `name` | A name for people, shown in logs and errors |
| `table` | The table to query. Several datasets can share one. `Events` is taken. |
| `path` | The file, relative to the manifest and inside its folder. `*`, `?` and `[...]` match several files. |
| `format` | Only needed when Striem guesses wrong. See [Formats](#formats). |
| `timestampPath` | The field that holds the time, as in `Event.System.TimeCreated.SystemTime` |
| `source` | A fixed value for the `Source` column, which is empty otherwise |
| `sourcePath` | A field to fill `Source` from instead |

Use dots to reach into nested objects. For a key that has a dot in its own name, escape it, as in `host\.name`.

## What you can query

Each top-level field becomes a column, and every table also gets `TimeGenerated`, `Source` and `RawData`. Striem parses JSON that's buried in strings, so `AuditData.ClientIP` works on a Microsoft 365 export.

There's also an `Events` table with everything in it, handy when you have an IP address and no idea which log it's in:

```kusto
Events
| where RawData has "203.0.113.45"
| summarize count() by Source
```

Everything in a CSV comes through as a string, so convert numbers before you sort or compare them: `sort by tolong(Bytes) desc`.

## Formats

Striem goes by the file extension, or by the start of the file if the extension is something vague like `.log`. Gzipped files work in every format.

| `format` | Reads |
|---|---|
| `json` | Objects one per line or one after another, or an array. `recordsPath: Records` reads the array at that key instead. |
| `csv`, `tsv` | A header, then records. For `csv`, `delimiter: ';'` sets another separator. |
| `evtx` | Windows event logs |
| `zeek` | Zeek's tab-separated logs. Use `timestampPath: ts`. |
| `w3c` | IIS, CloudFront and other logs with a `#Fields:` line. `date` and `time` are joined, so use `timestampPath: timestamp`. |
| `text` | One record per line, in the `Message` column |

## Plain text

To split lines into columns, add a `pattern` with named groups. It's a [Go regular expression](https://pkg.go.dev/regexp/syntax). This one is for a Linux `auth.log`:

```yaml
  - name: Web server sign-ins
    table: Auth
    path: auth.log
    pattern: '^(?P<time>\w{3} [ \d]\d [\d:]{8}) (?P<host>\S+) (?P<process>[^\[:]+)(?:\[(?P<pid>\d+)\])?: (?P<text>.*)$'
    timestampPath: time
    timestampFormat: Jan _2 15:04:05
    timestampYear: 2026
    timezone: Australia/Sydney
```

The groups turn up as columns, next to a `TimeGenerated` that's been converted from Sydney time to UTC:

![Query results from auth.log with the columns TimeGenerated, host, process, pid and text.](../../assets/guide/pattern.png)

And this one is for Apache or nginx access logs:

```yaml
  - name: Web server requests
    table: Access
    path: access.log*
    pattern: '^(?P<client>\S+) \S+ (?P<user>\S+) \[(?P<time>[^\]]+)\] "(?P<request>(?:[^"\\]|\\.)*)" (?P<status>\d+) (?P<bytes>\S+)(?: "(?P<referrer>(?:[^"\\]|\\.)*)" "(?P<agent>(?:[^"\\]|\\.)*)")?'
    timestampPath: time
    timestampFormat: 02/Jan/2006:15:04:05 -0700
```

You can skip the pattern and split lines in your queries with `parse` or `parse-kv`, but then they won't have timestamps.

## Timestamps

Common date formats and Unix times are recognised automatically. For anything else, you have these:

| Setting | What it does |
|---|---|
| `timestampFormat` | `rfc3339`, `unix`, `unix_ms`, or a [Go layout](https://pkg.go.dev/time#pkg-constants): the date 2 January 2006, 15:04:05, written the way your log writes dates |
| `timezone` | The zone of times that don't name one, as in `Australia/Sydney`. Otherwise they are UTC. Needs a layout. |
| `timestampYear` | The year of the first record, for formats without a year, such as syslog. Needs a layout. |

Set a layout if your dates put the day first, because nothing in 4/08 says whether it's April or August. For `4/08/2026 3:15:00 PM` it would be `2/01/2006 3:04:05 PM`.

## When the import fails

One malformed record or bad timestamp is enough to stop the import, and the error tells you where to look. If you know the file is damaged and want what's left of it, add these to the dataset:

```yaml
    invalidRecords: skip
    invalidTimestamps: skip
```

You'll see how many were skipped in Striem's log.

Files over 4 GiB (after decompression) are refused unless you raise [`STRIEM_MAX_INPUT_BYTES`](/docs/reference/#environment-variables). Single records can't be larger than 4 MiB.

## Changing the files

Restart Striem after you change the manifest or the logs. Keep `/data` in a volume and it will only import the files that changed.
