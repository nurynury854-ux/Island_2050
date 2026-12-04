// The top bar of the game screen: year, progress, budget, approval.
import { formatMoney } from '../Bits.jsx';
import { TOTAL_TURNS, VOTE_OUT_THRESHOLD, termLabel, isElectionTurn, yearOfTurn } from '../../game/constants.js';
import { projectedIncome } from '../../game/engine.js';
import { useLang } from '../../i18n/LanguageContext.jsx';
import SoundToggle from '../SoundToggle.jsx';
import { Link } from 'react-router-dom';

export default function Hud({ game, onQuit, onHelp }) {
  const { t } = useLang();
  const income = projectedIncome(game);
  const approval = Math.round(game.stats.approval);
  const election = isElectionTurn(game.turn);
  const approvalDanger = approval < VOTE_OUT_THRESHOLD + 8;
  // The next term that ends with an election (if any are left)
  let nextElectionTurn = game.turn;
  while (nextElectionTurn < TOTAL_TURNS && !isElectionTurn(nextElectionTurn)) nextElectionTurn++;
  const nextElectionYear = nextElectionTurn < TOTAL_TURNS ? yearOfTurn(nextElectionTurn + 1) : null;

  return (
    <div className="hud">
      <div className="hud-island">
        <div className="hud-name">{game.islandName}</div>
        <div className="hud-term">
          {termLabel(game.turn)} · {t('Term {n}/{total}', { n: game.turn + 1, total: TOTAL_TURNS })}
        </div>
        <div className="hud-progress" aria-hidden="true">
          <div style={{ width: `${((game.turn + 1) / TOTAL_TURNS) * 100}%` }} />
        </div>
      </div>

      <div className="hud-stats" data-tour="hud">
      <div className="hud-stat">
        <span className="hud-label">{t('Budget')}</span>
        <span className={`hud-value ${game.budget < 0 ? 'neg' : ''}`}>💰 {formatMoney(game.budget)}</span>
        <span className={`hud-sub ${income < 0 ? 'neg' : ''}`}>
          {income >= 0 ? '+' : ''}
          {formatMoney(income)} {t('/ term')}
        </span>
      </div>

      <div className="hud-stat">
        <span className="hud-label">{t('Approval')}</span>
        <span className={`hud-value ${approvalDanger ? 'neg' : ''}`}>👍 {approval}%</span>
        <span className="hud-sub">
          {t('need {n}%', { n: VOTE_OUT_THRESHOLD })}
          {nextElectionYear && !election ? ` · ${t('next election {year}', { year: nextElectionYear })}` : ''}
        </span>
      </div>
      </div>

      {election && (
        <div className="hud-election" title={t('Your approval at the end of this term decides the election')}>
          {t('🗳 Election at the end of this term')}
        </div>
      )}

      <div className="hud-buttons">
        <SoundToggle className="btn btn-ghost btn-sm hud-sound" />
        <Link to="/island-3d" className="btn btn-ghost btn-sm" title={t('View in 3D')}>
          🧊 3D
        </Link>
        <button className="btn btn-ghost btn-sm" onClick={onHelp} disabled={game.phase !== 'planning'}>
          {t('? How to play')}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={onQuit}>
          {t('Save & exit')}
        </button>
      </div>
    </div>
  );
}
