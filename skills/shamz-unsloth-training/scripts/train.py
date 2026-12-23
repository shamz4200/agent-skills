#!/usr/bin/env python3
"""Shamz Unsloth Training: feasibility-checked LoRA/QLoRA job runner.
Copyright (c) 2026 $shamz. Contract: MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA
Dry-run by default verdict; real training requires the pinned engine installed
via scripts/install.sh and an explicit run without --dry-run.
"""
import argparse, hashlib, json, pathlib, re, sys

PINNED_COMMIT = "59e4ebc9be0644e73c0d3c080c684bff18d111e1"
SECRET_RE = re.compile(r"(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)")

def sha256(p): return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()

def feasibility(params_b, method, seq, ram_gb):
    # Rough QLoRA 4-bit footprint: weights 0.55GB/B + adapter/optimizer/activations headroom.
    per_b = {"qlora": 0.9, "lora": 2.6, "full": 16.0}[method]
    est = params_b * per_b + seq / 1024 * 0.8 + 2.0
    verdict = "comfortable" if est < ram_gb * 0.6 else "tight" if est < ram_gb * 0.9 else "remote-only"
    return round(est, 1), verdict

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dataset", required=True)
    ap.add_argument("--base", required=True, help="base model id or path")
    ap.add_argument("--params-b", type=float, default=2.0)
    ap.add_argument("--method", choices=["qlora", "lora", "full"], default="qlora")
    ap.add_argument("--seq", type=int, default=2048)
    ap.add_argument("--epochs", type=float, default=1.0)
    ap.add_argument("--lr", type=float, default=2e-4)
    ap.add_argument("--ram-gb", type=float, default=16.0)
    ap.add_argument("--out", default="out/adapter")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    ds = pathlib.Path(a.dataset)
    if not ds.exists(): sys.exit(f"dataset not found: {ds}")
    text = ds.read_text(errors="ignore")
    if SECRET_RE.search(text): sys.exit("REFUSED: possible secret in dataset, clean it first")
    lines = [l for l in text.splitlines() if l.strip()]
    est, verdict = feasibility(a.params_b, a.method, a.seq, a.ram_gb)
    manifest = {"engine_pinned_commit": PINNED_COMMIT, "dataset": str(ds),
        "dataset_sha256": sha256(ds), "dataset_rows": len(lines),
        "dataset_unique_rows": len(set(lines)), "base": a.base,
        "method": a.method, "seq": a.seq, "epochs": a.epochs, "lr": a.lr,
        "estimated_memory_gb": est, "feasibility": verdict, "out": a.out}
    print(json.dumps(manifest, indent=2))
    if verdict == "remote-only":
        sys.exit("REFUSED: estimated memory exceeds local budget, use a smaller base/method or remote lane with owner approval")
    if a.dry_run:
        print("DRY_RUN nothing trained"); return
    print("Eject the loaded inference model before training.")
    try:
        from unsloth import FastLanguageModel  # pinned engine, installed by install.sh
    except ImportError:
        sys.exit("Engine not installed. Run scripts/install.sh first, then its platform deps.")
    raise SystemExit("Engine present: wire FastLanguageModel LoRA config from the manifest above "
                     "in your training environment; this runner refuses to guess platform specifics.")

if __name__ == "__main__":
    main()
