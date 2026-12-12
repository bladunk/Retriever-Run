#!/usr/bin/env bash
# Both arguments are directories of JPEG frames named by 120 Hz tick.
set -euo pipefail
old=${1:?Wild Frontier frames directory}
new=${2:?Untamed frames directory}
out=${3:-docs/production/evidence/untamed}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$out/bench"
python3 scripts/frontier-video.py "$new" "$out/highlights.mp4"
python3 scripts/frontier-video.py "$new" "$out/endless.mp4" --endless
python3 scripts/frontier-video.py "$old" "$work/before.mp4" --bends
python3 scripts/frontier-video.py "$new" "$work/after.mp4" --bends
for input in before after; do
  ffprobe -v error -show_entries packet=pts -of csv=p=0 "$work/$input.mp4" > "$work/$input.pts"
done
cmp "$work/before.pts" "$work/after.pts"
ffmpeg -v error -y -threads 1 -i "$work/before.mp4" -threads 1 -i "$work/after.mp4" \
  -filter_complex_threads 1 -filter_complex '[0:v][1:v]hstack=inputs=2' -an -fps_mode vfr -c:v libx264 -bf 0 -threads 2 \
  -crf 17 -pix_fmt yuv420p -movflags +faststart "$out/turns.mp4"
ffmpeg -v error -xerror -threads 2 -i "$out/turns.mp4" -f null -
ffprobe -v error -show_entries packet=pts -of csv=p=0 "$out/turns.mp4" > "$work/split.pts"
cmp "$work/after.pts" "$work/split.pts"
python3 scripts/frontier-video.py "$new" "$out/migration.mp4" --full
OPENBLAS_NUM_THREADS=1 python3 scripts/untamed-drift.py "$old" "$new" > "$out/bench/sky-motion.json"
(cd "$out" && sha256sum highlights.mp4 turns.mp4 endless.mp4 migration.mp4 > films.sha256)
