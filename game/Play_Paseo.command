#!/bin/sh
cd "$(dirname "$0")"
exec /Applications/Godot.app/Contents/MacOS/Godot --path . "$@"
