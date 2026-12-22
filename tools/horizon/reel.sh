#!/bin/bash
# Write to a new evidence directory. See README for the exact capture settings.
set -eu
frames=${1:?frame directory}
out=${2:?output directory}
mkdir -p "$out"
ffmpeg -nostdin -loglevel error -framerate 18 -i "$frames/ultra-rockies-%04d.jpg" \
  -framerate 18 -i "$frames/ultra-cypress-%04d.jpg" \
  -framerate 18 -i "$frames/ultra-prairie-%04d.jpg" \
  -framerate 18 -i "$frames/ultra-ozark-%04d.jpg" \
  -filter_complex "
    [0:v][1:v][2:v][3:v]concat=n=4:v=1:a=0,
    drawbox=x=0:y=ih-35:w=iw:h=35:color=0x081711@0.7:t=fill,
    drawtext=font=DejaVuSans:fontsize=12:fontcolor=0xf6ce83:x=16:y=h-22:text='H O R I Z O N    /    0 7',
    drawtext=font=DejaVuSans:fontsize=13:fontcolor=white:x=w-tw-16:y=h-23:text='Canadian Rockies':enable='lt(n,45)',
    drawtext=font=DejaVuSans:fontsize=13:fontcolor=white:x=w-tw-16:y=h-23:text='Southern Cypress':enable='between(n,45,89)',
    drawtext=font=DejaVuSans:fontsize=13:fontcolor=white:x=w-tw-16:y=h-23:text='Prairie Farm':enable='between(n,90,134)',
    drawtext=font=DejaVuSans:fontsize=13:fontcolor=white:x=w-tw-16:y=h-23:text='Ozark River':enable='gte(n,135)'" \
  -an -c:v libx264 -pix_fmt yuv420p -crf 16 -movflags +faststart "$out/horizon.mp4"
ffprobe -v error -show_entries stream=width,height,nb_frames,duration "$out/horizon.mp4"
