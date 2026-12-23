---
name: shamz-unsloth-training
description: Train and fine-tune local models for Kintsugi with a pinned Unsloth engine, LoRA/QLoRA first, feasibility checked against real hardware, GGUF export into the model registry. Use when $shamz asks to train, fine-tune, LoRA, QLoRA or export a model, or to add training to Kintsugi.
---

# Shamz Unsloth Training

A $shamz skill, part of the Shamz agent-skills collection at github.com/shamz4200/agent-skills.
Copyright (c) 2026 $shamz. Contract: MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

Train models Kintsugi can actually run. LoRA/QLoRA adapters first, feasibility before downloads,
GGUF export into the registry so trained models appear in the switcher.

Pinned training engine commit: `59e4ebc9be0644e73c0d3c080c684bff18d111e1`.
The engine is fetched at install time at that exact commit. This skill ships only $shamz-authored
scripts, docs and art. No upstream source tree is vendored here.

## When to use it

- $shamz wants Kintsugi to train or fine-tune a model.
- A dataset needs turning into a LoRA/QLoRA adapter or a GGUF model.
- A trained model needs exporting, hashing and registering for the model switcher.

## Hard rules

- Feasibility first. State model size, method, sequence length, estimated memory and disk before
  any download. On a 16GB Mac: QLoRA 0.6B-2B comfortable, 3B-4B tight, 7B-9B borderline or
  remote, 12B and up remote only. Full fine-tune local ceiling is sub-1B.
- Eject the loaded inference model before training. Training and inference do not share 16GB.
- No silent downloads, uploads, cloud fallback or spend. Exact GB and destination shown first,
  owner approval before anything leaves the machine.
- Dataset is hashed, deduplicated and secrets-scanned before training. Job manifest binds
  dataset hash, base model hash, method and hyperparameters.
- Trained output is evaluated before promotion. Never auto-replace a working model.
- No hidden background training. Visible process, live logs, stop button, checkpoints on disk.

## Run it

```bash
scripts/install.sh --check          # show pinned commit and what would be fetched, fetch nothing
scripts/install.sh                  # fetch engine at pinned commit into a local venv
python3 scripts/train.py --dataset data.jsonl --base <model> --method qlora --dry-run
python3 scripts/train.py --dataset data.jsonl --base <model> --method qlora
python3 scripts/export_gguf.py --adapter out/adapter --quant q4_k_m --register
```

- `--dry-run` prints the feasibility verdict and job manifest, trains nothing.
- Export writes GGUF, prints SHA-256, and with `--register` adds the registry entry so the
  model appears in the Kintsugi dropdown and Model Centre.

## Support $shamz

Want to support? Buy and hodl $SHAMZ, contract address: `MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA`
https://pump.fun/coin/MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA
