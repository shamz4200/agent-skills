#!/bin/bash
# Strip all metadata from delivered files (owner rule, 29 Nov 2026): no encoder, tool, comment, dates or handler tags.
#   bash gta/tools/clean_meta.sh <file.mp4|file.png|file.jpg> [...]     (cleans in place, then verifies)
set -e
for f in "$@"; do
  case "${f,,}" in
    *.mp4)
      t="${f%.mp4}.clean.mp4"
      ffmpeg -v error -y -i "$f" -map 0 -c:v copy -bsf:v filter_units=remove_types=6 -c:a aac -b:a 192k -ar 48000 -map_metadata -1 -map_metadata:s:v -1 -map_metadata:s:a -1 -map_chapters -1 \
        -metadata:s:v handler_name= -metadata:s:a handler_name= -metadata:s:v vendor_id= -metadata:s:a vendor_id= \
        -fflags +bitexact -flags:v +bitexact -flags:a +bitexact -movflags +faststart "$t"
      mv "$t" "$f"
      left=$(ffprobe -v error -show_entries format_tags:stream_tags -of default=nw=1 "$f" | grep -viE "^TAG:(language=und|major_brand=isom|minor_version=512|compatible_brands=isomiso2avc1mp41|handler_name=(VideoHandler|SoundHandler)|vendor_id=\[0\]\[0\]\[0\]\[0\])$" || true)
      [ -n "$left" ] && { echo "METADATA LEFT in $f:"; echo "$left"; exit 1; }
      if strings "$f" | grep -qE "[Rr]emotion|Lavf[0-9]|Lavc[0-9]|x264 - core|VideoLAN"; then echo "ENCODER STRING LEFT in $f"; exit 1; fi ;;
    *.png|*.jpg|*.jpeg)
      python3 - "$f" <<'PY'
import sys
from PIL import Image
p=sys.argv[1]; im=Image.open(p); im.load()
clean=Image.new(im.mode, im.size); clean.paste(im)
kw={'quality':90} if p.lower().endswith(('.jpg','.jpeg')) else {}
clean.save(p, **kw)
assert not {k for k in Image.open(p).info if k not in ('dpi','jfif','jfif_version','jfif_unit','jfif_density')}, Image.open(p).info
PY
      ;;
  esac
  echo "clean: $f"
done
