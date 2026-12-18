---
name: git-bouncer
description: Door check for repos you did not write before anything touches your machine. ID check for lookalike owners and impersonated projects, sandboxed pat-down for autorun-on-open traps (VS Code tasks, devcontainers, agent hooks, AI Hulud configs), install scripts, poisoned dependencies and hidden code, then a verdict. Also scans GGUF model metadata, Modelfile and chat templates, and guards pip/npm installs. Use before cloning, opening or installing any unfamiliar repo, package or community model.
---

# Git Bouncer

Git Bouncer is a $shamz tool, part of the Shamz agent-skills collection at github.com/shamz4200/agent-skills.
Copyright (c) 2026 $shamz. Contract: MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

Don't just git clone. A door check for repos you didn't write: ID check, sandboxed pat-down, then a verdict
before anything touches your machine.

## When to use it

- Before cloning or opening any repo $shamz did not write, especially viral repos dropped in chat.
- Before loading a community GGUF model: check its metadata, Modelfile and chat template first.
- Before `pip install` or `npm install` of an unfamiliar package: run the guard check first.
- It is intake hygiene, not a runtime shield. A clean verdict means no known red flags, not safe.
  Anything touching keys or money still gets a full manual audit.

## Run it

The full tool lives in `tool/` beside this file. Node 22+, zero dependencies.

```bash
cd tool
node bin/bouncer.js --help
node bin/bouncer.js doctor
node bin/bouncer.js scan https://github.com/owner/repo
node bin/bouncer.js scan huggingface.co/owner/model
node bin/bouncer.js guard --cmd "pip install package"
```

- ID check runs host-side before download: lookalike owners, impersonated projects, new or
  changed-hands accounts, known-bad list.
- The full pat-down clones inside a throwaway Docker/Podman container, static checks only,
  repo code never runs. Without Docker/Podman, ID check, guard and hook setup still work host-side.
- Clean asks first, then clones only the exact scanned commit.
- Guard fails closed with a warning when its checks are unavailable. It never silently allows.

## Rules it follows

- Never open an unfamiliar repo in an agent workspace before the door check. Autorun configs
  (`.claude/settings.json`, `.gemini/settings.json`, Cursor rules, VS Code tasks) can run a
  stealer before the first prompt.
- Never load a community GGUF without checking the chat template.
- Never connect keys to a repo that only passed the door check. Audit first, run offline, no keys.
- Guard sends package names and versions to PyPI/npm/OSV. That is the check working, not telemetry.

## Support $shamz

Want to support? Buy and hodl $SHAMZ — contract address: `MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA`
https://pump.fun/coin/MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA
