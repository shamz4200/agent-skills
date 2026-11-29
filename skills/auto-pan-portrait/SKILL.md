---
name: auto-pan-portrait
description: Auto-pan portrait crop for GTA 6 music videos and Shorts. Track one person (or vehicle) per cut with a CSRT tracker so the 608px portrait window follows the action instead of sitting on a fixed crop-x. Use when $shamz asks for tracking, an auto-pan skill, or a portrait cut where the subject moves left to right across the frame.
---

# Auto-Pan Portrait

Auto-pan is a $shamz tool, part of the Shamz agent-skills collection at github.com/shamz4200/agent-skills, built for the Shamz TV workflow. It replaces the fixed crop-x per cut from the portrait framing rule: instead of one crop-x per cut, the crop-x is a smooth curve that follows the subject.

It was ordered by $shamz on 2026-11-29 ("is there not like a tracking skill that can be build that stays with the character as he moves from left to right so the action is always in focus like and auto pan skill!") and proven on the SEA SIGNS 60s portrait (GTA 6 EP 9). The tracked 60s passed dense 1fps QC 10/10 cuts and fixed the v2 framing note in the cockpit cut (both men half out at t=42-44; tracked Brian is centred all 4s).

## When to use it

- A portrait (720x1280) cut where the subject walks, runs, rides or drives across the frame and a fixed crop-x would leave them at the edge or out of frame.
- One person (or one vehicle) per cut. The editor picks the follow target; the skill does not pick it.
- Music videos and Shorts built from his own GTA 6 stream footage. The footage call is his.

## When NOT to use it

- The subject runs past the camera and exits the frame (see c02 below). No crop can hold a run-past; use the fixed crop-x and let the action play through the window.
- A cut with several shots inside it, unless you split it into one segment per shot first (see Shot changes).
- Two people you want to hold at once when they are further apart than the 608px window. The cockpit faces were ~710px apart; the window is 608px. Pick one person.
- Small, fast subjects. CSRT lost Jason on the bike in the seaplane-takeoff cut for the whole second half (98/195 frames LOST).

## How it works

### The pipeline

1. **Seed by eye from true frame 0.** Extract the cut's real first frame (not an ffmpeg `fps=1` frame, which can be offset ~1s) and draw one box per candidate target as `[x, y, w, h]` in the 1920x1080 frame. Record the box and the follow target in `track-config.json`. A seed box should cover head to waist or the whole body, not just a face.
2. **Track with CSRT, one tracker per seed.** OpenCV `TrackerCSRT`. Largest-box selection with hysteresis: a challenger must be >1.5x larger for 3+ frames before it takes over. This stops the tracker swapping between two similar people.
3. **Drift detection by template NCC, not by CSRT's lost flag.** CSRT's lost flag is unreliable: it reported 0 lost while framing empty yard for ~5s on the boat-chase cut. Compare the selected box patch against its seed patch with normalized cross-correlation, slowly updated on good frames (NCC > 0.6, 0.9/0.1 blend). NCC < 0.15 for 5 consecutive frames = DRIFT. CSRT update fail = LOST. NCC vs the original seed < 0.10 at the 30-frame check = slow drift. On DRIFT/LOST, hold the last good crop-x and log DRIFT-HOLD or LOST-HOLD. Never silently frame empty space.
4. **Re-acquisition by YuNet face detection.** On DRIFT/LOST, run YuNet (`yunet.onnx`, bundled) and take the face nearest the last good centre within 600px, expanded to a head/shoulders box. If no face, hold the last crop-x. YuNet is a partial route only: on 6 real frames it found faces in 3 (missed a face in profile, sunglasses, and shadow). It never produced a false positive in that test.
5. **Smooth the crop-x curve.** Defaults that shipped: max-dx 30 px/frame, centred moving-average window 9, dead zone 8px, crop 608x1080, cx clamped 0..1312, desired cx = target centre x minus 304. A raw jump > 300px in one frame splits the curve and each run is smoothed independently, so the crop jumps with a camera reframing instead of slewing at 30px/frame and leaving the subject at the frame edge for ~0.5s. A box-centre jump > 200px is logged as JUMP (informational only) and is never a drift trigger: the only >200px jump seen was the cockpit push-in at frame 94, where the tracker was correct (Brian close-up, Jason not in the picture).
6. **Render with the pipe renderer.** `render_tracked.py` crops 608x1080 per frame at the smooth curve, resizes to 720x1280, pipes raw BGR24 to ffmpeg stdin (no JPEG intermediates, disk quota wall), x264 crf 18 preset medium, then muxes the music-only premix (aac 192k, -shortest). Never overwrite a presented or approved file: the tracked render saves under a distinct filename.
7. **Dense 1fps QC the built file.** Follow `~/workspace/custom-skills/built_video_dense_qc/SKILL.md`: every frame in order, every cut boundary, full size. The tracker's numbers are not the verdict; your eyes are.

### Fallbacks (in order)

- **Automatic:** a cut with >25% drift/hold/lost frames, or a missing/short curve, renders at its fixed crop-x from `track-config.json`. The render prints which cuts fell back, never silently.
- **QC override:** `force_fixed` in `track-config.json` lists cuts the editor forces to fixed crop-x after dense QC. The automatic 25% rule did NOT catch either QC failure in the SEA SIGNS build (c02 was 4.4% bad, c06 was 20%), so the override list is the real backstop. Add the cut, the reason, and re-render.
- **Manual per-shot re-seed:** if a cut has several shots, split it into one segment per shot and seed each segment from its own true frame 0. This is the shipped route for multi-shot cuts. There is no automatic internal-cut detection (tested and rejected, see Limits).

### Shot changes inside a cut

Split the cut by eye. Do not trust automatic detection: frame-difference spikes, histogram correlation and ffmpeg scene detection were all tested on the boat-chase cut and all failed (the cockpit push-in spiked harder than any real cut; ffmpeg found 1 of 4 cuts at threshold 0.4 and false-positived on the push-in). The ground truth for the boat-chase cut was 4 shots, found by a frame-diff scan over all 192 frames (spikes at frames 7, 70, 185 vs a ~12.6 median) and confirmed by viewing the exact frames. A long take with the camera orbiting is NOT a cut, even when the subject turns around.

## Setup

- Python 3 with OpenCV (system python3 has no cv2 here; use the venv). `auto-pan/.venv` in the SEA SIGNS build dir has opencv-python-headless 5.1.0 and onnxruntime 1.32.0.
- `yunet.onnx` (232,589 B, from opencv_zoo) lives next to the scripts. Load with `cv2.FaceDetectorYN_create`.
- Scripts in this skill dir: `auto_pan_v2.py` (the tracker), `render_tracked.py` (the pipe renderer), `track-config.json` (the SEA SIGNS seed/fallback config, as a worked example).
- One heavy encode at a time. Never run two renders or two voice jobs at once.

## Per-cut workflow

1. Cut the portrait sources (1920x1080) and the cut plan with fixed crop-x values first. The fixed crop-x is the fallback; always have it.
2. For each cut, view true frame 0. Pick ONE follow target. Draw the seed box(es). If the cut has several shots, split it into segments first and seed each one.
3. Run the tracker per cut. Read the per-cut summary: TRACK / DRIFT-HOLD / LOST-HOLD / JUMP counts and the smooth curve range.
4. Render. Note which cuts fell back automatically.
5. Dense 1fps QC the built file. Any cut whose subject sits at the frame edge for a sustained stretch, or is out of frame, goes to `force_fixed` and the file is re-rendered and re-QC'd. A single marginal second (a run-past, a camera whip) is a note, not a fail, if the cut's payoff is in frame.
6. Present the exact file to $shamz. Nothing posts without his exact-file approval of that file's hash.

## Limits (hard, with evidence)

- **Works inside one continuous shot only.** Multi-shot cuts need manual segments. Automatic internal-cut detection was tested and rejected (frame-diff, histogram, ffmpeg scene all failed on the boat-chase cut vs the cockpit push-in).
- **One person followed per cut.** Cockpit faces ~710px apart, window 608px, both men cannot be held at once. Follow target is the editor's pick, recorded per cut.
- **No automatic speaker switching.** Mouth-motion energy switching was tested and failed: the target flipped 6 times in 3.7s (Jason vs Brian energies overlapped every second).
- **No YOLO re-acquisition.** YOLOv8n weights were unreachable (GitHub release tags returned 404) and torch is too big for the disk quota. YOLO is unproven here. The shipped re-acquisition is YuNet face detection (partial, 3/6 test frames) plus manual per-shot re-seed.
- **Wrong-person swaps are not reliably detected.** The NCC drift check catches the tracker losing the subject; it does not reliably catch it latching onto the wrong person. The editor's dense 1fps QC of the built file is the backstop.
- **Tracking fails when the subject runs past the camera and exits the frame.** SEA SIGNS c02 evidence: Jason ran toward and past the camera; the tracker chased him out the bottom-right and the crop slewed to cx=3, framing empty yard for 4 seconds. Fixed crop-x was the fix.
- **CSRT loses small, fast subjects.** SEA SIGNS c07 evidence: Jason on the bike, 98/195 frames LOST in the second half. The auto-fallback to fixed 752 saved the cut.
- **CSRT's lost flag is unreliable.** It reported 0 lost while framing empty yard for ~5s. Drift is decided by template NCC only.
- **Haar face and HOG person detection failed** (Haar lost 79/192 frames on the boat-chase cut with false positives; HOG failed). MobileNet-SSD was blocked (model files 404). The res10 Caffe face model is unusable (OpenCV 5.1.0 removed the Caffe importer).

## Test evidence (SEA SIGNS 60s, GTA 6 EP 9, 2026-11-29)

Tracking run, all 10 cuts (frames, TRACK / bad):
- c01 180f, 144 TRACK / 35 DRIFT-HOLD. c02 180f, 166 TRACK / 7 DRIFT-HOLD / 1 LOST-HOLD / 6 JUMP. c03 174f, 174 TRACK clean. c04 192f, 192 TRACK clean (4 segments). c05 174f, 174 TRACK clean. c06 174f, 138 TRACK / 35 DRIFT-HOLD. c07 195f, 97 TRACK / 98 LOST-HOLD (auto-fallback fixed 752). c08 111f, 110 TRACK / 1 JUMP, Brian all 111 frames. c09 210f, 209 TRACK / 1 JUMP. c10 213f, 213 TRACK clean.
- Cockpit validation: smooth 1119.6 (two-shot, Brian centred) to 602.3 at frame 94 (close-up, Brian centred). The frame-94 jump was first misread as a jump to Jason; viewing t=3.14 and t=3.7 proved it is a Brian close-up, Jason not in the picture.

Final file: `2026-11-28 - SEA SIGNS Music Video - GTA 6 EP 9 - 60s - Tracked.mp4`, SHA256 `b1083620b4bbdcb0a3d2021702e55c92e3215ad600185ae569e70d5a9f3c44eb`, 35,291,864 B, 60.000s, 720x1280. Dense 1fps QC 60/60 frames, 10/10 cuts PASS. The first render (SHA `8a2c77f8…`) failed QC on c02 and c06 and was kept as `... - Tracked v1 FAILED c02 c06.mp4`; the fix was `force_fixed: ["c02","c06"]` and a re-render. The presented 60s v2 (SHA `ffff6753…`) was never touched.

Follow targets in that build: Jason everywhere except c03 (the airboat), c04 segment 1 (victim), c04 segment 3 (the woman, long take), c04 segment 4 (bandana man), c08 (Brian, proven). Fixed crop-x fallbacks: [272, 848, 656, 656, 272, 656, 752, 656, 560, 900].
