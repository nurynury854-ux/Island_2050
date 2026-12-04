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
import './WorldStats.css';

const EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));

export default function YouVsWorld({ game }) {
  const run = useMemo(() => summarizeRun(game), [game]);

  // Wait until this game is in the database, so the numbers include it.
  const world = useRemote(async () => {
    await submitRun(run);
    const [rank, stats] = await Promise.all([fetchRank(run.overall), fetchWorldStats()]);
    return { rank, stats };
  }, [run.id]);

  return (
    <section className="card you-vs-world">
      <span className="kicker">You vs. the world</span>
      <h2>How your island compares</h2>
      {world.status === 'error' ? (
        <p className="muted">📡 Connect to the internet to compare your island with every other player’s.</p>
      ) : !world.data ? (
        <p className="muted">Comparing {game.islandName} with islands from around the world…</p>
      ) : (
        <Comparison run={run} timeline={game.timeline} demo={run.demo} {...world.data} />
      )}
    </section>
  );
}

function Comparison({ run, timeline, demo, rank, stats }) {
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
      text: `passed ${POLICY_BY_ID[id].icon} ${POLICY_BY_ID[id].name}`,
    })),
    ...choices.filter((c) => c.share !== null).map((c) => ({
      share: c.share,
      text: `chose “${c.event.choice}” in the ${EVENT_BY_ID[c.event.id]?.name.toLowerCase() ?? 'event'}`,
    })),
  ];
  const rarest = candidates.sort((a, b) => a.share - b.share)[0];

  if (stats.total <= 1 && !demo) {
    return (
      <p>
        🏆 <b>{run.islandName} is the very first island on the global leaderboard.</b> Every player after you will be
        compared with you.
      </p>
    );
  }

  const topPercent = Math.max(1, Math.ceil((rank.rank / rank.total) * 100));

  return (
    <>
      <div className="yvw-tiles">
        <div className="yvw-tile">
          <span className="yvw-big">
            #{rank.rank} <small>of {rank.total.toLocaleString()}</small>
          </span>
          <span>
            {demo ? 'where this demo island would rank' : 'on the global leaderboard'}
            {rank.total >= 10 && ` · top ${topPercent}%`}
          </span>
        </div>
        <div className="yvw-tile">
          <span className="yvw-big">{pct(stats.endings[run.ending] ?? 0, stats.total)}</span>
          <span>
            {endingShare < 0.2 ? 'Only ' : ''}of leaders reached {ending.icon} {ending.title}
          </span>
        </div>
        {rarest && (
          <div className="yvw-tile">
            <span className="yvw-big">{pct(rarest.share, 1)}</span>
            <span>of leaders {rarest.text}: your rarest call</span>
          </div>
        )}
      </div>

      {choices.length > 0 && (
        <>
          <h3>Your answers to each event</h3>
          <ul className="yvw-list">
            {choices.map((c) => (
              <li key={c.turn}>
                <span className="muted">
                  {c.event.icon} {EVENT_BY_ID[c.event.id]?.name ?? c.event.title}
                </span>
                <span>{c.event.choice}</span>
                {c.share === null ? (
                  <span className="yvw-first">You’re the first leader to face this</span>
                ) : (
                  <>
                    <ShareBar share={c.share} color={c.share >= 0.5 ? 'var(--leaf-500)' : 'var(--sun-400)'} />
                    <span className="yvw-same">
                      <b>{pct(c.share, 1)}</b> of others agreed
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="muted yvw-note">
        Based on {stats.total.toLocaleString()} finished islands. <Link to="/hall">See the full leaderboard and stats →</Link>
      </p>
    </>
  );
}
