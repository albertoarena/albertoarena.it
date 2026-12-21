---
title: "There's no artisan schema:show, so I built one"
date: "2026-07-23T10:00:00.000Z"
template: "post"
draft: false
slug: "introducing-truss"
category: "Laravel"
tags:
  - "PHP"
  - "Laravel"
  - "Developer Tools"
  - "Database"
description: "A live, zoomable ER diagram of your Laravel app's actual database schema, safe to run in production. Structure only, never data."
socialImage: "/images/posts/introducing-truss/cover.jpg"
coverAlt: "A steel truss lattice shot from below against a bright sky"
pinned: true
series:
  slug: "truss"
  order: 1
discussion: "albertoarena/laravel-truss"
---

> **Update**: Truss now has a dedicated docs site and a public roadmap. See the notes at the end of this post for what's changed since publishing.

> **Update**: Truss 1.5 adds `truss:doctor`, a deterministic, structure-only review of your schema across thirteen rules, runnable from the terminal, CI, or the dashboard. Read more in [The schema doctor is in](/posts/the-schema-doctor-is-in/).

You join a project. Forty tables, half of them undocumented, and a `posts` table that somehow relates to three other tables you've never heard of. Where do you start?

`php artisan db` gets you an interactive shell, and from there you're back to whatever dialect your database speaks: `.schema` on SQLite, `DESCRIBE` on MySQL, `\d` on Postgres. Laravel's own `db:show` and `db:table` commands are a step up, an overview of your tables or one table's columns, indexes, and foreign keys, printed straight to the terminal. But they're still one table at a time, in text. Nothing shows you the shape of the thing: which tables actually connect, and how, across the whole schema. So you end up either opening a DB client through an SSH tunnel, or drawing the diagram yourself on a whiteboard from memory, which is exactly as reliable as it sounds.

And that's the easy case, when you have shell access at all. On staging or production, where you actually need this the most because that's where the real schema drifted from the migrations, you often don't have a shell. Some organisations block SSH outright for compliance, which is exactly the situation I [wrote about replacing with AWS Systems Manager](/posts/beyond-the-bastion-aws-ssm-laravel-artisan/) for running Artisan commands. Even with a Run Command session in hand, that gets you a shell again, not a diagram.

So I built [Truss](https://github.com/albertoarena/laravel-truss).

## What it does

Truss is a live database structure viewer for Laravel. It scans your actual schema, not your migration files, and renders it as a scrollable, zoomable ER diagram right inside your app.

- **Live ER diagram**, rendered with Mermaid, of every table and how it connects.
- **Focus mode**: click a table to isolate it and its foreign-key neighbours, centred and highlighted, so you're not staring at forty tables to understand one.
- **Filter by table name**, and toggle native column types against Laravel-style labels.
- **Map-style pan and zoom**, with auto-fit.
- **Structure only, always.** Truss reads tables, columns, keys, and indexes. It never queries a single row, which is the whole point of being able to run it somewhere that matters.
- **Self-contained**: Mermaid and fonts are vendored and served from the package, so it works offline and under a strict CSP. No CDN, nothing phoning home.
- **Cached and automatic**: the snapshot rebuilds after migrations, so the diagram never goes stale.
- **Export the whole diagram** as PNG or SVG, exactly as it's currently filtered and focused, so it drops straight into a design doc or a PR description instead of a screenshot. Per-table exports as JSON or CSV are also available from each table's menu, and the whole schema can be saved as a Markdown data dictionary or a DBML file.

Install it, visit `/truss`, and you get the diagram. No config, no separate service to run.

```bash
composer require albertoarena/laravel-truss
```

By default it's only enabled locally. To use it on staging or production you explicitly enable it and gate access behind a `viewTruss` authorization gate, so "safe to run in prod" doesn't mean "wide open in prod".

## From the command line, too

`db:show` and `db:table` get you close, but they're still one table at a time, in text. `php artisan truss:show` prints that same cached, exclusion-filtered snapshot the diagram uses, as a table: one row per database table, with its column count and foreign-key count, the whole schema at once instead of one piece of it.

```bash
php artisan truss:show   # the whole schema as a table, in your terminal
php artisan truss:open   # or jump straight to the diagram
```

`php artisan truss:open` opens the dashboard in your default browser, honouring the route prefix and app URL. It prints the URL regardless, so it still works over a forwarded port on a headless host with no browser for it to open.

Both commands live under a `truss:` namespace rather than `schema:`. A package squatting Laravel's own `schema:` namespace is asking for a collision if the framework ever ships a `schema:show` of its own, which is the joke in this post's title.

## Trying it without installing anything

If you want to poke at it before adding it to a project, there's a [live demo](https://trussphp.com/demo/) running against a fictional schema, right in your browser. Pan, zoom, filter, focus a table, no install required.

## How it's held up

I've dropped Truss into a few of my own Laravel projects since building it, including ones I hadn't touched in a while, and it's the fastest I've re-oriented myself in a schema I half-remembered. Clicking through foreign keys in focus mode beats reconstructing the relationships from migration file names, every time.

## Get started

The [documentation](https://trussphp.com) covers installation, the quick start, and authorization for non-local environments in more detail. It requires PHP 8.2+ and Laravel 12+. There's also a public [roadmap](https://trussphp.com/roadmap/): schema diff, seeing what changed since the last migration, is next up.

Feedback welcome, as always.

## Notes

On July 29, 2026, Truss reached v1.3.1: a data dictionary and DBML export shipped in v1.3.0, and v1.3.1 scoped schema introspection to the connection's own database so a shared server no longer leaks tables from other databases. Docs also moved to a dedicated site, [trussphp.com](https://trussphp.com), with a public [roadmap](https://trussphp.com/roadmap/).

On July 31, 2026, Truss reached v1.5.0, adding `truss:doctor`: a deterministic, structure-only review of your schema across thirteen rules spanning integrity, indexes, and types, runnable from the terminal, CI, or the dashboard's new Health panel. See [The schema doctor is in](/posts/the-schema-doctor-is-in/).

On August 27, 2026, Truss reached v1.10.0, lowering the minimum PHP version from 8.3 to 8.2, the floor Laravel 12 itself requires. It also ships Laravel Boost guidelines and a skill, and narrows the `TRUSS-INT-007` pivot-table rule after measuring it against real schemas. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.10.0).

On September 1, 2026, Truss reached v1.11.0, adding `TRUSS-INT-010`: it flags a foreign key that references the wrong table when a table matching its column name actually exists, while leaving genuine aliases (like `parent_id` or `variant_id`) alone. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.11.0).

On September 2, 2026, Truss reached v1.11.1, fixing a bug in the dashboard's details popover: its height cap sat inside a range two browsers measure differently for the same content, so the note explaining why server-backed exports are unavailable could scroll out of view in one browser but not the other. The cap now clears the tallest content the popover carries and can no longer exceed the window it's placed in. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.11.1).

On September 13, 2026, Truss reached v1.12.0, adding `Truss::payload()`, which returns the dashboard's data (snapshot, diff, doctor report, and cache/baseline flags) as a plain array with no HTTP request and no authorization of its own. The diagram can now run against a payload embedded directly in the page, in a `<script type="application/json" data-truss-payload>` block, with filtering, focus, and type labels still working client-side and no schema endpoint required. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.12.0).

On September 15, 2026, Truss reached v1.13.0, adding a **Show hidden tables** toggle that draws the tables `excluded_tables` hides, muted, controlled by a new `reveal_excluded` config that keeps the decision on the operator rather than the viewer. The footer and `truss:show` now both report how much of the schema is on screen (`32 of 40 tables`) instead of disagreeing about it, and native controls follow the chosen theme instead of the operating system's. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.13.0).

On September 18, 2026, Truss reached v1.13.1, fixing the toolbar's Filter field collapsing to nothing when the dashboard is embedded in something narrower than the window, such as a Filament panel. The bar's responsive steps asked the viewport rather than its own width, so an embedded bar could measure wider than the space it actually had, and the whole shortfall landed on the Filter field. The steps now follow the toolbar's own width instead. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.13.1).

On September 19, 2026, Truss reached v1.14.0, adding an `html` export format: `php artisan truss:export --format=html --output=schema.html` writes the whole dashboard, diagram, filter, focus picker, structure health panel, zoom and pan, into a single file that opens with a double-click, with no server, network, or database needed. `--mermaid=cdn` swaps the bundled copy of Mermaid for a CDN load, shrinking the file from megabytes to kilobytes at the cost of needing a network to open it. The format is CLI-only: the gated export route and the MCP tools continue to serve the six text formats. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.14.0).

On September 25, 2026, Truss reached v1.14.1, fixing the `html` export format to escape `<` and `>` in the payload it embeds, so a schema whose names or column defaults contain a closing `</script>` can no longer break out of the embedded JSON block. Before this fix such a value silently truncated the exported file or let the remainder be parsed as markup. Only the HTML format was affected; the other six export formats were unchanged. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.14.1).

On October 17, 2026, Truss reached v1.15.0, adding `truss.phar`, a standalone binary that runs without Laravel. It reads a database straight from a connection string (`mysql://`, `mariadb://`, `pgsql://` or SQLite), so it also works for Symfony and plain PHP codebases, CI jobs, and a database somebody just handed you. It has four commands: `truss show`, `truss export`, `truss doctor`, and `truss diff`. The last one compares two live databases, for example staging against production. Exports and doctor reports are byte-identical to the artisan commands, because both call the same code. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.15.0).

On October 17, 2026, Truss reached v1.15.1. The binary now installs with Homebrew (`brew install albertoarena/truss/truss`), and the [tap](https://github.com/albertoarena/homebrew-truss) moves to every new release through `brew upgrade`. This release also fixes `truss diff` between MySQL and MariaDB. Before the fix, it reported columns and foreign keys as changed when only the two servers' spelling differed, about 70 false changes on a stock WordPress schema. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.15.1).

On October 28, 2026, Truss reached v1.15.2, fixing two export problems. A table or column name that Mermaid rejects (a leading digit, a space, or a name like `pk` or `style`) no longer blanks the whole diagram, because such names are now rewritten for Mermaid only. The DBML export now double-quotes names with spaces or special characters, so the file opens in dbdiagram.io whatever the names are. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.15.2).

On October 28, 2026, Truss reached v1.15.3, a security update. The bundled Mermaid is now 11.16.1, which fixes GHSA-c4c3-pg64-4m4v, a low-severity prototype pollution in Mermaid's configuration APIs. Truss only passes Mermaid its own fixed configuration, so the dashboard was not exposed in practice. The copy it served was the one dependency scanners flagged. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.15.3).

On November 5, 2026, Truss reached v1.15.4, fixing how indexes and defaults are read. The DBML export no longer fails on a table with an expression index such as `lower(email)`. An index that mixes a column and an expression is no longer shown as a plain index on the column, because Truss now reads the key parts from each database itself. On MariaDB, a nullable column with no default no longer shows a default of NULL. A committed `truss:export --check` file moves once if the schema has expression indexes, so regenerate it after upgrading. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.15.4).

On November 11, 2026, Truss reached v1.16.0, adding three schema doctor rules. `TRUSS-INT-004` warns when the same foreign key is declared twice on a table. `TRUSS-INT-008` reports an error when a foreign key points at columns that are not the primary key or a unique key, which MySQL, MariaDB and SQLite can accept. `TRUSS-TYP-009` flags a `uuid` or `ulid` column stored as a varchar wider than the identifier, in the `strict` preset only. The first two are on by default in the `recommended` preset, so a `truss:doctor` run in CI can report new findings, and `--fail-on=error` fails the build on `TRUSS-INT-008`. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.16.0).

On December 6, 2026, Truss reached v1.16.1. Cmd-K (Ctrl-K on Windows and Linux) now jumps to the Focus picker from anywhere on the dashboard. Truss no longer installs `spatie/laravel-package-tools`, and the dashboard now paints before the roughly 1 MB Mermaid library has loaded. The light-theme muted text and relationship labels also reach 4.9:1 contrast, up from 4.24:1. See the [release notes](https://github.com/albertoarena/laravel-truss/releases/tag/v1.16.1).
