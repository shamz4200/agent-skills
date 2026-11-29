# $shamz Terminal

A live $shamz-branded dashboard of the machine and the chats: what is rendering now, machine
vitals, and a newest-first feed with real video poster frames. Gold $shamz branding, phone-first,
panels that enlarge, easily digestible at a glance.

![Golden crown sun](../../assets/golden-crown-sun.jpg)

## What it does

1. **Shows what is rendering right now**, named by its project and script, not by a process
   number.
2. **Shows machine vitals and the full process list**, like a proper task manager: PID, name,
   CPU, memory, run time, and project lane.
3. **Shows a newest-first feed of what the machine just made**, with the real frames and posters
   as videos get made.
4. **Refreshes every 5 minutes**, and says WORKING, not IDLE, when light agent work is running.

![Sun and moon](../../assets/sun-moon-eagle.jpg)

## What you need

- Claude Code, OpenCode, or another coding agent
- The Terminal artifact (slug `shamz-terminal`)

## Install

From the folder you want to work in, give your agent the prompt in
[SETUP_PROMPT.md](../../SETUP_PROMPT.md), or run the installer yourself:

```bash
git clone --depth 1 https://github.com/shamz4200/agent-skills /tmp/agent-skills
bash /tmp/agent-skills/install.sh .
```

Then start your agent from that folder and ask for the Terminal, or ask what the machine is doing
right now.

## What's in the folder

| Path | What |
|---|---|
| `SKILL.md` | The pipeline the agent follows |
| `references/` | The live Terminal source: server, client, and migrations |

## Rules it follows

- There is one Terminal. Edit that one, never build a second.
- The probe names work by its real working directory, never by guessing.
- Light agent work counts as working, not idle.
- The host probe sees a small process namespace, so a snapshot lists everything it can see.

## Licences

- MIT: see `LICENSE` in this folder, which must stay with these files.

---

## Support $shamz

Want to support? Buy and hodl $SHAMZ — contract address: `MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA`
https://pump.fun/coin/MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

Hold the Bullish Clouds NFTs — utility gets built into them once they mint out. Rock one as your PFP to show love. Come join the cult: https://print.world/app/pre-order?collectionId=9fe5fc96-0a44-48da-a604-389a8245cb4d
