import { useState } from 'react';
import { Link } from 'react-router-dom';
import { loadRuns, clearRuns } from '../game/storage.js';
import { fetchLeaderboard, isMine } from '../game/online.js';
import { useRemote } from '../game/useRemote.js';
import { ENDING_BY_ID } from '../game/story.js';
import { DIFFICULTIES } from '../game/constants.js';
import WorldStats from '../components/WorldStats.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';
import './Content.css';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Hall() {
  const { t } = useLang();
  const [view, setView] = useState('global'); // 'global' = every player · 'local' = this browser

  return (
    <div className="content-page">
      <header className="container page-header">
        <span className="kicker">{t('Hall of Islands')}</span>
        <h1>{t('Islands that came before')}</h1>
        <p>{t('Every island finished by every player, ranked by its 2050 SDG score. Can you make the top 10?')}</p>
        <div className="filter-row" role="tablist" aria-label={t('Whose islands to show')}>
          <button role="tab" aria-selected={view === 'global'} className={view === 'global' ? 'active' : ''} onClick={() => setView('global')}>
            🌐 {t('All players')}
          </button>
          <button role="tab" aria-selected={view === 'local'} className={view === 'local' ? 'active' : ''} onClick={() => setView('local')}>
            💻 {t('This browser')}
          </button>
        </div>
      </header>

      <div className="container hall">
        {view === 'global' ? <GlobalBoard /> : <LocalBoard />}
        <WorldStats />
      </div>
    </div>
  );
}

// ── Every player (from the online database) ──────────────────

function GlobalBoard() {
  const { t } = useLang();
  const [difficulty, setDifficulty] = useState('all');
  const board = useRemote(() => fetchLeaderboard({ difficulty }), [difficulty]);

  return (
    <div className="card hall-table-wrap">
      <div className="hall-board-head">
        <h2>{t('Top 50 islands')}</h2>
        <div className="filter-row hall-filters" role="tablist" aria-label={t('Filter by difficulty')}>
          {['all', ...Object.keys(DIFFICULTIES)].map((d) => (
            <button key={d} role="tab" aria-selected={d === difficulty} className={d === difficulty ? 'active' : ''} onClick={() => setDifficulty(d)}>
              {t(d === 'all' ? 'All difficulties' : DIFFICULTIES[d].label)}
            </button>
          ))}
        </div>
      </div>

      {board.status === 'error' ? (
        <div className="hall-offline">
          <p>{t('📡 Couldn’t reach the global leaderboard. Are you online?')}</p>
          <button className="btn btn-ghost btn-sm" onClick={board.retry}>
            {t('Try again')}
          </button>
        </div>
      ) : board.data === null ? (
        <p className="muted hall-loading">{t('Loading islands from around the world…')}</p>
      ) : board.data.length === 0 ? (
        <EmptyHall text={t('No islands on this board yet. Yours could be the first.')} />
      ) : (
        <RunTable runs={board.data} showYou faded={board.status === 'loading'} />
      )}
    </div>
  );
}

// ── This browser only (localStorage, works offline) ──────────

function LocalBoard() {
  const { t } = useLang();
  const [runs, setRuns] = useState(loadRuns);
  const sorted = [...runs].sort((a, b) => b.overall - a.overall);

  if (sorted.length === 0) return <EmptyHall text={t('Finish a game and it will show up here.')} card />;

  return (
    <div className="card hall-table-wrap">
      <div className="hall-board-head">
        <h2>{t('Your islands')}</h2>
      </div>
      <RunTable runs={sorted} />
      <button
        className="btn btn-ghost btn-sm hall-clear"
        onClick={() => {
          if (confirm(t('Delete all saved results from this browser? (Islands already on the global leaderboard stay there.)'))) {
            clearRuns();
            setRuns([]);
          }
        }}
      >
        {t('Clear history')}
      </button>
    </div>
  );
}

// ── Shared pieces ────────────────────────────────────────────

function RunTable({ runs, showYou = false, faded = false }) {
  const { t, lang } = useLang();
  return (
    <table className="hall-table" style={{ opacity: faded ? 0.5 : 1 }}>
      <thead>
        <tr>
          <th>#</th>
          <th>{t('Island')}</th>
          <th>{t('Ending')}</th>
          <th>{t('Score')}</th>
          <th>{t('Difficulty')}</th>
          <th>{t('Played')}</th>
        </tr>
      </thead>
      <tbody>
        {runs.map((r, i) => {
          const ending = ENDING_BY_ID[r.ending];
          const mine = showYou && isMine(r);
          return (
            <tr key={r.clientId ?? r.id} className={mine ? 'hall-mine' : ''}>
              <td className="hall-rank">{MEDALS[i] ?? i + 1}</td>
              <td>
                {/* Our own bot runs get a translated name; players' island names are shown as typed. */}
                <b>{r.islandName === 'Bot test run' ? t('Bot test run') : r.islandName}</b>
                {mine && <span className="hall-you">{t('You')}</span>}
                {r.yearReached < 2050 && <span className="muted small"> {t('(until {year})', { year: r.yearReached })}</span>}
              </td>
              <td>
                <span className="ending-pill" style={{ background: ending?.color }}>
                  {ending?.icon} {t(ending?.title)}
                </span>
              </td>
              <td className="hall-score">{r.overall}</td>
              <td>{t(DIFFICULTIES[r.difficulty]?.label)}</td>
              <td className="muted small">{r.finishedAt ? new Date(r.finishedAt).toLocaleDateString(lang === 'zh' ? 'zh-TW' : undefined) : '–'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function EmptyHall({ text, card = false }) {
  const { t } = useLang();
  return (
    <div className={`hall-empty ${card ? 'card' : ''}`}>
      <div className="hall-empty-icon">🏝️</div>
      <h2>{t('No islands yet')}</h2>
      <p className="muted">{text}</p>
      <Link to="/play/setup" className="btn btn-primary">
        {t('Start your first term')}
      </Link>
    </div>
  );
}
