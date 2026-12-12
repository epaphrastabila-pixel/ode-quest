#!/usr/bin/env bash
# Start ODE Quest locally and open it in the browser.
cd "$(dirname "$0")"
PORT=8251
if ! curl -s -o /dev/null "http://127.0.0.1:$PORT/index.html"; then
  python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
  sleep 1
fi
xdg-open "http://localhost:$PORT/" >/dev/null 2>&1 &
echo "ODE Quest is running at http://localhost:$PORT/  (use localhost: email links from Supabase return there)"
