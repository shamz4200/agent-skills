#!/usr/bin/env python3
"""Shamz Unsloth Training: GGUF export + Kintsugi registry entry.
Copyright (c) 2026 $shamz. Contract: MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA
"""
import argparse, hashlib, json, pathlib, sys

def sha256(p): return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--adapter", required=True)
    ap.add_argument("--gguf", help="exported .gguf path (required with --register)")
    ap.add_argument("--quant", default="q4_k_m")
    ap.add_argument("--model-id")
    ap.add_argument("--registry", default=str(pathlib.Path.home() / "Kintsugi/models/kintsugi-model-registry-v1.json"))
    ap.add_argument("--register", action="store_true")
    a = ap.parse_args()
    if not pathlib.Path(a.adapter).exists(): sys.exit(f"adapter not found: {a.adapter}")
    print(f"Export adapter {a.adapter} to GGUF quant {a.quant} with the pinned engine export, then rerun with --gguf.")
    if not a.register: return
    if not a.gguf or not pathlib.Path(a.gguf).exists(): sys.exit("--register needs an existing --gguf file")
    reg = pathlib.Path(a.registry)
    data = json.loads(reg.read_text()) if reg.exists() else {"version": 1, "models": []}
    entry = {"id": a.model_id or pathlib.Path(a.gguf).stem.lower(),
             "path": str(pathlib.Path(a.gguf).resolve()),
             "sha256": sha256(a.gguf), "bytes": pathlib.Path(a.gguf).stat().st_size,
             "projector": None, "source": "shamz-unsloth-training"}
    models = data.setdefault("models", [])
    if any(m.get("id") == entry["id"] for m in models): sys.exit(f"registry already has id {entry['id']}")
    models.append(entry)
    reg.parent.mkdir(parents=True, exist_ok=True)
    reg.write_text(json.dumps(data, indent=2))
    print(json.dumps(entry, indent=2)); print("REGISTERED evaluate before promotion, never auto-replace a working model")

if __name__ == "__main__":
    main()
