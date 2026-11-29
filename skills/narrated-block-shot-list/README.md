# Narrated Block Shot List

Write the shot list for a narrated block from the measured narration rate, with every shot matched
to its own narration, one distinct verb per shot, and a gate that has to pass before any still is made.

![Clouds field](../../assets/clouds-field.jpg)

## What it does

1. **Measures the narration rate first**, from a timed transcript, and records the words per
   minute and the source file in the shot list header. Never an assumed rate.
2. **Writes narrator text as story only**: story, feeling, decision, or consequence. Motion,
   hands, arms, steps, poses, and camera instructions live in the verb and camera columns only.
3. **Gives every shot its own verb and one camera angle**, locks one location with the group
   together, and counts front-facing shots instead of letting them dominate.
4. **Runs the match scan** in the header before any stills are made: group shot count, location
   lock, distinct verb count, and who-mismatch count.
5. **Gates the list**: it passes only at zero mismatches. A failing list is rewritten and
   rescanned to zero before stills begin.

![Moon headset](../../assets/moon-headset.jpg)

## What you need

- Claude Code, OpenCode, or another coding agent
- The narration audio and its timed transcript

## Install

From the folder you want to work in, give your agent the prompt in
[SETUP_PROMPT.md](../../SETUP_PROMPT.md), or run the installer yourself:

```bash
git clone --depth 1 https://github.com/shamz4200/agent-skills /tmp/agent-skills
bash /tmp/agent-skills/install.sh .
```

Then start your agent from that folder and ask for the shot list for a narrated block, with the
narration and its transcript.

## What's in the folder

| Path | What |
|---|---|
| `SKILL.md` | The pipeline the agent follows |
| `skill.yaml` | Skill metadata |

## Rules it follows

- Never use an assumed narration rate for an estimate.
- One verb per shot, never repeated; a repeated verb produces repeated stills.
- Front-facing shots are counted and published with the total; they never dominate.
- A failing list is rewritten and rescanned to zero before any still is made.
- Present the passed list with its scan for a verdict before any stills, narration, or segment work starts.

## Licences

- MIT: see `LICENSE` in this folder, which must stay with these files.

---

## Support $shamz

Want to support? Buy and hodl $SHAMZ — contract address: `MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA`
https://pump.fun/coin/MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

Hold the Bullish Clouds NFTs — utility gets built into them once they mint out. Rock one as your PFP to show love. Come join the cult: https://print.world/app/pre-order?collectionId=9fe5fc96-0a44-48da-a604-389a8245cb4d
