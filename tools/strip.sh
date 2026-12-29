#!/bin/bash
timeout 100 node tools/strip.mjs "$1" "$2" $3 && ffmpeg -loglevel error -y -framerate 1 -i tmp/s%02d.png -vf "scale=426:-1,tile=3x4" -frames:v 1 tmp/strip_$1_$2$3.png
