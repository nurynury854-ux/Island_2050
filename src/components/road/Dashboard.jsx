// The bar under the road: speed, the list of stops with a small truck that moves along it, the year, and "Next stop".
import { motion, useTransform } from 'framer-motion';
import { STOPS, HITCHHIKERS, ROAD_LENGTH } from './route.js';
import { useLang } from '../../i18n/LanguageContext.jsx';

const FIRST_YEAR = 2026;
const LAST_YEAR = 2050;

export default function Dashboard({ progress, middle, speed, stop, riders, onDriveTo }) {
  const { t } = useLang();
  const kmh = useTransform(speed, (v) => Math.min(120, Math.abs(v) / 22));
  const kmhText = useTransform(kmh, (v) => `${Math.round(v)}`);
  const needle = useTransform(kmh, [0, 120], [-120, 120]);
  const year = useTransform(progress, (p) => `${Math.round(FIRST_YEAR + (LAST_YEAR - FIRST_YEAR) * Math.min(1, Math.max(0, p)))}`);

  // The stops have equal gaps on the dashboard, but not on the road, so the little truck's place is worked out gap by gap.
  const gap = 100 / (STOPS.length - 1);
  const along = useTransform(
    middle,
    [640, ...STOPS.slice(1).map((s) => s.x), ROAD_LENGTH],
    [...STOPS.map((_, i) => i * gap), 100],
  );
  const done = useTransform(along, (a) => a / 100);
  const marker = useTransform(along, (a) => `${a}%`);
  const atEnd = stop === STOPS.length - 1;

  return (
    <div className="dash">
      <div className="dash-speed">
        <svg viewBox="-30 -30 60 60" width="54" height="54" aria-hidden="true">
          <circle r="28" fill="#0b2233" stroke="#2c536a" strokeWidth="2" />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} y1="-24" y2={i % 2 ? -21 : -18} stroke={i > 6 ? '#ff7a5c' : '#9cc3cc'} strokeWidth="2" transform={`rotate(${-120 + i * 30})`} />
          ))}
        </svg>
        <motion.svg className="dash-needle" style={{ rotate: needle }} viewBox="-30 -30 60 60" width="54" height="54" aria-hidden="true">
          <path d="M-2 4 L0 -19 L2 4z" fill="#f4b740" />
          <circle r="4" fill="#f4b740" />
        </motion.svg>
        <span className="dash-kmh">
          <motion.b>{kmhText}</motion.b> km/h
        </span>
      </div>

      <nav className="dash-route" aria-label={t('Stops on the road')}>
        <div className="dash-line" aria-hidden="true">
          <motion.div className="dash-line-done" style={{ scaleX: done }} />
          {/* This box is as wide as the line, so moving it by 50% of its own width puts the truck halfway */}
          <motion.div className="dash-marker" style={{ x: marker }}>
            <span>🛻</span>
          </motion.div>
        </div>
        {STOPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`dash-stop ${i === stop ? 'is-here' : ''} ${i < stop ? 'is-passed' : ''}`}
            style={{ left: `${i * gap}%` }}
            onClick={() => onDriveTo(i)}
            aria-current={i === stop ? 'location' : undefined}
          >
            <i aria-hidden="true" />
            {t(s.label)}
          </button>
        ))}
      </nav>

      <div className="dash-info">
        <span title={t('Passengers')} aria-label={`${t('Passengers')}: ${riders}/${HITCHHIKERS.length}`}>
          🧑‍🤝‍🧑 {riders}/{HITCHHIKERS.length}
        </span>
        <motion.b className="dash-year">{year}</motion.b>
      </div>
      <button type="button" className="dash-next" onClick={() => onDriveTo(atEnd ? 0 : stop + 1)}>
        {atEnd ? t('Drive back') : t('Next stop')}
      </button>
    </div>
  );
}
