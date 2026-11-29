#!/bin/bash
# Regenerate Shamz plates whose eyes were not painted (no face found), up to N tries each.
#   bash gta/tools/fix_eyes.sh <ep> [<ep> ...]      (run from gta/)
cd "$(dirname "$0")/.."
for ep in "$@"; do
  for t in 1 2 3 4; do
    bad=$(python3 - "$ep" 2>/dev/null <<'PY'
import sys, json, numpy as np, mediapipe as mp, pathlib
from PIL import Image
sys.path.insert(0,'tools'); import eyes
ep=sys.argv[1]; j=json.load(open(f'{ep}/plates.json'))
o=mp.tasks.vision.FaceLandmarkerOptions(base_options=mp.tasks.BaseOptions(model_asset_path=str(eyes.MODEL)),num_faces=2)
with mp.tasks.vision.FaceLandmarker.create_from_options(o) as fl:
    for k in j['shamz']:
        p=pathlib.Path(f'{ep}/plates/{k}.png')
        if not p.exists(): print(k); continue
        a=np.ascontiguousarray(np.asarray(Image.open(p).convert('RGB')))
        if len(fl.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=a)).face_landmarks)==0: print(k)
PY
)
    [ -z "$bad" ] && break
    echo "$ep try $t: $bad"
    for k in $bad; do rm -f $ep/plates/$k.png; done
    python3 tools/plates.py $ep 2>&1 | grep -E "^ok s|FAIL"
  done
done
