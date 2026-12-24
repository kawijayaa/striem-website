---
title: Using the workspace
description: Write and run queries, read the results, filter from a row and save or share a query.
order: 2
group: In both
---

## Write and run queries

Click a table on the left to get a starter query for it, or a field to insert its name.

You can keep several queries in the editor with a blank line between them. **Run** (<kbd>Ctrl+Enter</kbd> or <kbd>Shift+Enter</kbd>) runs whichever one the cursor is in, or just the text you've selected, and turns into a stop button until it's done.

Autocomplete also works inside JSON columns: type a `.` after the column name to see its keys. Mistakes are underlined as you type.

![Typing Client and a dot in the editor opens a list with Country, IP and UserAgent.](../../assets/guide/complete.png)

## Narrow the time

Set a **Time range**, or drag across the histogram above the results. It applies to every table. The presets count back from the last event in your logs, so they still work on old ones.

![The Time range menu, with All time selected above Last hour, Last 6 hours, Last 24 hours and Last 7 days.](../../assets/guide/time.png)

## Read the results

Click a column header to sort, or a row to open it on the right with all its nested values.

| Key | In the results |
|---|---|
| Arrows or `h` `j` `k` `l` | Move |
| `Enter` | Open the row |
| `c` | Copy the cell |
| `s` | Sort by the column |

## Filter from a row

With a row open, you can build up the query from its values. These keys work on the selected field, and there are buttons for them too.

![A row's details. The User field has a button for each key at the end of its line.](../../assets/guide/details.png)

| Key | In the details |
|---|---|
| `=` | Keep rows with this value |
| `-` | Drop rows with this value |
| `p` | Add the field as a column |
| `v` | Count the field's most common values |
| `c` | Copy the value |

## Save and share

**Save** puts the query under **Queries** on the left, next to your recent ones. The desktop app keeps them with the workspace. On a server they live in your browser, so your team won't see them.

To share one from a server, use **Copy link**. It includes the time range, and opening it adds the query to your teammate's editor without running it.

## Find anything

<kbd>Ctrl+K</kbd> finds pretty much everything, from table and field names to your saved queries.

![Searching for user finds the User field in three tables, then two recent queries.](../../assets/guide/palette.png)

| Key | Anywhere |
|---|---|
| `/` or `Alt+1` | Go to the editor |
| `Alt+2` | Go to the results |
| `Alt+3` | Go to the details |
| `t` | Open the tasks, on a server |
| `Ctrl+B` | Hide or show the tables |

Vim keys and the light theme are in **Settings**.
