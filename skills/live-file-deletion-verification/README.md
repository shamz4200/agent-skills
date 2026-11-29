# Live File Deletion Verification

Before any file is deleted, verify it against its upload receipt by hash. Nothing is called live
from a note, a summary, or a memory of the list, and nothing protected is ever deleted on a guess.

![Rose](../../assets/rose-point.jpg)

## What it does

1. **Takes the order exactly as given** and records it in the run note before listing any file.
   Only the categories named in the order are protected; never add one of your own.
2. **Builds the deletion list from the files on disk**, with path, size, and sha256 for each file.
3. **Finds the upload receipt for each file**, using the live URL and the upload record that
   matches the file hash.
4. **Classifies every file**: receipt-verified live, note only, never uploaded, do not post, or
   keep locked, with the evidence beside each mark.
5. **Deletes only what the order and the evidence agree on**, then reports the count, the size
   freed, and one line per file with its path, size, hash, live URL, and receipt type.

![White gloves](../../assets/white-gloves-dark.jpg)

## What you need

- Claude Code, OpenCode, or another coding agent
- The files on disk and their upload receipts (live URLs)

## Install

From the folder you want to work in, give your agent the prompt in
[SETUP_PROMPT.md](../../SETUP_PROMPT.md), or run the installer yourself:

```bash
git clone --depth 1 https://github.com/shamz4200/agent-skills /tmp/agent-skills
bash /tmp/agent-skills/install.sh .
```

Then start your agent from that folder and give the deletion order, naming exactly what stays.

## What's in the folder

| Path | What |
|---|---|
| `SKILL.md` | The pipeline the agent follows |
| `skill.yaml` | Skill metadata |

## Rules it follows

- Take the order exactly as given; never add a protection category of your own.
- A project note that says Final is a note only, never proof the file is live.
- A file marked do not post is never deleted inside a live batch.
- Never claim every file was checked by hash unless every file in the batch was.
- When a claim was wrong, say so in one plain sentence, name the files, and correct the record.

## Licences

- MIT: see `LICENSE` in this folder, which must stay with these files.

---

## Support $shamz

Want to support? Buy and hodl $SHAMZ — contract address: `MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA`
https://pump.fun/coin/MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

Hold the Bullish Clouds NFTs — utility gets built into them once they mint out. Rock one as your PFP to show love. Come join the cult: https://print.world/app/pre-order?collectionId=9fe5fc96-0a44-48da-a604-389a8245cb4d
