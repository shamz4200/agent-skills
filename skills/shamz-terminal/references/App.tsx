import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";

type Terminal = ApiResponse<typeof api, "getTerminal">;
type Activity = Terminal["activities"][number];
type Snapshot = NonNullable<Terminal["snapshot"]>;

function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(ms)) return "";
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function fmtBytes(n: number | null): string {
  if (n == null) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function clockOf(msEpoch: number): string {
  return new Date(msEpoch).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusPill({ status }: { status: Activity["status"] }) {
  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[var(--live)]">
        <span className="live-dot inline-block h-2 w-2 rounded-full bg-[var(--live)]" />
        LIVE
      </span>
    );
  }
  if (status === "done") {
    return (
      <span className="text-[11px] font-semibold tracking-wide text-[var(--accent)]">
        DONE
      </span>
    );
  }
  if (status === "warn") {
    return (
      <span className="text-[11px] font-semibold tracking-wide text-[var(--warn)]">
        ATTENTION
      </span>
    );
  }
  return (
    <span className="text-[11px] font-semibold tracking-wide text-[var(--dim)]">
      UPDATE
    </span>
  );
}

function Bar({ pct, warnAt = 85 }: { pct: number; warnAt?: number }) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
      <div
        className="h-full rounded-full"
        style={{
          width: `${clamped}%`,
          background:
            clamped >= warnAt ? "var(--warn)" : "var(--accent-bright)",
        }}
      />
    </div>
  );
}

function MediaThumb({
  act,
  onOpen,
  className,
}: {
  act: Activity;
  onOpen: (a: Activity) => void;
  className?: string;
}) {
  const src = act.posterUrl ?? act.mediaUrl;
  if (!src) return null;
  return (
    <button
      type="button"
      onClick={() => onOpen(act)}
      aria-label={`Enlarge preview: ${act.title}`}
      className={`relative block shrink-0 overflow-hidden rounded-[var(--radius)] border border-[var(--border)] ${className ?? ""}`}
    >
      <img
        src={src}
        alt={`Preview frame of ${act.title}`}
        className="h-full w-full object-cover"
        loading="lazy"
      />
      {act.mediaKind === "video" && act.mediaUrl ? (
        <span className="absolute inset-0 grid place-items-center bg-black/25">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-black/60 text-sm text-white">
            ▶
          </span>
        </span>
      ) : null}
      <span className="absolute right-1 bottom-1 rounded bg-black/60 px-1 text-[10px] text-white">
        ⤢
      </span>
    </button>
  );
}

function Lightbox({
  act,
  onClose,
}: {
  act: Activity;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/95"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview: ${act.title}`}
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-safe pb-2">
        <div className="min-w-0 pt-2">
          <p className="truncate text-sm font-semibold text-white">
            {act.title}
          </p>
          <p className="text-xs text-white/60">
            {act.lane} · {timeAgo(act.eventAt)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="mt-2 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-lg text-white"
        >
          ✕
        </button>
      </div>
      <button
        type="button"
        aria-label="Close preview"
        onClick={onClose}
        className="min-h-0 flex-1 cursor-default"
      >
        {act.mediaKind === "video" && act.mediaUrl ? (
          <video
            src={act.mediaUrl}
            poster={act.posterUrl ?? undefined}
            controls
            autoPlay
            playsInline
            className="mx-auto max-h-full w-auto max-w-full"
          />
        ) : (
          <img
            src={act.posterUrl ?? act.mediaUrl ?? ""}
            alt={`Full preview of ${act.title}`}
            className="mx-auto max-h-full w-auto max-w-full object-contain"
          />
        )}
      </button>
      <div className="px-4 pt-2 pb-safe">
        <div className="pb-3">
          {act.detail ? (
            <p className="text-sm text-white/80">{act.detail}</p>
          ) : null}
          <p className="mono mt-1 text-[11px] break-all text-white/40">
            {act.sourcePath ?? ""}
            {act.sizeBytes != null ? ` · ${fmtBytes(act.sizeBytes)}` : ""}
          </p>
        </div>
      </div>
    </div>
  );
}

function Hero({
  snapshot,
  activities,
  onOpen,
}: {
  snapshot: Snapshot | null;
  activities: Activity[];
  onOpen: (a: Activity) => void;
}) {
  const rendering = activities.find(
    (a) => a.kind === "rendering" && (a.posterUrl ?? a.mediaUrl),
  );
  const now = snapshot?.nowRendering[0];
  if (rendering) {
    return (
      <section aria-label="Now rendering">
        <div className="relative overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-black">
          <button
            type="button"
            onClick={() => onOpen(rendering)}
            aria-label={`Enlarge preview: ${rendering.title}`}
            className="block w-full"
          >
            <img
              src={rendering.posterUrl ?? rendering.mediaUrl ?? ""}
              alt={`Live preview frame of ${rendering.title}`}
              className="max-h-[52vh] w-full object-cover"
            />
          </button>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-10">
            <p className="flex items-center gap-2 text-[11px] font-semibold tracking-widest text-[var(--accent-bright)]">
              <span className="live-dot inline-block h-2 w-2 rounded-full bg-[var(--live)]" />
              NOW RENDERING · {rendering.lane.toUpperCase()}
            </p>
            <h2 className="display-font mt-1 text-2xl font-bold text-white">
              {rendering.title}
            </h2>
            {rendering.detail ? (
              <p className="mt-1 line-clamp-2 text-sm text-white/75">
                {rendering.detail}
              </p>
            ) : null}
          </div>
        </div>
      </section>
    );
  }
  if (now) {
    return (
      <section
        aria-label="Now rendering"
        className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
      >
        <p className="flex items-center gap-2 text-[11px] font-semibold tracking-widest text-[var(--accent)]">
          <span className="live-dot inline-block h-2 w-2 rounded-full bg-[var(--live)]" />
          NOW RENDERING · {now.lane.toUpperCase()}
        </p>
        <h2 className="display-font mt-1 text-2xl font-bold">{now.title}</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          {now.detail}
          {now.elapsedText ? ` · running ${now.elapsedText}` : ""}
        </p>
      </section>
    );
  }
  const latest = activities.find((a) => a.posterUrl ?? a.mediaUrl);
  return (
    <section
      aria-label="Machine status"
      className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
    >
      <p className="text-[11px] font-semibold tracking-widest text-[var(--dim)]">
        MACHINE IDLE
      </p>
      <h2 className="display-font mt-1 text-2xl font-bold">
        Nothing rendering right now
      </h2>
      <p className="mt-1 text-sm text-[var(--dim)]">
        {latest
          ? `Latest output: ${latest.title} · ${timeAgo(latest.eventAt)}`
          : "The next render or finished file will appear here the moment it lands."}
      </p>
      {latest ? (
        <div className="mt-3">
          <MediaThumb act={latest} onOpen={onOpen} className="h-40 w-full" />
        </div>
      ) : null}
    </section>
  );
}

function Vitals({ snapshot }: { snapshot: Snapshot }) {
  const items = [
    {
      label: "LOAD",
      value: snapshot.load1.toFixed(2),
      sub: `5m ${snapshot.load5.toFixed(2)} · 15m ${snapshot.load15.toFixed(2)}`,
      pct: Math.min(100, (snapshot.load1 / 8) * 100),
    },
    {
      label: "MEMORY",
      value: `${Math.round(snapshot.memUsedPct)}%`,
      sub: `${(snapshot.memUsedMb / 1024).toFixed(1)} of ${(snapshot.memTotalMb / 1024).toFixed(0)} GB`,
      pct: snapshot.memUsedPct,
    },
    {
      label: "DISK",
      value: `${Math.round(snapshot.diskUsedPct)}%`,
      sub: `${snapshot.diskFreeGb.toFixed(0)} GB free of ${snapshot.diskTotalGb.toFixed(0)} GB`,
      pct: snapshot.diskUsedPct,
    },
  ];
  return (
    <section
      aria-label="Machine vitals"
      className="grid grid-cols-3 gap-3"
    >
      {items.map((it) => (
        <div
          key={it.label}
          className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3"
        >
          <p className="mono text-[10px] tracking-widest text-[var(--dim)]">
            {it.label}
          </p>
          <p className="display-font mt-0.5 text-xl font-bold">{it.value}</p>
          <div className="mt-2">
            <Bar pct={it.pct} />
          </div>
          <p className="mono mt-1.5 text-[10px] leading-tight text-[var(--dim)]">
            {it.sub}
          </p>
        </div>
      ))}
    </section>
  );
}

function Panel({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${open ? "Collapse" : "Expand"} ${title} panel`}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <span className="display-font text-base font-bold">{title}</span>
        <span className="text-[var(--dim)]" aria-hidden>
          {open ? "▾" : "▸"}
        </span>
      </button>
      {open ? <div className="px-4 pb-4">{children}</div> : null}
    </section>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Activity | null>(null);
  const [lane, setLane] = useState<string>("All");
  const [refreshNote, setRefreshNote] = useState<string | null>(null);

  const terminal = useQuery({
    queryKey: ["terminal"],
    queryFn: () => api.getTerminal({ limit: 40 }),
    refetchInterval: 60_000,
  });

  const refresh = useMutation({
    mutationFn: async () => await api.refreshSnapshot({}),
    onSuccess: (r) => {
      setRefreshNote(
        r.inserted > 0
          ? `Probe saved — ${r.inserted} new feed ${r.inserted === 1 ? "item" : "items"} landed.`
          : "Probe saved — the feed below is the machine right now.",
      );
      queryClient.invalidateQueries({ queryKey: ["terminal"] });
    },
    onError: (e) =>
      setRefreshNote(e instanceof Error ? e.message : "Refresh failed."),
  });

  const data = terminal.data;
  const snapshot = data?.snapshot ?? null;
  const jobs = snapshot?.jobs ?? null;
  const activities = useMemo(() => data?.activities ?? [], [data]);
  const lanes = useMemo(
    () => ["All", ...Array.from(new Set(activities.map((a) => a.lane)))],
    [activities],
  );
  const feed = lane === "All" ? activities : activities.filter((a) => a.lane === lane);
  const stale =
    snapshot != null && Date.now() - snapshot.capturedAt > 15 * 60_000;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/92 pt-safe backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
          <p className="display-font text-lg leading-none font-extrabold tracking-tight">
            <span className="text-[var(--accent)]">$shamz</span>{" "}
            <span className="font-light tracking-widest">TERMINAL</span>
          </p>
          <div className="flex items-center gap-3">
            <span className="mono hidden text-[11px] text-[var(--dim)] sm:block">
              {snapshot
                ? `updated ${clockOf(snapshot.capturedAt)}`
                : "no snapshot yet"}
            </span>
            <button
              type="button"
              onClick={() => refresh.mutate()}
              disabled={refresh.isPending}
              aria-label="Refresh the terminal now"
              className="rounded-full border border-[var(--accent)] px-3.5 py-1.5 text-sm font-semibold text-[var(--accent)] disabled:opacity-50"
            >
              {refresh.isPending ? "Probing…" : "Refresh"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 pt-4 pb-10">
        {refreshNote ? (
          <p className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--dim)]">
            {refreshNote}
          </p>
        ) : null}
        {stale ? (
          <p className="rounded-[var(--radius)] border border-[var(--warn)] px-3 py-2 text-sm text-[var(--warn)]">
            This snapshot is{" "}
            {Math.floor((Date.now() - (snapshot?.capturedAt ?? 0)) / 60000)}{" "}
            minutes old — tap Refresh for a fresh probe.
          </p>
        ) : null}

        {terminal.isPending ? (
          <p className="py-16 text-center text-sm text-[var(--dim)]">
            Opening the terminal…
          </p>
        ) : terminal.isError ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[var(--warn)]">
              The terminal could not load.
            </p>
            <button
              type="button"
              onClick={() => terminal.refetch()}
              aria-label="Retry loading the terminal"
              className="mt-3 rounded-full border border-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent)]"
            >
              Retry
            </button>
          </div>
        ) : !snapshot && activities.length === 0 ? (
          <div className="py-14 text-center">
            <p className="display-font text-xl font-bold">
              First probe hasn't landed yet
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--dim)]">
              The terminal fills itself from the machine: what's rendering,
              what just finished, disk and memory. Run a probe and the first
              snapshot lands in a few seconds.
            </p>
            <button
              type="button"
              onClick={() => refresh.mutate()}
              disabled={refresh.isPending}
              aria-label="Run the first probe now"
              className="mt-4 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-black disabled:opacity-50"
            >
              {refresh.isPending ? "Probing…" : "Run a probe"}
            </button>
          </div>
        ) : (
          <>
            <Hero snapshot={snapshot} activities={activities} onOpen={setSelected} />
            {snapshot ? <Vitals snapshot={snapshot} /> : null}

            <section aria-label="Live feed">
              <div className="mb-1 flex items-baseline justify-between">
                <h2 className="display-font text-lg font-bold">Live feed</h2>
                <span className="mono text-[11px] text-[var(--dim)]">
                  newest first
                </span>
              </div>
              {lanes.length > 2 ? (
                <div className="flex flex-wrap gap-2 py-2">
                  {lanes.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLane(l)}
                      aria-label={`Show ${l} in the feed`}
                      aria-pressed={lane === l}
                      className={`rounded-full border px-3 py-1 text-[13px] font-medium ${
                        lane === l
                          ? "border-[var(--accent)] bg-[var(--accent)] text-black"
                          : "border-[var(--border)] text-[var(--dim)]"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              ) : null}
              {feed.length === 0 ? (
                <p className="py-6 text-sm text-[var(--dim)]">
                  Nothing in this lane yet.
                </p>
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {feed.map((act) => (
                    <article key={act.id} className="flex gap-3 py-3.5">
                      <MediaThumb
                        act={act}
                        onOpen={setSelected}
                        className="h-24 w-[4.5rem]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-[11px] font-bold tracking-widest text-[var(--accent)]">
                            {act.lane.toUpperCase()}
                          </span>
                          <StatusPill status={act.status} />
                          <span className="mono text-[11px] text-[var(--dim)]">
                            {timeAgo(act.eventAt)}
                          </span>
                        </p>
                        <h3 className="display-font mt-0.5 leading-snug font-bold">
                          {act.title}
                        </h3>
                        {act.detail ? (
                          <p className="mt-0.5 line-clamp-2 text-sm text-[var(--dim)]">
                            {act.detail}
                          </p>
                        ) : null}
                        {act.sourcePath ? (
                          <p className="mono mt-1 truncate text-[10px] text-[var(--dim)]">
                            {act.sourcePath}
                            {act.sizeBytes != null
                              ? ` · ${fmtBytes(act.sizeBytes)}`
                              : ""}
                          </p>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {snapshot ? (
              <Panel title="Machine — processes">
                <p className="mono pb-2 text-[11px] text-[var(--dim)]">
                  {snapshot.uptimeText} · heaviest processes at{" "}
                  {clockOf(snapshot.capturedAt)}
                </p>
                {snapshot.processes.length === 0 ? (
                  <p className="text-sm text-[var(--dim)]">
                    No heavy processes in the last probe.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--border)]">
                    {snapshot.processes.map((p, i) => (
                      <li
                        key={`${p.label}-${i}`}
                        className="flex items-baseline justify-between gap-3 py-2"
                      >
                        <span className="min-w-0 flex-1 truncate text-sm">
                          {p.label}
                        </span>
                        <span className="mono text-[11px] whitespace-nowrap text-[var(--dim)]">
                          CPU {p.cpuPct.toFixed(0)}% · MEM {p.memPct.toFixed(1)}
                          % · {p.elapsed}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            ) : null}

            {jobs ? (
              <Panel title="Jobs — schedule">
                <div className="grid grid-cols-3 gap-3 pb-3 text-center">
                  <div>
                    <p className="display-font text-2xl font-bold text-[var(--live)]">
                      {jobs.enabled}
                    </p>
                    <p className="mono text-[10px] tracking-widest text-[var(--dim)]">
                      RUNNING
                    </p>
                  </div>
                  <div>
                    <p className="display-font text-2xl font-bold">
                      {jobs.paused}
                    </p>
                    <p className="mono text-[10px] tracking-widest text-[var(--dim)]">
                      PAUSED
                    </p>
                  </div>
                  <div>
                    <p className="display-font text-2xl font-bold">
                      {jobs.total}
                    </p>
                    <p className="mono text-[10px] tracking-widest text-[var(--dim)]">
                      TOTAL
                    </p>
                  </div>
                </div>
                {jobs.note ? (
                  <p className="pb-2 text-sm text-[var(--dim)]">
                    {jobs.note}
                  </p>
                ) : null}
                {jobs.enabledTitles.length > 0 ? (
                  <ul className="divide-y divide-[var(--border)]">
                    {jobs.enabledTitles.map((t) => (
                      <li key={t} className="flex items-center gap-2 py-1.5 text-sm">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--live)]" />
                        <span className="truncate">{t}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </Panel>
            ) : null}
          </>
        )}
      </main>

      {selected ? (
        <Lightbox act={selected} onClose={() => setSelected(null)} />
      ) : null}
    </div>
  );
}
