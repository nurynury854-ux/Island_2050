// ─────────────────────────────────────────────────────────────
//  SCROLL THROUGH TIME (Home page)
//
//  A tall section. While you scroll through it, the island stays
//  on screen ("sticky") and the scroll position picks the year:
//
//    today → 2050 if nobody acts → rewind → 2050 if we act
//
//  Framer Motion's useScroll gives a number from 0 (top of the
//  section) to 1 (bottom). storyAt() turns that number into a
//  year, the island's stats and which projects are built, and
//  the normal IslandMap draws it. To change the story, edit the
//  PARTS, BUILD_ORDER and BEATS below.
// ─────────────────────────────────────────────────────────────

import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import IslandMap from './IslandMap.jsx';
import { Meter } from './Bits.jsx';
import { SCENES } from '../game/scenes.js';
import { POLICY_BY_ID } from '../game/policies.js';
import { START_STATS, STAT_INFO, YEARS_PER_TURN } from '../game/constants.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import './ScrollStory.css';

const NEGLECT = SCENES.find((s) => s.id === 'neglect');
const ACT = SCENES.find((s) => s.id === 'act');
const FIRST_YEAR = 2026;
const LAST_YEAR = 2050;

// Which stretch of the scroll shows which part of the story (0 = top of the section, 1 = bottom).
const PARTS = [
  { id: 'today', from: 0, to: 0.07 },
  { id: 'neglect', from: 0.07, to: 0.42 }, // 2026 → 2050, nobody acts
  { id: 'neglectEnd', from: 0.42, to: 0.5 },
  { id: 'rewind', from: 0.5, to: 0.57 }, // 2050 → back to 2026
  { id: 'act', from: 0.57, to: 0.92 }, // 2026 → 2050, with action
  { id: 'actEnd', from: 0.92, to: 1 },
];

// "If we act": the year each project starts. It is finished after its real build time from policies.js.
const BUILD_ORDER = [
  ['carbonTax', 2026],
  ['solar', 2027],
  ['offshoreWind', 2028],
  ['wetland', 2030],
  ['evSubsidy', 2031],
  ['mrt', 2032],
  ['waterRecycling', 2033],
  ['batteryStorage', 2034],
  ['coalPhaseOut', 2035],
  ['fab', 2036],
  ['reforestation', 2037],
  ['greenBuilding', 2038],
  ['offshoreWind2', 2039],
  ['smartIrrigation', 2040],
  ['fishingQuota', 2041],
  ['seaWall', 2042],
  ['nuclear', 2043],
];

// The text next to the island. Parts with years are split into chapters by `until`.
const BEATS = [
  {
    part: 'today',
    kicker: 'Penglai · today',
    title: 'This is Penglai in 2026.',
    text: 'Coal powers the city, the reservoir is getting low, and typhoons hit every year. Keep scrolling to see where it goes.',
  },
  {
    part: 'neglect',
    until: 2033,
    kicker: 'If nobody acts',
    title: 'The coal keeps burning.',
    text: 'Change costs money and votes, so nothing changes. Smog settles over the city.',
  },
  {
    part: 'neglect',
    until: 2041,
    kicker: 'If nobody acts',
    title: 'The sea comes in.',
    text: 'Typhoons get stronger. With no sea wall and no wetlands, the coast where most people live floods.',
  },
  {
    part: 'neglect',
    until: LAST_YEAR,
    kicker: 'If nobody acts',
    title: 'The reservoir runs dry.',
    text: 'Droughts get longer, the rice paddies turn brown, and the forests die off.',
  },
  {
    part: 'neglectEnd',
    kicker: '2050 · if nobody acts',
    title: 'The economy grew. Everything else fell apart.',
    text: 'Thick smog, dry fields and flooded streets. This is Penglai if nobody makes a hard choice.',
  },
  {
    part: 'rewind',
    kicker: 'Rewind',
    title: 'Let’s try that again.',
    text: 'Same island. Same 24 years. This time, someone acts.',
  },
  {
    part: 'act',
    until: 2033,
    kicker: 'If we act',
    title: 'Wind in the strait.',
    text: 'Rooftop solar and offshore wind farms start replacing imported coal.',
  },
  {
    part: 'act',
    until: 2041,
    kicker: 'If we act',
    title: 'The air clears.',
    text: 'The coal plant closes. A metro line takes cars off the road, and recycled water keeps the taps running.',
  },
  {
    part: 'act',
    until: LAST_YEAR,
    kicker: 'If we act',
    title: 'An island that holds.',
    text: 'Wetlands and a sea wall hold back the storms, the forests grow back, and the fish return.',
  },
  {
    part: 'actEnd',
    kicker: '2050 · if we act',
    title: 'Same island. A different future.',
    text: 'Every one of these projects cost money, and someone was unhappy about each of them. Can you get Penglai here?',
  },
];

// The four bars under the text
const SHOWN_STATS = ['renewable', 'emissions', 'water', 'ecosystem'];

// ── The story at any scroll position ───────────────────────────

const lerp = (a, b, t) => a + (b - a) * t;
const blendStats = (from, to, t) => Object.fromEntries(Object.keys(from).map((k) => [k, lerp(from[k], to[k], t)]));

/** Which projects exist in `year` of the "if we act" future. */
function featuresInYear(year) {
  const features = {};
  for (const [id, start] of BUILD_ORDER) {
    const done = start + Math.max(1, POLICY_BY_ID[id].buildTime) * YEARS_PER_TURN;
    if (year >= start) features[id] = year >= done ? 'done' : 'building';
  }
  return features;
}

/** progress (0–1) → { part, year, stats, features } */
function storyAt(progress) {
  const part = PARTS.find((p) => progress < p.to) ?? PARTS.at(-1);
  const t = Math.min(1, Math.max(0, (progress - part.from) / (part.to - part.from)));
  const years = LAST_YEAR - FIRST_YEAR;
  switch (part.id) {
    case 'today':
      return { part: part.id, year: FIRST_YEAR, stats: START_STATS, features: {} };
    case 'neglect':
      return { part: part.id, year: Math.floor(FIRST_YEAR + years * t), stats: blendStats(START_STATS, NEGLECT.stats, t), features: {} };
    case 'neglectEnd':
      return { part: part.id, year: LAST_YEAR, stats: NEGLECT.stats, features: {} };
    case 'rewind':
      return { part: part.id, year: Math.ceil(LAST_YEAR - years * t), stats: blendStats(NEGLECT.stats, START_STATS, t), features: {} };
    case 'act': {
      const year = Math.floor(FIRST_YEAR + years * t);
      return { part: part.id, year, stats: blendStats(START_STATS, ACT.stats, t), features: featuresInYear(year) };
    }
    default:
      return { part: part.id, year: LAST_YEAR, stats: ACT.stats, features: ACT.features };
  }
}

const beatFor = ({ part, year }) => BEATS.find((b) => b.part === part && (!b.until || year <= b.until));

/** Bar color: green when the stat is good, yellow when so-so, red when bad. */
function statColor(key, value) {
  const goodness = STAT_INFO[key].goodWhenHigh ? value : 100 - value;
  return goodness >= 55 ? 'var(--leaf-500)' : goodness >= 35 ? 'var(--sun-400)' : 'var(--coral-500)';
}

const TONE = { today: 'neutral', neglect: 'bad', neglectEnd: 'bad', rewind: 'neutral', act: 'good', actEnd: 'good' };

// ── The section ────────────────────────────────────────────────

export default function ScrollStory() {
  // People who turn off animations in their computer settings get two still pictures instead.
  if (useReducedMotion()) return <StillStory />;
  return <ScrollingStory />;
}

function ScrollingStory() {
  const { t } = useLang();
  const sectionRef = useRef(null);
  // 0 when the top of the section reaches the navigation bar, 1 when its bottom reaches the bottom of the screen.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start 64px', 'end end'] });
  const [progress, setProgress] = useState(0);
  // Rounded, so React only redraws the island when something visible changes.
  useMotionValueEvent(scrollYProgress, 'change', (v) => setProgress(Math.round(v * 500) / 500));

  const story = storyAt(progress);
  const beat = beatFor(story);
  const tone = TONE[story.part];
  const yearShare = (story.year - FIRST_YEAR) / (LAST_YEAR - FIRST_YEAR);
  // Both start at 0 in 2026, so the section matches the hero above it. Haze: how much worse the air got.
  // Glow: how much the clean energy grew.
  const haze = Math.max(0, (START_STATS.airQuality - story.stats.airQuality) / START_STATS.airQuality);
  const glow = Math.max(0, (story.stats.renewable - START_STATS.renewable) / (ACT.stats.renewable - START_STATS.renewable));

  return (
    <section className="story" ref={sectionRef} aria-label={t('Penglai from 2026 to 2050, two futures')}>
      <div className="story-sticky">
        {/* Brown haze that thickens with the smog, green glow that grows with clean energy */}
        <div className="story-haze" style={{ opacity: haze * 0.6 }} aria-hidden="true" />
        <div className="story-glow" style={{ opacity: glow * 0.8 }} aria-hidden="true" />

        <div className="story-inner">
          <div className="story-text">
            <span className={`story-kicker story-kicker-${tone}`}>{t(beat.kicker)}</span>
            <div className={`story-year story-year-${tone}`} aria-live="off">
              {story.part === 'rewind' && <span className="story-rewind-icon">⏪</span>}
              {story.year}
            </div>
            <div className="story-beat">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={beat.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <h2>{t(beat.title)}</h2>
                  <p>{t(beat.text)}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            <ul className="story-stats">
              {SHOWN_STATS.map((key) => (
                <li key={key}>
                  <span>
                    {STAT_INFO[key].icon} {t(STAT_INFO[key].label)}
                  </span>
                  <Meter value={story.stats[key]} color={statColor(key, story.stats[key])} height={7} />
                  <b>{Math.round(story.stats[key])}</b>
                </li>
              ))}
            </ul>

            <div className="story-cta">
              <AnimatePresence>
                {story.part === 'actEnd' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Link to="/play/setup" className="btn btn-primary btn-lg">
                      Begin your term →
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="story-visual">
            <div className={`story-map ${story.part === 'rewind' ? 'is-rewinding' : ''}`}>
              <IslandMap stats={story.stats} features={story.features} />
            </div>
            {/* Where we are between 2026 and 2050 */}
            <div className={`story-track story-track-${tone}`} aria-hidden="true">
              <span>{FIRST_YEAR}</span>
              <div className="story-track-line">
                <div className="story-track-fill" style={{ width: `${yearShare * 100}%` }} />
                <div className="story-track-dot" style={{ left: `${yearShare * 100}%` }} />
              </div>
              <span>{LAST_YEAR}</span>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {story.part === 'today' && (
            <motion.div className="story-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {t('Scroll to 2050')} <span aria-hidden="true">↓</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/** The same two futures side by side, without scrolling animation. */
function StillStory() {
  const { t } = useLang();
  return (
    <section className="section story-still">
      <div className="container">
        <span className="kicker">{t('Two futures')}</span>
        <h2 className="section-title">{t('Same island. Same 24 years.')}</h2>
        <div className="story-still-grid">
          {[NEGLECT, ACT].map((scene) => (
            <figure key={scene.id}>
              <div className="story-map">
                <IslandMap stats={scene.stats} features={scene.features} />
              </div>
              <figcaption>
                <b>{t(scene.label)}</b> {t(scene.caption)}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
