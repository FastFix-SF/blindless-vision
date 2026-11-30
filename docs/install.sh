#!/bin/bash
# Installs VISION by Blindless on a Mac with an Apple chip (M1 or later), and opens it.
set -e
[ "$(uname -s)" = Darwin ] && [ "$(uname -m)" = arm64 ] || { echo "VISION needs a Mac with an Apple chip (M1 or later)."; exit 1; }
URL="https://github.com/FastFix-SF/blindless-vision/releases/latest/download/VISION.dmg"
T="$(mktemp -d)"; M="$T/m"; mkdir "$M"
echo "Downloading VISION…"; curl -fL --progress-bar -o "$T/VISION.dmg" "$URL"
hdiutil attach -quiet -nobrowse -readonly -mountpoint "$M" "$T/VISION.dmg"
pkill -x VISION 2>/dev/null || true
D="/Applications"; [ -w "$D" ] || { D="$HOME/Applications"; mkdir -p "$D"; }
rm -rf "$D/VISION.app"; cp -R "$M/VISION.app" "$D/VISION.app"
hdiutil detach -quiet "$M" || true; rm -rf "$T"
xattr -dr com.apple.quarantine "$D/VISION.app" 2>/dev/null || true
open "$D/VISION.app"
echo "VISION is open. Follow the guide on your screen."
