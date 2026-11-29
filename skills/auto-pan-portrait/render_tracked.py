#!/usr/bin/env python3
"""SEA SIGNS 60s portrait — TRACKED build.

Same 10 cuts, same song slice 108-168, same music-only premix as the
presented 60s v2, but each cut is cropped per-frame from its tracked
smooth_x curve (auto_pan_v2.py output) instead of one fixed crop-x.

Render: Python pipe, no JPEG intermediates (disk quota wall ~113G used).
Each cut's source frames are cropped 608x1080 at the per-frame smooth_x,
resized to 720x1280, and written as raw BGR24 to ffmpeg stdin for a
single x264 crf 18 preset medium encode. Then the premix audio is muxed
(aac 192k, -shortest), same as build-clean.py.

Fallback: if a cut's tracking CSV shows drift/hold over more than 25% of
its frames (or the CSV is missing), that cut renders at its fixed crop_x
from track-config.json instead. The fallback list is printed, never silent.

Usage: render_tracked.py [--out NAME] [--video-only NAME]
Default out: "2026-11-28 - SEA SIGNS Music Video - GTA 6 EP 9 - 60s - Tracked.mp4"
NEVER overwrite the presented 60s v2 file.
"""
import argparse, csv, hashlib, json, os, subprocess, sys

import cv2
import numpy as np

W = os.path.expanduser("~/workspace/shamz-tv/beat-sync/sea-signs-mv-v1")
AP = os.path.join(W, "auto-pan")
CFG = json.load(open(os.path.join(AP, "track-config.json")))
PLAN = json.load(open(os.path.join(W, "cut-plan.json")))["portrait_60s"]
AUDIO = os.path.join(W, PLAN["audio"])
CUTS = ["c01", "c02", "c03", "c04", "c05", "c06", "c07", "c08", "c09", "c10"]
FPS = 30
CX_MAX = 1312
HOLD_FRAC = 0.25  # >25% drift/hold frames -> fixed crop_x fallback


def clamp(v):
    return max(0, min(CX_MAX, int(round(v))))


def load_curve(cut):
    """Returns (smooth_x list, events Counter dict) or (None, {}) if missing."""
    path = os.path.join(AP, "track", cut, "track-v2.csv")
    if not os.path.exists(path):
        return None, {}
    rows = list(csv.DictReader(open(path)))
    events = {}
    for r in rows:
        events[r["event"]] = events.get(r["event"], 0) + 1
    return [clamp(float(r["smooth_x"])) for r in rows], events


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(8 * 1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="2026-11-28 - SEA SIGNS Music Video - "
                    "GTA 6 EP 9 - 60s - Tracked.mp4")
    ap.add_argument("--video-only", default="video-only-60s-tracked.mp4")
    args = ap.parse_args()
    out_path = os.path.join(W, args.out)
    video_path = os.path.join(W, args.video_only)
    assert "Tracked" in args.out, "out name must say Tracked (never overwrite v2)"
    assert not os.path.exists(out_path), f"refusing to overwrite {out_path}"

    curves = {}
    fallbacks = []
    forced = set(CFG.get("force_fixed", []))
    for cut in CUTS:
        curve, events = load_curve(cut)
        n = CFG["cuts"][cut]["frames"]
        bad = sum(v for k, v in events.items() if "HOLD" in k or k == "LOST")
        if cut in forced:
            fx = CFG["cuts"][cut]["fixed_cx"]
            curves[cut] = [fx] * n
            fallbacks.append((cut, "QC force_fixed: " +
                              CFG.get("force_fixed_reason", {}).get(cut, "") +
                              f" -> fixed {fx}"))
        elif curve is None or len(curve) < n or bad > HOLD_FRAC * n:
            fx = CFG["cuts"][cut]["fixed_cx"]
            curves[cut] = [fx] * n
            fallbacks.append((cut, f"curve={'missing' if curve is None else len(curve)} "
                              f"bad={bad}/{n} events={events} -> fixed {fx}"))
        else:
            curves[cut] = curve[:n]
            print(f"{cut}: tracked {len(curve)}f events={events} "
                  f"smooth {min(curve)}..{max(curve)}", flush=True)
    for cut, why in fallbacks:
        print(f"FALLBACK {cut}: {why}", flush=True)

    # (1) video-only pipe render
    cmd = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24",
           "-s", "720x1280", "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-crf", "18", "-preset", "medium",
           "-pix_fmt", "yuv420p", "-movflags", "+faststart", video_path]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    total = 0
    for cut in CUTS:
        src = os.path.join(W, "cuts", "clean", "portrait", f"{cut}.mp4")
        cap = cv2.VideoCapture(src)
        assert cap.isOpened(), f"cannot open {src}"
        curve = curves[cut]
        n = CFG["cuts"][cut]["frames"]
        got = 0
        while got < n:
            ok, frame = cap.read()
            if not ok:
                break
            cx = curve[got]
            crop = frame[:, cx:cx + 608]
            out = cv2.resize(crop, (720, 1280), interpolation=cv2.INTER_LINEAR)
            proc.stdin.write(out.tobytes())
            got += 1
            total += 1
        cap.release()
        if got < n:
            print(f"WARNING {cut}: only {got}/{n} frames in source, "
                  f"padding with last frame", flush=True)
            last = out if got else np.zeros((1280, 720, 3), np.uint8)
            for _ in range(n - got):
                proc.stdin.write(last.tobytes())
                total += 1
        print(f"  {cut}: {got}/{n} frames rendered", flush=True)
    proc.stdin.close()
    proc.wait()
    assert proc.returncode == 0, f"ffmpeg video encode failed rc={proc.returncode}"
    assert total == 1800, f"expected 1800 frames, rendered {total}"
    print(f"video-only: {video_path} ({os.path.getsize(video_path)} B)", flush=True)

    # (2) mux premix audio
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", video_path, "-i", AUDIO,
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac",
                    "-b:a", "192k", "-shortest", "-movflags", "+faststart",
                    out_path], check=True)
    info = json.loads(subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries",
         "stream=width,height,codec_name", "-show_entries", "format=duration",
         "-of", "json", out_path], capture_output=True, text=True,
        check=True).stdout)
    dur = float(info["format"]["duration"])
    print(f"OUTPUT: {out_path}", flush=True)
    print(f"SHA256: {sha256(out_path)}", flush=True)
    print(f"SIZE: {os.path.getsize(out_path)}", flush=True)
    print(f"DURATION: {dur}", flush=True)
    assert abs(dur - 60.0) < 0.1, f"duration {dur} != 60.0"
    print("DONE", flush=True)


if __name__ == "__main__":
    main()
