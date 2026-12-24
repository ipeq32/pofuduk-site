#!/bin/sh
# contact sheet: tabaka.sh DIR OUT.png [columns] [width of one]
cd "$1" && ffmpeg -y -v error -pattern_type glob -i '*.png' -vf "scale=${4:-640}:-1,tile=${3:-3}x$(( ($(ls *.png | wc -l) + ${3:-3} - 1) / ${3:-3} )):padding=8:color=0x888888" -frames:v 1 -update 1 "$2"
