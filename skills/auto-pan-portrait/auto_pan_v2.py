#!/usr/bin/env python3
"""Auto-pan tracker v2 — the skill version.

What it does: per-frame portrait crop-x curve that follows ONE manually-seeded
subject through a source cut (1920x1080 -> 608x1080 crop, cx in [0, 1312]).

What it does NOT do (tested, rejected with evidence — see SKILL.md):
- No automatic internal-cut detection. ffmpeg's scene filter found 1 of 3 real
  cuts in the c04 boat-chase cut and false-positived on the c08 cockpit
  push-in. Shot segmentation is MANUAL: the editor splits a multi-shot cut
  into segments by eye from 1fps frames and seeds each segment.
- No YOLO person detection. yolov8n weights are unreachable from this
  environment (404 at v8.3.0 / v8.2.0 / v0.0.0 release tags); torch is too
  big for the disk quota. Re-acquisition uses the YuNet face detector
  (232KB ONNX, loads and runs locally) plus manual re-seeds.
- No automatic speaker switching. Mouth-motion energy flip-flopped 6 times
  in 3.7s on the cockpit cut. One follow target per segment, chosen by the
  editor (largest-box rule with hysteresis when several people are seeded).

How tracking works:
- One CSRT tracker per seed box in the segment. The follow target is the
  largest live box, with hysteresis (a challenger must be >1.5x larger for
  3+ frames to take over). Seeding every visible person keeps the selection
  honest: if the follow tracker's box is lost, another seeded person is
  already tracked rather than guessed at.
- Seeds come from the segment's TRUE frame 0 (never from a 1fps sheet alone
  — fps=1 skipped the first second on c04 and seeded the tracker on
  background).
- Drift detection (CSRT's own lost-flag is unreliable — it reported 0 lost
  while framing empty yard for ~5s on c04): (a) template NCC of the selected
  box patch vs its seed patch (slowly updated on good frames so a camera
  push-in does not false-positive), < 0.15 for 5 consecutive frames = DRIFT
  (calibrated: a real shot change crashes NCC to ~0 or negative, a push-in
  bottoms at ~0.21); (b) CSRT update fail = LOST; (c) NCC vs the original
  seed < 0.10 at the 30-frame check = slow drift. A box-centre jump
  > 200px in one frame is logged as JUMP (informational only): the only
  such jump seen in validation was the c08 push-in (520px), where the
  tracker correctly followed Brian into his close-up, so a jump is not
  drift evidence. On DRIFT/LOST: try YuNet face re-acquisition (nearest
  face to the last good centre, expanded to a head/shoulders box); if no
  face, hold the last crop-x and log DRIFT-HOLD (never silently frame
  empty space).
- Smoothing per segment (reset at every segment start — a shot change is a
  hard cut, the crop may jump with it): centred moving average (9 frames)
  + rate limit (max-dx 30 px/frame default) + 8px dead zone + clamp.
  A raw jump > 300px in one frame splits the curve (camera reframing):
  the crop jumps with the picture instead of slewing.

Usage:
  auto_pan_v2.py --src cuts/clean/portrait/c08.mp4 --out-dir out/c08 \
    --segments '[{"start":0,"end":111, \
                 "seeds":[[1149,250,550,650],[650,250,400,550]], \
                 "labels":["Brian","Jason"]}]' \
    [--max-dx 30] [--ma-win 9] [--dead 8] [--face-model yunet.onnx]

Outputs in --out-dir: track-v2.csv (frame,t,raw_x,smooth_x,segment,event,
sel,box,ncc) and summary.json.
"""
import argparse, csv, json, os
import cv2
import numpy as np

W, H = 1920, 1080
CROP_W = 608
CX_MAX = W - CROP_W          # 1312
CROP_HALF = CROP_W // 2      # 304
NCC_THRESH = 0.15            # template match below this = appearance lost
NCC_PERSIST = 5              # consecutive frames below threshold = DRIFT
NCC_ORIG_FLOOR = 0.10        # vs the segment seed every 30 frames = slow drift
JUMP_PX = 200                # box centre jump in one frame = JUMP (info only)
FACE_EVERY = 15              # retry face re-acquisition at most every N frames
FACE_CHECK_EVERY = 30        # periodic cross-check frames
FACE_NEAR_PX = 600           # face must be within this of last good centre
FACE_CHECK_PX = 400          # cross-check disagreement distance
SWITCH_RATIO = 1.5           # challenger must be this much larger to take over
SWITCH_HOLD = 3              # consecutive frames above ratio to switch


def clamp(v, lo=0, hi=CX_MAX):
    return max(lo, min(hi, v))


def smooth(raw, ma_win=9, max_dx=30.0, dead=8.0):
    """Centred moving average, then rate-limit + dead zone, causal pass.

    A raw jump > 300px in one frame is a camera reframing (e.g. the c08
    push-in moved the subject 520px in one frame): the picture itself
    jumped, so the crop jumps with it instead of slewing — a slew would
    leave the subject at the frame edge for half a second. The series is
    split at such jumps and each run is smoothed on its own, so the moving
    average never mixes frames from across a reframing.
    """
    n = len(raw)
    if n == 0:
        return []
    # Split points: index i starts a new run when raw jumps > 300px.
    starts = [0] + [i for i in range(1, n) if abs(raw[i] - raw[i - 1]) > 300]
    out = [0.0] * n
    for s_idx, s in enumerate(starts):
        e = starts[s_idx + 1] if s_idx + 1 < len(starts) else n
        run = raw[s:e]
        m = len(run)
        half = ma_win // 2
        ma = [float(np.mean(run[max(0, i - half):min(m, i + half + 1)]))
              for i in range(m)]
        cur = ma[0]
        out[s] = cur
        for j, v in enumerate(ma[1:], start=1):
            d = v - cur
            if abs(d) < dead:
                out[s + j] = cur
                continue
            d = max(-max_dx, min(max_dx, d))
            cur = clamp(cur + d)
            out[s + j] = cur
    return out


def patch_of(gray, box):
    """Zero-mean 64x64 patch of the box (None if the box is degenerate)."""
    x, y, w, h = [int(v) for v in box]
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(W, x + w), min(H, y + h)
    if x1 - x0 < 8 or y1 - y0 < 8:
        return None
    p = cv2.resize(gray[y0:y1, x0:x1], (64, 64)).astype(np.float32)
    return p - p.mean()


def patch_ncc(patch0, seed_patch):
    """NCC between a zero-mean patch and the seed patch."""
    if patch0 is None or seed_patch is None:
        return 0.0
    a, b = patch0, seed_patch
    denom = float(np.sqrt((a * a).sum() * (b * b).sum()))
    if denom < 1e-6:
        return 0.0
    return float((a * b).sum() / denom)


def face_boxes(fd, frame):
    """YuNet faces on the frame. Returns [(x,y,w,h,score)]."""
    h, w = frame.shape[:2]
    fd.setInputSize((w, h))
    _, faces = fd.detect(frame)
    out = []
    if faces is not None:
        for f in faces:
            x, y, fw, fh = [float(v) for v in f[:4]]
            out.append((int(x), int(y), int(fw), int(fh), float(f[4])))
    return out


def expand_face_box(fb):
    """Face box -> head/shoulders tracking box (CSRT needs more than a face)."""
    x, y, w, h, _ = fb
    nx = int(x - 0.5 * w)
    ny = int(y - 0.3 * h)
    nw = int(w * 2.0)
    nh = int(h * 2.6)
    nx = max(0, min(W - 10, nx))
    ny = max(0, min(H - 10, ny))
    nw = max(20, min(W - nx, nw))
    nh = max(20, min(H - ny, nh))
    return (nx, ny, nw, nh)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    ap.add_argument('--out-dir', required=True)
    ap.add_argument('--segments', required=True,
                    help='JSON list of {start,end,seeds:[[x,y,w,h],...],'
                         'labels:[...]}')
    ap.add_argument('--max-dx', type=float, default=30.0)
    ap.add_argument('--ma-win', type=int, default=9)
    ap.add_argument('--dead', type=float, default=8.0)
    ap.add_argument('--face-model', default='yunet.onnx')
    ap.add_argument('--no-face', action='store_true',
                    help='disable YuNet re-acquisition (manual re-seed only)')
    args = ap.parse_args()
    os.makedirs(args.out_dir, exist_ok=True)

    segments = json.loads(args.segments)
    cap = cv2.VideoCapture(args.src)
    assert cap.isOpened(), f'cannot open {args.src}'
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    n_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    print(f'src {args.src} fps={fps:.2f} frames={n_frames}', flush=True)

    fd = None
    if not args.no_face and os.path.exists(args.face_model):
        fd = cv2.FaceDetectorYN_create(args.face_model, '', (320, 320))
        print(f'face model: {args.face_model}', flush=True)
    else:
        print('face model: DISABLED (manual re-seed only)', flush=True)

    frames = []
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        frames.append(frame)
    cap.release()
    print(f'read {len(frames)} frames', flush=True)

    rows = []
    summary = {'src': args.src, 'segments': []}
    hold_x = CX_MAX // 2
    for si, seg in enumerate(segments):
        s0, s1 = int(seg['start']), int(seg['end'])
        seeds = [tuple(int(v) for v in s) for s in seg['seeds']]
        labels = seg.get('labels') or [f't{i}' for i in range(len(seeds))]
        print(f'-- segment {si} [{s0}..{s1}) seeds={seeds} labels={labels}', flush=True)
        seg_rows = []
        seg_events = {'drift': 0, 'reacq': 0, 'hold': 0, 'lost': 0, 'switch': 0}
        trackers = [None] * len(seeds)
        seed_patches = [None] * len(seeds)
        orig_patches = [None] * len(seeds)
        cur_target = None
        switch_streak = 0
        prev_box = None
        last_good_cx = None
        ncc_low = 0
        last_face_try = -FACE_EVERY
        for fi in range(s0, min(s1, len(frames))):
            frame = frames[fi]
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            event = 'TRACK'
            if fi == s0:
                for i, s in enumerate(seeds):
                    t = cv2.TrackerCSRT_create()
                    t.init(frame, s)
                    trackers[i] = t
                    seed_patches[i] = patch_of(gray, s)
                    orig_patches[i] = (seed_patches[i].copy()
                                       if seed_patches[i] is not None else None)
                cur_target = None
                switch_streak = 0
                prev_box = seeds[0]
                last_good_cx = seeds[0][0] + seeds[0][2] / 2.0
                ncc_low = 0
            boxes = []
            for i, t in enumerate(trackers):
                if t is None:
                    boxes.append(None)
                    continue
                ok_t, bb = t.update(frame)
                if ok_t and bb[2] > 20 and bb[3] > 20:
                    boxes.append((int(bb[0]), int(bb[1]), int(bb[2]), int(bb[3])))
                else:
                    boxes.append(None)
            live = [(i, b) for i, b in enumerate(boxes) if b is not None]
            # Target selection: largest live box, hysteresis on switch.
            if live:
                cand = max(live, key=lambda ib: ib[1][2] * ib[1][3])
                if cur_target is None:
                    cur_target, switch_streak = cand[0], 0
                elif cand[0] != cur_target:
                    cur_b = boxes[cur_target]
                    other = cand[1]
                    if cur_b is None or (other[2] * other[3]) > SWITCH_RATIO * (cur_b[2] * cur_b[3]):
                        switch_streak += 1
                        if switch_streak >= SWITCH_HOLD:
                            cur_target, switch_streak = cand[0], 0
                            seg_events['switch'] += 1
                            event = 'SWITCH'
                    else:
                        switch_streak = 0
                else:
                    switch_streak = 0
            box = boxes[cur_target] if (cur_target is not None and
                                         cur_target < len(boxes)) else None
            drift = None
            ncc = 1.0
            if box is None:
                drift = 'LOST'
                seg_events['lost'] += 1
            else:
                cur_patch = patch_of(gray, box)
                ncc = patch_ncc(cur_patch, seed_patches[cur_target])
                if ncc > 0.6 and cur_patch is not None:
                    seed_patches[cur_target] = (0.9 * seed_patches[cur_target]
                                                + 0.1 * cur_patch)
                if ncc < NCC_THRESH:
                    ncc_low += 1
                    if ncc_low >= NCC_PERSIST:
                        drift = 'DRIFT'
                else:
                    ncc_low = 0
                if prev_box is not None:
                    jump = abs((box[0] + box[2] / 2.0) -
                               (prev_box[0] + prev_box[2] / 2.0))
                    if jump > JUMP_PX and event == 'TRACK':
                        # Informational only. A jump is NOT drift evidence:
                        # the only >200px jump seen in validation was the
                        # c08 push-in (520px in one frame), where the
                        # tracker correctly followed Brian into his close-up.
                        # Drift is decided by NCC, not by jumps.
                        event = 'JUMP'
                prev_box = box
                if (fi - s0) % 30 == 0 and fi > s0:
                    ncc_orig = patch_ncc(cur_patch, orig_patches[cur_target])
                    if ncc_orig < NCC_ORIG_FLOOR:
                        drift = 'DRIFT-ORIG'
                if (not drift and fd is not None
                        and (fi - s0) % FACE_CHECK_EVERY == 0 and fi > s0):
                    faces = face_boxes(fd, frame)
                    if faces:
                        bcx = box[0] + box[2] / 2.0
                        near = min(faces, key=lambda f: abs((f[0] + f[2] / 2.0) - bcx))
                        if abs((near[0] + near[2] / 2.0) - bcx) > FACE_CHECK_PX and ncc < 0.5:
                            drift = 'DRIFT-XCHECK'
            if drift:
                seg_events['drift'] += 1
                reacquired = False
                if fd is not None and fi - last_face_try >= FACE_EVERY:
                    last_face_try = fi
                    faces = face_boxes(fd, frame)
                    if faces:
                        ref = last_good_cx if last_good_cx is not None else W / 2.0
                        near = [f for f in faces
                                if abs((f[0] + f[2] / 2.0) - ref) < FACE_NEAR_PX]
                        pick = (min(near, key=lambda f: abs((f[0] + f[2] / 2.0) - ref))
                                if near else max(faces, key=lambda f: f[2] * f[3]))
                        nb = expand_face_box(pick)
                        t = cv2.TrackerCSRT_create()
                        t.init(frame, nb)
                        trackers[cur_target] = t
                        seed_patches[cur_target] = patch_of(gray, nb)
                        orig_patches[cur_target] = (seed_patches[cur_target].copy()
                                                    if seed_patches[cur_target] is not None
                                                    else None)
                        prev_box = nb
                        last_good_cx = nb[0] + nb[2] / 2.0
                        box = nb
                        ncc = 1.0
                        ncc_low = 0
                        reacquired = True
                        event = 'REACQ-FACE'
                        seg_events['reacq'] += 1
                if not reacquired:
                    seg_events['hold'] += 1
                    event = drift + '-HOLD'
            if box is not None and not event.endswith('HOLD'):
                cx_c = box[0] + box[2] / 2.0
                raw = clamp(cx_c - CROP_HALF)
                last_good_cx = cx_c
                hold_x = raw
            else:
                raw = hold_x
            sel_label = labels[cur_target] if cur_target is not None else ''
            seg_rows.append({'frame': fi, 't': round(fi / fps, 3),
                             'raw_x': round(raw, 1), 'segment': si,
                             'event': event, 'sel': sel_label,
                             'box': (f'{box[0]},{box[1]},{box[2]},{box[3]}'
                                     if box is not None else ''),
                             'ncc': round(ncc, 2)})
        raw = [r['raw_x'] for r in seg_rows]
        sm = smooth(raw, args.ma_win, args.max_dx, args.dead)
        for r, s in zip(seg_rows, sm):
            r['smooth_x'] = round(s, 1)
        rows.extend(seg_rows)
        summary['segments'].append({
            'index': si, 'start': s0, 'end': s1,
            'labels': labels, 'frames': len(seg_rows), 'events': seg_events,
            'raw_range': [min(raw), max(raw)] if raw else [],
            'smooth_range': [min(sm), max(sm)] if sm else []})
        print(f"  seg {si}: frames={len(seg_rows)} events={seg_events} "
              f"raw {min(raw):.0f}..{max(raw):.0f} smooth {min(sm):.0f}..{max(sm):.0f}",
              flush=True)

    with open(os.path.join(args.out_dir, 'track-v2.csv'), 'w', newline='') as f:
        fields = ['frame', 't', 'raw_x', 'smooth_x', 'segment', 'event', 'sel', 'box', 'ncc']
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    json.dump(summary, open(os.path.join(args.out_dir, 'summary.json'), 'w'), indent=2)
    print(f'wrote {len(rows)} rows to {args.out_dir}/track-v2.csv', flush=True)


if __name__ == '__main__':
    main()
