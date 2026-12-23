#!/usr/bin/env bash
# Shamz Unsloth Training installer. Copyright (c) 2026 $shamz.
# Contract: MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA
set -euo pipefail
PINNED_COMMIT="59e4ebc9be0644e73c0d3c080c684bff18d111e1"
ENGINE_REPO="unslothai/unsloth"
DEST="${SHAMZ_TRAINING_HOME:-$HOME/.shamz-training}"
if [ "${1:-}" = "--check" ]; then
  echo "PINNED_COMMIT $PINNED_COMMIT"
  echo "ENGINE_REPO $ENGINE_REPO"
  echo "DEST $DEST"
  echo "CHECK_ONLY nothing fetched"
  exit 0
fi
echo "Fetching training engine at pinned commit $PINNED_COMMIT into $DEST"
mkdir -p "$DEST"
if [ ! -d "$DEST/engine/.git" ]; then
  git clone --filter=blob:none "https://github.com/$ENGINE_REPO" "$DEST/engine"
fi
git -C "$DEST/engine" fetch --depth 1 origin "$PINNED_COMMIT"
git -C "$DEST/engine" checkout --detach "$PINNED_COMMIT"
python3 -m venv "$DEST/venv"
echo "Engine pinned. Install engine deps inside $DEST/venv per its docs for your platform."
echo "Mac note: local training route is MLX first; smoke test before real jobs."
