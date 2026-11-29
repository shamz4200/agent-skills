// Host-side machine probe for the $shamz Terminal.
//
// Why this exists: the previous design had refreshSnapshot spawn a
// background agent task and wait for it to call saveSnapshot back. That
// callback never landed in production (the snapshots/activities tables
// stayed empty while every cron run "succeeded"), because the action only
// reported that a task had STARTED. This module is the deterministic
// replacement: the daemon executes it on the host with real OS access, it
// probes the machine directly (process table, memory/disk counters,
// production folders, ffmpeg poster frames) and returns plain data; the
// refreshSnapshot action then persists it. No agent, no callback.
//
// The definePrivilegedContracts call below must stay fully self-contained:
// the build extracts its argument verbatim into the generated
// `@space/privileged` module, which only imports `z` and
// `definePrivilegedContracts` from the SDK.

import { execFile } from "node:child_process";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  definePrivilegedContracts,
  definePrivilegedHandlers,
  z,
} from "@hatch/space-sdk";

export const TerminalContracts = definePrivilegedContracts({
  probeMachine: {
    request: z.object({}),
    response: z.object({
      snapshot: z.object({
        capturedAt: z.number().int().positive(),
        load1: z.number().min(0),
        load5: z.number().min(0),
        load15: z.number().min(0),
        memUsedPct: z.number().min(0).max(100),
        memUsedMb: z.number().int().min(0),
        memTotalMb: z.number().int().positive(),
        diskUsedPct: z.number().min(0).max(100),
        diskFreeGb: z.number().min(0),
        diskTotalGb: z.number().positive(),
        uptimeText: z.string().max(120),
        processes: z
          .array(
            z.object({
              label: z.string().max(120),
              cpuPct: z.number().min(0).max(1000),
              memPct: z.number().min(0).max(100),
              elapsed: z.string().max(40),
            }),
          )
          .max(8),
        nowRendering: z
          .array(
            z.object({
              title: z.string().max(160),
              lane: z.string().max(60),
              detail: z.string().max(300),
              elapsedText: z.string().max(40),
            }),
          )
          .max(4),
      }),
      activities: z
        .array(
          z.object({
            dedupeKey: z.string().min(1).max(300),
            kind: z.enum(["rendering", "output", "state", "job", "system"]),
            lane: z.string().min(1).max(60),
            title: z.string().min(1).max(200),
            detail: z.string().max(600).default(""),
            status: z.enum(["live", "done", "info", "warn"]).default("info"),
            sourcePath: z.string().max(500).nullable().default(null),
            sizeBytes: z.number().int().min(0).nullable().default(null),
            eventAt: z.number().int().positive(),
            media: z
              .object({
                kind: z.enum(["image", "video"]),
                mime: z.string().max(60),
                playable: z.boolean().default(true),
                dataBase64: z.string().max(20_000_000),
                posterDataBase64: z.string().max(4_000_000).nullable().default(null),
                posterMime: z.string().max(60).nullable().default(null),
              })
              .nullable()
              .default(null),
          }),
        )
        .max(14),
    }),
    timeoutMs: 120_000,
  },
});

type ProbeResult = z.infer<typeof TerminalContracts.probeMachine.response>;
type ProbeActivity = ProbeResult["activities"][number];

const HOME = os.homedir();

const ROOTS: { dir: string; lane: string }[] = [
  { dir: path.join(HOME, "workspace", "shamz-tv"), lane: "Shamz TV" },
  { dir: path.join(HOME, "workspace", "crypto-kage"), lane: "Crypto Kage" },
  { dir: path.join(HOME, "workspace", "aura-farm"), lane: "Aura Farm" },
  {
    dir: path.join(HOME, "workspace", "spiritual-warfare"),
    lane: "Spiritual Warfare",
  },
  { dir: path.join(HOME, "workspace", "vvv-longform"), lane: "VVV" },
  {
    dir: path.join(HOME, "workspace", "user", "media_library"),
    lane: "Media Library",
  },
];

function cut(s: string, n: number): string {
  return s.length > n ? s.slice(0, n) : s;
}

function humanize(name: string): string {
  return name
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function laneForPath(p: string): string {
  for (const r of ROOTS) {
    if (p === r.dir || p.startsWith(r.dir + path.sep)) return r.lane;
  }
  const marker = `${path.sep}workspace${path.sep}`;
  const idx = p.indexOf(marker);
  if (idx >= 0) {
    const seg = p.slice(idx + marker.length).split(path.sep)[0];
    if (seg) return cut(humanize(seg), 60) || "Machine";
  }
  return "Machine";
}

function run(
  cmd: string,
  args: string[],
  timeoutMs = 20_000,
): Promise<string> {
  return new Promise((resolve) => {
    execFile(
      cmd,
      args,
      { timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024 },
      (_err, stdout) => {
        resolve(typeof stdout === "string" ? stdout : "");
      },
    );
  });
}

interface PsRow {
  pid: number;
  cpu: number;
  mem: number;
  etime: string;
  args: string;
}

function parsePs(out: string): PsRow[] {
  const rows: PsRow[] = [];
  for (const line of out.split("\n")) {
    const m = /^\s*(\d+)\s+([\d.]+)\s+([\d.]+)\s+(\S+)\s+(.+)$/.exec(line);
    if (!m) continue;
    const pid = Number(m[1]);
    const cpu = Number(m[2]);
    const mem = Number(m[3]);
    const etime = m[4] ?? "";
    const args = m[5] ?? "";
    if (!Number.isFinite(pid) || !args) continue;
    if (args.includes("execute-privileged") || args.includes("term-probe")) {
      continue;
    }
    if (path.basename(args.split(/\s+/)[0] ?? "") === "ps") continue;
    rows.push({
      pid,
      cpu: Number.isFinite(cpu) ? cpu : 0,
      mem: Number.isFinite(mem) ? mem : 0,
      etime,
      args,
    });
  }
  return rows;
}

function processLabel(args: string): string {
  const tokens = args.split(/\s+/).filter(Boolean);
  const first = tokens[0] ?? "";
  const base = path.basename(first);
  if (base === "ffmpeg") {
    const out = [...tokens]
      .reverse()
      .find((t) => /\.(mp4|mov|mkv|wav|mp3|m4a)$/i.test(t));
    return out ? `ffmpeg — ${path.basename(out)}` : "ffmpeg — encode";
  }
  const script = tokens.find((t) => /\.(py|ts|js|mjs)$/i.test(t));
  if (script) return cut(`${base} — ${path.basename(script)}`, 120);
  return cut(base || args, 120);
}

function humanElapsed(etime: string): string {
  const parts = etime.split("-");
  const days = parts.length > 1 ? Number(parts[0]) : 0;
  const hms = (parts[parts.length - 1] ?? "").split(":").map(Number);
  let h = 0;
  let min = 0;
  if (hms.length === 3) {
    h = hms[0] ?? 0;
    min = hms[1] ?? 0;
  } else if (hms.length === 2) {
    min = hms[0] ?? 0;
  }
  if (days > 0) return `${days}d ${h}h`;
  if (h > 0) return `${h}h ${min}m`;
  if (min > 0) return `${min}m`;
  return "<1m";
}

// The project a working process belongs to is not always its cwd: jobs
// routinely run from a subfolder of the project (the SEA SIGNS tracking
// pass runs inside auto-pan/, while STATE.md and the meaningful project
// name live one level up in sea-signs-mv-v1/). Walk up from the cwd to
// the nearest ancestor that holds a STATE.md and treat that as the
// project dir; fall back to the cwd itself.
async function findProjectDir(startDir: string): Promise<string> {
  const wsRoot = path.join(HOME, "workspace");
  let dir = startDir;
  for (let i = 0; i < 4; i += 1) {
    try {
      await fs.access(path.join(dir, "STATE.md"));
      return dir;
    } catch {
      // No STATE.md here; try the parent.
    }
    const parent = path.dirname(dir);
    if (parent === dir || parent === wsRoot || !parent.startsWith(wsRoot)) {
      break;
    }
    dir = parent;
  }
  return startDir;
}

// Short human description of what a worker process is doing, from its
// command line: the script it runs plus the media file it is working on
// (--src value, or the last media-looking argument). Raw command lines
// run to thousands of characters (filter graphs, JSON segment specs), so
// only these pieces are ever surfaced.
function workDetail(args: string): string {
  const tokens = args.split(/\s+/).filter(Boolean);
  const script = tokens.find((t) => /\.(py|ts|js|mjs)$/i.test(t));
  const srcIdx = tokens.indexOf("--src");
  const srcTok =
    (srcIdx >= 0 ? tokens[srcIdx + 1] : undefined) ??
    [...tokens]
      .reverse()
      .find((t) => /\.(mp4|mov|mkv|wav|mp3|m4a)$/i.test(t));
  const bits: string[] = [];
  if (script) bits.push(path.basename(script));
  if (srcTok && path.basename(srcTok) !== (script ? path.basename(script) : "")) {
    bits.push(path.basename(srcTok));
  }
  return bits.join(" — ");
}

async function stateSummary(dir: string): Promise<string> {
  try {
    const content = await fs.readFile(path.join(dir, "STATE.md"), "utf8");
    const lines = content.split("\n");
    const grab = (re: RegExp): string => {
      const i = lines.findIndex((l) => re.test(l));
      if (i < 0) return "";
      const line = lines[i] ?? "";
      // Inline form used by the build STATE.md files: "LAST COMPLETED: <text>"
      // on a single line. Header form ("## LAST COMPLETED") has the text on
      // the following lines instead.
      const colon = line.indexOf(":");
      if (colon >= 0 && !line.trimStart().startsWith("#")) {
        const inline = line.slice(colon + 1).trim();
        if (inline) return inline;
      }
      for (let j = i + 1; j < lines.length; j += 1) {
        const t = (lines[j] ?? "")
          .replace(/^#+\s*/, "")
          .replace(/^[-*]\s*/, "")
          .trim();
        if (t) return t;
      }
      return "";
    };
    const last = grab(/last completed/i);
    const next = grab(/next step/i);
    const bits: string[] = [];
    if (last) bits.push(`Done: ${last}`);
    if (next) bits.push(`Next: ${next}`);
    return cut(bits.join(" · "), 300);
  } catch {
    return "";
  }
}

interface FoundFile {
  filePath: string;
  size: number;
  mtimeMs: number;
  lane: string;
}

const FIND_PRUNE = [
  "(",
  "-name",
  "node_modules",
  "-o",
  "-name",
  ".harness",
  "-o",
  "-name",
  "ts-spaces",
  "-o",
  "-name",
  ".*",
  ")",
  "-prune",
];

async function findOutputs(root: { dir: string; lane: string }): Promise<FoundFile[]> {
  const out = await run(
    "find",
    [
      root.dir,
      "-maxdepth",
      "4",
      ...FIND_PRUNE,
      "-o",
      "-type",
      "f",
      "(",
      "-iname",
      "*.mp4",
      "-o",
      "-iname",
      "*.mov",
      "-o",
      "-iname",
      "*.png",
      "-o",
      "-iname",
      "*.jpg",
      "-o",
      "-iname",
      "*.jpeg",
      "-o",
      "-iname",
      "*.webp",
      ")",
      "-mmin",
      "-10080",
      "-printf",
      "%T@ %s %p\n",
    ],
    25_000,
  );
  const files: FoundFile[] = [];
  for (const line of out.split("\n")) {
    const i1 = line.indexOf(" ");
    const i2 = i1 >= 0 ? line.indexOf(" ", i1 + 1) : -1;
    if (i1 < 0 || i2 < 0) continue;
    const mtimeSec = Number.parseFloat(line.slice(0, i1));
    const size = Number.parseInt(line.slice(i1 + 1, i2), 10);
    const filePath = line.slice(i2 + 1).trim();
    if (!filePath || !Number.isFinite(mtimeSec)) continue;
    files.push({
      filePath,
      size: Number.isFinite(size) ? size : 0,
      mtimeMs: Math.round(mtimeSec * 1000),
      lane: root.lane,
    });
  }
  return files;
}

async function findStates(
  root: { dir: string; lane: string },
): Promise<{ filePath: string; mtimeMs: number; lane: string }[]> {
  const out = await run(
    "find",
    [
      root.dir,
      "-maxdepth",
      "4",
      ...FIND_PRUNE,
      "-o",
      "-type",
      "f",
      "-iname",
      "STATE.md",
      "-printf",
      "%T@ %p\n",
    ],
    25_000,
  );
  const states: { filePath: string; mtimeMs: number; lane: string }[] = [];
  for (const line of out.split("\n")) {
    const i1 = line.indexOf(" ");
    if (i1 < 0) continue;
    const mtimeSec = Number.parseFloat(line.slice(0, i1));
    const filePath = line.slice(i1 + 1).trim();
    if (!filePath || !Number.isFinite(mtimeSec)) continue;
    states.push({ filePath, mtimeMs: Math.round(mtimeSec * 1000), lane: root.lane });
  }
  return states;
}

async function posterBase64(
  file: string,
  kind: "image" | "video",
  tmpDir: string,
  n: number,
): Promise<string | null> {
  const outPath = path.join(tmpDir, `poster-${n}.jpg`);
  // The range conversion matters: production clips are full-range yuvj420p,
  // which this ffmpeg build's mjpeg encoder rejects outright; converting to
  // limited-range yuv420p first is what makes the poster encode at all.
  // Videos try a 2s frame first, then fall back toward the first frame —
  // many production clips are under a second long.
  const seeks = kind === "video" ? ["2", "0.5", "0"] : ["0"];
  let buf: Buffer | null = null;
  for (const ss of seeks) {
    await run(
      "ffmpeg",
      [
        "-y",
        "-v",
        "error",
        "-i",
        file,
        "-ss",
        ss,
        "-frames:v",
        "1",
        "-vf",
        "scale=640:-2,scale=in_range=full:out_range=limited,format=yuv420p",
        "-q:v",
        "5",
        outPath,
      ],
      25_000,
    );
    const got = await fs.readFile(outPath).catch(() => null);
    if (got && got.length > 0) {
      buf = got;
      break;
    }
  }
  if (buf && buf.length > 180_000) {
    const smallPath = path.join(tmpDir, `poster-${n}-s.jpg`);
    await run(
      "ffmpeg",
      [
        "-y",
        "-v",
        "error",
        "-i",
        outPath,
        "-vf",
        "scale=440:-2,scale=in_range=full:out_range=limited,format=yuv420p",
        "-q:v",
        "7",
        smallPath,
      ],
      25_000,
    );
    const small = await fs.readFile(smallPath).catch(() => null);
    if (small && small.length > 0) buf = small;
  }
  if (!buf || buf.length === 0 || buf.length > 400_000) return null;
  return buf.toString("base64");
}

function mediaKindOf(file: string): "image" | "video" {
  return /\.(mp4|mov)$/i.test(file) ? "video" : "image";
}

async function probeMachine(): Promise<ProbeResult> {
  const now = Date.now();
  const [uptimeOut, freeOut, dfOut, psOut] = await Promise.all([
    run("uptime", [], 8_000),
    run("free", ["-m"], 8_000),
    run("df", ["-kP", HOME], 8_000),
    run("ps", ["-eo", "pid=,pcpu=,pmem=,etime=,args=", "--sort=-pcpu"], 8_000),
  ]);

  // Load + uptime text.
  let load1 = 0;
  let load5 = 0;
  let load15 = 0;
  let uptimeText = "up";
  const loadMatch = /load average:\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)/.exec(uptimeOut);
  if (loadMatch) {
    load1 = Number(loadMatch[1]) || 0;
    load5 = Number(loadMatch[2]) || 0;
    load15 = Number(loadMatch[3]) || 0;
  }
  const upMatch = /up\s+(.+?)(?:,\s*\d+\s+users?)?,\s*load average/.exec(uptimeOut);
  if (upMatch?.[1]) uptimeText = cut(`up ${upMatch[1].trim()}`, 120);

  // Memory.
  let memTotalMb = Math.max(1, Math.round(os.totalmem() / (1024 * 1024)));
  let memUsedMb = memTotalMb - Math.round(os.freemem() / (1024 * 1024));
  const memLine = freeOut.split("\n").find((l) => l.startsWith("Mem:"));
  if (memLine) {
    const parts = memLine.split(/\s+/).filter(Boolean);
    const total = Number(parts[1]);
    const used = Number(parts[2]);
    if (Number.isFinite(total) && total > 0) memTotalMb = total;
    if (Number.isFinite(used) && used >= 0) memUsedMb = used;
  }
  const memUsedPct = Math.min(100, Math.max(0, (memUsedMb / memTotalMb) * 100));

  // Disk.
  let diskTotalGb = 1;
  let diskFreeGb = 0;
  let diskUsedPct = 0;
  const dfLines = dfOut.split("\n").filter((l) => l.trim().length > 0);
  const dfLine = dfLines[dfLines.length - 1] ?? "";
  const dfParts = dfLine.split(/\s+/).filter(Boolean);
  if (dfParts.length >= 5) {
    const blocks = Number(dfParts[1]);
    const avail = Number(dfParts[3]);
    const cap = Number.parseInt((dfParts[4] ?? "").replace("%", ""), 10);
    if (Number.isFinite(blocks) && blocks > 0) diskTotalGb = blocks / (1024 * 1024);
    if (Number.isFinite(avail) && avail >= 0) diskFreeGb = avail / (1024 * 1024);
    if (Number.isFinite(cap)) diskUsedPct = cap;
  }

  const psRows = parsePs(psOut);
  const busyRows = psRows.filter((r) => r.cpu >= 0.5 || r.mem >= 1);
  const topRows = busyRows.length >= 3 ? busyRows : psRows;
  const processes = topRows.slice(0, 8).map((r) => ({
    label: processLabel(r.args),
    cpuPct: Math.min(1000, r.cpu),
    memPct: Math.min(100, r.mem),
    elapsed: cut(r.etime, 40),
  }));

  const activities: ProbeActivity[] = [];

  // Active work: ffmpeg encodes, plus any other worker the machine is
  // actually running for a production project.
  //
  // The old test — python/bun/node AND the command line containing an
  // absolute ~/workspace path — missed the real jobs. Production scripts
  // are launched from inside their project folder with RELATIVE paths
  // (".venv/bin/python auto_pan_v2.py --src ../cuts/.../c09.mp4"), so the
  // args never mention ~/workspace at all and the terminal reported
  // MACHINE IDLE while the job burned 122% CPU (the exact complaint
  // behind this fix: "last active job is 12 mins ago"). The reliable
  // signal is the process's working directory, so resolve /proc/<pid>/cwd
  // FIRST and decide from that.
  const wsPrefix = path.join(HOME, "workspace") + path.sep;
  const renderCandidates: { row: PsRow; cwd: string }[] = [];
  for (const r of psRows) {
    // Never mistake the platform's own runtime for production work.
    if (
      r.args.includes("worker.js") ||
      r.args.includes("/opt/hatch") ||
      r.args.includes("hatch daemon")
    ) {
      continue;
    }
    const base = path.basename(r.args.split(/\s+/)[0] ?? "");
    let cwd = "";
    try {
      cwd = await fs.readlink(`/proc/${r.pid}/cwd`);
    } catch {
      cwd = "";
    }
    const inWorkspace = cwd.startsWith(wsPrefix);
    // The artifact's own build tree is not a production project.
    if (inWorkspace && cwd.includes(`${path.sep}ts-spaces${path.sep}`)) {
      continue;
    }
    const argsInWorkspace = r.args.includes(wsPrefix);
    const isRuntime =
      base.startsWith("python") || base === "bun" || base === "node";
    const isShell = ["bash", "sh", "zsh", "sleep", "grep", "ps"].includes(base);
    if (base === "ffmpeg") {
      renderCandidates.push({ row: r, cwd });
    } else if (isRuntime && (inWorkspace || argsInWorkspace)) {
      renderCandidates.push({ row: r, cwd });
    } else if (!isShell && inWorkspace && r.cpu >= 2) {
      // Any other busy tool (a venv binary like whisper, an encoder
      // helper, ...) working inside a production folder counts too.
      renderCandidates.push({ row: r, cwd });
    }
  }
  const renderRows = renderCandidates.slice(0, 3);

  const renders: {
    title: string;
    lane: string;
    detail: string;
    elapsedText: string;
    projectDir: string;
  }[] = [];
  for (const { row: r, cwd } of renderRows) {
    let workDir = cwd;
    if (!workDir) {
      const script = r.args
        .split(/\s+/)
        .find((t) => t.startsWith(`${HOME}/`) && /\.(py|ts|js|mjs)$/i.test(t));
      if (script) workDir = path.dirname(script);
    }
    // Project context (name + STATE.md) may live in an ancestor folder.
    const projectDir = workDir ? await findProjectDir(workDir) : "";
    const lane = projectDir ? laneForPath(projectDir) : "Machine";
    const title = projectDir
      ? cut(humanize(path.basename(projectDir)) || processLabel(r.args), 160)
      : cut(processLabel(r.args), 160);
    const summary = projectDir ? await stateSummary(projectDir) : "";
    const work = workDetail(r.args);
    const detail =
      [summary, work].filter(Boolean).join(" · ") ||
      cut(processLabel(r.args), 300);
    const elapsedText = humanElapsed(r.etime);
    renders.push({ title, lane, detail, elapsedText, projectDir });
    activities.push({
      dedupeKey: `rendering:${workDir || `pid-${r.pid}`}`,
      kind: "rendering",
      lane,
      title,
      detail: cut(detail, 600),
      status: "live",
      sourcePath: workDir || null,
      sizeBytes: null,
      eventAt: now,
      media: null,
    });
  }

  // Recent outputs across the production roots.
  const perRoot = await Promise.all(ROOTS.map((r) => findOutputs(r)));
  const seen = new Set<string>();
  const outputs = perRoot
    .flat()
    .sort((a, b) => b.mtimeMs - a.mtimeMs)
    .filter((f) => {
      if (seen.has(f.filePath)) return false;
      seen.add(f.filePath);
      return true;
    })
    .slice(0, 8);

  const tmpDir = await fs
    .mkdtemp(path.join(os.tmpdir(), "term-probe-"))
    .catch(() => "");
  try {
    let posterCount = 0;
    let posterAttempts = 0;
    for (const f of outputs) {
      const kind = mediaKindOf(f.filePath);
      let media: ProbeActivity["media"] = null;
      if (tmpDir && posterCount < 6 && posterAttempts < 8) {
        posterAttempts += 1;
        const b64 = await posterBase64(f.filePath, kind, tmpDir, posterAttempts);
        if (b64) {
          posterCount += 1;
          media =
            kind === "video"
              ? {
                  kind: "video",
                  mime: /\.mov$/i.test(f.filePath)
                    ? "video/quicktime"
                    : "video/mp4",
                  playable: false,
                  dataBase64: b64,
                  posterDataBase64: null,
                  posterMime: "image/jpeg",
                }
              : {
                  kind: "image",
                  mime: "image/jpeg",
                  playable: true,
                  dataBase64: b64,
                  posterDataBase64: null,
                  posterMime: null,
                };
        }
      }
      const base = path.basename(f.filePath);
      const title = cut(humanize(base) || base, 200);
      const relDir = path.relative(HOME, path.dirname(f.filePath));
      const detail = cut(
        `${fmtBytes(f.size)} · ${kind === "video" ? "Video" : "Image"} · ${relDir}`,
        600,
      );
      activities.push({
        dedupeKey: `output:${f.filePath}:${f.mtimeMs}`,
        kind: "output",
        lane: f.lane,
        title,
        detail,
        status: "done",
        sourcePath: cut(f.filePath, 500),
        sizeBytes: f.size,
        eventAt: f.mtimeMs,
        media,
      });
    }

    // Hero poster: newest readable video inside the first render's folder.
    const heroRender = renders[0];
    const heroActivity = activities.find((a) => a.kind === "rendering");
    if (tmpDir && heroRender?.projectDir && heroActivity && !heroActivity.media) {
      const local = await findOutputs({
        dir: heroRender.projectDir,
        lane: heroRender.lane,
      });
      const vid = local.find((f) => mediaKindOf(f.filePath) === "video");
      if (vid) {
        const b64 = await posterBase64(vid.filePath, "video", tmpDir, 90);
        if (b64) {
          heroActivity.media = {
            kind: "video",
            mime: "video/mp4",
            playable: false,
            dataBase64: b64,
            posterDataBase64: null,
            posterMime: "image/jpeg",
          };
        }
      }
    }
  } finally {
    if (tmpDir) {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  }

  // Build-state notes from the newest STATE.md files.
  const stateLists = await Promise.all(ROOTS.map((r) => findStates(r)));
  const states = stateLists
    .flat()
    .sort((a, b) => b.mtimeMs - a.mtimeMs)
    .slice(0, 3);
  for (const s of states) {
    const summary = await stateSummary(path.dirname(s.filePath));
    if (!summary) continue;
    activities.push({
      dedupeKey: `state:${s.filePath}:${s.mtimeMs}`,
      kind: "state",
      lane: s.lane,
      title: cut(
        `${humanize(path.basename(path.dirname(s.filePath)))} — build state`,
        200,
      ),
      detail: cut(summary, 600),
      status: "info",
      sourcePath: cut(s.filePath, 500),
      sizeBytes: null,
      eventAt: s.mtimeMs,
      media: null,
    });
  }

  return {
    snapshot: {
      capturedAt: now,
      load1,
      load5,
      load15,
      memUsedPct,
      memUsedMb,
      memTotalMb,
      diskUsedPct,
      diskFreeGb,
      diskTotalGb,
      uptimeText,
      processes,
      nowRendering: renders.map((r) => ({
        title: r.title,
        lane: r.lane,
        detail: r.detail,
        elapsedText: r.elapsedText,
      })),
    },
    activities: activities.slice(0, 14),
  };
}

export const TerminalHandlers = definePrivilegedHandlers(TerminalContracts, {
  probeMachine: async () => await probeMachine(),
});
