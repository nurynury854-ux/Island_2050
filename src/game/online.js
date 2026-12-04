// ─────────────────────────────────────────────────────────────
//  ONLINE: the global leaderboard and "what other players chose".
//
//  Finished games are sent to a Supabase database (a hosted
//  PostgreSQL database with a ready-made web API). This is the
//  only file that talks to it. Everything else asks this file.
//
//  Is it safe to have the key in the code? Yes: this "publishable"
//  key is meant to be public (it ends up in every visitor's
//  browser anyway). The database itself decides what the key is
//  allowed to do, using row-level security rules:
//    ✔ add a finished game        ✔ read the leaderboard
//    ✘ change or delete any game  ✘ fake an impossible score
//  The table is called island2050_runs. In the Supabase dashboard,
//  setting a row's "hidden" column to true removes it from the
//  public leaderboard (e.g. a rude island name).
//
//  If the internet or the database is down, every function here
//  fails quietly and the game keeps working offline.
// ─────────────────────────────────────────────────────────────

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://hrycilqhpriplqtimoqm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Ughho8RUcYg0itNKsZHDHw_xlxAIv_T';
const TABLE = 'island2050_runs';

// No logins in this game, so the client doesn't need to remember a session.
const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// ── Which browser am I? ──────────────────────────────────────
// A random id made once per browser. It's added to every game this browser sends,
// so the leaderboard can say "You" next to your own islands. It identifies nobody.

const BROWSER_KEY = 'island2050.browserId';
const SENT_KEY = 'island2050.sent';

function browserId() {
  try {
    let id = localStorage.getItem(BROWSER_KEY);
    if (!id) {
      id = Math.random().toString(36).slice(2, 10);
      localStorage.setItem(BROWSER_KEY, id);
    }
    return id;
  } catch {
    return 'anon';
  }
}

const clientId = (run) => `${browserId()}-${run.id}`;
export const isMine = (row) => row.clientId.startsWith(`${browserId()}-`);

function sentIds() {
  try {
    return JSON.parse(localStorage.getItem(SENT_KEY)) ?? [];
  } catch {
    return [];
  }
}
function markSent(id) {
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify([id, ...sentIds()].slice(0, 100)));
  } catch {
    /* storage unavailable: ignore */
  }
}

// ── Sending a finished game ──────────────────────────────────

// Each game is sent at most once. Pages that need to wait for it (the report card
// shows your world rank) call submitRun again and get the same promise back.
const sending = new Map();

/** Sends a finished game to the global leaderboard. Resolves to true if it's there. */
export function submitRun(run) {
  if (run.demo) return Promise.resolve(false);
  if (sending.has(run.id)) return sending.get(run.id);

  const promise = (async () => {
    if (sentIds().includes(run.id)) return true;
    try {
      const { error } = await db.from(TABLE).insert({
        client_id: clientId(run),
        island_name: run.islandName.slice(0, 24),
        difficulty: run.difficulty,
        ending: run.ending,
        overall: run.overall,
        year_reached: run.yearReached,
        sdg: run.sdg,
        policies: run.policyYears ?? {},
        choices: run.choices ?? [],
      });
      // 23505 = "already exists": it was sent before, which is fine.
      if (error && error.code !== '23505') throw error;
      markSent(run.id);
      return true;
    } catch (err) {
      console.warn('Could not send the game to the global leaderboard:', err.message ?? err);
      sending.delete(run.id); // try again next time
      return false;
    }
  })();

  sending.set(run.id, promise);
  return promise;
}

// ── Reading ──────────────────────────────────────────────────

// Database column names → the names the rest of the code uses.
const fromRow = (r) => ({
  clientId: r.client_id,
  islandName: r.island_name,
  difficulty: r.difficulty,
  ending: r.ending,
  overall: r.overall,
  yearReached: r.year_reached,
  finishedAt: r.created_at,
});

/** The best islands from every player. difficulty: 'all' | 'relaxed' | 'standard' | 'hard' */
export async function fetchLeaderboard({ difficulty = 'all', limit = 50 } = {}) {
  let query = db
    .from(TABLE)
    .select('client_id, island_name, difficulty, ending, overall, year_reached, created_at')
    .order('overall', { ascending: false })
    .order('created_at', { ascending: true }) // a tie goes to whoever got there first
    .limit(limit);
  if (difficulty !== 'all') query = query.eq('difficulty', difficulty);
  const { data, error } = await query;
  if (error) throw error;
  return data.map(fromRow);
}

/** Where a score ranks among all islands: { rank, total }. */
export async function fetchRank(overall) {
  const count = (q) => q.then(({ count, error }) => (error ? Promise.reject(error) : count));
  const [better, total] = await Promise.all([
    count(db.from(TABLE).select('id', { count: 'exact', head: true }).gt('overall', overall)),
    count(db.from(TABLE).select('id', { count: 'exact', head: true })),
  ]);
  return { rank: better + 1, total };
}

/**
 * Counts what players chose, from the most recent 1000 games (the most the database
 * sends in one go, plenty for this). The database stores, JavaScript counts.
 *
 * Returns {
 *   total:    number of games counted
 *   endings:  { greenHaven: 12, … }
 *   policies: { carbonTax: 40, … }        how many games passed each policy
 *   choices:  { drought: { total: 9, options: { 'Cut water to the chip fabs': 4, … } }, … }
 * }
 */
export async function fetchWorldStats() {
  const { data, error } = await db
    .from(TABLE)
    .select('ending, policies, choices')
    .order('created_at', { ascending: false })
    .limit(1000);
  if (error) throw error;

  const stats = { total: data.length, endings: {}, policies: {}, choices: {} };
  const add = (obj, key) => (obj[key] = (obj[key] ?? 0) + 1);

  for (const row of data) {
    add(stats.endings, row.ending);
    for (const id of Object.keys(row.policies)) add(stats.policies, id);
    for (const { event, choice } of row.choices) {
      stats.choices[event] ??= { total: 0, options: {} };
      stats.choices[event].total++;
      add(stats.choices[event].options, choice);
    }
  }
  return stats;
}

/** 0.234 → "23%" (with "<1%" instead of a misleading "0%"). */
export function pct(part, whole) {
  if (!whole) return '–';
  const p = (part / whole) * 100;
  return p > 0 && p < 1 ? '<1%' : `${Math.round(p)}%`;
}
