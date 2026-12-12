#!/usr/bin/env python3
"""Local stand-in for a Supabase project, for tests and offline development (no Docker/Postgres needed).
Implements exactly what the game uses: anonymous sign-up, email + password accounts (sign-up, sign-in, recovery links,
user updates, logout), refresh tokens, and the RPC functions of supabase/schema.sql and supabase/accounts.sql with the
same rules and error messages. POST /__mock/confirm {"on": true} makes sign-ups wait for email confirmation;
GET /__mock/last_link returns the tokens of the last recovery email. In-memory: restarting clears it.
Usage: tools/mocksupa.py PORT        (anon key: any non-empty string;  POST /__mock/expire invalidates all access tokens)"""
import json, random, sys, threading, time, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LOCK = threading.Lock()
TOKENS, REFRESH = {}, {}  # access token -> uid, refresh token -> uid
PLAYERS, DUELS = {}, {}
USERS, ANON, PROGRESS, MAIL = {}, set(), {}, {}  # email -> {uid,pw,meta,confirmed}; anonymous uids; uid -> json; last link
CONF = {'confirm': False}
ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'


class Fail(Exception):
    def __init__(self, msg, status=400): super().__init__(msg); self.status = status


def clamp(v, lo, hi): return max(lo, min(hi, int(v or 0)))


def duel_json(code, uid):
    d = DUELS[code]; h = PLAYERS[d['host']]; g = PLAYERS.get(d['guest']) if d['guest'] else None
    return {'code': code, 'world': d['world'], 'seed': d['seed'], 'rounds': d['rounds'], 'status': d['status'],
            'you': 'host' if d['host'] == uid else 'guest',
            'host': {'name': h['name'], 'score': d['host_score'], 'answered': d['host_answered'], 'ms': d['host_ms']},
            'guest': None if not g else {'name': g['name'], 'score': d['guest_score'], 'answered': d['guest_answered'], 'ms': d['guest_ms']}}


def need_player(uid):
    if uid not in PLAYERS: raise Fail('Save your name first')


def rpc(fn, a, uid):
    if uid is None: raise Fail('Not signed in', 401)
    if fn in ('load_progress', 'save_progress', 'claim_player') and uid in ANON: raise Fail('Sign in to use your cloud save')
    if fn == 'load_progress': return PROGRESS.get(uid)
    if fn == 'save_progress':
        d = a.get('p_data')
        if not isinstance(d, dict): raise Fail('Progress must be an object')
        if len(json.dumps(d)) > 1000000: raise Fail('Progress is too large')
        PROGRESS[uid] = d; return {'ok': True}
    if fn == 'claim_player':
        old = a.get('p_old')
        if not old or old == uid or old not in ANON or old not in PLAYERS: return {'ok': True, 'claimed': False}
        o = PLAYERS.pop(old)
        if uid in PLAYERS:
            n = PLAYERS[uid]; n.update(xp=max(n['xp'], o['xp']), stars=max(n['stars'], o['stars']), duels_played=n['duels_played'] + o['duels_played'], duels_won=n['duels_won'] + o['duels_won'])
        else: PLAYERS[uid] = o
        for d in DUELS.values():
            if d['host'] == old: d['host'] = uid
            if d['guest'] == old: d['guest'] = uid
        return {'ok': True, 'claimed': True}
    if fn == 'save_player':
        nm = (a.get('p_name') or '').strip()[:24]
        if not nm: raise Fail('Please enter a name')
        p = PLAYERS.setdefault(uid, {'duels_played': 0, 'duels_won': 0})
        p.update(name=nm, class_code=(a.get('p_class') or '').strip().upper()[:24], xp=clamp(a.get('p_xp'), 0, 1000000),
                 stars=clamp(a.get('p_stars'), 0, 10000), updated=time.time())
        return {'ok': True}
    if fn == 'leaderboard':
        cls = (a.get('p_class') or '').strip().upper()
        rows = [dict(name=p['name'], xp=p['xp'], stars=p['stars'], duels_won=p['duels_won'], duels_played=p['duels_played'], me=(i == uid), _u=p['updated'])
                for i, p in PLAYERS.items() if not cls or p['class_code'] == cls]
        rows.sort(key=lambda r: (-r['xp'], -r['stars'], r['_u']))
        for r in rows: r.pop('_u')
        return rows[:clamp(a.get('p_limit') or 50, 1, 100)]
    if fn == 'create_duel':
        need_player(uid)
        for k in [k for k, d in DUELS.items() if d['created'] < time.time() - 86400]: del DUELS[k]
        while True:
            c = ''.join(random.choice(ABC) for _ in range(5))
            if c not in DUELS: break
        DUELS[c] = dict(host=uid, guest=None, world=(a.get('p_world') or 'w1')[:16], seed=random.randint(1, 2147483646),
                        rounds=clamp(a.get('p_rounds') or 5, 3, 10), status='waiting', host_score=0, guest_score=0,
                        host_answered=0, guest_answered=0, host_ms=0, guest_ms=0, created=time.time())
        return duel_json(c, uid)
    cc = (a.get('p_code') or '').strip().upper()
    if fn == 'join_duel':
        need_player(uid)
        d = DUELS.get(cc)
        if not d: raise Fail('No duel with that code')
        if uid in (d['host'], d['guest']): return duel_json(cc, uid)
        if d['guest']: raise Fail('That duel is already full')
        if d['created'] < time.time() - 3600: raise Fail('That duel code has expired')
        d.update(guest=uid, status='active')
        return duel_json(cc, uid)
    if fn == 'duel_state':
        d = DUELS.get(cc)
        if not d or uid not in (d['host'], d['guest']): raise Fail('You are not in this duel')
        return duel_json(cc, uid)
    if fn == 'submit_duel':
        d = DUELS.get(cc)
        if not d: raise Fail('No duel with that code')
        if uid not in (d['host'], d['guest']): raise Fail('You are not in this duel')
        if d['status'] == 'waiting': raise Fail('Waiting for an opponent')
        if d['status'] == 'finished': return duel_json(cc, uid)
        n = clamp(a.get('p_answered'), 0, d['rounds'])
        s = clamp(a.get('p_score'), 0, min(d['rounds'] * 150, n * 150))
        side = 'host' if d['host'] == uid else 'guest'
        if n >= d[side + '_answered']:
            d.update({side + '_score': s, side + '_answered': n, side + '_ms': clamp(a.get('p_ms'), 0, 86400000)})
        if d['host_answered'] == d['rounds'] and d['guest_answered'] == d['rounds']:
            d['status'] = 'finished'
            for u in (d['host'], d['guest']): PLAYERS[u]['duels_played'] += 1
            hs, gs, hm, gm = d['host_score'], d['guest_score'], d['host_ms'], d['guest_ms']
            if hs > gs or (hs == gs and hm < gm): PLAYERS[d['host']]['duels_won'] += 1
            elif gs > hs or (hs == gs and gm < hm): PLAYERS[d['guest']]['duels_won'] += 1
        return duel_json(cc, uid)
    raise Fail(f'Could not find the function public.{fn} in the schema cache', 404)


def user_json(uid):
    for em, u in USERS.items():
        if u['uid'] == uid: return {'id': uid, 'email': em, 'is_anonymous': False, 'user_metadata': u['meta']}
    return {'id': uid, 'email': '', 'is_anonymous': True, 'user_metadata': {}}


def new_session(uid):
    at, rt = 'at-' + uuid.uuid4().hex, 'rt-' + uuid.uuid4().hex
    TOKENS[at] = uid; REFRESH[rt] = uid
    return {'access_token': at, 'token_type': 'bearer', 'expires_in': 3600, 'expires_at': int(time.time()) + 3600, 'refresh_token': rt, 'user': user_json(uid)}


class H(BaseHTTPRequestHandler):
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'apikey, authorization, content-type, x-client-info')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS')

    def reply(self, status, obj):
        body = json.dumps(obj).encode()
        self.send_response(status); self.cors()
        self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(body))); self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

    def uid_from_auth(self):
        auth = self.headers.get('Authorization', '')
        return TOKENS.get(auth[7:]) if auth.startswith('Bearer ') else None

    def do_GET(self):
        path = self.path.split('?')[0]
        with LOCK:
            if path == '/__mock/last_link': return self.reply(200, MAIL.get('last') or {})
            if path == '/auth/v1/user':
                uid = self.uid_from_auth()
                if not uid: return self.reply(401, {'message': 'invalid JWT'})
                return self.reply(200, user_json(uid))
        self.reply(404, {'message': 'not found'})

    def do_PUT(self):
        body = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or b'{}')
        with LOCK:
            if self.path.split('?')[0] == '/auth/v1/user':
                uid = self.uid_from_auth()
                if not uid: return self.reply(401, {'message': 'invalid JWT'})
                for em, u in USERS.items():
                    if u['uid'] == uid:
                        if 'password' in body:
                            if len(body['password'] or '') < 6: return self.reply(422, {'code': 'weak_password', 'msg': 'Password should be at least 6 characters.'})
                            u['pw'] = body['password']
                        if isinstance(body.get('data'), dict): u['meta'].update(body['data'])
                        return self.reply(200, user_json(uid))
                return self.reply(422, {'msg': 'Anonymous users cannot change a password'})
        self.reply(404, {'message': 'not found'})

    def do_POST(self):
        try:
            body = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or b'{}')
        except Exception:
            return self.reply(400, {'message': 'bad json'})
        if not self.headers.get('apikey'):
            return self.reply(401, {'message': 'No API key found in request'})
        path = self.path.split('?')[0]
        with LOCK:
            if path == '/__mock/expire':
                TOKENS.clear(); return self.reply(200, {'ok': True})
            if path == '/__mock/reset':
                for m in (TOKENS, REFRESH, PLAYERS, DUELS, USERS, ANON, PROGRESS, MAIL): m.clear()
                CONF['confirm'] = False
                return self.reply(200, {'ok': True})
            if path == '/__mock/confirm':
                CONF['confirm'] = bool(body.get('on')); return self.reply(200, {'ok': True})
            if path == '/auth/v1/signup':
                em = (body.get('email') or '').strip().lower()
                if not em:
                    uid = str(uuid.uuid4()); ANON.add(uid); return self.reply(200, new_session(uid))
                if '@' not in em: return self.reply(400, {'code': 'validation_failed', 'msg': 'Unable to validate email address: invalid format'})
                if len(body.get('password') or '') < 6: return self.reply(422, {'code': 'weak_password', 'msg': 'Password should be at least 6 characters.'})
                if em in USERS:
                    if CONF['confirm']: return self.reply(200, {'id': str(uuid.uuid4()), 'email': em})  # Supabase hides existing accounts
                    return self.reply(422, {'code': 'user_already_exists', 'msg': 'User already registered'})
                USERS[em] = {'uid': str(uuid.uuid4()), 'pw': body.get('password'), 'meta': dict(body.get('data') or {}), 'confirmed': not CONF['confirm']}
                if CONF['confirm']: return self.reply(200, user_json(USERS[em]['uid']))
                return self.reply(200, new_session(USERS[em]['uid']))
            if path == '/auth/v1/recover':
                em = (body.get('email') or '').strip().lower()
                if em in USERS:
                    s = new_session(USERS[em]['uid']); MAIL['last'] = {'access_token': s['access_token'], 'refresh_token': s['refresh_token'], 'expires_in': 3600, 'type': 'recovery'}
                return self.reply(200, {})  # same answer whether or not the account exists
            if path == '/auth/v1/logout':
                uid = self.uid_from_auth()
                for k in [k for k, v in TOKENS.items() if v == uid]: TOKENS.pop(k)
                for k in [k for k, v in REFRESH.items() if v == uid]: REFRESH.pop(k)
                self.send_response(204); self.cors(); self.end_headers(); return
            if path == '/auth/v1/token' and 'grant_type=password' in self.path:
                em = (body.get('email') or '').strip().lower(); u = USERS.get(em)
                if not u or u['pw'] != body.get('password'): return self.reply(400, {'error': 'invalid_grant', 'error_code': 'invalid_credentials', 'error_description': 'Invalid login credentials'})
                if not u['confirmed']: return self.reply(400, {'error': 'invalid_grant', 'error_code': 'email_not_confirmed', 'error_description': 'Email not confirmed'})
                return self.reply(200, new_session(u['uid']))
            if path == '/auth/v1/token':
                uid = REFRESH.pop(body.get('refresh_token'), None)
                if not uid: return self.reply(400, {'error': 'invalid_grant', 'error_description': 'Invalid Refresh Token: Refresh Token Not Found'})
                return self.reply(200, new_session(uid))
            if path.startswith('/rest/v1/rpc/'):
                auth = self.headers.get('Authorization', '')
                uid = TOKENS.get(auth[7:]) if auth.startswith('Bearer ') else None
                if auth.startswith('Bearer at-') and uid is None:
                    return self.reply(401, {'code': 'PGRST301', 'message': 'JWT expired'})
                try:
                    return self.reply(200, rpc(path[len('/rest/v1/rpc/'):], body, uid))
                except Fail as e:
                    return self.reply(e.status, {'code': 'P0001', 'message': str(e)})
        self.reply(404, {'message': 'not found'})

    def log_message(self, *a): pass


if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), H).serve_forever()
