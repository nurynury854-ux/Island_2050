// ─────────────────────────────────────────────────────────────
//  THE SLIDES for the final presentation (Dec 2026, 3–6 min,
//  one to one: the teacher comes to my seat).
//
//  The main story is slides 1–8. Everything after "Thank you"
//  is an extra slide, only for questions.
//
//  Each slide is a block of data: an id, a title, how long to
//  talk, speaker notes (press N), and a component that draws it.
//  To change the order, move a block. To add a slide, copy one.
//  Numbers like "17 policies" are counted from the game's data,
//  so they stay correct when content is added.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import IslandMap from '../components/IslandMap.jsx';
import CitizenAvatar from '../components/CitizenAvatar.jsx';
import { formatMoney } from '../components/Bits.jsx';
import { SCENES } from '../game/scenes.js';
import { SDGS } from '../game/sdgs.js';
import { POLICIES } from '../game/policies.js';
import { EVENTS } from '../game/events.js';
import { ENDINGS, ENDING_BY_ID } from '../game/story.js';
import { CITIZENS, CITIZEN_IDS } from '../game/citizens.js';
import { TOTAL_TURNS, MAX_POLICIES_PER_TURN, VOTE_OUT_THRESHOLD, termLabel } from '../game/constants.js';
import { islandFeatures } from '../game/engine.js';
import { useGame } from '../game/GameContext.jsx';
import { createDemoGame } from '../game/demo.js';
import { markTutorialSeen, setReturnSlide } from '../game/storage.js';

// ── Small building blocks ──────────────────────────────────────

function Header({ kicker, children }) {
  return (
    <header className="s-header">
      <span className="kicker">{kicker}</span>
      <h2>{children}</h2>
    </header>
  );
}

// ── 1. Title ───────────────────────────────────────────────────

function TitleSlide() {
  const [sceneIndex, setSceneIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSceneIndex((i) => (i + 1) % SCENES.length), 3500);
    return () => clearInterval(timer);
  }, []);
  const scene = SCENES[sceneIndex];

  return (
    <div className="slide slide-ocean s-title">
      <div className="s-title-text">
        <span className="kicker">Web Programming · Final project</span>
        <h1>
          Island <em>2050</em>
        </h1>
        <p className="s-title-sub">A game about the UN Sustainable Development Goals</p>
        <p className="s-title-meta">One island · 24 years · every choice counts</p>
        <p className="s-title-by">Nursoltan (1143534) · December 2026</p>
      </div>
      <div className="s-title-map">
        <IslandMap stats={scene.stats} features={scene.features} />
        <AnimatePresence mode="wait">
          <motion.span
            key={scene.id}
            className="s-map-label"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
          >
            {scene.label}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── 2. The idea ────────────────────────────────────────────────

const TRADEOFFS = [
  { icon: '🏭', choice: 'Close the coal plant', good: 'Cleaner air, lower emissions', bad: 'Factory workers lose their jobs' },
  { icon: '💾', choice: 'Build a chip fab', good: 'Jobs and economic growth', bad: 'Drinks the water farmers need' },
  { icon: '🧱', choice: 'Build a sea wall', good: 'The city is safe from storms', bad: 'Coastal wildlife suffers' },
];

function IdeaSlide() {
  return (
    <div className="slide">
      <Header kicker="The idea">
        Sustainability isn’t one right answer.
        <br />
        It’s <em>tradeoffs</em>.
      </Header>
      <div className="s-tradeoffs">
        {TRADEOFFS.map((t) => (
          <div key={t.choice} className="s-card s-tradeoff">
            <div className="s-tradeoff-icon">{t.icon}</div>
            <h3>{t.choice}</h3>
            <p className="s-good">▲ {t.good}</p>
            <p className="s-bad">▼ {t.bad}</p>
          </div>
        ))}
      </div>
      <p className="s-foot">
        Instead of a website that <b>tells</b> you about the SDGs, Island 2050 makes you <b>make the choices</b> as the
        leader of <b>Penglai (蓬萊)</b>, a fictional island inspired by Taiwan.
      </p>
      <div className="s-facts s-facts-small">
        {[
          [TOTAL_TURNS, 'terms, 2026 → 2050'],
          [POLICIES.length, 'policies'],
          [EVENTS.length, 'events'],
          [SDGS.length, 'SDG scores'],
          [CITIZEN_IDS.length, 'citizens'],
          [ENDINGS.length, 'endings'],
        ].map(([n, label]) => (
          <div key={label} className="s-fact">
            <b>{n}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 3. Feedback → changes ──────────────────────────────────────
// What classmates said at the progress demo, and what changed because of it.
// The quotes and numbers are from docs/project-log/devlog.md (sessions 11 and 11b).

const FEEDBACK = [
  {
    icon: '🔍',
    said: '“The text is small, especially in the term report.”',
    changed: [
      'Small text is one size bigger on every page',
      'Term report rebuilt: people’s reactions on the left, the numbers on the right',
      'Event pop-up: the citizen on the left, your choices on the right',
    ],
    where: 'Every page · term report · event pop-up',
  },
  {
    icon: '☀️',
    said: '“The site is a bit dark.”',
    changed: ['Lighter sea on the map and a lighter Home page', 'Grey, green and red text made darker, so it’s easier to read'],
    where: 'Home · island map · all text',
  },
  {
    icon: '🧭',
    said: '“I wasn’t sure what to do first.” “A lot of buttons and text boxes.”',
    changed: [
      'One big “Start playing” button',
      'First term: 6 policies to pick from, not 17. Tutorial 6 → 4 steps',
      'Words on the first game screen: 876 → 326',
    ],
    where: 'Home · Setup · first term',
  },
  {
    icon: '🎵',
    said: 'More life while playing.',
    changed: ['Music and sound effects while you play, with an on/off button', 'Two new citizens: An-An and Auntie Fen'],
    where: 'Game · top bar',
  },
];

function FeedbackSlide() {
  return (
    <div className="slide s-feedback-slide">
      <Header kicker="After the progress demo">
        What classmates told me, and <em>what I changed</em>
      </Header>
      <div className="s-feedback">
        <div className="s-feedback-head">
          <span>They said</span>
          <span>What I changed</span>
          <span>Where</span>
        </div>
        {FEEDBACK.map((f, i) => (
          <div key={f.icon} className="s-feedback-row">
            <div className="s-feedback-said">
              <span className="s-feedback-num">{i + 1}</span>
              <span className="s-feedback-icon">{f.icon}</span>
              <p>{f.said}</p>
            </div>
            <ul>
              {f.changed.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <p className="s-feedback-where">{f.where}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 4. Before / after ──────────────────────────────────────────
// One before/after pair: before any feedback (commit e3933be) and now. The tabs switch the screen.
// The screenshots are 1440×900 (docs/feedback/final/ and docs/feedback/readability/).

const COMPARE = [
  { id: 'first-turn', name: 'First term', note: '17 policies → 6 · the bright button only appears after you pick one · 7 citizens' },
  { id: 'report', name: 'Term report', note: 'Bigger text · reactions on the left with what each person reacts to · numbers on the right' },
  { id: 'home', name: 'Home', note: 'Lighter · shorter text · one big “Start playing” button' },
  { id: 'sdgs', name: 'SDGs page', note: 'Six long cards → six tiles you click · about 480 words on screen → 120' },
  { id: 'about', name: 'About page', note: 'A page of text → a road trip: scroll to drive from a smoggy 2026 to a clean 2050' },
];

function CompareSlide() {
  const [view, setView] = useState(COMPARE[0]);
  return (
    <div className="slide s-compare-slide">
      <div className="s-compare-top">
        <Header kicker="Before and after">Same game, clearer site</Header>
        <div className="s-compare-tabs" role="tablist">
          {COMPARE.map((c) => (
            <button key={c.id} role="tab" aria-selected={view.id === c.id} onClick={() => setView(c)}>
              {c.name}
            </button>
          ))}
        </div>
      </div>
      <div className="s-compare">
        {['before', 'after'].map((when) => (
          <figure key={when}>
            <figcaption className={`s-compare-label s-compare-label-${when}`}>
              {when === 'before' ? 'Before feedback' : 'After'}
            </figcaption>
            <img src={`/presentation/feedback/${view.id}-${when}.jpg`} alt={`${view.name}, ${when} feedback`} />
          </figure>
        ))}
      </div>
      <p className="s-compare-note">{view.note}</p>
    </div>
  );
}

// ── 5. Since the progress demo ─────────────────────────────────

const PROMISED = [
  ['done', 'Global leaderboard + “what other leaders chose”', 'Online database (Supabase)'],
  ['done', 'Sound', 'Music made in code as it plays, plus effects'],
  ['done', 'Playtest, tune, check every source', 'Every real-world fact has a source'],
  ['dropped', 'Citizen photos with my own face', 'Too much work. Kept the drawn faces, added 2 citizens'],
];

const EXTRAS = [
  ['🧊', '3D island', 'Watch your own island change over 24 years. Click anything on it.'],
  ['🀄', '中文 / EN', `Every text of the site in Traditional Chinese.`],
  ['🚚', 'About page road trip', 'Scroll to drive a truck from a smoggy 2026 to a clean 2050.'],
  ['✂️', 'Shorter pages', 'SDGs page: 480 → 120 words. Learn page: 10 screens → 2.6.'],
];

function SinceSlide() {
  return (
    <div className="slide">
      <Header kicker="Since the progress demo">What I promised, and what I added</Header>
      <div className="s-since">
        <div className="s-card">
          <h3>Promised on Nov 27</h3>
          <ul className="s-promised">
            {PROMISED.map(([status, what, note]) => (
              <li key={what}>
                <span className={`s-check s-check-${status}`}>{status === 'done' ? '✓' : '✕'}</span>
                <span>
                  <b>{what}</b>
                  <span className="s-muted">{status === 'dropped' ? 'Dropped. ' : ''}{note}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="s-card">
          <h3>Not promised, but added</h3>
          <ul className="s-extras">
            {EXTRAS.map(([icon, what, note]) => (
              <li key={what}>
                <span className="s-extras-icon">{icon}</span>
                <span>
                  <b>{what}</b>
                  <span className="s-muted">{note}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ── Extra: the SDGs ────────────────────────────────────────────

function SdgSlide() {
  return (
    <div className="slide">
      <Header kicker="What’s at stake">Six SDGs, one island</Header>
      <div className="s-sdgs">
        {SDGS.map((sdg) => (
          <div key={sdg.id} className="s-sdg" style={{ '--sdg': sdg.color }}>
            <div className="s-sdg-num">{sdg.number}</div>
            <div>
              <h3>{sdg.name}</h3>
              <p>{sdg.measuredBy}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="s-foot">
        Every score is computed from the island’s stats, and the stats pull against each other. You can’t max out all six.
      </p>
    </div>
  );
}

// ── Extra: how a term works──────────────────────────────────────

const LOOP = [
  { icon: '📜', title: 'Plan', text: `Pass up to ${MAX_POLICIES_PER_TURN} policies you can afford. Some take years to build.` },
  { icon: '🌀', title: 'Event', text: 'Typhoons, droughts, price shocks. Choose how to respond.' },
  { icon: '📊', title: 'Report', text: 'Stats change and the citizens tell you what they think.' },
  { icon: '🗳️', title: 'Election', text: `Every 4 years. Below ${VOTE_OUT_THRESHOLD}% approval, you’re out.` },
];

function LoopSlide() {
  const facts = [
    [TOTAL_TURNS, 'terms, 2026 → 2050'],
    [POLICIES.length, 'policies'],
    [EVENTS.length, 'events'],
    [ENDINGS.length, 'endings'],
  ];
  return (
    <div className="slide">
      <Header kicker="How it works">One term = two years</Header>
      <div className="s-loop">
        {LOOP.map((step, i) => (
          <div key={step.title} className="s-loop-step">
            <div className="s-card">
              <div className="s-loop-icon">{step.icon}</div>
              <h3>
                {i + 1}. {step.title}
              </h3>
              <p>{step.text}</p>
            </div>
            {i < LOOP.length - 1 && <span className="s-loop-arrow">→</span>}
          </div>
        ))}
      </div>
      <div className="s-facts">
        {facts.map(([n, label]) => (
          <div key={label} className="s-fact">
            <b>{n}</b>
            <span>{label}</span>
          </div>
        ))}
        <div className="s-fact s-fact-people">
          <div className="s-avatars">
            {CITIZEN_IDS.map((id) => (
              <CitizenAvatar key={id} id={id} mood="happy" size={44} showBadge={false} />
            ))}
          </div>
          <span>{CITIZEN_IDS.length} citizens who react to everything</span>
        </div>
      </div>
    </div>
  );
}

// ── 6. Live demo ───────────────────────────────────────────────

function DemoSlide({ slideNumber }) {
  const { loadState } = useGame();
  const navigate = useNavigate();
  // Built once so the slide can show the demo island's real numbers.
  const demo = useMemo(() => createDemoGame(), []);

  // finished: false = the demo island in 2034, true = a finished 2050 (never sent to the leaderboard).
  function open(path, finished = null) {
    setReturnSlide(slideNumber); // shows "← Back to slides" in the top bar
    if (finished !== null) {
      markTutorialSeen(); // the tutorial would cover the screen on a fresh laptop
      loadState(finished ? createDemoGame({ finished: true }) : demo);
    }
    navigate(path);
  }

  const OPTIONS = [
    {
      icon: '🗳️',
      title: 'Hall of Islands',
      text: 'The global leaderboard and what other leaders chose',
      go: () => open('/hall'),
    },
    {
      icon: '🧊',
      title: '3D island',
      text: 'A finished island, all 24 years. Press ▶',
      go: () => open('/island-3d?view=yours', true),
    },
    {
      icon: '📊',
      title: 'A finished 2050',
      text: 'The report card and “You vs. the world”',
      go: () => open('/play/results', true),
    },
    {
      icon: '🚚',
      title: 'About: the road trip',
      text: '“Next stop” drives by itself',
      go: () => open('/about'),
    },
  ];

  return (
    <div className="slide slide-ocean s-demo">
      <div className="s-demo-text">
        <span className="kicker">Live demo</span>
        <h2>Let’s play.</h2>
      </div>
      <button className="s-demo-btn s-demo-main" onClick={() => open('/play', false)}>
        <span className="s-demo-icon">🏝️</span>
        <span>
          <b>Play one term · {termLabel(demo.turn)}</b>
          <span>
            The demo island, {Math.round(demo.stats.approval)}% approval, {formatMoney(demo.budget)} to spend. Pick a policy,
            answer the event, see the new term report.
          </span>
        </span>
        <span className="s-demo-go">Play →</span>
      </button>
      <div className="s-demo-grid">
        {OPTIONS.map((o) => (
          <button key={o.title} className="s-demo-btn" onClick={o.go}>
            <span className="s-demo-icon">{o.icon}</span>
            <span>
              <b>{o.title}</b>
              <span>{o.text}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="s-demo-small">
        “← Back to slides” in the top bar comes back here. The demo replaces any game in progress in this browser. 中文 is in the
        top bar of every page.
      </p>
    </div>
  );
}

// ── 7. Under the hood: the online database and testing ─────────

const RULES = [
  [true, 'Add a finished game'],
  [true, 'Read the leaderboard'],
  [false, 'Change or delete any game'],
  [false, 'Save an impossible score (e.g. 500)'],
];

const CHECKS = [
  ['🤖', 'Bots play 300 games per strategy', 'npm run balance · is the game fair, and not too easy?'],
  ['🀄', `Every text has a Chinese translation`, 'npm run i18n-check · a script lists anything missing'],
  ['🖱️', 'Clicked through 8 terms in a robot browser', 'At laptop size (1280×720): no errors, nothing cut off'],
  ['📚', 'Every real-world fact has a source', 'Checked again in December: 9 texts changed (e.g. nuclear, after the referendum)'],
];

function HoodSlide() {
  return (
    <div className="slide">
      <Header kicker="Under the hood">A free database, and a lot of testing</Header>
      <div className="s-hood">
        <div className="s-card">
          <h3>🌍 The global leaderboard</h3>
          <p className="s-hood-text">
            Finished games go to <b>Supabase</b>, an online database the browser can talk to without a server of my own. The
            free plan had no room for a new project, so the game got <b>its own table</b> inside one I already had.
          </p>
          <p className="s-hood-sub">Rules in the database decide what any visitor may do:</p>
          <ul className="s-rules">
            {RULES.map(([ok, text]) => (
              <li key={text} className={ok ? 's-rule-ok' : 's-rule-no'}>
                <span>{ok ? '✓' : '✕'}</span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="s-card">
          <h3>🧪 How I checked it works</h3>
          <ul className="s-checks">
            {CHECKS.map(([icon, what, how]) => (
              <li key={what}>
                <span className="s-extras-icon">{icon}</span>
                <span>
                  <b>{what}</b>
                  <span className="s-muted">{how}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="s-hood-find">
            The bots caught that an earlier version was <b>too easy</b> (the best ending in 75–99% of games), so I retuned it.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Extra: site map ────────────────────────────────────────────

function SitemapSlide() {
  return (
    <div className="slide s-image-slide">
      <img src="/presentation/00-sitemap.png" alt="Site map: Home → Setup → Game → Results → Hall, plus Learn, SDGs and About" />
    </div>
  );
}

// ── Extra: wireframes ─────────────────────────────────────────

const WIREFRAMES = [
  { file: '01-home', name: 'Home', status: 'built' },
  { file: '02-setup', name: 'Setup', status: 'built' },
  { file: '03a-game', name: 'Game: dashboard', status: 'built' },
  { file: '03b-game-turn', name: 'Game: one term', status: 'built' },
  { file: '04-results', name: 'Results', status: 'built' },
  { file: '05-learn', name: 'Learn', status: 'built' },
  { file: '06-sdgs', name: 'The SDGs', status: 'built' },
  { file: '07-hall', name: 'Hall of Islands', status: 'built' },
  { file: '08-about', name: 'About', status: 'built' },
];

function WireframesSlide() {
  const [open, setOpen] = useState(null);
  return (
    <div className="slide s-wireframes">
      <div className="s-wf-side">
        <Header kicker="Planning">Every page, wireframed</Header>
        <p>8 pages, drawn before and during building. Numbered notes explain each part. All 8 are built now.</p>
        <ul className="s-wf-legend">
          <li>
            <span className="s-pill s-pill-built">Built</span> works in the live site
          </li>
          <li>
            <span className="s-wf-dashed" /> dashed = was still planned when I drew it
          </li>
        </ul>
        <p className="s-wf-hint">Click a page to enlarge it.</p>
      </div>
      <div className="s-wf-grid">
        {WIREFRAMES.map((w) => (
          <button key={w.file} className="s-wf-thumb" onClick={() => setOpen(w)}>
            <img src={`/presentation/${w.file}.png`} alt={`Wireframe: ${w.name}`} />
            <span className="s-wf-label">
              {w.name}
              <span className={`s-pill s-pill-${w.status}`}>{w.status === 'built' ? 'Built' : 'Partial'}</span>
            </span>
          </button>
        ))}
      </div>
      {open && (
        <button className="s-lightbox" onClick={() => setOpen(null)} aria-label="Close">
          <img src={`/presentation/${open.file}.png`} alt={`Wireframe: ${open.name}`} />
        </button>
      )}
    </div>
  );
}

// ── Extra: the code ────────────────────────────────────────────

function CodeSlide() {
  return (
    <div className="slide">
      <Header kicker="Under the hood">The engine is the rules. React is the screen.</Header>
      <div className="s-arch">
        <div className="s-arch-box">
          <h3>📄 Data</h3>
          <code>policies.js · events.js · citizens.js · story.js</code>
          <p>
            {POLICIES.length} policies, {EVENTS.length} events, {ENDINGS.length} endings
          </p>
        </div>
        <span className="s-arch-arrow">→</span>
        <div className="s-arch-box s-arch-engine">
          <h3>⚙️ Engine</h3>
          <code>engine.js</code>
          <p>Plain JavaScript. Game state in → new state out. No React inside.</p>
        </div>
        <span className="s-arch-arrow">→</span>
        <div className="s-arch-box">
          <h3>🖥️ Screens</h3>
          <code>pages/ · components/</code>
          <p>React draws the state and calls the engine when you click.</p>
        </div>
      </div>
      <div className="s-code-row">
        <pre className="s-code">
          <span className="s-code-comment">{'// policies.js: one policy = one block of data\n'}</span>
          {`{
  id: 'carbonTax',
  name: 'Carbon Tax',
  cost: 0,
  upkeep: -12,           `}
          <span className="s-code-comment">{'// earns $12M every term'}</span>
          {`
  instant: { approval: -8 },
  onComplete: { emissions: -8, gdp: -2 },
  perTurn: { emissions: -1 },
  sdgs: ['sdg13'],
}`}
        </pre>
        <ul className="s-also">
          <li>
            <b>The island map</b> is ~400 lines of hand-written SVG, redrawn from the game state
          </li>
          <li>
            <b>8 pages</b> with React Router · animations with Framer Motion · charts with Recharts · <b>3D</b> with
            Three.js
          </li>
          <li>
            <b>Saves</b> to the browser (localStorage) · <b>leaderboard</b> on Supabase · <b>hosted</b> on Vercel
          </li>
          <li>
            <b>These slides</b> are a page of the same site
          </li>
        </ul>
      </div>
    </div>
  );
}

// ── Extra: balance testing ────────────────────────────────────

// From `npm run balance` (300 games per strategy, Standard difficulty, run again on Dec 15).
const BALANCE = [
  { strategy: 'Do nothing', greenHaven: 0, balancedFuture: 0, votedOut: 0, other: 99 },
  { strategy: 'Random', greenHaven: 45, balancedFuture: 32, votedOut: 23, other: 0 },
  { strategy: 'Green first', greenHaven: 73, balancedFuture: 16, votedOut: 10, other: 0 },
  { strategy: 'Money first', greenHaven: 76, balancedFuture: 23, votedOut: 0, other: 0 },
  { strategy: 'Fix weakest SDG', greenHaven: 49, balancedFuture: 48, votedOut: 3, other: 0 },
];

function BalanceSlide() {
  const bars = [
    { key: 'greenHaven', name: ENDING_BY_ID.greenHaven.title, color: ENDING_BY_ID.greenHaven.color },
    { key: 'balancedFuture', name: ENDING_BY_ID.balancedFuture.title, color: ENDING_BY_ID.balancedFuture.color },
    { key: 'votedOut', name: ENDING_BY_ID.votedOut.title, color: ENDING_BY_ID.votedOut.color },
    { key: 'other', name: 'Other (mostly Rich but Burning)', color: ENDING_BY_ID.richButBurning.color },
  ];
  return (
    <div className="slide">
      <Header kicker="Testing">Bots play 300 games per strategy</Header>
      <div className="s-balance">
        <div className="s-card s-chart">
          <BarChart width={700} height={400} data={BALANCE} layout="vertical" margin={{ top: 4, right: 20, left: 20, bottom: 0 }}>
            <CartesianGrid horizontal={false} stroke="#eee5d3" />
            <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 13 }} />
            <YAxis type="category" dataKey="strategy" width={120} tick={{ fontSize: 14, fontWeight: 700 }} />
            <Tooltip formatter={(v) => `${v}%`} />
            <Legend wrapperStyle={{ fontSize: 13 }} />
            {bars.map((b) => (
              <Bar key={b.key} dataKey={b.key} name={b.name} stackId="endings" fill={b.color} isAnimationActive={false} />
            ))}
          </BarChart>
          <p className="s-chart-note">How each game ended · Standard difficulty · npm run balance</p>
        </div>
        <ul className="s-insights">
          <li>
            <b>Doing nothing</b> ends “Rich but Burning” almost every time.
          </li>
          <li>
            <b>“Money first” wins as often as “green first”</b>: its first pick is the carbon tax, which then pays for the
            green projects.
          </li>
          <li>
            The bots caught that an earlier version was <b>too easy</b> (Green Haven in 75–99% of games), so I retuned
            taxes and income.
          </li>
        </ul>
      </div>
    </div>
  );
}

// ── Extra: challenges ──────────────────────────────────────────

const CHALLENGES = [
  {
    icon: '⚛️',
    title: 'I hadn’t learned React',
    problem: 'A game has a lot of changing state, and React wasn’t taught in the course.',
    fix: 'Kept the rules in plain JavaScript I can read. AI helped with the React parts, and the code is heavily commented.',
  },
  {
    icon: '🌏',
    title: 'Fictional numbers, real facts',
    problem: 'The game’s numbers are tuned for fun, but the project must be really about the SDGs.',
    fix: 'The Learn page links every policy to real Taiwan facts. Every fact has a source in sources.md, and all were checked again in December.',
  },
  {
    icon: '⚖️',
    title: 'Balance',
    problem: 'First too much money, then too easy after adding content.',
    fix: 'Wrote a bot tester that plays thousands of games, then tuned until choices really matter.',
  },
];

function ChallengesSlide() {
  return (
    <div className="slide">
      <Header kicker="What was hard">Challenges</Header>
      <div className="s-challenges">
        {CHALLENGES.map((c) => (
          <div key={c.title} className="s-card s-challenge">
            <div className="s-tradeoff-icon">{c.icon}</div>
            <h3>{c.title}</h3>
            <p className="s-problem">{c.problem}</p>
            <p className="s-fix">
              <b>What I did:</b> {c.fix}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 8. Thank you ───────────────────────────────────────────────

function ThanksSlide() {
  const act = SCENES.find((s) => s.id === 'act');
  return (
    <div className="slide slide-ocean s-thanks">
      <div>
        <h2>Thank you!</h2>
        <p className="s-thanks-q">Questions?</p>
        <p className="s-thanks-url">
          Play it yourself:
          <br />
          <b>{window.location.host}</b>
        </p>
      </div>
      <div className="s-thanks-map" aria-hidden="true">
        <IslandMap stats={act.stats} features={act.features} />
      </div>
    </div>
  );
}

// ── The running order ──────────────────────────────────────────
// time = roughly how long to talk. Slides 1–8 ≈ 5 min, with 2 min of demo.
// extra: true = after "Thank you", only if the teacher asks about it.

export const SLIDES = [
  {
    id: 'title',
    title: 'Island 2050',
    time: '10 s',
    Slide: TitleSlide,
    notes: [
      'Hi, I’m Nursoltan. My project is Island 2050, a game about the UN Sustainable Development Goals.',
      'The island here shows three futures: today, 2050 if we act, and 2050 if we don’t.',
    ],
  },
  {
    id: 'idea',
    title: 'The idea',
    time: '30 s',
    Slide: IdeaSlide,
    notes: [
      'Quick reminder of the idea: every sustainable choice has a cost. A chip fab gives jobs but uses the water farmers need.',
      'You lead Penglai, an island like Taiwan, for 12 terms from 2026 to 2050. Every 4 years there’s an election.',
    ],
  },
  {
    id: 'feedback',
    title: 'Feedback → changes',
    time: '1 min',
    Slide: FeedbackSlide,
    notes: [
      'At the progress demo, classmates gave me feedback. These are the four things I changed because of it.',
      '1. Text too small, especially the term report: bigger text everywhere, and I rebuilt the report and the event pop-up.',
      '2. Too dark: lighter sea and Home page, and darker grey text so it reads better.',
      '3. Not sure what to do first: one Start button, only 6 policies in the first term, and the first screen went from 876 words to 326.',
      '4. Sound and two new citizens, An-An and Auntie Fen.',
    ],
  },
  {
    id: 'compare',
    title: 'Before / after',
    time: '45 s',
    Slide: CompareSlide,
    notes: [
      'Left is before any feedback, right is now. The tabs switch the screen.',
      'First term: 6 clear cards with the price on top, and the bright button only appears after you pick a policy.',
      'Click “Term report” to show the new layout: reactions on the left, numbers on the right.',
      'SDGs page: six long cards became six tiles you click. About page: a page of text became the road trip.',
    ],
  },
  {
    id: 'since',
    title: 'Since the progress demo',
    time: '30 s',
    Slide: SinceSlide,
    notes: [
      'On Nov 27 I promised a global leaderboard, sound, and checking every source. All done.',
      'Honestly, I dropped the photos of me as the citizens. It was too much work, so I kept the drawings and added two citizens.',
      'Extras I didn’t promise: the 3D island, a full Chinese version, and the About page as a road trip.',
    ],
  },
  {
    id: 'demo',
    title: 'Live demo',
    time: '2 min',
    Slide: DemoSlide,
    notes: [
      'Play one term: pick a policy, end the term, answer the event, show the new term report. (Sound on.)',
      '“← Back to slides”, then the 3D island: press ▶ to play the 24 years, click a building.',
      'If there’s time: the Hall of Islands (real players from everywhere), then the About road trip with “Next stop”.',
      'On any page, 中文 in the top bar switches the whole site to Chinese.',
    ],
  },
  {
    id: 'hood',
    title: 'Under the hood',
    time: '30 s',
    Slide: HoodSlide,
    notes: [
      'The leaderboard uses Supabase. No server code: the rules live in the database itself.',
      'Anyone can add a game and read the board, nobody can change or delete one, and impossible scores are refused.',
      'The free plan only allows 2 projects, so the game has its own table inside one I already had. It cost nothing and was faster.',
      'Testing: bots play hundreds of games, a script checks every translation, and a robot browser clicks through the game.',
    ],
  },
  {
    id: 'thanks',
    title: 'Thank you',
    Slide: ThanksSlide,
    notes: ['Thank you! The link is on the screen, so you can play it yourself. Any questions?'],
  },

  // ── Extra slides, only for questions ──
  {
    id: 'sdgs',
    title: 'Extra: Six SDGs',
    extra: true,
    Slide: SdgSlide,
    notes: [
      'The game follows six of the 17 SDGs: energy, climate, cities, water, economy and nature.',
      'Each score is calculated from the island’s stats, and they pull against each other.',
    ],
  },
  {
    id: 'loop',
    title: 'Extra: How a term works',
    extra: true,
    Slide: LoopSlide,
    notes: [
      'Each term: pick up to two policies, face a random event, then see the report and what citizens think.',
      'Every four years there’s an election. Under 35% approval, you’re voted out.',
    ],
  },
  {
    id: 'sitemap',
    title: 'Extra: Site map',
    extra: true,
    Slide: SitemapSlide,
    notes: ['8 pages. The main flow is Home → Setup → Game → Results → Hall of Islands.'],
  },
  {
    id: 'wireframes',
    title: 'Extra: Wireframes',
    extra: true,
    Slide: WireframesSlide,
    notes: ['Every page was wireframed first. At the progress demo three were partial; now all 8 are built.'],
  },
  {
    id: 'code',
    title: 'Extra: The code',
    extra: true,
    Slide: CodeSlide,
    notes: [
      'The game rules are plain JavaScript, separate from React.',
      'Content is data: a policy is a block like this one, so adding content doesn’t mean changing the code.',
    ],
  },
  {
    id: 'balance',
    title: 'Extra: Testing with bots',
    extra: true,
    Slide: BalanceSlide,
    notes: [
      'Doing nothing ends “Rich but Burning”. Playing well usually reaches Green Haven, but not always.',
      '“Money first” does as well as “green first”, because the carbon tax pays for the green projects.',
    ],
  },
  {
    id: 'challenges',
    title: 'Extra: Challenges',
    extra: true,
    Slide: ChallengesSlide,
    notes: [
      'React wasn’t taught in class, so the rules are in plain JavaScript I can read and explain.',
      'The game numbers are made up for balance, so the real facts live on the Learn page with sources.',
    ],
  },
];
