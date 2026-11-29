# AMV

Build an AMV style edit in the style of the viral TikTok AMV editors: a song cut to footage with
beat-cut grids, kinetic typography, matched-pose morphs and a single-look colour grade. The vision
is to become the coldest editor online, videos that go viral and rival professional editors.

![Do thing, win](../../assets/do-thing-win.jpg)

## What it does

1. **Studies the style** from the 9 videos $shamz picked, the techniques in the AMV study: panels,
   glow, photo-fill, serif and mixed sizes, colour changes, transparency and texture.
2. **Cuts the song to footage** on a beat grid, one still per shot, each shot labelled with its
   lyric line.
3. **Sets every lyric line on ONE line** across the frame, never stacked, never split into
   syllables. A long line gets smaller type to fit.
4. **Masks the type behind the characters** where it belongs, so the word stays fully readable
   and the footage breathes.
5. **Photo-fills the letters from the frame itself**, so every font matches its own background
   and never looks pasted on.
6. **Masters** the edit to -14 LUFS.

![I'm back, lock in](../../assets/im-back-lock-in.jpg)

## What you need

- Claude Code, OpenCode, or another coding agent
- ffmpeg (with ffprobe), Python 3 with `Pillow`
- **A song and a footage set, both named by $shamz.** Do not start a build until he has named both.
  The footage call is his: GTA 6 gameplay from his own streams, or anime he names. Never pick the
  footage yourself.

## Install

From the folder you want to make AMVs in, give your agent the prompt in
[SETUP_PROMPT.md](../../SETUP_PROMPT.md), or run the installer yourself:

```bash
git clone --depth 1 https://github.com/shamz4200/agent-skills /tmp/agent-skills
bash /tmp/agent-skills/install.sh .
```

Then start your agent from that folder and name the song and the footage, for example
"Make an AMV of MAGIC over my GTA 6 clips". The first run copies the skill in and takes a few minutes.

## What's in the folder

| Path | What |
|---|---|
| `SKILL.md` | The pipeline the agent follows |
| `scripts/` | Build helpers, including the onset envelope |
| `skill.yaml` | Skill metadata |

## Rules it follows

- One lyric line per card, never stacked, never split. A long line gets smaller type.
- Type sits behind the characters on more cards, and the word stays fully readable.
- Every font matches its own background and lighting, never a borrowed colour.
- Learn the style exactly: no part skipped, no feature left out, no shortcut.
- Never start until $shamz names the song and the footage.

## Licences

- MIT: see `LICENSE` in this folder, which must stay with these files.

---

## Support $shamz

Want to support? Buy and hodl $SHAMZ — contract address: `MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA`
https://pump.fun/coin/MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

Hold the Bullish Clouds NFTs — utility gets built into them once they mint out. Rock one as your PFP to show love. Come join the cult: https://print.world/app/pre-order?collectionId=9fe5fc96-0a44-48da-a604-389a8245cb4d
