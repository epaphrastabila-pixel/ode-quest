// End-to-end test of the online layer against tools/mocksupa.py (a local stand-in for Supabase that
// mirrors supabase/schema.sql): sign-in, profiles, leaderboard, a full duel between two players,
// error messages, token expiry/refresh, and the anti-cheat clamps.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createClient } from '../js/net/supa.js';
import { duelQuestions, duelPool, winner, pointsFor, rng } from '../js/net/online.js';
import { course } from '../js/content/index.js';

const PORT = 8291, URL = `http://127.0.0.1:${PORT}`;
let srv;
const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const player = () => createClient({ url: URL, key: 'test-anon-key', storage: mem() });
const post = (p) => fetch(URL + p, { method: 'POST', headers: { apikey: 'x' }, body: '{}' });

before(async () => {
  srv = spawn('python3', ['tools/mocksupa.py', String(PORT)], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { await post('/__mock/reset'); return; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  throw new Error('mock server did not start');
});
after(() => srv?.kill());

test('a full duel between two classmates', async () => {
  const kofi = player(), ama = player();
  await kofi.rpc('save_player', { p_name: 'Kofi', p_class: 'math251-b', p_xp: 120, p_stars: 9 });
  await ama.rpc('save_player', { p_name: 'Ama', p_class: 'MATH251-B', p_xp: 300, p_stars: 20 });
  const d = await kofi.rpc('create_duel', { p_world: 'w8', p_rounds: 5 });
  assert.match(d.code, /^[A-HJKMNP-Z2-9]{5}$/);
  assert.equal(d.status, 'waiting'); assert.equal(d.you, 'host'); assert.equal(d.guest, null);
  await assert.rejects(kofi.rpc('submit_duel', { p_code: d.code, p_score: 100, p_answered: 1, p_ms: 1 }), /Waiting for an opponent/);
  const j = await ama.rpc('join_duel', { p_code: d.code.toLowerCase() });
  assert.equal(j.status, 'active'); assert.equal(j.you, 'guest'); assert.equal(j.host.name, 'Kofi');
  assert.equal(j.seed, d.seed);
  // same seed → same questions for both players
  assert.deepEqual(duelQuestions(d.world, d.seed, 5).map((q) => q.q), duelQuestions(j.world, j.seed, 5).map((q) => q.q));
  // a third player cannot join or peek
  const kwame = player(); await kwame.rpc('save_player', { p_name: 'Kwame', p_class: '', p_xp: 0, p_stars: 0 });
  await assert.rejects(kwame.rpc('join_duel', { p_code: d.code }), /already full/);
  await assert.rejects(kwame.rpc('duel_state', { p_code: d.code }), /not in this duel/);
  // progress, including an impossible score that must be clamped
  let s = await kofi.rpc('submit_duel', { p_code: d.code, p_score: 99999, p_answered: 1, p_ms: 9000 });
  assert.equal(s.host.score, 150);
  s = await kofi.rpc('submit_duel', { p_code: d.code, p_score: 520, p_answered: 5, p_ms: 61000 });
  assert.equal(s.status, 'active');
  s = await kofi.rpc('submit_duel', { p_code: d.code, p_score: 0, p_answered: 2, p_ms: 0 }); // cannot go backwards
  assert.equal(s.host.answered, 5); assert.equal(s.host.score, 520);
  s = await ama.rpc('submit_duel', { p_code: d.code, p_score: 520, p_answered: 5, p_ms: 48000 });
  assert.equal(s.status, 'finished');
  assert.equal(winner(s), 'guest', 'equal points: the faster player wins');
  const board = await kofi.rpc('leaderboard', { p_class: 'math251-b', p_limit: 50 });
  assert.deepEqual(board.map((r) => r.name), ['Ama', 'Kofi']);
  assert.equal(board[1].me, true); assert.equal(board[0].duels_won, 1); assert.equal(board[1].duels_played, 1);
  assert.equal((await kofi.rpc('leaderboard', { p_class: '', p_limit: 50 })).length, 3);
});

test('friendly errors and expired tokens', async () => {
  const p = player();
  await assert.rejects(p.rpc('create_duel', { p_world: 'w1', p_rounds: 5 }), /Save your name first/);
  await assert.rejects(p.rpc('save_player', { p_name: '   ', p_class: '', p_xp: 0, p_stars: 0 }), /enter a name/);
  await p.rpc('save_player', { p_name: 'Esi', p_class: '', p_xp: 5, p_stars: 1 });
  await assert.rejects(p.rpc('join_duel', { p_code: 'ZZZZZ' }), /No duel with that code/);
  await assert.rejects(p.rpc('no_such_fn', {}), /database is not set up/);
  const id = p.userId;
  await post('/__mock/expire'); // every access token is now rejected with "JWT expired"
  const b = await p.rpc('leaderboard', { p_class: '', p_limit: 5 });
  assert.ok(b.some((r) => r.me && r.name === 'Esi'), 'same player after the token refresh');
  assert.equal(p.userId, id);
  await assert.rejects(createClient({ url: 'http://127.0.0.1:1', key: 'k', storage: mem() }).rpc('leaderboard', {}), /No connection/);
  assert.throws(() => createClient({ url: '', key: '' }), /not set up/);
});

test('duel question pools, scoring and winner rules', () => {
  for (const w of course.worlds) assert.ok(duelPool(w.id).length >= 5, `${w.id} needs ≥ 5 duel questions`);
  assert.equal(new Set(duelQuestions('mix', 42, 10).map((q) => q.q)).size, 10);
  assert.notDeepEqual(duelQuestions('mix', 1, 5).map((q) => q.q), duelQuestions('mix', 2, 5).map((q) => q.q));
  const r = rng(7); for (let i = 0; i < 1000; i++) { const x = r(); assert.ok(x >= 0 && x < 1); }
  assert.equal(pointsFor(true, 0), 150); assert.equal(pointsFor(true, 60), 100); assert.equal(pointsFor(false, 1), 0);
  assert.equal(winner({ host: { score: 300, ms: 9 }, guest: { score: 250, ms: 1 } }), 'host');
  assert.equal(winner({ host: { score: 300, ms: 9 }, guest: { score: 300, ms: 9 } }), 'draw');
  assert.equal(winner({ host: { score: 0, ms: 0 }, guest: null }), null);
});
