#!/bin/bash
set -euo pipefail

DIR="/Users/computer/Desktop/Paseo Studio/tools/chatgpt_bridge"
PORT=18250
PID_FILE="$DIR/.bridge.pid"
LOG_FILE="$DIR/bridge.log"
TS_BIN="$(command -v tailscale || echo "/Applications/Tailscale.app/Contents/MacOS/Tailscale")"

echo "=== Starting Paseo Studio ChatGPT Bridge ==="

if [ -f "$PID_FILE" ]; then
  OLD_PID="$(cat "$PID_FILE" || true)"
  if [ -n "$OLD_PID" ] && kill -0 "$OLD_PID" 2>/dev/null; then
    kill "$OLD_PID" 2>/dev/null || true
    sleep 1
  fi
fi

nohup /opt/homebrew/bin/python3 "$DIR/server.py" > "$LOG_FILE" 2>&1 &
NEW_PID=$!
echo "$NEW_PID" > "$PID_FILE"
sleep 1

if ! kill -0 "$NEW_PID" 2>/dev/null; then
  echo "ERROR: Bridge server failed to start. Check $LOG_FILE:"
  cat "$LOG_FILE"
  exit 1
fi

SECRET="$(tr -d '\r\n' < "$DIR/.bridge_secret")"

if [ -x "$TS_BIN" ]; then
  "$TS_BIN" funnel --bg "$PORT" || {
    echo ""
    echo "NOTE: If Tailscale asks you to enable Funnel for your tailnet, click the link above once, then re-run this script."
    exit 1
  }
  DNS_NAME="$("$TS_BIN" status --json | /opt/homebrew/bin/python3 -c 'import sys,json; print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))')"
  SCHEME="https"
  FULL_URL="${SCHEME}://${DNS_NAME}/mcp/${SECRET}"
  printf "%s" "$FULL_URL" | pbcopy 2>/dev/null || true
  echo ""
  echo "BRIDGE IS LIVE!"
  echo "Paste this URL into ChatGPT -> Plugins -> + -> Add custom MCP server (Authentication: None):"
  echo ""
  echo "  $FULL_URL"
  echo ""
  echo "(Copied to your Mac clipboard automatically. Keep this URL private!)"
else
  echo "Tailscale CLI not found at $TS_BIN. Local bridge is running on port ${PORT} with secret path /mcp/${SECRET}"
fi
