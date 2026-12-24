---
title: KQL support
description: The KQL operators, aggregates and functions Striem supports, and what it leaves out.
order: 3
group: In both
---

If you've written queries in Sentinel or Defender, you already know the language. If you haven't, [Microsoft's tutorial](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators) is a good place to start.

## Not supported

- `reduce`
- `sliding_window_counts`
- `hll` and `tdigest` sketches
- `declare query_parameters` and `declare pattern`
- Management commands, other than `.show tables`

## Limits

| | |
|---|---|
| Time | 5 seconds a query |
| Query text | 32 KiB |
| Results | The first 1,000 rows or 4 MiB, with a note in the status line if there were more |
| At once | Two queries for each client, with a few more in the queue |

Queries that run out of time or memory can usually be saved by filtering earlier. Put the `where` before the `join` or `summarize`, and use `project` to keep only the columns you need.

Everything below works in version 2.2.0. Look names up in Microsoft's [KQL reference](https://learn.microsoft.com/en-us/kusto/query/).
