// ─────────────────────────────────────────────────────────────
//  /island-3d: the island in 3D. Choose a version (your own
//  island, today, 2050 if we act, 2050 if we don't), and for your
//  own island scrub through the years with the slider.
//  The 3D scene itself is in components/Island3D.jsx.
// ─────────────────────────────────────────────────────────────

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Island3D from '../components/Island3D.jsx';
import Island3DCard from '../components/Island3DCard.jsx';
import { Meter } from '../components/Bits.jsx';
import { useGame } from '../game/GameContext.jsx';
import { islandFeaturesAt } from '../game/engine.js';
import { SCENES } from '../game/scenes.js';
import { STAT_INFO } from '../game/constants.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import './Island3DPage.css';

const SHOWN_STATS = ['renewable', 'airQuality', 'water', 'ecosystem', 'gdp'];
const PLAY_STEP = 900; // ms per term when the year slider plays by itself

/** Green when the stat is in good shape, yellow when so-so, red when bad. */
function statColor(key, value) {
  const goodness = STAT_INFO[key].goodWhenHigh ? value : 100 - value;
  return goodness >= 55 ? 'var(--leaf-500)' : goodness >= 35 ? 'var(--sun-400)' : 'var(--coral-500)';
}

export default function Island3DPage() {
  const { t } = useLang();
  const { game } = useGame();
  const [params] = useSearchParams();
  const views = [...(game ? ['yours'] : []), 'today', 'act', 'neglect'];
  const [view, setView] = useState(() => (views.includes(params.get('view')) ? params.get('view') : views[0]));

  // Your island: which saved year is showing (starts at the most recent one)
  const last = game ? game.history.length - 1 : 0;
  const [index, setIndex] = useState(last);
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState(null);
  const [rotate, setRotate] = useState(true);
  // What was clicked: { info: { kind, id, title }, point } or null. Shows the info card.
  const [selected, setSelected] = useState(null);
  const stage = useRef(null);
  const select = useCallback((info, point) => setSelected(info ? { info, point } : null), []);

  // Esc closes the info card
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ▶ plays through the years, one term at a time
  useEffect(() => {
    if (!playing) return;
    if (index >= last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setIndex((i) => i + 1), PLAY_STEP);
    return () => clearTimeout(timer);
  }, [playing, index, last]);

  function play() {
    if (index >= last) setIndex(0);
    setPlaying(true);
  }

  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else stage.current?.requestFullscreen?.();
  }

  // What to draw
  let stats;
  let features;
  let heading;
  let year;
  if (view === 'yours') {
    const frame = game.history[index];
    stats = frame.stats;
    features = islandFeaturesAt(game, index);
    year = frame.year;
    heading = `${game.islandName} · ${frame.year}`;
  } else {
    const scene = SCENES.find((s) => s.id === view);
    stats = scene.stats;
    features = scene.features;
    year = view === 'today' ? 2026 : 2050;
    heading = t(scene.label);
  }

  const label = (v) => (v === 'yours' ? t('Your island') : t(SCENES.find((s) => s.id === v).label));

  return (
    <div className="i3d" ref={stage}>
      <Island3D
        stats={stats}
        features={features}
        onHover={setHover}
        onSelect={select}
        selected={selected?.point ?? null}
        autoRotate={rotate && !hover && !selected}
      />

      {/* The info card for whatever was clicked */}
      {selected && (
        <Island3DCard
          info={selected.info}
          stats={stats}
          features={features}
          game={view === 'yours' ? game : null}
          year={year}
          onClose={() => setSelected(null)}
        />
      )}

      {/* Top left: what you're looking at */}
      <div className="i3d-panel i3d-info">
        <span className="kicker">{t('3D island')}</span>
        <h1>{heading}</h1>
        <ul className="i3d-stats">
          {SHOWN_STATS.map((key) => (
            <li key={key}>
              <span>
                {STAT_INFO[key].icon} {t(STAT_INFO[key].label)}
              </span>
              <Meter value={stats[key]} color={statColor(key, stats[key])} height={7} />
              <b>
                {Math.round(stats[key])}
                {STAT_INFO[key].unit ?? ''}
              </b>
            </li>
          ))}
        </ul>
        {view !== 'yours' && <p className="i3d-caption">{t(SCENES.find((s) => s.id === view).caption)}</p>}
        {!game && (
          <p className="i3d-caption">
            <Link to="/play/setup">{t('Play a game')}</Link> {t('to see your own island here.')}
          </p>
        )}
      </div>

      {/* Top right: rotation and full screen */}
      <div className="i3d-tools">
        <button className="i3d-tool" onClick={() => setRotate((r) => !r)}>
          {rotate ? `⏸ ${t('Stop turning')}` : `↻ ${t('Turn')}`}
        </button>
        <button className="i3d-tool" onClick={fullscreen}>
          ⛶ {t('Full screen')}
        </button>
      </div>

      {/* The name of the project under the mouse */}
      {hover && (
        <div className="i3d-hover">
          {t(hover.title)}
          {hover.building && <span> · {t('under construction')}</span>}
        </div>
      )}

      {/* Bottom: choose a version, and the year slider for your own island */}
      <div className="i3d-panel i3d-controls">
        <div className="filter-row i3d-views" role="tablist" aria-label={t('Island versions')}>
          {views.map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={v === view}
              className={v === view ? 'active' : ''}
              onClick={() => {
                setView(v);
                setPlaying(false);
                setSelected(null);
                if (v === 'yours') setIndex(last);
              }}
            >
              {label(v)}
            </button>
          ))}
        </div>
        {view === 'yours' && last > 0 && (
          <div className="i3d-timeline">
            <button className="i3d-play" onClick={playing ? () => setPlaying(false) : play} aria-label={t(playing ? 'Pause' : 'Play the years')}>
              {playing ? '❚❚' : '▶'}
            </button>
            <span>{game.history[0].year}</span>
            <input
              type="range"
              min={0}
              max={last}
              value={index}
              onChange={(e) => {
                setPlaying(false);
                setIndex(Number(e.target.value));
              }}
              aria-label={t('Year')}
            />
            <span>{game.history[last].year}</span>
          </div>
        )}
        <p className="i3d-hint">{t('Drag to turn the island · scroll to zoom · click anything to learn about it')}</p>
      </div>
    </div>
  );
}
