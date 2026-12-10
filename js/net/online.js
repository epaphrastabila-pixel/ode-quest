// Online features on top of the Supabase client: settings, player profile, leaderboard and duels.
import { SUPABASE } from './config.js';
import { createClient, OnlineError } from './supa.js';
import { store } from '../engine/store.js';
import { courses } from '../content/index.js';

const LS = typeof localStorage !== 'undefined' ? localStorage : null;
const CFG_KEY = 'odequest.online', PROFILE_KEY = 'odequest.profile';
const read = (k, d) => { try { return JSON.parse(LS?.getItem(k) || 'null') ?? d; } catch { return d; } };

export { OnlineError };

export function getConfig() {
  const o = read(CFG_KEY, {});
  return { url: (o.url || SUPABASE.url || '').trim(), key: (o.key || SUPABASE.key || '').trim(), fromFile: !o.url && !!SUPABASE.url };
}
export function setConfig({ url, key }) {
  url = (url || '').trim().replace(/\/+$/, ''); key = (key || '').trim();
  if (url && !/^https?:\/\/[^\s/]+/.test(url)) throw new OnlineError('The Project URL should look like https://abcdxyz.supabase.co');
  if (url && /service_role|sb_secret_/.test(key)) throw new OnlineError('That is a SECRET key. Use the anon / publishable key instead: secret keys must never go in an app.');
  LS?.setItem(CFG_KEY, JSON.stringify({ url, key }));
  client = null;
}
export const isConfigured = () => { const c = getConfig(); return !!(c.url && c.key); };

export const getProfile = () => read(PROFILE_KEY, { name: '', cls: '' });
export function setProfile({ name, cls }) {
  name = (name || '').trim().slice(0, 24); cls = (cls || '').trim().toUpperCase().slice(0, 24);
  if (!name) throw new OnlineError('Please enter a name');
  LS?.setItem(PROFILE_KEY, JSON.stringify({ name, cls }));
  return { name, cls };
}

let client = null;
function api() {
  if (!client) { const c = getConfig(); client = createClient({ url: c.url, key: c.key }); }
  return client;
}

const totalStars = () => Object.values(store.get().levels).reduce((s, l) => s + (l.stars || 0), 0);

// push my XP/stars (safe to call often; errors are swallowed unless `loud`)
export async function syncPlayer({ loud = false } = {}) {
  const p = getProfile();
  if (!isConfigured() || !p.name) { if (loud) throw new OnlineError(!p.name ? 'Please enter a name' : 'Online play is not set up yet.'); return false; }
  try { await api().rpc('save_player', { p_name: p.name, p_class: p.cls, p_xp: store.get().xp, p_stars: totalStars() }); return true; }
  catch (e) { if (loud) throw e; return false; }
}
export const leaderboard = (cls = getProfile().cls, limit = 50) => api().rpc('leaderboard', { p_class: cls || '', p_limit: limit });
export const createDuel = (world, rounds = 5) => api().rpc('create_duel', { p_world: world, p_rounds: rounds });
export const joinDuel = (code) => api().rpc('join_duel', { p_code: code });
export const duelState = (code) => api().rpc('duel_state', { p_code: code });
export const submitDuel = (code, { score, answered, ms }) => api().rpc('submit_duel', { p_code: code, p_score: score, p_answered: answered, p_ms: Math.round(ms) });

// ---------- deterministic question set: both players get the same questions in the same order ----------
export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const DUEL_TYPES = new Set(['mcq', 'input', 'gen']);
// "whole course" duel id: 'mix' for MATH 251 (kept for old duels), 'mix-<course>' for the others (≤ 16 chars for the server)
export const mixId = (c) => (c.id === 'math251' ? 'mix' : `mix-${c.id}`);
// boss questions are self-contained (no "problem" context needed), so duels draw from them
export function duelPool(worldId) {
  const mixOf = courses.find((c) => mixId(c) === worldId);
  const worlds = mixOf ? mixOf.worlds.filter((w) => !w.comingSoon) : courses.flatMap((c) => c.worlds).filter((w) => w.id === worldId);
  return worlds.flatMap((w) => w.levels.filter((l) => l.type === 'boss').flatMap((l) => l.steps.filter((s) => DUEL_TYPES.has(s.type) && (s.type !== 'gen' || ['mcq', 'input'].includes(s.make(rng(7)).type))).map((s) => ({ ...s, world: w }))));
}
export function duelQuestions(worldId, seed, rounds) {
  const pool = duelPool(worldId), rand = rng(seed);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  // generated questions use the same seeded rng, so both players still get identical questions
  return pool.slice(0, Math.min(rounds, pool.length)).map((s) => (s.type === 'gen' ? { ...s.make(rand), world: s.world, generated: true } : s));
}
// 100 for a right answer + up to 50 speed bonus
export const DUEL_TIME = 60;
export const pointsFor = (ok, secondsUsed) => (ok ? 100 + Math.round(50 * Math.max(0, 1 - secondsUsed / DUEL_TIME)) : 0);
export function winner(d) {
  const h = d.host, g = d.guest; if (!g) return null;
  if (h.score !== g.score) return h.score > g.score ? 'host' : 'guest';
  if (h.ms !== g.ms) return h.ms < g.ms ? 'host' : 'guest';
  return 'draw';
}
