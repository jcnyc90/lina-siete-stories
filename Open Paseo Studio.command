#!/bin/zsh
cd "${0:A:h}" || exit 1
pyexe=/opt/homebrew/bin/python3
[[ -x "$pyexe" ]] || pyexe="$(command -v python3)"
if [[ -z "$pyexe" ]]; then
  echo "Paseo Studio needs Python 3.9 or later."
  exit 1
fi
echo "Paseo Studio is opening in your browser. Keep this window open while using the station."
exec "$pyexe" tools/station.py --open
