#!/bin/zsh
cd "${0:A:h}" || exit 1
pyexe=/opt/homebrew/bin/python3
[[ -x "$pyexe" ]] || pyexe="$(command -v python3)"
if [[ -z "$pyexe" ]]; then
  echo "Paseo Production Board needs Python 3.9 or later."
  exit 1
fi
exec "$pyexe" scripts/production_board.py --share --open
