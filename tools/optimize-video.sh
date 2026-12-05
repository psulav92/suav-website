#!/bin/sh
# Usage: tools/optimize-video.sh input.mov assets/video/client-name.mp4
# Makes a web-friendly vertical-or-landscape MP4: H.264, max 720 px on the short side, fast start.
ffmpeg -i "$1" -vf "scale='if(gt(iw,ih),-2,720)':'if(gt(iw,ih),720,-2)'" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$2"
