#!/usr/bin/env bash
# Input directories contain unedited JPEGs named by authoritative 120 Hz tick.
set -euo pipefail
base=${1:?Untamed Low frames}
low=${2:?Photoreal Low frames}
high=${3:?Photoreal High frames}
out=${4:?review directory}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$out"
compare() {
  local name=$1 left=$2 right=$3 start=$4 end=$5
  for side in left right; do
    python3 scripts/frontier-video.py "${!side}" "$work/$side.mp4" --window "$start" "$end"
    ffprobe -v error -show_entries packet=pts_time -of csv=p=0 "$work/$side.mp4" > "$work/$side.pts"
  done
  cmp "$work/left.pts" "$work/right.pts"
  ffmpeg -v error -y -threads 1 -i "$work/left.mp4" -threads 1 -i "$work/right.mp4" \
    -filter_complex_threads 1 -filter_complex '[0:v][1:v]hstack=inputs=2' -an -fps_mode vfr \
    -c:v libx264 -threads 2 -bf 0 -crf 17 -pix_fmt yuv420p -movflags +faststart "$out/$name.mp4"
  ffprobe -v error -show_entries packet=pts_time -of csv=p=0 "$out/$name.mp4" > "$work/paired.pts"
  cmp "$work/left.pts" "$work/paired.pts"
  ffmpeg -v error -xerror -threads 2 -i "$out/$name.mp4" -f null -
}
compare ozark "$base" "$low" 120 150
compare presets "$low" "$high" 0 15
(cd "$out" && sha256sum ozark.mp4 presets.mp4 > comparisons.sha256)
