#!/bin/sh
# Final files of one film: bitir.sh pofuduk MASTER.mkv POSTER_SECOND [web|4k]  → cikti/pofuduk.mp4, pofuduk-4k.mp4, pofuduk.webp
# A file gets its real name only when it is complete.
set -e
cd "$(dirname "$0")"; mkdir -p cikti
n=$1 m=$2 color="-color_primaries bt709 -color_trc bt709 -colorspace bt709"
tmp=$(mktemp -d /var/tmp/bitir.XXXXXX); trap 'rm -rf "$tmp"' EXIT
if [ "$4" != 4k ]; then
  ffmpeg -y -v error -ss "$3" -i "$m" -frames:v 1 -vf "scale=1920:1080:flags=lanczos" -quality 88 "$tmp/a.webp"
  ffmpeg -y -v error -i "$m" -i "ses/$n.wav" -map 0:v -map 1:a -vf "scale=1920:1080:flags=lanczos,format=yuv420p" \
    -c:v libx264 -preset slow -crf 19 -profile:v high -threads 14 $color -c:a aac -b:a 160k -shortest -movflags +faststart "$tmp/a.mp4"
  mv "$tmp/a.webp" "cikti/$n.webp"; mv "$tmp/a.mp4" "cikti/$n.mp4"
fi
if [ "$4" != web ]; then
  ffmpeg -y -v error -i "$m" -i "ses/$n.wav" -map 0:v -map 1:a -vf format=yuv420p \
    -c:v libx264 -preset medium -crf 18 -profile:v high -threads 14 $color -c:a aac -b:a 256k -shortest -movflags +faststart "$tmp/b.mp4"
  mv "$tmp/b.mp4" "cikti/$n-4k.mp4"
fi
