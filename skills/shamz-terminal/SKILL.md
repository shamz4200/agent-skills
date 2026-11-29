---
name: shamz-terminal
description: Build and run the $shamz Terminal, a live $shamz-branded dashboard of the machine and the chats: what is rendering now, machine vitals, and a newest-first feed with real video poster frames. Use when $shamz wants to watch the machine work, asks for a terminal, dashboard, or live feed, or asks what the machine is doing right now.
---

# $shamz Terminal

The $shamz Terminal is a $shamz tool, part of the Shamz agent-skills collection at github.com/shamz4200/agent-skills. It is a live webpage where $shamz watches the machine and the chats work, including the actual frames and posters as videos get made. Gold $shamz branding, phone-first, clean layout, panels that enlarge, easily digestible at a glance.

Use it when $shamz asks for a terminal, a dashboard, a live feed, or "what is the machine doing right now". Do not build a second terminal: there is one, slug `shamz-terminal`. If he wants a change to it, edit that one.

## What it shows

- **Now rendering:** the live encode or build running right now, with its lane, elapsed time, and the build-state summary (last completed step, next step) read from that project's `STATE.md`.
- **Machine vitals:** load (1/5/15 min), memory used (percent and MB), disk used (percent and free GB), uptime.
- **Live feed:** newest-first activities from every production lane — renders in progress, finished outputs, build-state notes. Each row carries its lane, a title, a detail line, a status (live / done / info / warn), and a real poster frame for videos and images. Tap a row to enlarge its preview. A lane filter narrows the feed.
- **Machine — processes:** an expandable panel listing the busiest processes (ffmpeg encodes by output filename, build scripts by script name) with CPU, memory and elapsed time.
- **Jobs — schedule:** an expandable panel with scheduler counts (total / enabled / paused). It stays hidden until real scheduler counts exist; the Terminal never shows invented counts.
- **Home-screen widget:** a glanceable widget (small or watch size) showing the current render and the latest feed item, refetching every minute.
- **Refresh:** a manual Refresh button plus an automatic refresh every 5 minutes.

## Build it

The Terminal is a fullstack web artifact (TypeScript space: React client, server actions, SQLite via Drizzle). Build it through the web-artifact tools, never by hand from the vendored source: the vendored files under `references/` are the record of how it was built, not a second copy to run.

- Create it as a fullstack artifact named `$shamz Terminal` with the verbatim request: a live $shamz-branded webpage to watch the machine and the chats work, including visuals as videos are made; clean, easily digestible layout with panels that enlarge; phone-first.
- Targets: mobile, desktop, widget.
- Managed refresh: the artifact declares a managed cron that runs the `refreshSnapshot` action every 5 minutes (`interval@5m`, cron id `shamz-terminal-refresh`).
- The runtime is TypeScript with Bun, React 19, Drizzle ORM, zod. See `references/package.json`.

## Architecture

Three layers, one data path:

- **Client** (`references/App.tsx`, `references/api.ts`, `references/Widget.tsx`, `references/theme.css`): the only read the client uses is `getTerminal`, which returns the latest snapshot plus the newest feed activities (default 40) with media and poster URLs.
- **Server actions** (`references/actions.ts`): `getTerminal` reads the stored snapshot and activities; `refreshSnapshot` runs the host probe and persists what it returns, then invalidates queries. The old `saveSnapshot` callback design is gone (see the lesson below).
- **Schema** (`references/schema.ts`, `references/0002_terminal_snapshots_and_activities.sql`): two tables. `snapshots` holds one row (id = 1) with the latest snapshot as JSON, replaced on every refresh. `activities` holds the feed, one row per observed event, deduplicated by `dedupe_key` so the 5-minute refresh never spams repeats. Media previews live in blob storage; only the blob key is stored in the table.
- **Host probe** (`references/privileged.ts`): the deterministic heart of the Terminal. It runs on the host with real OS access, reads the machine directly, and returns plain data. The refresh action persists it in the same call.

## The probe recipe

`probeMachine` in `references/privileged.ts` does, in order:

1. **Vitals:** `uptime` for load averages and uptime text, `free -m` (with `os.totalmem`/`os.freemem` as fallback) for memory, `df -kP` for disk.
2. **Processes:** `ps -eo pid=,pcpu=,pmem=,etime=,args= --sort=-pcpu`, parsed and labelled. ffmpeg rows are labelled by their output filename; script rows by their script name. The probe's own processes are excluded. Top 8 rows go in the snapshot.
3. **Active renders:** ffmpeg processes, or python/bun/node scripts — plus any other busy tool (a venv binary, an encoder helper) — detected by the process's real working directory, read from `/proc/<pid>/cwd`. A job counts when its cwd sits inside `~/workspace`, even if its command line only uses relative paths (the old args-based test missed real jobs and the Terminal reported MACHINE IDLE while one burned 122% CPU, fixed 2026-11-29). The project dir is the nearest ancestor of the cwd holding a `STATE.md` (up to 4 levels up, falling back to the cwd); the lane is derived from that directory, the build-state summary is read from that project's `STATE.md` (last completed step and next step), and the detail line names the script plus the media file it is working on. The artifact's own build tree under `ts-spaces/` and the platform runtime are excluded. At most 3 renders, at most 4 in the snapshot.
4. **Recent outputs:** `find` across the production roots (Shamz TV, Crypto Kage, Aura Farm, Spiritual Warfare, VVV, Media Library), max depth 4, media files modified in the last 7 days, newest 8. Each becomes a feed row with size, kind, and relative path. To add a lane, add its root directory to `ROOTS`.
5. **Poster frames:** for each recent output, ffmpeg extracts one frame as a JPEG (see the poster rules below). Video rows ship the poster frame, not the whole video (`playable: false`); image rows ship the image itself. At most 6 posters per probe, 8 attempts. Posters are capped at 400 KB (re-scaled to 440 wide if larger).
6. **Hero backfill:** the newest readable video inside the first render's folder supplies a poster for a render row first seen mid-render. Media backfill in `persistSnapshot` fills in a poster later for a row that was first seen while its file was still rendering.
7. **Build-state notes:** the 3 newest `STATE.md` files across the roots, each summarised the same way as the renders.

Poster rules (learned the hard way, all in `references/privileged.ts`):

- Production clips are full-range `yuvj420p`, which this ffmpeg build's mjpeg encoder rejects outright. Convert to limited-range first: `-vf scale=640:-2,scale=in_range=full:out_range=limited,format=yuv420p`.
- Video seeks fall back `2s → 0.5s → 0`: many production clips are under a second long, and a seek past the end yields no frame.
- An in-progress encode has no readable frame (no moov atom yet), so it gets no poster until it finishes. That is expected, not a bug.
- Probe timeout is 120 seconds; each ffmpeg call caps at 25 seconds.

Jobs counts: the host probe cannot read the scheduler, so `jobs` is nullable in the snapshot. The refresh carries the last known counts forward from the previous snapshot instead of inventing or zeroing them, and the client hides the Jobs panel while `jobs` is null.

## The empty-feed lesson

The first build's feed was empty for ~2 hours while every scheduled refresh reported success. The refresh action only spawned a background agent task and reported `{started: true}`; the task's `saveSnapshot` callback never landed, so the snapshots and activities tables stayed at 0 rows. A refresh that only spawns work and never saves is not a refresh.

The rule, now built into the design: **probe and persist in the same call.** `refreshSnapshot` runs `probeMachine` via `executePrivileged` and writes the snapshot and feed rows itself before returning `{probed: true, inserted: N}`. No agent, no callback, nothing to land later. And verify it yourself: after a refresh, call `getTerminal` and check the snapshot is present and the feed is populated. A cron run reporting success proves nothing on its own.

## Known gaps

- An in-progress encode has no poster until it finishes (no moov atom). The row still shows, imageless, until the backfill lands.
- The Jobs panel stays hidden until real scheduler counts exist. Do not fill it with estimates.
- The probe reads only the production roots listed in `ROOTS`. A new lane needs its root added, or its outputs never appear.

## Verify it

Before showing it to $shamz, check all four:

1. `getTerminal` returns a snapshot (load, memory, disk, uptime all present, not null).
2. The feed is populated with real rows (renders, outputs, state notes), newest first.
3. Video and image rows carry poster URLs that load.
4. A manual refresh returns `{probed: true}` and the feed gains or keeps its rows.

If the feed is empty while refreshes report success, the probe is not persisting: read the probe path above, do not add another spawner.

## Extend it

- **New lane:** add its root directory and lane name to `ROOTS` in `references/privileged.ts`, then rebuild through the artifact tools.
- **New feed kind:** add the kind to the `kind` enum in the probe contract, the actions schema, and the Drizzle schema, keeping the dedupe key unique per event.
- **New panel:** add it to `references/App.tsx` as a `Panel` with an `aria-label`, following the Machine and Jobs panels.
- **Look changes:** $shamz approved the look on 2026-11-28 and improvements land as he orders them. Never change the branding away from $shamz gold.

## What this skill does not do

- It does not build a second terminal. One terminal, one slug.
- It does not read or write the live artifact's database directly. The artifact's data lives in its own `app.db`, managed by the app; use the artifact's actions.
- It does not invent machine data. Every row comes from the probe's real process and filesystem reads. If the probe cannot see something, the Terminal shows nothing for it rather than a guess.
- It does not change the refresh schedule. The 5-minute managed cron is part of the artifact.

## References

- `references/privileged.ts` — the host probe (the core of the Terminal).
- `references/actions.ts` — `getTerminal` and `refreshSnapshot`.
- `references/schema.ts`, `references/0002_terminal_snapshots_and_activities.sql` — the two tables.
- `references/App.tsx`, `references/api.ts`, `references/Widget.tsx`, `references/theme.css` — the client, API, widget, and theme.
- `references/space.json`, `references/package.json` — slug, targets, managed cron, runtime and dependencies.
- `references/0001_initial.sql` — the original placeholder table, dropped by the second migration.

## Verified

- Built 2026-11-28 as fullstack artifact slug `shamz-terminal`. The first build's feed was empty (spawn-only refresh, callback never landed); fixed the same day with the deterministic privileged host probe.
- Verified live by the main agent via `getTerminal` at ~07:16 GMT 2026-11-28: real snapshot (load, memory ~85% used, disk 71% used) and 11 activities, including the live MAGIC AMV v2 encode row with a poster and hero cuts with poster URLs.
- $shamz approved the look on 2026-11-28 ~17:29 GMT ("So far I'm happy with the looks and we can make improvements as I tell you to but the template is there"). Added to this repo the same day.
