#!/usr/bin/env bash
# Plays every level in headless Firefox and prints the report. Usage: tools/selftest.sh
cd "$(dirname "$0")/.."
REPORT="$(mktemp)"; PROF="$(mktemp -d "$HOME/snap/firefox/common/odeq-st-XXXX")"
python3 tools/devserver.py 8252 "$REPORT" & SRV=$!
python3 tools/mocksupa.py 8253 & MOCK=$!
printf 'user_pref("webgl.force-enabled", true);\nuser_pref("webgl.disabled", false);\n' > "$PROF/user.js"
sleep 1
timeout 900 firefox --headless --no-remote --profile "$PROF" "http://127.0.0.1:8252/index.html?selftest&static&mock=http://127.0.0.1:8253${ONLY:+&only=$ONLY}" >/dev/null 2>&1 & FF=$!
for i in $(seq 1 890); do [ -s "$REPORT" ] && break; sleep 1; done
kill $FF $SRV $MOCK 2>/dev/null; wait 2>/dev/null; rm -rf -- "$PROF"
python3 - "$REPORT" <<'PY'
import json, sys
try: d = json.load(open(sys.argv[1]))
except Exception: print('SELFTEST: no report (did Firefox start?)'); sys.exit(2)
for r in d['rows']:
    print(('OK ' if not r['log'] and r['stars'] else 'BAD'), r['id'].ljust(9), '★' * r['stars'], *r['log'])
print('SELFTEST', 'PASS' if d['pass'] else 'FAIL', f"| {len(d['rows'])} levels | {d['cards']} flashcards | JS errors: {d['errors'] or 'none'}")
sys.exit(0 if d['pass'] else 1)
PY
