// ─────────────────────────────────────────────────────────────
//  TRANSLATION CHECK: lists English text that has no Chinese yet.
//
//  Run:  npm run i18n-check
//
//  Where the English comes from:
//    1. every t('…') in the components (read from the source files)
//    2. the game's data files (policies, story, SDGs, citizens…)
//    3. 400 bot games, recording every event text the engine
//       actually produces (event text depends on the game state)
//  If nothing is listed, every piece of text has a translation.
// ─────────────────────────────────────────────────────────────

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import * as E from '../src/game/engine.js';
import { POLICIES } from '../src/game/policies.js';
import { CHAPTERS, ENDINGS } from '../src/game/story.js';
import { SDGS } from '../src/game/sdgs.js';
import { CITIZENS, SHORT_NAMES } from '../src/game/citizens.js';
import { SCENES } from '../src/game/scenes.js';
import { EVENTS } from '../src/game/events.js';
import { CREATOR, WHY, ENGINE } from '../src/components/road/route.js';
import { DIFFICULTIES, STAT_INFO } from '../src/game/constants.js';
import { hasTranslation } from '../src/i18n/translate.js';

const found = new Map(); // English text → where it was found
// Words that appear inside t( … ) only as comparisons, never on screen.
const IGNORE = new Set(['done', 'all']);
const add = (text, where) => {
  if (typeof text === 'string' && /[A-Za-z]{2}/.test(text) && !IGNORE.has(text) && !found.has(text)) found.set(text, where);
};

// ── 1. t('…') in the source files ─────────────────────────────
// Collects the quoted strings directly inside t( … ), e.g. t(cond ? 'A' : 'B') gives A and B.
function scanCalls(source, file) {
  const re = /(?<![\w.])t\(/g;
  let m;
  while ((m = re.exec(source))) {
    let i = m.index + 2;
    let parens = 1;
    let braces = 0;
    while (i < source.length && parens > 0) {
      const ch = source[i];
      if (ch === "'" || ch === '"' || ch === '`') {
        let j = i + 1;
        while (j < source.length && source[j] !== ch) j += source[j] === '\\' ? 2 : 1;
        if (parens === 1 && braces === 0 && ch !== '`') add(source.slice(i + 1, j).replace(/\\'/g, "'"), file);
        i = j + 1;
        continue;
      }
      if (ch === '(') parens++;
      else if (ch === ')') parens--;
      else if (ch === '{') braces++;
      else if (ch === '}') braces--;
      i++;
    }
  }
  // Lists of text kept at the top of a component (nav links, steps…) are passed to t() later.
  for (const line of source.split('\n')) {
    for (const prop of line.matchAll(/\b(label|title|text|kicker|caption):\s*'((?:[^'\\]|\\.)*)'/g)) add(prop[2], file);
    const tuple = line.match(/^\s*\['[^']+', '((?:[^'\\]|\\.)*)'\],?$/); // ['React', 'builds the …']
    if (tuple) add(tuple[1], file);
  }
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    // The presentation slides are given in English, so they are not translated.
    else if (/\.jsx$/.test(name) && !path.includes('presentation') && !name.startsWith('Present')) {
      scanCalls(readFileSync(path, 'utf8'), path);
    }
  }
}
walk('src');

// ── 2. Data files ────────────────────────────────────────────
for (const p of POLICIES) {
  [p.name, p.category, p.description, p.requires?.reason, p.learn.summary, p.learn.realWorld, p.learn.tradeoff].forEach((x) =>
    add(x, `policy ${p.id}`),
  );
  for (const r of p.reactions ?? []) add(r.text, `policy ${p.id}`);
}
for (const c of Object.values(CHAPTERS)) {
  [c.kicker, c.title, ...(c.lines ?? []), ...(c.good ?? []), ...(c.mixed ?? []), ...(c.bad ?? [])].forEach((x) => add(x, 'story'));
}
for (const e of ENDINGS) [e.title, e.text].forEach((x) => add(x, 'ending'));
[CREATOR, ...WHY, ENGINE].forEach((x) => add(x, 'road trip'));
for (const s of SDGS) [s.short, s.name, s.measuredBy, s.why, ...s.parts.map((p) => p.label)].forEach((x) => add(x, 'sdgs'));
for (const c of Object.values(CITIZENS)) [c.name, c.role, c.cares].forEach((x) => add(x, 'citizens'));
for (const s of SCENES) [s.label, s.caption].forEach((x) => add(x, 'scenes'));
for (const e of EVENTS) add(e.name, 'events');
for (const d of Object.values(DIFFICULTIES)) [d.label, d.blurb].forEach((x) => add(x, 'difficulty'));
for (const s of Object.values(STAT_INFO)) add(s.label, 'stats');
for (const r of ['Already enacted', 'Not enough budget', 'Max 2 policies per term']) add(r, 'engine');
// Text passed to t() through a variable (filter tabs, citizen moods, short names).
for (const w of ['All', 'happy', 'neutral', 'angry', ...Object.values(SHORT_NAMES)]) add(w, 'components');

// ── 3. Event text, as the engine really produces it ───────────
function botTurn(s) {
  const ids = [...POLICIES].sort(() => Math.random() - 0.5).map((p) => p.id);
  const picks = [];
  for (const id of ids) if (E.canEnact(s, id, picks).ok) picks.push(id);
  return picks.slice(0, Math.random() < 0.3 ? 0 : 2);
}
for (let game = 0; game < 400; game++) {
  const difficulty = ['relaxed', 'standard', 'hard'][game % 3];
  let s = E.createGame({ difficulty });
  while (s.phase !== 'ended') {
    if (s.phase === 'chapter') s = E.closeChapter(s);
    s = E.enactPolicies(s, botTurn(s));
    const ev = s.pendingEvent;
    add(ev.title, `event ${ev.id}`);
    add(ev.description, `event ${ev.id}`);
    add(ev.citizen?.text, `event ${ev.id}`);
    for (const c of ev.choices) [c.label, c.hint, c.reaction?.text].forEach((x) => add(x, `event ${ev.id}`));
    s = E.resolveEvent(s, Math.floor(Math.random() * ev.choices.length));
    s = E.nextTurn(s);
  }
}

// ── Report ───────────────────────────────────────────────────
const missing = [...found].filter(([text]) => !hasTranslation(text));
if (missing.length === 0) {
  console.log(`✔ All ${found.size} English texts have a Chinese translation.`);
} else {
  for (const [text, where] of missing) console.log(`${where}\n  ${JSON.stringify(text)}`);
  console.log(`\n✘ ${missing.length} of ${found.size} texts have no Chinese yet.`);
  process.exitCode = 1;
}
