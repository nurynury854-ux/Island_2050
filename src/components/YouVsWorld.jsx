// ─────────────────────────────────────────────────────────────
//  YouVsWorld: the report card section that compares your game
//  with every other player's (world rank, rarest decision, …).
// ─────────────────────────────────────────────────────────────

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { summarizeRun, isRealChoice } from '../game/engine.js';
import { submitRun, fetchRank, fetchWorldStats, pct } from '../game/online.js';
import { useRemote } from '../game/useRemote.js';
import { POLICY_BY_ID } from '../game/policies.js';
import { EVENTS } from '../game/events.js';
import { ENDING_BY_ID } from '../game/story.js';
import { ShareBar } from './WorldStats.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';
import './WorldStats.css';

const EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));

export default function YouVsWorld({ game }) {
  const { t } = useLang();
  const run = useMemo(() => summarizeRun(game), [game]);

  // Wait until this game is in the database, so the numbers include it.
  const world = useRemote(async () => {
    await submitRun(run);
    const [rank, stats] = await Promise.all([fetchRank(run.overall), fetchWorldStats()]);
    return { rank, stats };
  }, [run.id]);

  return (
    <section className="card you-vs-world">
      <span className="kicker">{t('You vs. the world')}</span>
      <h2>{t('How your island compares')}</h2>
      {world.status === 'error' ? (
        <p className="muted">{t('📡 Connect to the internet to compare your island with every other player’s.')}</p>
      ) : !world.data ? (
        <p className="muted">{t('Comparing {island} with islands from around the world…', { island: game.islandName })}</p>
      ) : (
        <Comparison run={run} timeline={game.timeline} demo={run.demo} {...world.data} />
      )}
    </section>
  );
}

function Comparison({ run, timeline, demo, rank, stats }) {
  const { t, lang } = useLang();
  const ending = ENDING_BY_ID[run.ending];
  const endingShare = (stats.endings[run.ending] ?? 0) / stats.total;

  // Each of your event choices, and how many OTHER leaders facing the same event chose the same.
  // Your own game is already in the counts (unless it's the demo island), so it's taken out again.
  // Events with only one possible answer ("Celebrate") aren't interesting, so they're left out.
  const yourCount = (eventId, choice) =>
    demo ? 0 : timeline.filter((t) => isRealChoice(t) && t.event.id === eventId && t.event.choice === choice).length;
  const yourTotal = (eventId) => (demo ? 0 : timeline.filter((t) => isRealChoice(t) && t.event.id === eventId).length);
  const choices = timeline
    .filter((t) => isRealChoice(t) && stats.choices[t.event.id])
    .map((t) => {
      const data = stats.choices[t.event.id];
      const others = data.total - yourTotal(t.event.id);
      const same = (data.options[t.event.choice] ?? 0) - yourCount(t.event.id, t.event.choice);
      return { ...t, share: others > 0 ? same / others : null };
    });

  // Your rarest decision: a policy few passed, or an answer few gave.
  const candidates = [
    ...run.policies.map((id) => ({
      share: (stats.policies[id] ?? 0) / stats.total,
      text: t('of leaders passed {policy}: your rarest call', { policy: `${POLICY_BY_ID[id].icon} ${t(POLICY_BY_ID[id].name)}` }),
    })),
    ...choices.filter((c) => c.share !== null).map((c) => ({
      share: c.share,
      text: t('of leaders chose “{choice}” in the {event}: your rarest call', {
        choice: t(c.event.choice),
        event: lang === 'en' ? (EVENT_BY_ID[c.event.id]?.name.toLowerCase() ?? 'event') : t(EVENT_BY_ID[c.event.id]?.name ?? 'event'),
      }),
    })),
  ];
  const rarest = candidates.sort((a, b) => a.share - b.share)[0];

  if (stats.total <= 1 && !demo) {
    return (
      <p>
        🏆 <b>{t('{island} is the very first island on the global leaderboard.', { island: run.islandName })}</b>{t(' ')}
        {t('Every player after you will be compared with you.')}
      </p>
    );
  }

  const topPercent = Math.max(1, Math.ceil((rank.rank / rank.total) * 100));

  return (
    <>
      <div className="yvw-tiles">
        <div className="yvw-tile">
          <span className="yvw-big">
            #{rank.rank} <small>{t('of {total}', { total: rank.total.toLocaleString() })}</small>
          </span>
          <span>
            {t(demo ? 'where this demo island would rank' : 'on the global leaderboard')}
            {rank.total >= 10 && ` · ${t('top {n}%', { n: topPercent })}`}
          </span>
        </div>
        <div className="yvw-tile">
          <span className="yvw-big">{pct(stats.endings[run.ending] ?? 0, stats.total)}</span>
          <span>
            {t(endingShare < 0.2 ? 'of leaders reached {ending}: a rare ending' : 'of leaders reached {ending}', {
              ending: `${ending.icon} ${t(ending.title)}`,
            })}
          </span>
        </div>
        {rarest && (
          <div className="yvw-tile">
            <span className="yvw-big">{pct(rarest.share, 1)}</span>
            <span>{rarest.text}</span>
          </div>
        )}
      </div>

      {choices.length > 0 && (
        <>
          <h3>{t('Your answers to each event')}</h3>
          <ul className="yvw-list">
            {choices.map((c) => (
              <li key={c.turn}>
                <span className="muted">
                  {c.event.icon} {t(EVENT_BY_ID[c.event.id]?.name ?? c.event.title)}
                </span>
                <span>{t(c.event.choice)}</span>
                {c.share === null ? (
                  <span className="yvw-first">{t('You’re the first leader to face this')}</span>
                ) : (
                  <>
                    <ShareBar share={c.share} color={c.share >= 0.5 ? 'var(--leaf-500)' : 'var(--sun-400)'} />
                    <span className="yvw-same">
                      <b>{pct(c.share, 1)}</b> {t('of others agreed')}
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="muted yvw-note">
        {t('Based on {n} finished islands.', { n: stats.total.toLocaleString() })}{t(' ')}
        <Link to="/hall">{t('See the full leaderboard and stats →')}</Link>
      </p>
    </>
  );
}
