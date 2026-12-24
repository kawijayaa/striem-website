---
title: Desktop app
description: Open log files in Striem Desktop on Linux or Windows and query them offline.
order: 1
group: On your computer
---

## Open files

Drop log files on the window or use **Open files…**. You can also pass them on the command line.

Striem guesses the format and the time field, then shows you the first few records before it imports anything. If the `TimeGenerated` column looks wrong, or anything else does, you can change it there. The settings mean the same as they do [in a manifest](/docs/datasets/#dataset-settings).

![The window for opening three files, with the table name, format and time field filled in and the first records below.](../../assets/desktop.png)

After you press **Open**, each file is a table you can query.

## Workspaces

Files you open together are kept as a workspace, along with the queries you save. You'll find it on the first screen next time you start Striem, and you can add or remove files later with **Files** at the top.

Striem never changes your log files. It works from an imported copy, which can get big, so there's a **Free up space** option in the `⋯` menu next to each workspace. That deletes the copy but keeps your settings and queries, and the files are imported again when you next open them.

![The first screen, with one workspace listed and its menu open.](../../assets/guide/workspaces.png)

## Export

**Export** saves your results as CSV or JSON. You get every row, including the ones past the 1,000 shown on screen.

## Try it on the sample

If you don't have any logs handy, download <a href="/sample/signins.ndjson" download>signins.ndjson</a>, <a href="/sample/processes.csv" download>processes.csv</a> and <a href="/sample/proxy.log" download>proxy.log</a> and open them together. They're from a fictional break-in. This finds the address behind it:

```kusto
Signins
| where Result == "Failure"
| summarize Failures = count(), Accounts = dcount(User) by IP = tostring(Client.IP)
| sort by Failures desc
```
