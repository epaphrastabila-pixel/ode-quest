#!/usr/bin/env python3
"""Local stand-in for a Supabase project, for tests and offline development (no Docker/Postgres needed).
Implements exactly what the game uses: anonymous sign-up, refresh tokens, and the RPC functions of
supabase/schema.sql with the same rules and error messages. In-memory: restarting clears it.
Usage: tools/mocksupa.py PORT        (anon key: any non-empty string;  POST /__mock/expire invalidates all access tokens)"""
import json, random, sys, threading, time, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LOCK = threading.Lock()
TOKENS, REFRESH = {}, {}  # access token -> uid, refresh token -> uid
PLAYERS, DUELS = {}, {}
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


def new_session(uid):
    at, rt = 'at-' + uuid.uuid4().hex, 'rt-' + uuid.uuid4().hex
    TOKENS[at] = uid; REFRESH[rt] = uid
    return {'access_token': at, 'token_type': 'bearer', 'expires_in': 3600, 'expires_at': int(time.time()) + 3600, 'refresh_token': rt, 'user': {'id': uid, 'is_anonymous': True}}


class H(BaseHTTPRequestHandler):
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'apikey, authorization, content-type, x-client-info')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')

    def reply(self, status, obj):
        body = json.dumps(obj).encode()
        self.send_response(status); self.cors()
        self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(body))); self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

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
                for m in (TOKENS, REFRESH, PLAYERS, DUELS): m.clear()
                return self.reply(200, {'ok': True})
            if path == '/auth/v1/signup':
                return self.reply(200, new_session(str(uuid.uuid4())))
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
