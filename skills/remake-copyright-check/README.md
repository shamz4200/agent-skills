# Remake Copyright Check

Before any remake posts to YouTube, answer the four questions: whose footage is it, how much of
the original is used, does it substitute for the original, and is it genuinely transformed. A
remake that fails does not post to YouTube without $shamz's explicit word.

![Fist](../../assets/fist.jpg)

## What it does

1. **Names the source**: the creator and channel that made the source footage, with the title,
   link, total length, and the exact span used in the remake.
2. **Answers the four questions**, one line of evidence beside each answer: whose footage, how
   much, does it substitute, is it genuine transformation or only a new voice over the same video.
3. **Holds, reroutes, or transforms on the result**: a failing remake is held from YouTube, sent
   to Instagram and TikTok only when $shamz has said so for that remake, or rebuilt with new
   visuals that change what the viewer sees.
4. **Records the decision** against the exact file it covers, so a later re-edit gets a fresh
   check and not a reused pass.

![Red laser trading](../../assets/red-laser-trading.jpg)

## What you need

- Claude Code, OpenCode, or another coding agent
- The source video link; vidIQ for researching the source channel and video (optional)

## Install

From the folder you want to work in, give your agent the prompt in
[SETUP_PROMPT.md](../../SETUP_PROMPT.md), or run the installer yourself:

```bash
git clone --depth 1 https://github.com/shamz4200/agent-skills /tmp/agent-skills
bash /tmp/agent-skills/install.sh .
```

Then start your agent from that folder and ask for a copyright check on a remake, with the source link.

## What's in the folder

| Path | What |
|---|---|
| `SKILL.md` | The pipeline the agent follows |
| `skill.yaml` | Skill metadata |

## Rules it follows

- Stop the YouTube path at once when the source creator cannot be identified.
- A new voice over the same full-screen footage is packaging, not transformation.
- Three strikes in 90 days can terminate a channel, and one strike is already on Shamz TV.
- Re-run the check when the source span, the edit, or the destination changes.

## Licences

- MIT: see `LICENSE` in this folder, which must stay with these files.

---

## Support $shamz

Want to support? Buy and hodl $SHAMZ — contract address: `MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA`
https://pump.fun/coin/MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

Hold the Bullish Clouds NFTs — utility gets built into them once they mint out. Rock one as your PFP to show love. Come join the cult: https://print.world/app/pre-order?collectionId=9fe5fc96-0a44-48da-a604-389a8245cb4d
