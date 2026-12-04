// ─────────────────────────────────────────────────────────────
//  THE REPLAY: a short timelapse of the player's island, shown
//  before the 2050 report card.
//
//  The game saves a snapshot of the stats at the end of every
//  term (game.history), and every project remembers when it was
//  started and finished (game.policies). So for each year we can
//  redraw the island exactly as it was, then step through them.
//
//  The island has layoutId="results-island", like the map on the
//  Results page. When the replay closes, Framer Motion sees the
//  same id appear somewhere else and glides the island there.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import IslandMap from './IslandMap.jsx';
import { Meter } from './Bits.jsx';
import { islandFeaturesAt } from '../game/engine.js';
import { ENDING_BY_ID } from '../game/story.js';
import { TOTAL_TURNS } from '../game/constants.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { oceanBed, termNote, endingChord } from '../audio/sound.js';
import SoundToggle from './SoundToggle.jsx';
import './IslandReplay.css';

// Timing, in milliseconds
const START_HOLD = 700; // look at 2026 before it starts
const STEP = 400; // one term (two years)
const END_HOLD = 450; // pause on the last year before the ending appears
const ENDING_HOLD = 1500; // show the ending badge
const FADE_OUT = 250; // fade the year, score and dots before the island flies away

// Color of the SDG score bar: green when good, yellow when okay, red when bad
const scoreColor = (s) => (s >= 65 ? 'var(--leaf-500)' : s >= 50 ? 'var(--sun-400)' : 'var(--coral-500)');

/**
 * game     = a finished game
 * fromHero = true when started from the Replay button (the island flies in from the page instead of fading in)
 * onDone   = called when the replay is over or skipped
 */
export default function IslandReplay({ game, fromHero = false, onDone }) {
  const frames = game.history; // [2026, 2028, …, the last year played]
  const last = frames.length - 1;
  const ending = ENDING_BY_ID[game.ending];

  const { t } = useLang();
  const [step, setStep] = useState(0); // which frame is showing
  const [stage, setStage] = useState('playing'); // 'playing' → 'ending' → 'leaving'

  // The timeline: one timer at a time. Each one moves to the next step.
  useEffect(() => {
    let delay;
    let next;
    if (stage === 'playing' && step < last) {
      delay = step === 0 ? START_HOLD : STEP;
      next = () => setStep((s) => s + 1);
    } else if (stage === 'playing') {
      delay = END_HOLD;
      next = () => setStage('ending');
    } else if (stage === 'ending') {
      delay = ENDING_HOLD;
      next = () => setStage('leaving');
    } else {
      delay = FADE_OUT;
      next = onDone;
    }
    const timer = setTimeout(next, delay);
    return () => clearTimeout(timer);
  }, [step, stage, last, onDone]);

  // Sound: soft waves for as long as the replay is open (they fade out when it closes)…
  useEffect(() => oceanBed(), []);
  // …one note each time a term passes (bright if the SDG score went up, dull if it went down)…
  useEffect(() => {
    if (step > 0) termNote(step, frames[step].overall - frames[step - 1].overall);
  }, [step, frames]);
  // …and a chord that matches the ending when it appears.
  useEffect(() => {
    if (stage === 'ending') endingChord(game.ending);
  }, [stage, game.ending]);

  // Esc skips
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onDone();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone]);

  const frame = frames[step];
  const hudVisible = stage !== 'leaving';
  const fade = { initial: { opacity: 0 }, animate: { opacity: hudVisible ? 1 : 0 }, transition: { duration: 0.3 } };

  return (
    <div className="replay" role="dialog" aria-label={t('Replay of {island}, {from} to {to}', { island: game.islandName, from: frames[0].year, to: frames[last].year })}>
      <motion.div className="replay-controls" {...fade}>
        <SoundToggle className="replay-sound" />
        <button className="replay-skip" onClick={onDone}>
          {t('Skip')} <span aria-hidden="true">▸▸</span>
        </button>
      </motion.div>

      <div className="replay-column">
        {/* Year and SDG score */}
        <motion.div className="replay-head" {...fade}>
          <div>
            <span className="kicker">
              {game.islandName} · {frames[0].year} → {frames[last].year}
            </span>
            <div className="replay-year" aria-live="off">
              {/* A new span for every year, so each one ticks up into place */}
              <motion.span key={frame.year} initial={{ y: 10 }} animate={{ y: 0 }} transition={{ duration: 0.15 }}>
                {frame.year}
              </motion.span>
            </div>
          </div>
          <div className="replay-score">
            <span className="kicker">{t('SDG score')}</span>
            <div className="replay-score-num">
              <b>{frame.overall}</b>/100
            </div>
            <Meter value={frame.overall} color={scoreColor(frame.overall)} height={8} />
          </div>
        </motion.div>

        {/* The island, as it was in this year */}
        <div className="replay-map-wrap">
          <motion.div
            layoutId="results-island"
            className="replay-map"
            style={{ borderRadius: 22 }}
            initial={fromHero ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <IslandMap stats={frame.stats} features={islandFeaturesAt(game, step)} />
          </motion.div>
          {stage !== 'playing' && (
            <motion.div
              className="replay-ending"
              style={{ '--ending': ending.color }}
              initial={{ opacity: 0, scale: 0.6, x: '-50%' }}
              animate={{ opacity: hudVisible ? 1 : 0, scale: 1, x: '-50%' }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            >
              <span aria-hidden="true">{ending.icon}</span> {t(ending.title)}
            </motion.div>
          )}
        </div>

        {/* One dot per term. It fills with that term's event as the replay passes it. */}
        <motion.div className="replay-terms" {...fade}>
          <span>{frames[0].year}</span>
          <ol>
            {Array.from({ length: TOTAL_TURNS }, (_, turn) => {
              const entry = game.timeline[turn];
              const status = !entry ? 'unplayed' : turn < step ? 'passed' : 'ahead';
              return (
                <li key={turn} className={`replay-term replay-term-${status}`} title={entry ? `${entry.term}: ${t(entry.event.title)}` : t('Not played')}>
                  {status === 'passed' && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
                      {entry.event.icon}
                    </motion.span>
                  )}
                </li>
              );
            })}
          </ol>
          <span>2050</span>
        </motion.div>
      </div>
    </div>
  );
}
