#!/bin/sh
# Rebuild the Launch backdrop bundle from the vendored three.js r170 (no CDN).
cd "$(dirname "$0")" && npx -y esbuild@0.28.2 src/launch-bg.js --bundle --format=esm --minify --alias:three=./src/three.module.min.js --outfile=launch-bg.min.js
