#!/usr/bin/env python3
"""Put ODE Quest's online play (duels + class leaderboard) live on Supabase, in one go.

You need only a free Supabase account and a personal access token:
  1. Sign up at https://supabase.com ("Continue with GitHub" is fastest).
  2. Open https://supabase.com/dashboard/account/tokens, then "Generate new token" and copy it (sbp_...).
  3. Run:  python3 tools/golive.py        (it asks for the token; nothing is saved)
     or:   SUPABASE_ACCESS_TOKEN=sbp_... python3 tools/golive.py

What it does (Supabase Management API):
  creates the project "ode-quest" (or reuses it) -> waits until it is up -> runs supabase/schema.sql
  -> turns on anonymous sign-ins -> writes the URL + public anon key into js/net/config.js
  -> plays a real test duel against the live database -> (optional) git commit + push so the site updates.
Only the public anon key goes into the game. The access token and database password never do.
"""
import getpass, json, os, secrets, string, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API = 'https://api.supabase.com/v1'
NAME = os.environ.get('ODE_PROJECT_NAME', 'ode-quest')
REGION = os.environ.get('ODE_REGION', 'eu-west-2')  # London: closest Supabase region to Ghana
UA = 'ode-quest-golive/1.0'


def call(method, url, token=None, body=None, apikey=None, timeout=60):
    headers = {'User-Agent': UA, 'Accept': 'application/json'}
    if token: headers['Authorization'] = 'Bearer ' + token
    if apikey: headers['apikey'] = apikey
    data = None
    if body is not None:
        data = json.dumps(body).encode(); headers['Content-Type'] = 'application/json'
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            raw = r.read().decode() or 'null'
            return r.status, json.loads(raw) if raw.strip()[:1] in '[{"n0123456789-tf' else raw
    except urllib.error.HTTPError as e:
        raw = e.read().decode()
        try: return e.code, json.loads(raw)
        except ValueError: return e.code, raw


def must(res, what):
    status, body = res
    if status >= 300:
        sys.exit(f'\n✗ {what} failed (HTTP {status}): {body}')
    return body


def step(msg): print('•', msg, flush=True)


def main():
    token = os.environ.get('SUPABASE_ACCESS_TOKEN') or getpass.getpass('Supabase access token (sbp_..., input hidden): ').strip()
    if not token.startswith('sbp_'):
        sys.exit('That does not look like a personal access token (should start with sbp_). Get one at https://supabase.com/dashboard/account/tokens')
    mgmt = lambda m, p, b=None, **k: call(m, API + p, token, b, **k)

    projects = must(mgmt('GET', '/projects'), 'Listing projects (is the token right?)')
    proj = next((p for p in projects if p.get('name') == NAME), None)
    if proj:
        ref = proj.get('ref') or proj['id']
        step(f'Reusing existing project "{NAME}" ({ref})')
    else:
        st, orgs = mgmt('GET', '/organizations')
        if st == 403:
            sys.exit(f'This token may not create projects. In the Supabase dashboard click "New project", name it exactly "{NAME}" (free plan), then run this again: it will set that project up.')
        orgs = must((st, orgs), 'Listing organizations')
        if not orgs:
            sys.exit('Your Supabase account has no organization yet. Open https://supabase.com/dashboard once, create one (free), then run again.')
        org = orgs[0]
        pw = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(28))
        step(f'Creating project "{NAME}" in {REGION} (organization "{org.get("name")}")…')
        body = {'name': NAME, 'organization_id': org['id'], 'db_pass': pw, 'region': REGION}
        status, res = mgmt('POST', '/projects', body)
        if status >= 300 and 'organization_slug' in str(res):
            body.pop('organization_id'); body['organization_slug'] = org.get('slug') or org['id']
            status, res = mgmt('POST', '/projects', body)
        proj = must((status, res), 'Creating the project')
        ref = proj.get('ref') or proj['id']
        secret_dir = Path.home() / '.config' / 'ode-quest'; secret_dir.mkdir(parents=True, exist_ok=True)
        pwfile = secret_dir / f'{ref}-db-password.txt'
        pwfile.write_text(pw + '\n'); pwfile.chmod(0o600)
        step(f'Database password saved privately to {pwfile} (not needed for the game)')

    step('Waiting for the project to come up (first time takes 1–3 minutes)…')
    for i in range(120):
        st, p = mgmt('GET', f'/projects/{ref}')
        status = (p or {}).get('status') if isinstance(p, dict) else None
        if status == 'ACTIVE_HEALTHY': break
        if status in ('INACTIVE', 'PAUSED'):
            step('Project is paused, restoring it…'); mgmt('POST', f'/projects/{ref}/restore')
        time.sleep(5)
    else:
        sys.exit('The project did not become healthy in 10 minutes. Run this script again later; it will pick up where it stopped.')

    schema = (ROOT / 'supabase' / 'schema.sql').read_text()
    step('Installing the game database (supabase/schema.sql)…')
    for attempt in range(6):  # the database can lag a little behind "healthy"
        st, res = mgmt('POST', f'/projects/{ref}/database/query', {'query': schema}, timeout=120)
        if st < 300: break
        time.sleep(10)
    else:
        must((st, res), 'Running schema.sql')

    step('Turning on anonymous sign-ins (players need no email or password)…')
    must(mgmt('PATCH', f'/projects/{ref}/config/auth', {'external_anonymous_users_enabled': True}), 'Enabling anonymous sign-ins')

    keys = must(mgmt('GET', f'/projects/{ref}/api-keys'), 'Reading the API keys')
    anon = next((k['api_key'] for k in keys if k.get('name') == 'anon'), None) \
        or next((k['api_key'] for k in keys if k.get('type') == 'publishable'), None)
    if not anon or 'service_role' in json.dumps([k for k in keys if k.get('api_key') == anon]):
        sys.exit('Could not find the public anon key.')
    url = f'https://{ref}.supabase.co'

    cfg = ROOT / 'js' / 'net' / 'config.js'
    text = cfg.read_text()
    start = text.index('export const SUPABASE')
    cfg.write_text(text[:start] + f"export const SUPABASE = {{\n  url: '{url}',\n  key: '{anon}',\n}};\n")
    step(f'Wrote {url} + public anon key into js/net/config.js')

    step('Testing for real: two anonymous players play a duel on the live database…')
    smoke(url, anon)

    if '--no-push' not in sys.argv and (ROOT / '.git').exists():
        step('Publishing the update (git commit + push)…')
        subprocess.run(['git', '-C', str(ROOT), 'add', 'js/net/config.js'], check=True)
        subprocess.run(['git', '-C', str(ROOT), 'commit', '-m', 'Go live: connect online play to Supabase'], check=False)
        subprocess.run(['git', '-C', str(ROOT), 'push'], check=False)
    print('\n✓ ONLINE PLAY IS LIVE. Duels and the class leaderboard now work for everyone who opens the game.')


def smoke(url, anon):
    def signup():
        for i in range(5):
            st, s = call('POST', url + '/auth/v1/signup', body={}, apikey=anon)
            if st < 300: return s['access_token']
            time.sleep(6)  # auth config can take a few seconds to apply
        sys.exit(f'✗ Anonymous sign-in failed: {s}')

    def rpc(tok, fn, args):
        for i in range(5):
            st, r = call('POST', f'{url}/rest/v1/rpc/{fn}', tok, args, apikey=anon)
            if st == 404 and i < 4: time.sleep(6); continue  # schema cache reload
            if st >= 300: sys.exit(f'✗ {fn} failed (HTTP {st}): {r}')
            return r

    a, b = signup(), signup()
    rpc(a, 'save_player', {'p_name': 'Setup Test A', 'p_class': 'GOLIVE-TEST', 'p_xp': 0, 'p_stars': 0})
    rpc(b, 'save_player', {'p_name': 'Setup Test B', 'p_class': 'GOLIVE-TEST', 'p_xp': 0, 'p_stars': 0})
    d = rpc(a, 'create_duel', {'p_world': 'mix', 'p_rounds': 5})
    code = d['code']
    rpc(b, 'join_duel', {'p_code': code})
    rpc(a, 'submit_duel', {'p_code': code, 'p_score': 300, 'p_answered': 5, 'p_ms': 30000})
    rpc(b, 'submit_duel', {'p_code': code, 'p_score': 100, 'p_answered': 5, 'p_ms': 30000})
    final = rpc(a, 'duel_state', {'p_code': code})
    board = rpc(a, 'leaderboard', {'p_class': 'GOLIVE-TEST', 'p_limit': 10})
    print(f'  duel {code}: status={final.get("status")}, leaderboard rows={len(board) if isinstance(board, list) else board}')
    if final.get('status') != 'finished':
        sys.exit(f'✗ Test duel did not finish: {final}')


if __name__ == '__main__':
    main()
