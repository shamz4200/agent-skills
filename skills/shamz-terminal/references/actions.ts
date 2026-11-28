// Actions for the $shamz Terminal.
//
// Data flow (single path): refreshSnapshot runs the host probe
// (server/src/privileged.ts, executed by the daemon with real OS access)
// via ctx.executePrivileged, then persists the snapshot + feed activities
// itself. getTerminal is the only read the client uses.
//
// This replaces the original design, which spawned a background agent task
// and waited for it to call a saveSnapshot callback: the callback never
// landed in production, so the feed stayed empty while every scheduled
// refresh reported success. Nothing here invents activity: every row comes
// from the probe's real process/filesystem reads.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, desc, eq, isNull } from "drizzle-orm";
import { TerminalContracts } from "@space/privileged";
import * as schema from "./schema";

const processRow = z.object({
  label: z.string().max(120),
  cpuPct: z.number().min(0).max(1000),
  memPct: z.number().min(0).max(100),
  elapsed: z.string().max(40),
});

const renderingRow = z.object({
  title: z.string().max(160),
  lane: z.string().max(60),
  detail: z.string().max(300),
  elapsedText: z.string().max(40),
});

const jobsPayload = z.object({
  total: z.number().int().min(0),
  enabled: z.number().int().min(0),
  paused: z.number().int().min(0),
  enabledTitles: z.array(z.string().max(120)).max(12),
  note: z.string().max(300),
});

const snapshotCore = z.object({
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
  processes: z.array(processRow).max(8),
  nowRendering: z.array(renderingRow).max(4),
});

// jobs is nullable: the host probe cannot read the scheduler, so counts are
// carried over from the last snapshot that had them (saved by the earlier
// agent-based probe) and stay null until then. The client hides the Jobs
// panel while jobs is null rather than showing invented counts.
const snapshotPayload = snapshotCore.extend({ jobs: jobsPayload.nullable() });

const activityIn = z.object({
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
      // playable=false means dataBase64 carries only a poster frame for a
      // video too large to ship whole; the server stores it as the poster.
      playable: z.boolean().default(true),
      dataBase64: z.string().max(20_000_000),
      posterDataBase64: z.string().max(4_000_000).nullable().default(null),
      posterMime: z.string().max(60).nullable().default(null),
    })
    .nullable()
    .default(null),
});

const probeResultSchema = z.object({
  snapshot: snapshotCore,
  activities: z.array(activityIn).max(14),
});

const activityOut = z.object({
  id: z.number(),
  kind: z.enum(["rendering", "output", "state", "job", "system"]),
  lane: z.string(),
  title: z.string(),
  detail: z.string(),
  status: z.enum(["live", "done", "info", "warn"]),
  sourcePath: z.string().nullable(),
  sizeBytes: z.number().nullable(),
  eventAt: z.string(),
  mediaKind: z.enum(["image", "video"]).nullable(),
  mediaUrl: z.string().nullable(),
  posterUrl: z.string().nullable(),
});

const getTerminalResponse = z.object({
  snapshot: snapshotPayload.nullable(),
  activities: z.array(activityOut),
});

const refreshResponse = z.object({
  probed: z.literal(true),
  inserted: z.number().int().min(0),
});

type SnapshotPayload = z.infer<typeof snapshotPayload>;
type ActivityInput = z.infer<typeof activityIn>;

function decodeBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function blobKeyFor(dedupeKey: string, suffix: string): string {
  const safe = dedupeKey.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 120);
  return `media/${safe}${suffix}`;
}

async function readStoredSnapshot(ctx: Ctx): Promise<SnapshotPayload | null> {
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select()
    .from(schema.snapshots)
    .where(eq(schema.snapshots.id, 1))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  try {
    const parsed = snapshotPayload.safeParse(JSON.parse(row.payload));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

async function persistSnapshot(
  ctx: Ctx,
  snapshot: SnapshotPayload,
  activities: ActivityInput[],
): Promise<number> {
  const db = ctx.db<typeof schema>();
  const captured = new Date(snapshot.capturedAt);
  const payload = JSON.stringify(snapshot);
  await db
    .insert(schema.snapshots)
    .values({ id: 1, capturedAt: captured, payload })
    .onConflictDoUpdate({
      target: schema.snapshots.id,
      set: { capturedAt: captured, payload },
    });
  // Rendering rows are ephemeral: replace them wholesale each snapshot.
  await db
    .delete(schema.activities)
    .where(eq(schema.activities.kind, "rendering"));
  let inserted = 0;
  for (const act of activities) {
    let mediaBlobKey: string | null = null;
    let posterBlobKey: string | null = null;
    if (act.media) {
      if (act.media.playable && act.media.dataBase64.length > 0) {
        mediaBlobKey = blobKeyFor(act.dedupeKey, "");
        await ctx.blobs.put(mediaBlobKey, decodeBase64(act.media.dataBase64), {
          contentType: act.media.mime,
        });
      }
      const posterB64 = act.media.posterDataBase64
        ?? (!act.media.playable && act.media.dataBase64.length > 0
          ? act.media.dataBase64
          : null);
      if (posterB64) {
        posterBlobKey = blobKeyFor(act.dedupeKey, "-poster");
        await ctx.blobs.put(posterBlobKey, decodeBase64(posterB64), {
          contentType: act.media.posterMime ?? "image/jpeg",
        });
      }
    }
    const rows = await db
      .insert(schema.activities)
      .values({
        dedupeKey: act.dedupeKey,
        kind: act.kind,
        lane: act.lane,
        title: act.title,
        detail: act.detail,
        status: act.status,
        sourcePath: act.sourcePath,
        sizeBytes: act.sizeBytes,
        mediaBlobKey,
        mediaKind: act.media ? act.media.kind : null,
        mediaMime: act.media ? act.media.mime : null,
        posterBlobKey,
        eventAt: new Date(act.eventAt),
      })
      .onConflictDoNothing({ target: schema.activities.dedupeKey })
      .returning({ id: schema.activities.id });
    inserted += rows.length;
    // Backfill: a row first seen while its file was still rendering (no
    // readable frame yet) keeps its dedupe key forever; when a later probe
    // does get a poster for it, fill the media in rather than leaving the
    // row imageless.
    if (rows.length === 0 && act.media && (mediaBlobKey || posterBlobKey)) {
      await db
        .update(schema.activities)
        .set({
          mediaBlobKey,
          mediaKind: act.media.kind,
          mediaMime: act.media.mime,
          posterBlobKey,
        })
        .where(
          and(
            eq(schema.activities.dedupeKey, act.dedupeKey),
            isNull(schema.activities.mediaBlobKey),
            isNull(schema.activities.posterBlobKey),
          ),
        );
    }
  }
  return inserted;
}

export const Actions = {
  getTerminal: defineAction({
    description:
      "Returns the latest machine snapshot and the newest terminal feed activities with media URLs.",
    request: z.object({
      limit: z.number().int().positive().max(60).default(40),
    }),
    response: getTerminalResponse,
    async handler(ctx, args): Promise<z.infer<typeof getTerminalResponse>> {
      const db = ctx.db<typeof schema>();
      const snapshot = await readStoredSnapshot(ctx);
      const rows = await db
        .select()
        .from(schema.activities)
        .orderBy(desc(schema.activities.eventAt))
        .limit(args.limit);
      const activities: z.infer<typeof activityOut>[] = [];
      for (const row of rows) {
        const mediaUrl = row.mediaBlobKey
          ? await ctx.blobs.getUrl(row.mediaBlobKey)
          : null;
        const posterUrl = row.posterBlobKey
          ? await ctx.blobs.getUrl(row.posterBlobKey)
          : row.mediaKind === "image"
            ? mediaUrl
            : null;
        activities.push({
          id: row.id,
          kind: row.kind,
          lane: row.lane,
          title: row.title,
          detail: row.detail,
          status: row.status,
          sourcePath: row.sourcePath,
          sizeBytes: row.sizeBytes,
          eventAt: row.eventAt.toISOString(),
          mediaKind: row.mediaKind,
          mediaUrl,
          posterUrl,
        });
      }
      return { snapshot, activities };
    },
  }),

  refreshSnapshot: defineAction({
    description:
      "Probes the real machine on the host (processes, load, memory, disk, active renders, recent production outputs with poster frames) and saves the snapshot and feed rows.",
    request: z.object({}),
    response: refreshResponse,
    privileged: [TerminalContracts.probeMachine],
    async handler(ctx): Promise<z.infer<typeof refreshResponse>> {
      const raw = await ctx.executePrivileged(
        TerminalContracts.probeMachine,
        {},
      );
      const parsed = probeResultSchema.safeParse(raw);
      if (!parsed.success) {
        throw new Error("The machine probe returned unreadable data.");
      }
      // The host probe cannot read the scheduler; carry the last known jobs
      // counts forward instead of inventing or zeroing them.
      const previous = await readStoredSnapshot(ctx);
      const snapshot: SnapshotPayload = {
        ...parsed.data.snapshot,
        jobs: previous?.jobs ?? null,
      };
      const inserted = await persistSnapshot(
        ctx,
        snapshot,
        parsed.data.activities,
      );
      ctx.invalidateQueries();
      const out: z.infer<typeof refreshResponse> = { probed: true, inserted };
      return out;
    },
  }),
} satisfies ActionsModule;
