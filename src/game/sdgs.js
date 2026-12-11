// ─────────────────────────────────────────────────────────────
//  The six SDGs the game tracks, and how each score is calculated
//  from the island's stats. Each score is 0–100.
//  Colors are the official UN SDG colors.
//  `parts` explains the score on the SDGs page: keep it the same as `score`.
// ─────────────────────────────────────────────────────────────

const clamp = (n) => Math.max(0, Math.min(100, n));

export const SDGS = [
  {
    id: 'sdg7',
    number: '7',
    short: 'Energy',
    name: 'Affordable & Clean Energy',
    icon: '🔋',
    color: '#FCC30B',
    measuredBy: 'Share of energy from renewables (80% or more = full score).',
    why: 'Most of an island’s emissions come from burning coal and gas for electricity.',
    parts: [{ stat: 'renewable', label: 'Renewable energy', weight: 100 }],
    score: (s) => clamp(s.renewable * 1.25),
  },
  {
    id: 'sdg13',
    number: '13',
    short: 'Climate',
    name: 'Climate Action',
    icon: '🌡️',
    color: '#3F7E44',
    measuredBy: 'Low emissions (70%) plus readiness for climate disasters (30%).',
    why: 'Cut emissions so things don’t get worse, and prepare for the changes already coming.',
    parts: [
      { stat: 'emissions', label: 'Low emissions', weight: 70 },
      { stat: 'resilience', label: 'Resilience', weight: 30 },
    ],
    score: (s) => clamp((100 - s.emissions) * 0.7 + s.resilience * 0.3),
  },
  {
    id: 'sdg11',
    number: '11',
    short: 'Cities',
    name: 'Sustainable Cities & Communities',
    icon: '🏙️',
    color: '#FD9D24',
    measuredBy: 'Disaster resilience (50%) plus air quality (50%).',
    why: 'A good city is safe from storms and floods, and has air you can breathe.',
    parts: [
      { stat: 'resilience', label: 'Resilience', weight: 50 },
      { stat: 'airQuality', label: 'Air quality', weight: 50 },
    ],
    score: (s) => clamp(s.resilience * 0.5 + s.airQuality * 0.5),
  },
  {
    id: 'sdg6',
    number: '6',
    short: 'Water',
    name: 'Clean Water & Sanitation',
    icon: '💧',
    color: '#26BDE2',
    measuredBy: 'Water reserves.',
    why: 'Islands can’t import rivers. Farms, homes and factories all share the same rain.',
    parts: [{ stat: 'water', label: 'Water', weight: 100 }],
    score: (s) => clamp(s.water),
  },
  {
    id: 'sdg8',
    number: '8',
    short: 'Economy',
    name: 'Decent Work & Economic Growth',
    icon: '💼',
    color: '#A21942',
    measuredBy: 'The economy index.',
    why: 'People need jobs, and a broke government can’t pay for green projects.',
    parts: [{ stat: 'gdp', label: 'Economy', weight: 100 }],
    score: (s) => clamp(s.gdp),
  },
  {
    id: 'sdg14',
    number: '14·15',
    short: 'Nature',
    name: 'Life Below Water & On Land',
    icon: '🐟',
    color: '#0A97D9',
    measuredBy: 'Ecosystem health: fish stocks, wetlands, forests.',
    why: 'Fishermen, farmers and tourists all depend on healthy seas and land.',
    parts: [{ stat: 'ecosystem', label: 'Ecosystem', weight: 100 }],
    score: (s) => clamp(s.ecosystem),
  },
];

export function computeSdgScores(stats) {
  const scores = {};
  for (const sdg of SDGS) scores[sdg.id] = Math.round(sdg.score(stats));
  return scores;
}

export function overallScore(stats) {
  const scores = Object.values(computeSdgScores(stats));
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}
