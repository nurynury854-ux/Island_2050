// ─────────────────────────────────────────────────────────────
//  The game screen. It shows the island, the stats, and the
//  policy cards, plus whichever pop-up belongs to the current phase:
//    'chapter'  → story screen
//    'planning' → pick policies (no pop-up)
//    'event'    → event pop-up
//    'report'   → term report pop-up
//    'ended'    → go to the results page
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import { hasSeenTutorial, markTutorialSeen } from '../game/storage.js';
import Tutorial from '../components/play/Tutorial.jsx';
import { Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useGame } from '../game/GameContext.jsx';
import { POLICIES, POLICY_BY_ID, FIRST_TERM_POLICIES } from '../game/policies.js';
import { canEnact, islandFeatures } from '../game/engine.js';
import { MAX_POLICIES_PER_TURN, STAT_INFO, termLabel } from '../game/constants.js';
import IslandMap from '../components/IslandMap.jsx';
import Hud from '../components/play/Hud.jsx';
import SidePanel from '../components/play/SidePanel.jsx';
import PolicyCard from '../components/play/PolicyCard.jsx';
import ChapterOverlay from '../components/play/ChapterOverlay.jsx';
import EventModal from '../components/play/EventModal.jsx';
import ReportModal from '../components/play/ReportModal.jsx';
import { formatMoney } from '../components/Bits.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';
import { useSoundOn } from '../components/SoundToggle.jsx';
import { overallScore } from '../game/sdgs.js';
import { builtSound, cardSound, choiceSound, eventSound, passSound, setMusicMood, startMusic } from '../audio/sound.js';
import './Play.css';

export default function Play() {
  const { game, closeChapter, enactPolicies, resolveEvent, nextTurn } = useGame();
  const navigate = useNavigate();
  // The tutorial opens by itself the first time someone plays (and from the HUD's "How to play").
  const [tutorialOpen, setTutorialOpen] = useState(() => !hasSeenTutorial());

  useGameSounds(game);

  if (!game) return <Navigate to="/play/setup" replace />;
  if (game.phase === 'ended') return <Navigate to="/play/results" replace />;

  function chooseResponse(i) {
    choiceSound();
    resolveEvent(i);
  }

  return (
    <div className="play">
      <Hud game={game} onQuit={() => navigate('/')} onHelp={() => setTutorialOpen(true)} />

      <div className="play-body">
        <div className="play-main">
          <div className="map-card" data-tour="map">
            <IslandMap stats={game.stats} features={islandFeatures(game)} fit="slice" />
            <div className="map-year">{termLabel(game.turn)}</div>
          </div>

          {/* key={game.turn} gives the tray a fresh, empty selection every term */}
          <PolicyTray key={game.turn} game={game} onEnact={enactPolicies} />
        </div>

        <SidePanel game={game} />
      </div>

      <AnimatePresence>
        {game.phase === 'chapter' && <ChapterOverlay key="chapter" game={game} onClose={closeChapter} />}
        {game.phase === 'event' && <EventModal key="event" game={game} onChoose={chooseResponse} />}
        {game.phase === 'report' && <ReportModal key="report" game={game} onContinue={nextTurn} />}
      </AnimatePresence>

      {tutorialOpen && game.phase === 'planning' && (
        <Tutorial
          onClose={() => {
            markTutorialSeen();
            setTutorialOpen(false);
          }}
        />
      )}
    </div>
  );
}

/** Background music while this page is open, and a sound when an event appears or a project is finished. */
function useGameSounds(game) {
  const soundOn = useSoundOn();
  const playing = Boolean(game) && game.phase !== 'ended';

  // Runs again when the sound button is pressed: stops the music, or starts it.
  useEffect(() => {
    if (playing && soundOn) return startMusic();
  }, [playing, soundOn]);

  // The music turns darker when the island is doing badly.
  const score = game ? overallScore(game.stats) : 50;
  useEffect(() => setMusicMood(score), [score]);

  // Only when the phase changes while playing, not when a saved game opens in the middle of an event.
  const phase = game?.phase;
  const lastPhase = useRef(phase);
  useEffect(() => {
    if (phase === lastPhase.current) return;
    lastPhase.current = phase;
    if (phase === 'event') {
      // Bad news = the event itself costs you something
      const isBad = Object.entries(game.pendingEvent.base).some(([key, value]) => STAT_INFO[key].goodWhenHigh ? value < 0 : value > 0);
      eventSound(isBad);
    }
    // At an election, the election has its own sound.
    if (phase === 'report' && game.report.completed.length > 0 && !game.report.election) builtSound();
  }, [phase, game]);
}

function PolicyTray({ game, onEnact }) {
  const { t } = useLang();
  const [selected, setSelected] = useState([]);
  const [category, setCategory] = useState('All');
  // The first term starts with a short list, so a new player isn't facing 17 cards at once.
  const [showAll, setShowAll] = useState(game.turn > 0);
  const available = POLICIES.filter((p) => !game.policies[p.id]);
  const categories = ['All', ...new Set(available.map((p) => p.category))];
  // Cards you could afford at the start of the term come first; locked ones go to the end.
  // (Sorted by the start-of-term state so cards don't jump around while you select.)
  const shown = available
    .filter((p) => (showAll ? category === 'All' || p.category === category : FIRST_TERM_POLICIES.includes(p.id)))
    .map((p) => ({ policy: p, check: canEnact(game, p.id, selected), openAtStart: canEnact(game, p.id, []).ok }))
    .sort((a, b) => Number(b.openAtStart) - Number(a.openAtStart));
  const totalCost = selected.reduce((sum, id) => sum + POLICY_BY_ID[id].cost, 0);
  const planning = game.phase === 'planning';

  function toggle(id) {
    cardSound(!selected.includes(id));
    setSelected((sel) => (sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]));
  }

  return (
    <section className="tray">
      <div className="tray-head">
        <h2>{t('Pick up to {n} policies', { n: MAX_POLICIES_PER_TURN })}</h2>
        {!showAll && (
          <button className="btn btn-ghost btn-sm" onClick={() => setShowAll(true)}>
            {t('Show all {n}', { n: available.length })}
          </button>
        )}
      </div>

      {available.length === 0 ? (
        <div className="card tray-empty">
          {t('🎉 You’ve enacted every policy in the game! Keep ending terms to reach 2050.')}
        </div>
      ) : (
        <>
          {showAll && (
          <div className="filter-row tray-filters" role="tablist" aria-label={t('Filter policies by category')}>
            {categories.map((c) => (
              <button key={c} role="tab" aria-selected={c === category} className={c === category ? 'active' : ''} onClick={() => setCategory(c)}>
                {t(c)}
                <span className="filter-count">
                  {c === 'All' ? available.length : available.filter((p) => p.category === c).length}
                </span>
              </button>
            ))}
          </div>
          )}
          <div className="policy-grid">
            {shown.map(({ policy, check }, i) => (
              <PolicyCard
                tourId={i === 0 ? 'policy-card' : undefined}
                key={policy.id}
                policy={policy}
                selected={selected.includes(policy.id)}
                disabledReason={check.ok ? null : check.reason}
                onToggle={() => toggle(policy.id)}
              />
            ))}
          </div>
        </>
      )}

      <div className="end-bar" data-tour="endbar">
        <div className="end-bar-info">
          {!planning ? (
            <span>{t('The term is ending…')}</span>
          ) : selected.length === 0 ? (
            <span>{t('👆 Click a policy card to choose it')}</span>
          ) : (
            <>
          <span>
            {t('Selected')}{' '}
            <b>
              {selected.length}/{MAX_POLICIES_PER_TURN}
            </b>
          </span>
          <span>
            {t('Cost')} <b>{formatMoney(totalCost)}</b>
          </span>
          <span>
            {t('Left after')} <b className={game.budget - totalCost < 50 ? 'warn' : ''}>{formatMoney(game.budget - totalCost)}</b>
          </span>
            </>
          )}
        </div>
        {/* Only bright once something is picked, so "skip" never looks like the thing to click */}
        <button
          className={`btn ${selected.length === 0 ? 'btn-ghost' : 'btn-primary btn-lg'}`}
          disabled={!planning}
          onClick={() => {
            passSound();
            onEnact(selected);
          }}
        >
          {t(selected.length === 0 ? 'Skip this term' : 'Pass & end term →')}
        </button>
      </div>
    </section>
  );
}
