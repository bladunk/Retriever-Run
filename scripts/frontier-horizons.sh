#!/usr/bin/env bash
# Package four existing Wilderness Awaits master plates into a single sRGB texture.
set -euo pipefail
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
for shot in marsh:0 cranes:136 boreal:106 summit:410; do
  name=${shot%:*}
  git show "HEAD:docs/production/evidence/wilderness-awaits/source/$name.png" |
    convert - -crop "940x512+0+${shot#*:}" +repage "$work/$name.png"
done
convert "$work"/{marsh,cranes,boreal,summit}.png -append -strip -quality 94 src/assets/environment/frontier-horizons.webp
