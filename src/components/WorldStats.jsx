// ─────────────────────────────────────────────────────────────
//  WorldStats: "What other leaders chose" on the Hall of Islands.
//  Counts come from fetchWorldStats() in game/online.js.
// ─────────────────────────────────────────────────────────────

import { motion } from 'framer-motion';
import { fetchWorldStats, pct } from '../game/online.js';
import { useRemote } from '../game/useRemote.js';
import { POLICIES } from '../game/policies.js';
import { EVENTS } from '../game/events.js';
import { ENDINGS } from '../game/story.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import './WorldStats.css';

/** A bar that grows to `share` (0–1) the first time it scrolls into view. */
export function ShareBar({ share, color = 'var(--ocean-500)', delay = 0 }) {
  return (
    <div className="share-bar">
      <motion.div
        className="share-bar-fill"
        style={{ background: color }}
        initial={{ width: 0 }}
        whileInView={{ width: `${Math.max(share * 100, share > 0 ? 1.5 : 0)}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

// A few headline numbers. Each one is a share of all finished games.
const HEADLINES = [
  { icon: '⚛️', text: 'of leaders restarted nuclear power', count: (s) => s.policies.nuclear ?? 0 },
  { icon: '🏭', text: 'of leaders phased out coal', count: (s) => s.policies.coalPhaseOut ?? 0 },
  { icon: '💸', text: 'of leaders introduced a carbon tax', count: (s) => s.policies.carbonTax ?? 0 },
  { icon: '🗳️', text: 'of leaders were voted out', count: (s) => s.endings.votedOut ?? 0 },
];

export default function WorldStats() {
  const { t } = useLang();
  const { status, data: stats, retry } = useRemote(fetchWorldStats);

  if (status === 'error') {
    return (
      <section className="card world-stats hall-offline">
        <p>{t('📡 The “what other leaders chose” stats need an internet connection.')}</p>
        <button className="btn btn-ghost btn-sm" onClick={retry}>
          {t('Try again')}
        </button>
      </section>
    );
  }
  if (!stats) return <p className="muted hall-loading">{t('Counting everyone’s choices…')}</p>;
  if (stats.total === 0) return null;

  // Every policy passed and every event answered counts as one decision.
  const sum = (obj) => Object.values(obj).reduce((a, b) => a + b, 0);
  const decisions = sum(stats.policies) + Object.values(stats.choices).reduce((a, c) => a + c.total, 0);

  const policyRows = POLICIES.map((p) => ({ policy: p, n: stats.policies[p.id] ?? 0 })).sort((a, b) => b.n - a.n);
  // Only real decisions are stored, so every event listed here had something to choose.
  const eventRows = EVENTS.map((e) => ({ event: e, data: stats.choices[e.id] })).filter(({ data }) => data);

  return (
    <section className="world-stats">
      <header className="ws-head">
        <span className="kicker">{t('What other leaders chose')}</span>
        <h2>
          {t(stats.total === 1 ? '{n} island, {d} decisions' : '{n} islands, {d} decisions', {
            n: stats.total.toLocaleString(),
            d: decisions.toLocaleString(),
          })}
        </h2>
        <p className="muted">{t('Every finished game is counted (the most recent 1,000). Did you lead like everyone else?')}</p>
      </header>

      <div className="ws-headlines">
        {HEADLINES.map((h) => (
          <div key={h.text} className="card ws-headline">
            <span className="ws-headline-icon">{h.icon}</span>
            <b>{pct(h.count(stats), stats.total)}</b>
            <span>{t(h.text)}</span>
          </div>
        ))}
      </div>

      {/* ── Endings ── */}
      <div className="card">
        <h3>{t('How islands ended')}</h3>
        <div className="ws-endings-bar">
          {ENDINGS.filter((e) => stats.endings[e.id]).map((e, i) => (
            <motion.div
              key={e.id}
              title={`${t(e.title)}: ${pct(stats.endings[e.id], stats.total)}`}
              style={{ background: e.color, flexGrow: stats.endings[e.id] }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
            />
          ))}
        </div>
        <ul className="ws-legend">
          {ENDINGS.map((e) => (
            <li key={e.id}>
              <span className="ws-dot" style={{ background: e.color }} />
              {e.icon} {t(e.title)} <b>{pct(stats.endings[e.id] ?? 0, stats.total)}</b>
            </li>
          ))}
        </ul>
      </div>

      <div className="ws-columns">
        {/* ── Policies ── */}
        <div className="card">
          <h3>{t('Most popular policies')}</h3>
          <p className="muted small">{t('Share of islands that passed each one.')}</p>
          <ul className="ws-bars">
            {policyRows.map(({ policy, n }, i) => (
              <li key={policy.id}>
                <span className="ws-bar-label">
                  {policy.icon} {t(policy.name)}
                </span>
                <ShareBar share={n / stats.total} delay={i * 0.03} />
                <b className="ws-bar-pct">{pct(n, stats.total)}</b>
              </li>
            ))}
          </ul>
        </div>

        {/* ── Events ── */}
        <div className="card">
          <h3>{t('When disaster struck')}</h3>
          <p className="muted small">{t('What leaders did each time an event hit.')}</p>
          <div className="ws-events">
            {eventRows.map(({ event, data }) => {
              const options = Object.entries(data.options).sort((a, b) => b[1] - a[1]);
              return (
                <div key={event.id} className="ws-event">
                  <div className="ws-event-title">
                    {event.icon} <b>{t(event.name)}</b>
                    <span className="muted small">{t(data.total === 1 ? '{n} time' : '{n} times', { n: data.total })}</span>
                  </div>
                  {options.map(([label, n], i) => (
                    <div key={label} className="ws-option">
                      <span>{t(label)}</span>
                      <ShareBar share={n / data.total} color={i === 0 ? 'var(--leaf-500)' : 'var(--sand-300)'} />
                      <b className="ws-bar-pct">{pct(n, data.total)}</b>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
