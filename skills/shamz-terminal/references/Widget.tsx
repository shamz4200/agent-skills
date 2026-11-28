import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { widgetId, widgetSize } from "./spaceTarget";

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function Widget() {
  const terminal = useQuery({
    queryKey: ["terminal"],
    queryFn: () => api.getTerminal({ limit: 5 }),
    refetchInterval: 60_000,
  });
  const data = terminal.data;
  const snapshot = data?.snapshot ?? null;
  const activities = data?.activities ?? [];
  const rendering =
    activities.find((a) => a.kind === "rendering") ?? null;
  const nowRendering = snapshot?.nowRendering[0] ?? null;
  const latest = activities.find((a) => a.kind !== "rendering") ?? null;
  const small = widgetSize === "small" || widgetSize === "watch";

  return (
    <div
      className="flex h-screen w-screen flex-col gap-1.5 overflow-hidden bg-[var(--bg)] p-3 text-[var(--text)]"
      data-widget={widgetId ?? "default"}
      data-widget-size={widgetSize ?? "small"}
    >
      <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-widest">
        <span className="text-[var(--accent)]">$shamz</span> TERMINAL
        {nowRendering || rendering ? (
          <span className="live-dot ml-1 inline-block h-2 w-2 rounded-full bg-[var(--live)]" />
        ) : null}
      </p>

      {terminal.isPending ? (
        <p className="text-sm text-[var(--dim)]">Opening…</p>
      ) : !snapshot && activities.length === 0 ? (
        <p className="text-sm text-[var(--dim)]">No probe yet.</p>
      ) : (
        <>
          <p
            className={`display-font leading-tight font-bold ${small ? "text-base" : "text-xl"}`}
          >
            {rendering?.title ??
              nowRendering?.title ??
              "Nothing rendering right now"}
          </p>
          {(rendering ?? nowRendering) ? (
            <p className="truncate text-xs text-[var(--dim)]">
              {(rendering ?? nowRendering)?.lane} · rendering
              {nowRendering?.elapsedText
                ? ` · ${nowRendering.elapsedText}`
                : ""}
            </p>
          ) : latest && !small ? (
            <p className="truncate text-xs text-[var(--dim)]">
              Latest: {latest.title} · {timeAgo(latest.eventAt)}
            </p>
          ) : null}

          {snapshot ? (
            <p className="mono mt-auto text-[11px] text-[var(--dim)]">
              LOAD {snapshot.load1.toFixed(1)} · MEM{" "}
              {Math.round(snapshot.memUsedPct)}% · DISK{" "}
              {Math.round(snapshot.diskUsedPct)}%
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
