#!/bin/sh
# The site's two files of the combined film: site.sh tr MASTER.mkv [web|4k]  → ../public/video/tanitim-tr.mp4 (1080p, H.264: plays everywhere)
# and tanitim-tr-4k.mp4 (AV1, 8-bit: Chrome on Linux with an NVIDIA card shows 10-bit AV1 as a black picture). Cloudflare takes files up to 25 MiB, so a larger one stops here.
# A file gets its real name only when it is complete. Then: npm run pages (the address carries the version).
set -e
cd "$(dirname "$0")"; l=$1 m=$2 color="-color_primaries bt709 -color_trc bt709 -colorspace bt709"
[ "$l" = tr ] && wav=ses/birlikte.wav || wav=ses/birlikte-$l.wav
tmp=$(mktemp -d /var/tmp/site.XXXXXX); trap 'rm -rf "$tmp"' EXIT
export SVT_LOG=1; only=$3      # web or 4k: only that file
[ "$only" = 4k ] || ffmpeg -y -v error -i "$m" -i "$wav" -map 0:v -map 1:a -vf "scale=1920:1080:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset slow -crf ${CRF:-21} -profile:v high -level 4.2 -refs 4 -g 300 -threads 6 $color -c:a aac -b:a 160k -shortest -movflags +faststart "$tmp/a.mp4"
[ "$only" = web ] || ffmpeg -y -v error -i "$m" -i "$wav" -map 0:v -map 1:a -vf format=yuv420p \
  -c:v libsvtav1 -preset ${PRESET:-5} -crf ${CRF4K:-34} -g 300 -svtav1-params tune=0:lp=4 $color -c:a aac -b:a 160k -shortest -movflags +faststart "$tmp/b.mp4"
for f in a b; do [ -f "$tmp/$f.mp4" ] || continue; s=$(stat -c %s "$tmp/$f.mp4"); echo "$f $((s / 1024)) KiB"; [ "$s" -lt 26214400 ] || { echo "25 MiB sınırını aşıyor"; exit 1; }; done
mkdir -p ../public/video; chmod 644 "$tmp"/*.mp4
[ "$only" = 4k ] || mv "$tmp/a.mp4" "../public/video/tanitim-$l.mp4"
[ "$only" = web ] || mv "$tmp/b.mp4" "../public/video/tanitim-$l-4k.mp4"
