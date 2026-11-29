# Auto-Pan Portrait

The portrait window follows the action instead of sitting on a fixed crop. Track one person (or
vehicle) per cut with a CSRT tracker, so the 608px portrait window moves with the subject left to
right across the frame and the action is always in focus.

![Snap](../../assets/snap-spiritual-poverty.jpg)

## What it does

1. **Finds the subject** in each cut, from the face model or a hand-picked box.
2. **Tracks it with a CSRT tracker**, re-acquiring where the shot changes inside a cut, so the
   window never loses the character.
3. **Smooths the crop-x into a curve**, so the window glides instead of jumping.
4. **Renders the tracked portrait cut**, checked on the built file at 1fps before it is shown.

Proven on the SEA SIGNS 60s portrait (GTA 6 EP 9): 10/10 cuts passed dense 1fps QC, and the tracked
window fixed the framing note in the cockpit cut where both men were half out of frame.

![Staring contest go](../../assets/staring-contest-go.jpg)

## What you need

- Claude Code, OpenCode, or another coding agent
- Python 3 with `opencv-python`, ffmpeg (with ffprobe)
- The footage and the cut list, with the subject named per cut

## Install

From the folder you want to work in, give your agent the prompt in
[SETUP_PROMPT.md](../../SETUP_PROMPT.md), or run the installer yourself:

```bash
git clone --depth 1 https://github.com/shamz4200/agent-skills /tmp/agent-skills
bash /tmp/agent-skills/install.sh .
```

Then start your agent from that folder and ask for a tracked portrait cut, naming the footage and
the subject per cut.

## What's in the folder

| Path | What |
|---|---|
| `SKILL.md` | The pipeline the agent follows |
| `auto_pan_v2.py` | The tracker |
| `render_tracked.py` | Renders the tracked cuts |
| `track-config.json` | Per-cut tracking config |
| `yunet.onnx` | Face detection model |

## Rules it follows

- One person only per cut; the track drifts on shot changes.
- Tracked crop-x replaces fixed crop-x once built.
- Never use a fixed centre crop for portrait shorts: always check where the action sits.
- Check the built file at 1fps before presenting it.

## Licences

- MIT: see `LICENSE` in this folder, which must stay with these files.

---

## Support $shamz

Want to support? Buy and hodl $SHAMZ — contract address: `MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA`
https://pump.fun/coin/MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

Hold the Bullish Clouds NFTs — utility gets built into them once they mint out. Rock one as your PFP to show love. Come join the cult: https://print.world/app/pre-order?collectionId=9fe5fc96-0a44-48da-a604-389a8245cb4d
