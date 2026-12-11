// The billboards, road signs and neon shops with the texts of the About page. They stand next to the road at the
// x positions from route.js. (Their posts are in Scenery.jsx, so that the truck can drive in front of them.)
import { memo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useTransform } from 'framer-motion';
import CitizenAvatar from '../CitizenAvatar.jsx';
import IslandMap from '../IslandMap.jsx';
import { CITIZENS } from '../../game/citizens.js';
import { SCENES } from '../../game/scenes.js';
import { CREATOR, WHY, ENGINE, MILESTONES, TOOLS, SHOPFRONTS, SHOPS_START, SHOP_WIDTH, HITCHHIKERS } from './route.js';
import { useLang } from '../../i18n/LanguageContext.jsx';

const ISLAND_2050 = SCENES.find((s) => s.id === 'act');

/** '2026-11-05' style dates as "Nov 5" or "11月5日" */
export function roadDate([month, day], lang) {
  return new Date(2026, month - 1, day).toLocaleDateString(lang === 'zh' ? 'zh-TW' : 'en-US', { month: 'short', day: 'numeric' });
}

export default function RoadSigns({ camera, riders, onFocusFinish }) {
  const { t } = useLang();
  return (
    <>
      <TitleLetters />
      <ElectionBillboard />

      <section className="sign sign-highway" style={{ left: 2440, width: 640 }}>
        <h2>{t('Why I made this')}</h2>
        <p>{t(WHY[0])}</p>
      </section>

      <section className="sign sign-highway sign-tradeoff" style={{ left: 3390, width: 880 }}>
        <p>{t(WHY[1])}</p>
        <Scales camera={camera} />
      </section>

      <section className="sign sign-postcard" style={{ left: 4640, width: 720 }}>
        <div className="postcard-text">
          <p>{t(WHY[2])}</p>
          <span className="postcard-stamp" aria-hidden="true">
            🏝️
          </span>
        </div>
        <div className="postcard-picture">
          <Postcard />
        </div>
      </section>

      <Milestones />
      <NeonStreet />

      <section className="sign sign-garage" style={{ left: 10680, width: 520 }}>
        <h2>{t('Under the hood')}</h2>
        <p>{t(ENGINE)}</p>
      </section>

      <div className="big-letters big-2050" style={{ left: 11760, width: 680 }} aria-hidden="true">
        {[...'2050'].map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </div>
      {/* Someone using the Tab key may reach the button before the truck does: then drive there */}
      <section
        className="sign sign-finish"
        style={{ left: 11780, width: 640 }}
        onFocus={(e) => e.target.matches(':focus-visible') && onFocusFinish()}
      >
        <p>{t('That was my road. Now it’s your turn to drive.')}</p>
        <Link to="/play/setup" className="btn btn-primary btn-lg">
          <span aria-hidden="true">▶</span> {t('Start playing')}
        </Link>
      </section>

      <Hitchhikers riders={riders} />
    </>
  );
}

/** The island as a still picture: its animations are paused, because nobody sees waves move on a postcard. */
const Postcard = memo(function Postcard() {
  const pause = useCallback((el) => el?.querySelector('svg')?.pauseAnimations(), []);
  return (
    <div ref={pause}>
      <IslandMap stats={ISLAND_2050.stats} features={ISLAND_2050.features} fit="slice" />
    </div>
  );
});

/** The page title: big letters on a hill that pop up one by one when the page opens. */
const TitleLetters = memo(function TitleLetters() {
  const { t } = useLang();
  const title = t('Behind Island 2050');
  return (
    <>
      <h1 className="big-letters big-title" style={{ left: 130, width: 1010 }} aria-label={title}>
        {[...title].map((c, i) => (
          <motion.span
            key={`${title}-${i}`}
            aria-hidden="true"
            initial={{ y: 150, rotate: i % 2 ? 9 : -9 }}
            animate={{ y: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 190, damping: 14, delay: 0.25 + i * 0.045 }}
          >
            {c === ' ' ? ' ' : c}
          </motion.span>
        ))}
      </h1>
      <p className="title-plank" style={{ left: 440 }}>
        {t('A Web Programming final project about the UN Sustainable Development Goals.')}
      </p>
      <div className="scroll-hint" style={{ left: 1010 }}>
        {t('Scroll to drive')}
        <span aria-hidden="true">↓</span>
      </div>
    </>
  );
});

/** The creator, on one of the election billboards that line Taiwan's roads before every vote. */
const ElectionBillboard = memo(function ElectionBillboard() {
  const { t } = useLang();
  return (
    <section className="sign sign-election" style={{ left: 1430, width: 660 }}>
      <div className="election-photo" aria-hidden="true">
        <span>🧑‍💼</span>
      </div>
      <div className="election-text">
        <h2>{t('The creator')}</h2>
        <p>{t(CREATOR)}</p>
      </div>
      {/* The mark of the stamp that voters in Taiwan press on their ballot */}
      <span className="election-stamp" aria-hidden="true">
        卜
      </span>
    </section>
  );
});

/** Economy on one side, nature on the other. Whatever you do, one of them goes down. */
function Scales({ camera }) {
  const { t } = useLang();
  const tilt = useTransform(camera, (c) => Math.sin((c - 3190) / 130) * 13 + 4);
  const level = useTransform(tilt, (a) => -a); // the pans hang straight down while the beam turns
  return (
    <svg className="scales" viewBox="-130 -50 260 250" role="img" aria-label={t('A pair of scales: the economy on one side, nature on the other')}>
      <path d="M-5 -20 h10 l5 190 h-20z" fill="#e8f4ec" />
      <rect x="-46" y="168" width="92" height="12" rx="4" fill="#e8f4ec" />
      <motion.g style={{ rotate: tilt }}>
        {/* Invisible circle: keeps the turning point in the middle of the beam */}
        <circle r="128" fill="none" />
        <rect x="-96" y="-4" width="192" height="8" rx="4" fill="#f4b740" />
        {[
          [-92, '🏭'], [92, '🌳'],
        ].map(([x, icon]) => (
          <g key={icon} transform={`translate(${x} 0)`}>
            <motion.g style={{ rotate: level }}>
              <circle r="100" fill="none" />
              <path d="M0 0 L-30 74 M0 0 L30 74" stroke="#e8f4ec" strokeWidth="2" />
              <text y="70" textAnchor="middle" fontSize="42">
                {icon}
              </text>
              <path d="M-36 74 h72 q-8 20 -36 20 t-36 -20z" fill="#f4b740" />
            </motion.g>
          </g>
        ))}
      </motion.g>
      <circle r="9" fill="#e8f4ec" />
    </svg>
  );
}

const Milestones = memo(function Milestones() {
  const { t, lang } = useLang();
  return (
    <>
      <h2 className="sunset-heading" style={{ left: 6000 }}>
        {t('The road so far')}
      </h2>
      {MILESTONES.map((m, i) => (
        <section key={m.title} className="sign sign-km" style={{ left: m.x - 120, width: 240, bottom: i % 2 ? 196 : 226 }}>
          <b>{roadDate(m.date, lang)}</b>
          <h3>{t(m.title)}</h3>
          <p>{t(m.text)}</p>
        </section>
      ))}
    </>
  );
});

/** The night street: a gate with lanterns, then one shop per tool. */
const NeonStreet = memo(function NeonStreet() {
  const { t } = useLang();
  return (
    <>
      <div className="night-gate" style={{ left: 7560, width: 640 }}>
        <h2>{t('How it was built')}</h2>
        <div className="gate-lanterns" aria-hidden="true">
          {Array.from({ length: 11 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </div>
      {TOOLS.map(([name, what], i) => {
        const { sign, neon, floors } = SHOPFRONTS[i];
        return (
          <section key={name} className="shop" style={{ left: SHOPS_START + i * SHOP_WIDTH, width: SHOP_WIDTH - 6, '--neon': neon }}>
            <span className={`shop-tall ${i % 4 === 2 ? 'flicker' : ''}`} style={{ bottom: 330 + floors * 14 }} aria-hidden="true">
              {sign}
            </span>
            <h3>{name}</h3>
            <div className="shop-awning" aria-hidden="true" />
            <p>{t(what)}</p>
            <div className="shop-reflection" aria-hidden="true" />
          </section>
        );
      })}
    </>
  );
});

/** The citizens at the side of the road. Once picked up, they sit on the truck instead (Truck.jsx). */
const Hitchhikers = memo(function Hitchhikers({ riders }) {
  const { t } = useLang();
  return (
    <AnimatePresence initial={false}>
      {HITCHHIKERS.map(
        (h, i) =>
          i >= riders && (
            <motion.div
              key={h.id}
              className="hitchhiker"
              style={{ left: h.x, '--shirt': CITIZENS[h.id].color }}
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -60, transition: { duration: 0.18 } }}
            >
              <span className="hitchhiker-name">{t(CITIZENS[h.id].name)}</span>
              <CitizenAvatar id={h.id} mood="happy" size={44} showBadge={false} />
              <svg viewBox="0 0 60 56" width="60" height="56" aria-hidden="true">
                <path className="hitchhiker-arm" d="M42 12 L57 -8" />
                <path d="M18 12 L8 30" />
                <path d="M16 6 q14 -8 28 0 l-2 28 h-24z" className="hitchhiker-shirt" />
                <path d="M19 32 h9 v21 h-9z M32 32 h9 v21 h-9z" fill="#2c3a43" />
              </svg>
            </motion.div>
          ),
      )}
    </AnimatePresence>
  );
});
