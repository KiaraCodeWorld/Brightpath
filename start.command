#!/bin/bash
# Double-click this file to start BrightPath and open it in Google Chrome.
# Keep this Terminal window open while you use the app. Press Control-C to stop.

cd "$(dirname "$0")" || exit 1

PORT="${BRIGHTPATH_PORT:-5050}"
URL="http://127.0.0.1:$PORT/"

open_app() {
  if [ -d "/Applications/Google Chrome.app" ]; then
    open -a "Google Chrome" "$URL"
  else
    open "$URL"
  fi
}

# If BrightPath is already running, only open the browser.
if curl -fsS "$URL" 2>/dev/null | grep -qi "brightpath"; then
  open_app
  exit 0
fi

# First run: create the Python environment and install Flask.
if [ ! -x ".venv/bin/python" ]; then
  echo "Setting up BrightPath for the first time..."
  python3 -m venv .venv || exit 1
  .venv/bin/pip install -q -r requirements.txt || exit 1
fi

# Open Chrome when the server is ready.
(
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    sleep 1
    if curl -fsS "$URL" 2>/dev/null | grep -qi "brightpath"; then
      open_app
      break
    fi
  done
) &

echo "Starting BrightPath at $URL"
echo "Keep this window open. Press Control-C to stop."
exec .venv/bin/python server.py
