import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import IslandMap from '../components/IslandMap.jsx';
import CitizenAvatar from '../components/CitizenAvatar.jsx';
import ScrollStory from '../components/ScrollStory.jsx';
import { SDGS } from '../game/sdgs.js';
import { CITIZENS, CITIZEN_IDS } from '../game/citizens.js';
import { SCENES } from '../game/scenes.js';
import { useGame } from '../game/GameContext.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';
import './Home.css';

const STEPS = [
  {
    icon: '📜',
    title: 'Pass policies',
    text: 'Choose up to two every term. Each one has a price and a tradeoff.',
  },
  {
    icon: '🌀',
    title: 'Face the world',
    text: 'Typhoons, droughts and heatwaves. Your choices decide how hard they hit.',
  },
  {
    icon: '🗳️',
    title: 'Answer to your people',
    text: 'They react to everything you do. Lose their trust and you’re voted out.',
  },
  {
    icon: '📊',
    title: 'See your 2050',
    text: 'Get a report card on six global goals and see the future you built.',
  },
];

export default function Home() {
  const { game } = useGame();
  const { t } = useLang();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const scene = SCENES[sceneIndex];
  const inProgress = game && game.phase !== 'ended';

  // Switch scenes automatically every 5 seconds (until the user clicks one).
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setSceneIndex((i) => (i + 1) % SCENES.length), 5000);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <div className="home">
      {/* ── Hero ── */}
      <section className="hero">
        <div className="container hero-inner">
          <motion.div className="hero-text" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="kicker">{t('An SDG simulation game')}</span>
            <h1>
              {t('One island.')}
              <br />
              {t('Twenty-four years.')}
              <br />
              <em>{t('Every choice counts.')}</em>
            </h1>
            <p className="hero-lede">
              {t(
                'You lead a small island a lot like Taiwan. Keep it clean, safe and growing until 2050, without getting voted out.',
              )}
            </p>
            <div className="hero-actions">
              {/* One big button. With a saved game it continues that game, and "New game" becomes the small one. */}
              <Link to={inProgress ? '/play' : '/play/setup'} className="btn btn-primary btn-start">
                <span aria-hidden="true">▶</span> {inProgress ? t('Continue {island}', { island: game.islandName }) : t('Start playing')}
              </Link>
              {inProgress && (
                <Link to="/play/setup" className="btn btn-ghost btn-lg">
                  {t('New game')}
                </Link>
              )}
            </div>
            <p className="hero-meta">{t('⏱ About 10 minutes · No sign-up')}</p>
          </motion.div>

          <div className="hero-visual">
            <div className="hero-map-frame">
              <IslandMap stats={scene.stats} features={scene.features} />
              <AnimatePresence mode="wait">
                <motion.p
                  key={scene.id}
                  className="hero-caption"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  {t(scene.caption)}
                </motion.p>
              </AnimatePresence>
            </div>
            <div className="scene-tabs" role="tablist" aria-label={t('Island scenarios')}>
              {SCENES.map((s, i) => (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={i === sceneIndex}
                  className={i === sceneIndex ? 'active' : ''}
                  onClick={() => {
                    setSceneIndex(i);
                    setPaused(true);
                  }}
                >
                  {t(s.label)}
                </button>
              ))}
            </div>
            <Link to={`/island-3d?view=${scene.id}`} className="hero-3d-link">
              🧊 {t('See it in 3D →')}
            </Link>
          </div>
        </div>
      </section>

      {/* ── Scroll through time: 2026 → 2050, twice ── */}
      <ScrollStory />

      {/* ── How it works ── */}
      <section className="section">
        <div className="container">
          <span className="kicker">{t('How it works')}</span>
          <h2 className="section-title">{t('Twelve terms to shape a future')}</h2>
          <div className="steps">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.title}
                className="card step"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: i * 0.08 }}
              >
                <div className="step-icon">{s.icon}</div>
                <div className="step-num">0{i + 1}</div>
                <h3>{t(s.title)}</h3>
                <p>{t(s.text)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SDGs ── */}
      <section className="section section-sand">
        <div className="container">
          <span className="kicker">{t('What’s at stake')}</span>
          <h2 className="section-title">{t('Six goals. They don’t always agree.')}</h2>
          <p className="section-lede">
            {t(
              'Your island is judged on six of the UN’s Sustainable Development Goals. Helping one can hurt another.',
            )}
          </p>
          <div className="sdg-grid">
            {SDGS.map((sdg) => (
              <div key={sdg.id} className="sdg-tile" style={{ '--sdg': sdg.color }}>
                <div className="sdg-tile-num">{sdg.number}</div>
                <h3>{t(sdg.name)}</h3>
              </div>
            ))}
          </div>
          <Link to="/sdgs" className="btn btn-dark">
            {t('How the game measures each goal →')}
          </Link>
        </div>
      </section>

      {/* ── Citizens ── */}
      <section className="section">
        <div className="container">
          <span className="kicker">{t('The people')}</span>
          <h2 className="section-title">{t('Meet the islanders')}</h2>
          <p className="section-lede">{t('Every policy helps someone and costs someone else.')}</p>
          <div className="citizens-row">
            {CITIZEN_IDS.map((id) => (
              <div key={id} className="citizen-card">
                <CitizenAvatar id={id} mood="happy" size={88} showBadge={false} />
                <h3>{t(CITIZENS[id].name)}</h3>
                <div className="muted">{t(CITIZENS[id].role)}</div>
                <div className="citizen-cares">{t('Cares about {what}', { what: t(CITIZENS[id].cares) })}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why an island ── */}
      <section className="section section-ocean">
        <div className="container why">
          <div>
            <span className="kicker">{t('Why an island?')}</span>
            <h2>{t('Islands feel the future first.')}</h2>
          </div>
          <div>
            <p>
              {t(
                'Fresh water only comes from the rain, almost all fuel is imported, and when the sea rises, the coast is where everyone lives.',
              )}
            </p>
            <p>
              {t('Penglai is fictional, but inspired by Taiwan.')}
              {t(' ')}
              {t('Every policy in the game links to real-world facts on the')}
              {t(' ')}
              <Link to="/learn">{t('Learn')}</Link>{t(' ')}
              {t('page.')}
            </p>
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="section final-cta">
        <div className="container">
          <h2>{t('The people of Penglai are waiting.')}</h2>
          <Link to={inProgress ? '/play' : '/play/setup'} className="btn btn-primary btn-start">
            <span aria-hidden="true">▶</span> {inProgress ? t('Continue {island}', { island: game.islandName }) : t('Start playing')}
          </Link>
        </div>
      </section>
    </div>
  );
}
