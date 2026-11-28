// Drizzle schema for the $shamz Terminal.
//
// Two tables:
// - snapshots: one row (id = 1) holding the latest machine/jobs snapshot as
//   JSON, replaced on every refresh.
// - activities: the feed. One row per observed event (render started or
//   finished, new output file, build-state update), deduplicated by
//   dedupe_key so the 5-minute refresh never spams repeats. Media previews
//   live in ctx.blobs; only the blob key is stored here.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const snapshots = sqliteTable("snapshots", {
  id: integer("id").primaryKey(),
  capturedAt: integer("captured_at", { mode: "timestamp_ms" }).notNull(),
  payload: text("payload").notNull(),
});

export const activities = sqliteTable("activities", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  dedupeKey: text("dedupe_key").notNull().unique(),
  kind: text("kind", {
    enum: ["rendering", "output", "state", "job", "system"],
  }).notNull(),
  lane: text("lane").notNull(),
  title: text("title").notNull(),
  detail: text("detail").notNull().default(""),
  status: text("status", {
    enum: ["live", "done", "info", "warn"],
  })
    .notNull()
    .default("info"),
  sourcePath: text("source_path"),
  mediaBlobKey: text("media_blob_key"),
  mediaKind: text("media_kind", { enum: ["image", "video"] }),
  mediaMime: text("media_mime"),
  posterBlobKey: text("poster_blob_key"),
  sizeBytes: integer("size_bytes"),
  eventAt: integer("event_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
