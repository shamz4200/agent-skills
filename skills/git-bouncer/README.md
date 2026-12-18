# Git Bouncer

Don't just git clone. A door check for repos you didn't write: ID check, sandboxed pat-down, then a verdict
before anything touches your machine.

A $shamz skill, part of the Shamz agent-skills collection.

![Shamz gold logo](hero.jpg)

![Shamz matrix contract](matrix.jpg)

## What it does

1. **ID check before download.** Lookalike owners, impersonated projects, new or changed-hands
   accounts, known-bad list, checked host-side before anything is fetched.
2. **Sandboxed pat-down.** The repo is cloned inside a throwaway Docker/Podman container, static
   checks only, repo code never runs. It hunts autorun-on-open traps (VS Code tasks, devcontainers,
   agent hooks and MCP, AI Hulud configs, Vite `--host` backdoor patterns), install scripts,
   poisoned dependencies, hidden code and git tricks.
3. **Verdict before trust.** Clean asks first, then clones only the exact scanned commit.
4. **Model check.** `bouncer scan huggingface.co/owner/model` inspects GGUF metadata, Modelfile
   and chat templates before you load a community model.
5. **Install guard.** `bouncer guard --cmd "pip install x"` checks a package before it installs,
   and fails closed with a warning when its checks are unavailable.

## What you need

- Node 22+ (zero dependencies)
- Docker or Podman for the full sandboxed pat-down (ID check, guard and hook setup work without it)
- Optional: signed-in `gh` for higher GitHub API limits on the ID check

## Install

From the folder you want to work in, give your agent the prompt in
[SETUP_PROMPT.md](../../SETUP_PROMPT.md), or run the installer yourself:

```bash
git clone --depth 1 https://github.com/shamz4200/agent-skills /tmp/agent-skills
bash /tmp/agent-skills/install.sh .
```

Then run the tool from this folder:

```bash
cd skills/git-bouncer/tool
node bin/bouncer.js --help
node bin/bouncer.js doctor
node bin/bouncer.js scan https://github.com/owner/repo
```

## What's in the folder

| Path | What |
|---|---|
| `SKILL.md` | The skill: front matter plus the full rule list |
| `README.md` | This how-to guide |
| `LICENSE` | MIT licence, Copyright (c) 2026 $shamz, which must stay with these files |
| `hero.jpg` / `matrix.jpg` | The hero images for this skill |
| `tool/` | The full git-bouncer tool: `bin/`, `src/`, `test/`, `sandbox/`, `docs/`, `site/` |

## Rules it follows

- Never open an unfamiliar repo in an agent workspace before the door check.
- Never load a community GGUF without checking the chat template.
- A clean verdict means no known red flags, not safe. Keys and money still need a full audit.
- Repo code never runs during the pat-down. Static checks only, inside the sandbox.

## Licences

- MIT: see `LICENSE` in this folder, which must stay with these files.

---

## Support $shamz

Want to support? Buy and hodl $SHAMZ — contract address: `MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA`
https://pump.fun/coin/MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

Hold the Bullish Clouds NFTs — utility gets built into them once they mint out. Rock one as your PFP to show love. Come join the cult: https://print.world/app/pre-order?collectionId=9fe5fc96-0a44-48da-a604-389a8245cb4d
