#!/bin/bash
# Usage: bash tools/boyd/reel.sh STUDIO_DIRECTORY OUTPUT_MP4
set -eu
work=$(mktemp -d)
clip() {
  ffmpeg -nostdin -loglevel error -threads 1 -framerate 15 -i "$1%03d.jpg" \
    -vf "pad=600:448:0:0:color=0x142321,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='17B    /    $2':x=18:y=414:fontsize=17:fontcolor=0xeddcb5" \
    -c:v libx264 -threads 1 -pix_fmt yuv420p -crf 17 "$work/$3.mp4"
  echo "file '$work/$3.mp4'" >> "$work/list"
}
clip "$1/idle" 'Studio orbit    360 degrees' orbit
clip "$1/walk" 'Walk' walk
clip "$1/run" 'Gallop    0.25x' run
clip "$1/jump" 'Jump and landing    0.5x' jump
clip "$1/slide" 'Slide and recovery    0.5x' slide
clip "$1/turn" 'Rear view    steering' turn
clip "$1/face" 'Idle    blink and pant study' face
ffmpeg -nostdin -loglevel error -f concat -safe 0 -i "$work/list" -c copy -movflags +faststart "$2"
