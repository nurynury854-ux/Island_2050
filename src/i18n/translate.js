// ─────────────────────────────────────────────────────────────
//  TRANSLATION: English ↔ Traditional Chinese (繁體中文).
//
//  The English text itself is the key ("gettext" style):
//
//    translate('zh', 'Start a game')            → '開始遊戲'
//    translate('zh', 'Term {n}', { n: 3 })      → '第 3 屆任期'
//
//  Why English as the key? The game's data files (policies,
//  events, story) stay in plain English, saved games keep
//  working, and text that comes back from the online database
//  translates too. If a translation is missing, the English is
//  shown, so nothing ever breaks. `npm run i18n-check` lists
//  the English text that has no translation yet.
//
//  Placeholders: "{name}" in a key is filled from `vars`. Keys
//  with placeholders also work in reverse for text the game made
//  earlier, e.g. "Typhoon Kalo makes landfall" matches the key
//  "Typhoon {name} makes landfall".
// ─────────────────────────────────────────────────────────────

import ZH_UI from './zh-ui.js';
import ZH_GAME from './zh-game.js';

export const LANGUAGES = ['en', 'zh'];

const ZH = { ...ZH_GAME, ...ZH_UI };

// Keys with {placeholders}, turned into patterns that can recognize finished text
// (like the typhoon's name inside an event title). Only keys with enough fixed words take
// part, so a short key like "of {total}" can't swallow some other sentence by accident.
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fixedLength = (en) => en.replace(/\{\w+\}/g, '').length;
const TEMPLATES = Object.entries(ZH)
  .filter(([en]) => /\{\w+\}/.test(en) && fixedLength(en) >= 12)
  .map(([en, zh]) => ({
    names: [...en.matchAll(/\{(\w+)\}/g)].map((m) => m[1]),
    pattern: new RegExp(`^${en.split(/\{\w+\}/).map(escapeRegex).join('(.*?)')}$`, 's'),
    zh,
  }));

/** Puts vars into "{name}" placeholders. */
function fill(text, vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (whole, name) => (name in vars ? String(vars[name]) : whole));
}

const cache = new Map(); // finished text → its translation (or null if there is none)
const reported = new Set();

/** Finds the Chinese for an English text, or null. */
function lookup(text) {
  if (cache.has(text)) return cache.get(text);
  let found = ZH[text] ?? ZH[text.trim()] ?? null;
  if (found === null) {
    for (const t of TEMPLATES) {
      const m = text.match(t.pattern);
      if (!m) continue;
      // The pieces that filled the placeholders are translated too (if they can be).
      const vars = Object.fromEntries(t.names.map((name, i) => [name, m[i + 1] && (lookup(m[i + 1]) ?? m[i + 1].trim())]));
      found = fill(t.zh, vars);
      break;
    }
  }
  cache.set(text, found);
  return found;
}

export function translate(lang, text, vars) {
  if (typeof text !== 'string' || text === '') return text;
  if (lang !== 'zh') return fill(text, vars);

  const zh = lookup(text);
  if (zh === null) {
    // While developing, say which text is missing (once each). Visitors just see the English.
    if (import.meta.env?.DEV && !reported.has(text)) {
      reported.add(text);
      console.warn('[i18n] no Chinese for:', text);
    }
    return fill(text, vars);
  }
  // Translated vars (e.g. a policy name inside a sentence) are passed in already translated.
  return fill(zh, vars);
}

/** All keys, for the i18n-check script. */
export const ZH_KEYS = new Set(Object.keys(ZH));
export const hasTranslation = (text) => lookup(text) !== null;
