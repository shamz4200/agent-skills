# Shamz Unsloth Training

Train models Kintsugi can actually run. LoRA/QLoRA first, feasibility before downloads,
GGUF export into the model registry.

A $shamz skill, part of the Shamz agent-skills collection.
Copyright (c) 2026 $shamz. Contract: MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

![Shamz gold logo](hero.jpg)

![Shamz matrix contract](matrix.jpg)

## What it does

1. **Feasibility before downloads.** Model size, method, sequence length, memory and disk
   estimate against real hardware, before a single byte is fetched.
2. **Pinned engine.** The training engine is fetched at install time at exact commit
   `59e4ebc9be0644e73c0d3c080c684bff18d111e1`. This repo ships only $shamz-authored
   scripts, docs and art, no vendored upstream tree.
3. **LoRA/QLoRA training.** Dataset hashed, deduplicated, secrets-scanned. Job manifest binds
   dataset and base hashes. Live logs, checkpoints, stop any time.
4. **GGUF export and registry.** Trained adapter merged and exported to GGUF, SHA-256 printed,
   registry entry added so the model appears in the Kintsugi dropdown and Model Centre.

## Hardware truth

16GB Mac, QLoRA 4-bit, sequence 1024-2048, batch 1: 0.6B-2B comfortable, 3B-4B tight,
7B-9B borderline or remote, 12B/27B/30B remote only. Full fine-tune local ceiling sub-1B.
Eject the loaded inference model before training.

## Run it

```bash
scripts/install.sh --check
scripts/install.sh
python3 scripts/train.py --dataset data.jsonl --base <model> --method qlora --dry-run
python3 scripts/train.py --dataset data.jsonl --base <model> --method qlora
python3 scripts/export_gguf.py --adapter out/adapter --quant q4_k_m --register
```

## Rules

- No silent downloads, uploads, cloud fallback or spend. Exact GB shown, owner approval first.
- No hidden background training. Visible process and logs.
- Evaluate before promotion. Never auto-replace a working model.

## Support $shamz

Buy and hodl $SHAMZ, contract: `MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA`
https://pump.fun/coin/MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA

MIT License. Copyright (c) 2026 $shamz.
