# $shamz Movie Mode

One match, every player's angle, cut like a movie. N VODs (one per player) lined up on one match
timeline, perspective switches at the story beats, whoever's angle tells the moment best, with
$shamz narrating the story himself, documentary-style.

![Lightning meditation](../../assets/lightning-meditation-snakes.jpg)

## What it does

1. **Lines every VOD up on one match timeline** using sync anchors in reliability order: match
   start and drop, zone phases and storm timers, the kill feed, voice callouts, on-screen timers.
2. **Cuts one angle per beat**: a second angle has to earn its place by changing the meaning.
3. **Keeps orientation as a system**: name cards, POV icons, nametags, maps with moving player
   dots after every rotation, and a per-player caption colour locked before the edit.
4. **Narrates after the match**, scripted from the aligned timeline, retrospective and
   third-person, past tense. Players own the climaxes; the narrator goes silent inside scenes.
5. **Explains what gameplay cannot** with generated animations, 4-10 seconds, hard cut in and out,
   labelled on screen whenever they restage anything.
6. **Mixes cinematic sound**: narration over live chat over game audio over a music bed, -14 LUFS,
   with ACE music AI soundscapes for the bed under narration and the silence before a fight.

![Purple eye cloud](../../assets/purple-eye-cloud.jpg)

## What you need

- Claude Code, OpenCode, or another coding agent
- Every player's VOD from the same match
- ffmpeg; ACE music AI for soundscapes (optional)

## Install

From the folder you want to work in, give your agent the prompt in
[SETUP_PROMPT.md](../../SETUP_PROMPT.md), or run the installer yourself:

```bash
git clone --depth 1 https://github.com/shamz4200/agent-skills /tmp/agent-skills
bash /tmp/agent-skills/install.sh .
```

Then start your agent from that folder and send all the VODs from one match.

## What's in the folder

| Path | What |
|---|---|
| `SKILL.md` | The pipeline the agent follows |

## Rules it follows

- Own streams only. Never lift another creator's footage.
- Narration forecasts, gameplay tests; narration never recaps.
- Players own the climaxes; the narrator goes silent inside scenes.
- Any reconstruction must be labelled on screen.
- Narration and live chat never overlap.
- No WASTED or death screens ever, with a 2-second safety margin around any death; audio stays in sync with the picture; a changed file is always sent under a fresh name.

## Licences

- MIT: see `LICENSE` in this folder, which must stay with these files.

---

## Support $shamz

Want to support? Buy and hodl $SHAMZ — contract address: `MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA`
https://pump.fun/coin/MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

Hold the Bullish Clouds NFTs — utility gets built into them once they mint out. Rock one as your PFP to show love. Come join the cult: https://print.world/app/pre-order?collectionId=9fe5fc96-0a44-48da-a604-389a8245cb4d
