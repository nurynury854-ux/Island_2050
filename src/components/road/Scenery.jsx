// ─────────────────────────────────────────────────────────────
//  SCENERY of the road trip, drawn entirely in SVG and CSS.
//
//  Layers, from far to near, with how fast they move compared to
//  the road (see "depth" in RoadTrip.jsx):
//    Sky 0 · FarMountains 0.12 · Hills 0.35 · Countryside 1 ·
//    Foreground 1.3
//
//  In the SVGs, y goes DOWN from 0 (top) to 588 (bottom). The
//  road starts at y = 482.
//
//  Speed: the big drawings never change after they are drawn, so
//  the graphics card can simply slide them along. Everything that
//  moves by itself (smoke, blades, boats…) is a small separate
//  element (a "Sprite"). If it were inside a big drawing, the
//  browser would have to redraw the whole landscape 60 times a
//  second.
// ─────────────────────────────────────────────────────────────

import { memo } from 'react';
import { motion, useTransform } from 'framer-motion';
import { ROAD_LENGTH, SHOPS_START, SHOP_WIDTH, SHOPFRONTS } from './route.js';

const H = 588;
const FAR = 0.12;
const HILLS = 0.35;

// Random-looking numbers that are the same every time, so the landscape never changes between visits.
const rand = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** A mountain range: a few waves of different lengths added together. */
function ridge(width, base, height, seed, step = 26) {
  let d = `M0 ${H}`;
  for (let x = 0; x <= width + step; x += step) {
    const wave =
      Math.sin(x / 310 + seed) * 0.5 + Math.sin(x / 127 + seed * 2.3) * 0.3 + Math.sin(x / 53 + seed * 4.1) * 0.14 + (rand(x + seed) - 0.5) * 0.12;
    d += ` L${x} ${(base - (wave * 0.5 + 0.5) * height).toFixed(1)}`;
  }
  return `${d} L${width + step} ${H}Z`;
}

/** Where to draw something in a slow layer so that it is mid-screen when the road is at x. */
const inLayer = (x, depth) => (x - 640) * depth + 640;

/** A small moving thing with its own little drawing. x, y = where its top left corner is. */
function Sprite({ x, y, width, height, className, delay = 0, size = 1, children }) {
  return (
    <div className="sprite" style={{ left: x, top: y, scale: size }}>
      <svg className={className} style={{ animationDelay: `${-delay}s` }} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {children}
      </svg>
    </div>
  );
}

/** Sprites that are only switched on while the middle of the screen is between `from` and `to`. */
function Near({ middle, from, to, children }) {
  const display = useTransform(middle, (m) => (m > from && m < to ? 'contents' : 'none'));
  return <motion.div style={{ display }}>{children}</motion.div>;
}

/** The visibility for an opacity: completely see-through things are skipped, which saves work. */
const useVisible = (opacity) => useTransform(opacity, (o) => (o > 0.001 ? 'visible' : 'hidden'));

// ── Sky ────────────────────────────────────────────────────────
// Five skies on top of each other. Each one fades in over the one before it.

const SKIES = [
  { name: 'smoggy', from: -1, full: 0 },
  { name: 'day', from: 1000, full: 2600 },
  { name: 'sunset', from: 4900, full: 6100 },
  { name: 'night', from: 6800, full: 7700 },
  { name: 'dawn', from: 10900, full: 11700 },
];

export const Sky = memo(function Sky({ middle, viewWidth }) {
  const share = (parts) => parts.map((p) => p * viewWidth);
  const sunY = useTransform(middle, [0, 2800, 5600, 7000, 10900, 12300], [190, 70, 190, 470, 520, 190]);
  const sunX = useTransform(middle, [0, 5600, 7000, 10900, 10901, 12300], share([0.72, 0.7, 0.74, 0.74, 0.14, 0.16]));
  const moonY = useTransform(middle, [7000, 8400, 10400, 11300], [420, 70, 60, 330]);
  const moonOpacity = useTransform(middle, [7200, 7700, 10800, 11300], [0, 1, 1, 0]);
  return (
    <div className="road-sky" aria-hidden="true">
      {SKIES.map((sky, i) => (
        <OneSky key={sky.name} sky={sky} next={SKIES[i + 1]} middle={middle} />
      ))}
      <motion.div className="sky-sun" style={{ y: sunY, x: sunX }} />
      <motion.svg className="sky-moon" viewBox="0 0 80 80" style={{ y: moonY, x: viewWidth * 0.74, opacity: moonOpacity, visibility: useVisible(moonOpacity) }}>
        <circle cx="40" cy="40" r="36" fill="#fdf3d0" opacity="0.14" />
        <circle cx="40" cy="40" r="31" fill="#fdf3d0" opacity="0.2" />
        <circle cx="40" cy="40" r="26" fill="#fdf3d0" />
        <circle cx="33" cy="33" r="5" fill="#eadcae" />
        <circle cx="48" cy="46" r="7" fill="#eadcae" />
        <circle cx="46" cy="28" r="3" fill="#eadcae" />
      </motion.svg>
      <Clouds middle={middle} />
    </div>
  );
});

function OneSky({ sky, next, middle }) {
  const opacity = useTransform(middle, [sky.from, sky.full], [0, 1]);
  // Hidden before it starts, and again once the next sky covers it completely
  const visibility = useTransform(middle, (m) => (m > sky.from && (!next || m < next.full) ? 'visible' : 'hidden'));
  return (
    <motion.div className={`sky-${sky.name}`} style={{ opacity, visibility }}>
      {sky.name === 'night' && <Stars />}
    </motion.div>
  );
}

const Stars = memo(function Stars() {
  return (
    <svg className="sky-stars" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMin slice">
      {Array.from({ length: 130 }, (_, i) => (
        <circle
          key={i}
          cx={rand(i) * 1600}
          cy={rand(i + 500) * 380}
          r={0.6 + rand(i + 900) * 1.3}
          fill="white"
          opacity={0.35 + rand(i + 70) * 0.6}
        />
      ))}
    </svg>
  );
});

function Clouds({ middle }) {
  const x = useTransform(middle, (m) => -m * 0.05);
  const opacity = useTransform(middle, [1200, 2600, 6700, 7500, 11300, 12000], [0.25, 0.95, 0.8, 0.08, 0.1, 0.8]);
  return (
    <motion.svg className="sky-clouds" style={{ x, opacity }} viewBox="0 0 2400 260" width="2400" height="260">
      {[
        [150, 90, 1], [520, 50, 0.7], [820, 130, 1.15], [1180, 70, 0.8], [1480, 120, 1], [1830, 60, 0.75], [2150, 120, 1.1],
      ].map(([cx, cy, s]) => (
        <g key={cx} transform={`translate(${cx} ${cy}) scale(${s})`} fill="white">
          <path d="M-78 18 q-2 -20 20 -22 q6 -26 34 -24 q16 -22 42 -8 q26 -6 30 18 q28 0 28 20 q0 16 -20 16 h-114 q-20 0 -20 0z" opacity="0.9" />
        </g>
      ))}
    </motion.svg>
  );
}

// ── Mountains ──────────────────────────────────────────────────

const FAR_WIDTH = Math.round(ROAD_LENGTH * FAR + 1900);

export const FarMountains = memo(function FarMountains({ camera }) {
  const x = useTransform(camera, (c) => -c * FAR);
  return (
    <motion.div className="road-layer" style={{ x }} aria-hidden="true">
      <FarDrawing />
    </motion.div>
  );
});

const FarDrawing = memo(function FarDrawing() {
  return (
    <svg width={FAR_WIDTH} height={H} viewBox={`0 0 ${FAR_WIDTH} ${H}`}>
      <defs>
        <linearGradient id="far-1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f7690" stopOpacity="0.75" />
          <stop offset="1" stopColor="#9fc0c8" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="far-2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3c6a78" stopOpacity="0.9" />
          <stop offset="1" stopColor="#86b3ac" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <path d={ridge(FAR_WIDTH, 400, 215, 1.4)} fill="url(#far-1)" />
      <path d={ridge(FAR_WIDTH, 420, 130, 5.2)} fill="url(#far-2)" />
    </svg>
  );
});

// ── Hills: the coal plant, the high-speed train, the night skyline and the wind turbines ──

const HILLS_WIDTH = Math.round(ROAD_LENGTH * HILLS + 1400);
const hill = (x) => inLayer(x, HILLS);
const BRIDGE = { from: 1180, to: 3050 }; // the railway, from a tunnel to the city

export const Hills = memo(function Hills({ camera, middle }) {
  const x = useTransform(camera, (c) => -c * HILLS);
  // The train is faster than the truck: it overtakes us between the first two signs.
  const trainX = useTransform(middle, [2200, 5500], [-330, BRIDGE.to - BRIDGE.from]);
  return (
    <motion.div className="road-layer" style={{ x }} aria-hidden="true">
      <HillsBack />
      <Near middle={middle} from={-1} to={3300}>
        <Smoke x={hill(1010)} />
      </Near>
      <Near middle={middle} from={2600} to={7700}>
        {TURBINES.slice(0, 3).map((t) => (
          <Blades key={t.x} {...t} />
        ))}
      </Near>
      <Near middle={middle} from={9800} to={99999}>
        {TURBINES.slice(3).map((t) => (
          <Blades key={t.x} {...t} />
        ))}
      </Near>
      <div className="road-train" style={{ left: BRIDGE.from, width: BRIDGE.to - BRIDGE.from }}>
        <motion.div style={{ x: trainX }}>
          <Train />
        </motion.div>
      </div>
      <HillsFront />
    </motion.div>
  );
});

const TURBINES = [5000, 5450, 5900, 11000, 11450, 11850, 12250, 12700].map((x, i) => ({
  x: hill(x),
  y: 375 + (i % 3) * 14,
  size: 1 + (i % 2) * 0.25,
  delay: i * 0.7,
}));

const HillsBack = memo(function HillsBack() {
  const { from, to } = BRIDGE;
  return (
    <svg width={HILLS_WIDTH} height={H} viewBox={`0 0 ${HILLS_WIDTH} ${H}`}>
      <defs>
        <linearGradient id="hill-1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5c9a68" />
          <stop offset="1" stopColor="#9cc48f" />
        </linearGradient>
      </defs>
      <path d={ridge(HILLS_WIDTH, 430, 100, 2.7)} fill="url(#hill-1)" />

      <CoalPlant x={hill(1010)} />
      <Skyline />

      {/* The railway bridge */}
      <g fill="#c9cfcd">
        <rect x={from} y="366" width={to - from} height="9" />
        <rect x={from} y="375" width={to - from} height="3" fill="#9aa5a5" />
        {Array.from({ length: Math.ceil((to - from) / 62) }, (_, i) => (
          <path key={i} d={`M${from + i * 62 + 10} 378 h16 l-4 9 v70 h-8 v-70z`} />
        ))}
      </g>
      {TURBINES.map((t) => (
        <TurbineTower key={t.x} {...t} />
      ))}
    </svg>
  );
});

const HillsFront = memo(function HillsFront() {
  return (
    <svg width={HILLS_WIDTH} height={H} viewBox={`0 0 ${HILLS_WIDTH} ${H}`}>
      <defs>
        <linearGradient id="hill-2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#437d4d" />
          <stop offset="1" stopColor="#6ea760" />
        </linearGradient>
      </defs>
      <path d={ridge(HILLS_WIDTH, 452, 48, 8.1, 20)} fill="url(#hill-2)" />
      {/* The hill with the railway tunnel */}
      <path d={`M${BRIDGE.from - 190} 470 Q${BRIDGE.from - 90} 296 ${BRIDGE.from + 4} 318 Q${BRIDGE.from + 26} 380 ${BRIDGE.from + 40} 470z`} fill="#437d4d" />
      {Array.from({ length: 210 }, (_, i) => {
        const tx = rand(i + 40) * HILLS_WIDTH;
        const ty = 426 + rand(i + 90) * 24;
        const r = 7 + rand(i + 10) * 10;
        return <ellipse key={i} cx={tx} cy={ty} rx={r} ry={r * 0.82} fill={['#356b41', '#3f7a49', '#4c8a50'][i % 3]} />;
      })}
    </svg>
  );
});

function CoalPlant({ x }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {[0, 62, 124].map((dx) => (
        <g key={dx}>
          <path d={`M${dx} 430 l4 -232 h16 l4 232z`} fill="#e8e1d6" />
          {[0, 1, 2].map((b) => (
            <rect key={b} x={dx + 3.5} y={204 + b * 34} width="17" height="16" fill="#cf4b38" />
          ))}
        </g>
      ))}
      <path d="M-110 430 v-86 h74 v-26 h60 v26 h150 v86z" fill="#8c8478" />
      <path d="M174 430 q6 -92 -4 -122 h66 q-10 30 -4 122z" fill="#b3aca0" />
      <path d="M172 324 q30 8 62 0" stroke="#8c8478" strokeWidth="3" fill="none" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={-98 + i * 22} y="366" width="11" height="9" fill="#f5c451" opacity={i % 3 ? 0.9 : 0.35} />
      ))}
      <path d="M-210 430 q46 -54 96 0z" fill="#2f2c2a" />
    </g>
  );
}

/** Puffs of smoke from the three chimneys */
function Smoke({ x }) {
  return [0, 62, 124].flatMap((dx, i) =>
    [0, 1, 2, 3].map((p) => (
      <div key={`${dx}-${p}`} className="smoke" style={{ left: x + dx - 18, top: 166, animationDelay: `${-(p * 1.75 + i * 0.6)}s` }} />
    )),
  );
}

const TurbineTower = ({ x, y, size }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-3.5 60 L-1.6 -120 h3.2 L3.5 60z" fill="#f4f8f8" />
  </g>
);

/** The turning blades of a wind turbine that stands at x, y */
const Blades = ({ x, y, size, delay }) => (
  <Sprite x={x - 62} y={y - 120 * size - 62} width={124} height={124} size={size} delay={delay} className="turbine-blades">
    <g transform="translate(62 62)">
      {[0, 120, 240].map((a) => (
        <path key={a} d="M-2.6 0 Q-5 -24 0 -62 Q4 -24 2.6 0z" fill="#ffffff" transform={`rotate(${a})`} />
      ))}
      <circle r="4.5" fill="#d5dfe1" />
    </g>
  </Sprite>
);

// The city behind the night street. The lit windows are in HillLights, above the darkness.
const TOWERS = Array.from({ length: 34 }, (_, i) => ({
  x: hill(7300) + i * 37,
  width: 26 + rand(i + 3) * 16,
  height: 70 + rand(i + 21) * 110 + (i > 12 && i < 24 ? 45 : 0),
  shade: ['#56697a', '#647888', '#4c5f70'][i % 3],
}));
const TALLEST = hill(9100);

const Skyline = memo(function Skyline() {
  return (
    <g>
      {TOWERS.map((b) => (
        <rect key={b.x} x={b.x} y={440 - b.height} width={b.width} height={b.height} fill={b.shade} />
      ))}
      {/* A tower made of stacked segments, like the one in Taipei */}
      <g fill="#6b8290">
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M${TALLEST - 20} ${400 - i * 27} l-5 -27 h50 l-5 27z`} />
        ))}
        <path d={`M${TALLEST - 14} 211 h28 l-5 -20 h-18z M${TALLEST - 1.5} 191 v-44 h3 v44z`} />
        <rect x={TALLEST - 26} y="398" width="52" height="42" />
      </g>
    </g>
  );
});

// The lights are in front of the darkness, so also in front of the shops. To keep them from shining through the
// walls, they are only visible inside a window (clip-path in the CSS) that moves along with the road.
export const HillLights = memo(function HillLights({ camera, middle }) {
  const windowX = useTransform(camera, (c) => LIGHTS_FROM - c);
  const x = useTransform(camera, (c) => c - LIGHTS_FROM - c * HILLS);
  const opacity = useTransform(middle, [6600, 7500, 11000, 11500], [0, 1, 1, 0]);
  return (
    <motion.div className="road-layer hill-lights" style={{ x: windowX, opacity, visibility: useVisible(opacity) }} aria-hidden="true">
      <motion.div style={{ x }}>
        <WindowLights />
      </motion.div>
    </motion.div>
  );
});

const LIGHTS_FROM = 6300;

const WindowLights = memo(function WindowLights() {
  return (
    <svg className="hill-lights-svg" width={HILLS_WIDTH} height={H} viewBox={`0 0 ${HILLS_WIDTH} ${H}`}>
      {TOWERS.flatMap((b, i) =>
        Array.from({ length: 22 }, (_, n) => {
          const columns = Math.floor((b.width - 6) / 7);
          const wx = b.x + 5 + Math.floor(rand(i * 31 + n) * columns) * 7;
          const wy = 440 - b.height + 8 + Math.floor(rand(i * 17 + n * 3) * ((b.height - 40) / 10)) * 10;
          return <rect key={`${i}-${n}`} x={wx} y={wy} width="3.6" height="5" fill={n % 5 ? '#ffd98a' : '#a9e4ff'} opacity={0.5 + rand(n + i) * 0.5} />;
        }),
      )}
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={TALLEST - 23} y={376 - i * 27} width="46" height="2.5" fill="#7dffd1" opacity="0.85" />
      ))}
      <circle cx={TALLEST} cy="146" r="3.5" fill="#ff6a5a" />
    </svg>
  );
});

function Train() {
  return (
    <svg width="330" height="34" viewBox="0 0 330 34">
      <path d="M4 29 V9 q0 -4 4 -4 H276 q34 2 48 18 q3 6 -5 6z" fill="#fbfbf8" />
      <path d="M4 20 H318 q6 3 5 6 q-1 3 -4 3 H4z" fill="#ef7a2d" />
      <path d="M4 18.5 H316" stroke="#2b3339" strokeWidth="1.6" />
      {Array.from({ length: 30 }, (_, i) => (
        <rect key={i} x={12 + i * 8.6} y="10" width="5.6" height="5.6" rx="1.5" fill="#274050" opacity={i % 10 === 9 ? 0 : 1} />
      ))}
      <path d="M284 8 q16 2 25 10 h-25z" fill="#274050" />
      <path d="M90 5 v24 M180 5 v24 M270 5 v24" stroke="#c9d0d0" strokeWidth="1.5" />
    </svg>
  );
}

// ── Sky lanterns (天燈) over the night street ─────────────────

const LANTERNS = Array.from({ length: 13 }, (_, i) => ({
  x: inLayer(7500, 0.2) + i * 80 + rand(i) * 50,
  size: 0.55 + rand(i + 7) * 0.65,
  delay: -rand(i + 4) * 24,
  duration: 19 + rand(i + 60) * 9,
}));

export const Lanterns = memo(function Lanterns({ camera, middle }) {
  const x = useTransform(camera, (c) => -c * 0.2);
  const opacity = useTransform(middle, [7300, 7900, 10800, 11400], [0, 1, 1, 0]);
  return (
    <motion.div className="road-layer" style={{ x, opacity, visibility: useVisible(opacity) }} aria-hidden="true">
      {LANTERNS.map((l) => (
        <div key={l.x} className="lantern" style={{ left: l.x, animationDelay: `${l.delay}s`, animationDuration: `${l.duration}s`, scale: l.size }} />
      ))}
    </motion.div>
  );
});

// ── The countryside right behind the road ──────────────────────

/** One stretch of the landscape, from x = from to x = to */
const Part = ({ from, to, children }) => (
  <svg className="road-part" style={{ left: from }} width={to - from} height={H} viewBox={`0 0 ${to - from} ${H}`}>
    {children}
  </svg>
);

export const Countryside = memo(function Countryside({ middle }) {
  return (
    <>
      <div className="road-ground" />
      <Part from={0} to={2300}>
        <OldTown />
      </Part>
      <Part from={2200} to={4420}>
        <RiceFields />
      </Part>
      <Part from={4300} to={5800}>
        <Coast />
      </Part>
      <Near middle={middle} from={3500} to={6600}>
        <CoastSprites x={4300} />
      </Near>
      <Part from={5700} to={7500}>
        <SilverGrass />
      </Part>
      <Part from={7400} to={11400}>
        <NightStreet />
      </Part>
      <Part from={11300} to={ROAD_LENGTH + 400}>
        <GreenCity />
      </Part>
      <div className="road-asphalt" />
      <div className="road-rail" />
      {/* The posts of the signs in RoadSigns.jsx: [x, height, width] */}
      {[
        [520, 110, 12], [750, 110, 12], [1530, 110, 16], [1970, 110, 16], [2560, 110, 16], [2940, 110, 16], [3480, 110, 18], [4160, 110, 18],
        [4790, 110, 14], [5190, 110, 14], [6060, 130, 10], [6330, 110, 10], [6600, 130, 10], [6870, 110, 10], [7140, 130, 10], [7590, 290, 22],
        [8150, 290, 22], [11900, 110, 14], [12280, 110, 14],
      ].map(([x, height, width]) => (
        <div key={x} className="road-post" style={{ left: x, height, width }} />
      ))}
      <Birds />
    </>
  );
});

const Bush = ({ x, y = 478, size = 1, color = '#4c8a50' }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} fill={color}>
    <circle cx="-16" cy="-9" r="13" />
    <circle cx="0" cy="-16" r="17" />
    <circle cx="17" cy="-9" r="13" />
    <rect x="-29" y="-9" width="59" height="13" rx="6" />
  </g>
);

const Palm = ({ x, y = 478, height = 120 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M-4 4 Q2 ${-height / 2} -1 ${-height} h4 Q8 ${-height / 2} 5 4z`} fill="#8b7a62" />
    <g transform={`translate(1 ${-height})`} fill="#3f8a4c">
      {[-160, -125, -90, -55, -20, 15, -195].map((a) => (
        <path key={a} d="M0 0 Q22 -13 47 5 Q22 0 0 4z" transform={`rotate(${a})`} />
      ))}
    </g>
  </g>
);

const Tree = ({ x, y = 478, size = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x="-4" y="-44" width="8" height="48" fill="#7a6047" />
    <circle cx="0" cy="-66" r="31" fill="#3f8a4c" />
    <circle cx="-20" cy="-50" r="21" fill="#4c9a57" />
    <circle cx="20" cy="-52" r="22" fill="#357a43" />
    <circle cx="5" cy="-80" r="17" fill="#5bab61" />
  </g>
);

/** 2026: dry ground, power lines and old apartment blocks. */
const OldTown = memo(function OldTown() {
  return (
    <>
      <rect y="412" width="2300" height="176" fill="url(#dry)" />
      <defs>
        <linearGradient id="dry" x1="0" x2="1">
          <stop offset="0" stopColor="#ad9c72" />
          <stop offset="0.65" stopColor="#a9a673" />
          <stop offset="1" stopColor="#86ab69" />
        </linearGradient>
      </defs>
      {/* Power lines */}
      {[90, 620, 1150, 1480].map((x) => (
        <g key={x} stroke="#5d625f" strokeWidth="3" fill="none" transform={`translate(${x} 0)`}>
          <path d="M-17 478 L-5 258 M17 478 L5 258 M-14 420 L12 370 M14 420 L-12 370 M-10 340 L8 300 M10 340 L-8 300" strokeWidth="2.2" />
          <path d="M-34 282 H34 M-27 308 H27" />
        </g>
      ))}
      {[0, 1, 2].map((i) => {
        const [a, b] = [[90, 620], [620, 1150], [1150, 1480]][i];
        return <path key={i} d={`M${a} 284 Q${(a + b) / 2} 330 ${b} 284 M${a} 310 Q${(a + b) / 2} 352 ${b} 310`} stroke="#5d625f" strokeWidth="1.3" fill="none" />;
      })}
      {/* Apartment blocks with water tanks on the roof */}
      {[
        [1200, 150, 130, '#b9ab97'], [2010, 170, 150, '#a7a69b'], [2165, 120, 105, '#c0ae92'],
      ].map(([x, w, h, color]) => (
        <g key={x}>
          <rect x={x} y={478 - h} width={w} height={h} fill={color} />
          <rect x={x - 3} y={472 - h} width={w + 6} height="8" fill="#8f8674" />
          <rect x={x + 18} y={446 - h} width="22" height="26" rx="4" fill="#c8d0d3" />
          <rect x={x + 48} y={452 - h} width="18" height="20" rx="4" fill="#b4bec2" />
          {Array.from({ length: Math.floor(h / 38) * Math.floor(w / 36) }, (_, i) => {
            const columns = Math.floor(w / 36);
            return (
              <g key={i} transform={`translate(${x + 12 + (i % columns) * 36} ${490 - h + Math.floor(i / columns) * 38})`}>
                <rect width="24" height="20" fill="#5f6f75" />
                <path d="M6 0 v20 M12 0 v20 M18 0 v20 M0 10 h24" stroke="#d9d2c2" strokeWidth="1" />
                {i % 3 === 1 && <rect x="2" y="21" width="14" height="8" fill="#e2e5e2" />}
              </g>
            );
          })}
        </g>
      ))}
      {/* The low hill the big letters stand on */}
      <path d="M40 478 Q160 356 420 352 H900 Q1120 358 1210 478z" fill="#8f9059" />
      <path d="M40 478 Q200 392 470 384 H880 Q1080 392 1210 478z" fill="#7e8650" />
      {Array.from({ length: 26 }, (_, i) => (
        <Bush key={i} x={30 + i * 88 + rand(i) * 40} size={0.45 + rand(i + 5) * 0.5} color={['#8d8f52', '#7a8449', '#9a9459'][i % 3]} />
      ))}
    </>
  );
});

/** Flooded rice terraces, a brick farmhouse with solar panels, egrets and a water buffalo. */
const RiceFields = memo(function RiceFields() {
  const W = 2220;
  return (
    <>
      <defs>
        <linearGradient id="paddy" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9d8dc" />
          <stop offset="1" stopColor="#6fb3ad" />
        </linearGradient>
        <linearGradient id="field-edge" x1="0" x2="1">
          <stop offset="0" stopColor="#86ab69" />
          <stop offset="0.1" stopColor="#7db05f" />
        </linearGradient>
      </defs>
      <rect y="412" width={W} height="176" fill="url(#field-edge)" />
      {[
        [424, 9, 150], [440, 13, 205], [460, 17, 270],
      ].map(([y, h, w], row) =>
        Array.from({ length: Math.ceil(W / w) }, (_, i) => {
          const x = i * w + row * 46 + 40;
          const green = (i + row) % 4 === 1;
          if (x + w > W) return null;
          return (
            <g key={`${row}-${i}`}>
              <path d={`M${x} ${y} h${w - 14} l${10 + row * 3} ${h} h-${w - 6 + row * 5}z`} fill={green ? '#8fcb55' : 'url(#paddy)'} />
              {Array.from({ length: Math.floor((w - 30) / 12) }, (_, n) => (
                <path key={n} d={`M${x + 12 + n * 12} ${y + h - 2} l-2.5 -${5 + row * 2} M${x + 12 + n * 12} ${y + h - 2} l2.5 -${5 + row * 2}`} stroke="#4f9440" strokeWidth="1.4" />
              ))}
            </g>
          );
        }),
      )}
      {/* Farmhouse */}
      <g transform="translate(1180 0)">
        <rect x="0" y="378" width="190" height="82" fill="#b5593f" />
        <path d="M-14 380 Q95 356 204 380 L188 346 Q95 326 2 346z" fill="#7a3b2d" />
        <path d="M112 344 l62 8 -5 22 -64 -7z" fill="#1f4a75" stroke="#c9d8e4" strokeWidth="2" />
        <path d="M133 346.5 l-3 22 M154 349.5 l-4 22" stroke="#c9d8e4" strokeWidth="1.2" />
        <rect x="82" y="406" width="28" height="54" fill="#5b2d22" />
        <rect x="26" y="404" width="30" height="24" fill="#f2e2c0" />
        <rect x="136" y="404" width="30" height="24" fill="#f2e2c0" />
        <path d="M36 404 v24 M46 404 v24 M146 404 v24 M156 404 v24" stroke="#5b2d22" strokeWidth="2" />
      </g>
      {/* Water buffalo */}
      <g transform="translate(905 438)" fill="#5a5450">
        <ellipse cx="28" cy="0" rx="27" ry="15" />
        <circle cx="60" cy="-5" r="10" />
        <path d="M8 8 h7 v16 h-7z M40 8 h7 v16 h-7z M62 -13 q12 -10 18 2 q-9 -5 -14 5z M56 -13 q-6 -12 -14 -5 q8 -1 9 8z" />
        <path d="M20 -15 q3 -14 8 -16 q5 2 5 16z" fill="#fbfbf8" />
        <path d="M28 -30 l7 2 -6 2z" fill="#f4b740" />
      </g>
      {[60, 700, 760, 1120, 1430, 1480, 2060].map((x, i) => (
        <Palm key={x} x={x} y={470} height={88 + (i % 3) * 26} />
      ))}
      {Array.from({ length: 22 }, (_, i) => (
        <Bush key={i} x={20 + i * 102} y={482} size={0.35 + rand(i + 30) * 0.35} color={i % 2 ? '#5b9a4a' : '#6cab55'} />
      ))}
    </>
  );
});

const COAST_TURBINES = [300, 420, 1010, 1130].map((x, i) => ({ x, y: 352 + (i % 2) * 8, size: 0.72, delay: i }));

/** Everything that moves at the coast. x = where the coast starts */
function CoastSprites({ x }) {
  return (
    <>
      {COAST_TURBINES.map((t) => (
        <Blades key={t.x} {...t} x={x + t.x} />
      ))}
      <Sprite x={x + 110} y={402} width={1260} height={46} className="wave">
        {Array.from({ length: 46 }, (_, i) => (
          <path
            key={i}
            d={`M${4 + rand(i + 2) * 1210} ${6 + rand(i + 80) * 36} q7 -5 14 0 t14 0`}
            stroke="white"
            strokeOpacity="0.6"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </Sprite>
      {[[500, 386, 1], [862, 378, 0.8]].map(([bx, y, size]) => (
        <Sprite key={bx} x={x + bx} y={y} width={92} height={62} size={size} delay={bx / 100} className="boat">
          <path d="M3 40 H91 L79 58 H13z" fill="#e8f1f2" />
          <path d="M4 43 H89 l-3 5 H7z" fill="#d7503b" />
          <rect x="21" y="20" width="26" height="20" fill="#3c82a8" />
          <rect x="26" y="25" width="16" height="8" fill="#dff2f5" />
          <path d="M59 40 V2 M59 4 L87 40" stroke="#4c5a60" strokeWidth="2" fill="none" />
        </Sprite>
      ))}
    </>
  );
}

/** Egrets over the fields and over the city of 2050 */
const Birds = () =>
  [[2610, 340, 1], [2660, 316, 0.8], [3900, 330, 1], [3950, 352, 0.75], [11700, 236, 1], [11750, 212, 0.8], [12470, 196, 1]].map(([x, y, size], i) => (
    <Sprite key={x} x={x} y={y} width={54} height={30} size={size} delay={i} className="bird">
      <path d="M27 16 q-10 -14 -26 -10 q15 2 24 14 q10 -14 26 -15 q-15 -3 -24 11z" fill="white" />
    </Sprite>
  ));

/** The sea and a lighthouse. The boats, waves and blades are in CoastSprites. */
const Coast = memo(function Coast() {
  const W = 1500;
  return (
    <>
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f93a8" />
          <stop offset="1" stopColor="#63c0c2" />
        </linearGradient>
      </defs>
      <path d={`M0 478 L90 400 H${W - 110} L${W} 478z`} fill="url(#sea)" />
      <rect x="70" y="397" width={W - 160} height="4" fill="#e7f6f6" opacity="0.6" />
      {COAST_TURBINES.map((t) => (
        <TurbineTower key={t.x} {...t} />
      ))}
      <path d={`M0 478 Q60 452 180 456 T560 452 T980 458 T1330 452 T${W} 478 V500 H0z`} fill="#f0dcae" />
      <path d={`M60 464 Q160 450 280 455 T660 451 T1080 457 T1400 462`} stroke="white" strokeWidth="4" strokeOpacity="0.85" fill="none" strokeLinecap="round" />
      {/* Lighthouse on its rock */}
      <g transform="translate(150 0)">
        <path d="M-58 478 Q-44 424 -6 420 Q44 420 66 478z" fill="#6f7d74" />
        <path d="M-17 424 L-11 286 h22 L17 424z" fill="#fbfaf5" />
        <path d="M-14.8 372 h29.6 l1.2 26 h-32z M-12.6 322 h25.2 l1.1 24 h-27.4z" fill="#d7503b" />
        <rect x="-16" y="279" width="32" height="8" fill="#33424b" />
        <rect x="-9" y="260" width="18" height="20" fill="#ffe9a3" />
        <path d="M-12 261 Q0 238 12 261z" fill="#d7503b" />
      </g>
      <Palm x={1260} y={474} height={130} />
      <Palm x={1310} y={476} height={100} />
      <Palm x={60} y={480} height={96} />
      {Array.from({ length: 14 }, (_, i) => (
        <Bush key={i} x={20 + i * 112} y={484} size={0.3 + rand(i + 60) * 0.3} color="#6cab55" />
      ))}
    </>
  );
});

/** Autumn silver grass (芒草) that catches the low sun. */
const SilverGrass = memo(function SilverGrass() {
  const W = 1800;
  return (
    <>
      <defs>
        <linearGradient id="dusk-field" x1="0" x2="1">
          <stop offset="0" stopColor="#7db05f" />
          <stop offset="0.15" stopColor="#b89a5e" />
          <stop offset="0.85" stopColor="#a58a63" />
          <stop offset="1" stopColor="#6f7173" />
        </linearGradient>
      </defs>
      <path d={`M0 420 Q300 396 640 412 T1300 404 T${W} 420 V588 H0z`} fill="url(#dusk-field)" />
      {Array.from({ length: 170 }, (_, i) => {
        const x = 60 + rand(i + 11) * (W - 200);
        const y = 432 + rand(i + 200) * 50;
        const h = 34 + rand(i + 77) * 42;
        return (
          <g key={i}>
            <path d={`M${x} ${y} q4 -${h / 2} 12 -${h}`} stroke="#8f7a45" strokeWidth="1.6" fill="none" />
            <path d={`M${x + 9} ${y - h + 14} q0 -18 14 -25 q4 14 -10 27z`} fill={i % 2 ? '#f7e3c2' : '#fff2dc'} opacity="0.92" />
          </g>
        );
      })}
    </>
  );
});

/** The night street: old shophouses with roof water tanks and power lines. The neon is in RoadSigns.jsx. */
const NightStreet = memo(function NightStreet() {
  const W = 4000;
  const start = SHOPS_START - 7400;
  return (
    <>
      <rect y="412" width={W} height="176" fill="#6f7173" />
      {SHOPFRONTS.map((shop, i) => {
        const height = 190 + shop.floors * 42;
        const top = 478 - height;
        return (
          <g key={shop.sign} transform={`translate(${start + i * SHOP_WIDTH} 0)`}>
            <rect width={SHOP_WIDTH - 6} height={height} y={top} fill={shop.wall} />
            <rect x="-4" y={top - 7} width={SHOP_WIDTH + 2} height="9" fill="#4a5358" />
            {/* Tiles */}
            <path
              d={Array.from({ length: Math.floor(height / 12) }, (_, n) => `M0 ${top + 8 + n * 12} h${SHOP_WIDTH - 6}`).join(' ')}
              stroke="black"
              strokeOpacity="0.07"
            />
            {/* Roof: a water tank or a little shed with plants */}
            {i % 2 ? (
              <g transform={`translate(${130 + (i % 3) * 18} ${top - 7})`}>
                <rect x="0" y="-40" width="34" height="34" rx="6" fill="#c4cfd4" />
                <path d="M3 -6 v6 M31 -6 v6" stroke="#4a5358" strokeWidth="3" />
              </g>
            ) : (
              <g transform={`translate(120 ${top - 7})`}>
                <path d="M0 0 v-30 l74 -9 v39z" fill="#6f8d78" />
                <circle cx="-14" cy="-9" r="10" fill="#3f8a4c" />
                <circle cx="-30" cy="-7" r="8" fill="#4c9a57" />
              </g>
            )}
            {/* Ground floor: the arcade you can walk under */}
            <rect x="8" y="296" width={SHOP_WIDTH - 22} height="182" fill="#39444b" />
          </g>
        );
      })}
      {/* Power lines in front of the houses */}
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${start - 120 + i * 250} 168 q125 ${26 + (i % 3) * 8} 250 0`} stroke="#20272c" strokeWidth="2" fill="none" />
      ))}
      {/* Garage at the end of the street */}
      <g transform="translate(3240 0)">
        <rect x="0" y="176" width="600" height="302" fill="#5f6b70" />
        <path d="M-16 180 L300 128 L616 180z" fill="#434d52" />
        <rect x="26" y="204" width="548" height="274" fill="#2c363c" />
      </g>
    </>
  );
});

/** 2050: green roofs, trees, a metro and quiet streets. */
const GreenCity = memo(function GreenCity() {
  const W = ROAD_LENGTH + 400 - 11300;
  return (
    <>
      <defs>
        <linearGradient id="fresh" x1="0" x2="1">
          <stop offset="0" stopColor="#6f7173" />
          <stop offset="0.12" stopColor="#6db56a" />
          <stop offset="1" stopColor="#5fae63" />
        </linearGradient>
      </defs>
      <rect y="412" width={W} height="176" fill="url(#fresh)" />
      {[
        [130, 96, 170, '#f4efe2'], [236, 80, 120, '#dfeceb'], [1150, 100, 190, '#eef1ea'], [1262, 88, 140, '#f6ecd9'], [1362, 110, 210, '#dfeceb'], [1490, 96, 150, '#f4efe2'],
        [1600, 120, 190, '#eef1ea'], [1735, 110, 150, '#f6ecd9'],
      ].map(([x, w, h, color], n) => (
        <g key={x}>
          <rect x={x} y={478 - h} width={w} height={h} rx="5" fill={color} />
          {Array.from({ length: Math.floor((h - 20) / 30) }, (_, f) => (
            <g key={f}>
              <rect x={x + 10} y={494 - h + f * 30} width={w - 20} height="13" rx="2" fill="#8fc7d1" />
              <path d={`M${x + 4} ${509 - h + f * 30} h${w - 8}`} stroke="#4c9a57" strokeWidth="5" strokeLinecap="round" strokeDasharray="10 5" />
            </g>
          ))}
          {n % 2 ? (
            <path d={`M${x + 12} ${478 - h} l8 -17 h${w - 40} l-8 17z`} fill="#1f5a8c" stroke="#cfe3ee" strokeWidth="2" />
          ) : (
            <g fill="#3f8a4c">
              {[0.2, 0.45, 0.72].map((p) => (
                <circle key={p} cx={x + w * p} cy={474 - h} r="13" />
              ))}
            </g>
          )}
        </g>
      ))}
      {/* The big hill with the 2050 letters */}
      <path d="M330 478 Q470 384 640 380 H980 Q1120 386 1250 478z" fill="#4c9a57" />
      <path d="M330 478 Q500 412 680 406 H950 Q1110 414 1250 478z" fill="#3f8a4c" />
      {[40, 100, 352, 1120, 1240, 1480, 1590, 1720].map((x, i) => (
        <Tree key={x} x={x} size={0.8 + (i % 3) * 0.2} />
      ))}
      {Array.from({ length: 20 }, (_, i) => (
        <g key={i}>
          <Bush x={20 + i * 96} y={484} size={0.4 + rand(i + 33) * 0.3} color={i % 2 ? '#3f8a4c' : '#5bab61'} />
          <circle cx={30 + i * 96} cy={470} r="3.5" fill={['#ff9ab0', '#ffd84d', '#ffffff'][i % 3]} />
          <circle cx={12 + i * 96} cy={474} r="3" fill={['#ffffff', '#ff9ab0', '#ffd84d'][i % 3]} />
        </g>
      ))}
    </>
  );
});

/** Grass at the very front, passing by faster than the road. */
export const Foreground = memo(function Foreground({ camera }) {
  const x = useTransform(camera, (c) => -((c * 1.3) % 900));
  return <motion.div className="road-foreground" style={{ x }} aria-hidden="true" />;
});
