#!/bin/bash
set -euo pipefail

DIR="/Users/computer/Desktop/Paseo Studio/tools/chatgpt_bridge"
PID_FILE="$DIR/.bridge.pid"
TS_BIN="$(command -v tailscale || echo "/Applications/Tailscale.app/Contents/MacOS/Tailscale")"

echo "=== Stopping Paseo Studio ChatGPT Bridge ==="

if [ -x "$TS_BIN" ]; then
  "$TS_BIN" funnel --https=443 off 2>/dev/null || true
fi

if [ -f "$PID_FILE" ]; then
  OLD_PID="$(cat "$PID_FILE" || true)"
  if [ -n "$OLD_PID" ] && kill -0 "$OLD_PID" 2>/dev/null; then
    kill "$OLD_PID" 2>/dev/null || true
  fi
  rm -f "$PID_FILE"
fi

echo "Bridge stopped and Tailscale Funnel turned off."
