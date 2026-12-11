// The little blue truck (小發財車) that you see everywhere in Taiwan. This one is electric.
// Clicking it honks the horn.
import { useState } from 'react';
import { AnimatePresence, motion, useTransform } from 'framer-motion';
import CitizenAvatar from '../CitizenAvatar.jsx';
import { HITCHHIKERS } from './route.js';
import { useLang } from '../../i18n/LanguageContext.jsx';

export const TRUCK_WIDTH = 300;
const WHEEL = 22; // radius

function Wheel({ cx, turn }) {
  return (
    <motion.svg className="truck-wheel" style={{ left: cx - WHEEL, rotate: turn }} width={WHEEL * 2} height={WHEEL * 2} viewBox="-22 -22 44 44" aria-hidden="true">
      <circle r={WHEEL} fill="#1b242b" />
      <g>
        <circle r={WHEEL - 8} fill="#d9e1e4" />
        {[0, 60, 120].map((a) => (
          <rect key={a} x="-1.8" y={-(WHEEL - 9)} width="3.6" height={(WHEEL - 9) * 2} fill="#8fa0a8" transform={`rotate(${a})`} />
        ))}
        <circle r="4.5" fill="#54646d" />
      </g>
    </motion.svg>
  );
}

export function Truck({ x, camera, speed, riders, atNight, onHonk }) {
  const { t } = useLang();
  const [honks, setHonks] = useState(0);
  // One full turn of the wheel = the distance around the wheel (2πr)
  const turn = useTransform([camera, x], ([c, tx]) => ((c + tx) / (2 * Math.PI * WHEEL)) * 360);
  // Leans back when speeding up forwards, and forwards when reversing
  const lean = useTransform(speed, [-3000, 0, 3000], [2.2, 0, -2.2]);
  // Rattles a little while driving
  const rattle = useTransform([camera, speed], ([c, v]) => Math.sin(c / 17) * Math.min(2.2, Math.abs(v) / 350));

  return (
    <motion.div className={`truck ${atNight ? 'is-night' : ''}`} style={{ x }}>
      <motion.div initial={{ x: -420 }} animate={{ x: 0 }} transition={{ duration: 1.5, ease: [0.16, 0.8, 0.3, 1] }}>
        <button
          type="button"
          className="truck-button"
          onClick={() => {
            setHonks(honks + 1);
            onHonk();
          }}
          aria-label={t('Honk the horn')}
          title={t('Honk the horn')}
        >
          <span className="truck-shadow" />
          <AnimatePresence>
            {honks > 0 && (
              <motion.span
                key={honks}
                className="truck-honk"
                initial={{ opacity: 0, scale: 0.4, rotate: -10 }}
                animate={{ opacity: [0, 1, 1, 0], scale: 1, rotate: -6 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1, times: [0, 0.12, 0.75, 1] }}
              >
                {t('Beep beep!')}
              </motion.span>
            )}
          </AnimatePresence>
          <motion.div className="truck-body" style={{ rotate: lean, y: rattle }}>
            {/* The passengers sit behind the side panel of the truck, which is drawn after them */}
            <div className="truck-riders">
              <AnimatePresence>
                {HITCHHIKERS.slice(0, riders).map((h, i) => (
                  <motion.div
                    key={h.id}
                    className="truck-rider"
                    style={{ left: 2 + i * 22.5, zIndex: i % 2 ? 1 : 2 }}
                    initial={{ y: -90, x: 60, opacity: 0 }}
                    animate={{ y: i % 2 ? -13 : 0, x: 0, opacity: 1 }}
                    exit={{ y: -70, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 17 }}
                  >
                    <CitizenAvatar id={h.id} mood="happy" size={40} showBadge={false} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <svg className="truck-svg" viewBox="0 0 300 150" aria-hidden="true">
              <defs>
                <linearGradient id="truck-blue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#4b9be0" />
                  <stop offset="1" stopColor="#2566ab" />
                </linearGradient>
                <linearGradient id="truck-glass" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#eaf8fb" stopOpacity="0.55" />
                  <stop offset="0.5" stopColor="#bfe3ec" stopOpacity="0.15" />
                  <stop offset="1" stopColor="#eaf8fb" stopOpacity="0.5" />
                </linearGradient>
              </defs>
              {/* Frame under the truck, with the battery */}
              <rect x="14" y="104" width="262" height="13" rx="3" fill="#2a363e" />
              <rect x="96" y="106" width="92" height="20" rx="4" fill="#3d4c55" />
              <path d="M140 109 l-7 8 h6 l-3 7 9 -9 h-6 l4 -6z" fill="#7dffa8" />
              {/* Cab */}
              <path d="M194 112 V40 q0 -13 13 -13 h41 q11 0 16 10 l17 35 q6 9 6 20 v20 z" fill="url(#truck-blue)" />
              <path d="M208 40 h38 q5 0 7 5 l14 29 h-59z" fill="#17394f" />
              <text x="219" y="71" fontSize="31">🧑‍💼</text>
              <path d="M208 40 h38 q5 0 7 5 l14 29 h-59z" fill="url(#truck-glass)" />
              <path d="M204 82 v26 M204 82 h62" stroke="#1b4f87" strokeWidth="2" fill="none" />
              <rect x="212" y="88" width="13" height="4" rx="2" fill="#dbe9f5" />
              <path d="M268 62 l9 -4 v16 l-7 2z" fill="#233039" />
              {/* Headlight, bumper */}
              <rect x="276" y="84" width="11" height="13" rx="4" fill="#fff1b8" />
              <rect x="262" y="101" width="30" height="12" rx="4" fill="#e6ecee" />
              {/* Side panel of the truck bed */}
              <rect x="8" y="70" width="184" height="38" rx="3" fill="url(#truck-blue)" />
              {[46, 88].map((rx) => (
                <rect key={rx} x={rx} y="72" width="2.5" height="34" fill="#1b4f87" />
              ))}
              <rect x="8" y="70" width="184" height="5" rx="2" fill="#79b9ee" />
              <text x="138" y="96" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontWeight="800" fontSize="16" fill="white">
                Island 2050
              </text>
              <rect x="5" y="90" width="5" height="12" rx="2" fill="#ff5a4a" />
              {/* Wheel arches */}
              <path d="M30 108 a28 28 0 0 1 56 0z M208 112 a28 28 0 0 1 56 0z" fill="#1b4f87" />
            </svg>
          </motion.div>
          <Wheel cx={58} turn={turn} />
          <Wheel cx={236} turn={turn} />
        </button>
      </motion.div>
    </motion.div>
  );
}

/** The light in front of the truck. A separate layer, because it has to shine on top of the darkness. */
export function Headlights({ x, on }) {
  return (
    <motion.div className="truck-lights" style={{ x }} animate={{ opacity: on ? 1 : 0 }} initial={false} transition={{ duration: 0.6 }} aria-hidden="true">
      <svg viewBox="0 0 760 190" width="760" height="190">
        <defs>
          <linearGradient id="beam" x1="0" x2="1">
            <stop offset="0" stopColor="#fff3c4" stopOpacity="0.75" />
            <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="lamp">
            <stop offset="0" stopColor="#fffbe8" />
            <stop offset="0.35" stopColor="#fff1b8" stopOpacity="0.7" />
            <stop offset="1" stopColor="#fff1b8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="tail-lamp">
            <stop offset="0" stopColor="#ff6a5a" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ff6a5a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M284 86 L760 34 V190 L440 178z" fill="url(#beam)" />
        <circle cx="282" cy="91" r="32" fill="url(#lamp)" />
        <circle cx="8" cy="96" r="20" fill="url(#tail-lamp)" />
      </svg>
    </motion.div>
  );
}
