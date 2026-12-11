// ─────────────────────────────────────────────────────────────
//  THE ROUTE of the About page road trip.
//
//  Everything on the road has an x position, measured in "road
//  units" from the start (0) to the end (ROAD_LENGTH). On a
//  1280×720 laptop, one unit is one pixel.
//
//  To move something, change its x. To add a tool or a date, add
//  a line to TOOLS or MILESTONES.
//  (Texts are English; the Chinese is in src/i18n/zh-ui.js.)
// ─────────────────────────────────────────────────────────────

export const ROAD_LENGTH = 12800;

// The places you can jump to from the dashboard. x = the middle of the screen when you stop there.
// cruise = take this many seconds when coming from the stop before, so you can read the shop signs on the way.
export const STOPS = [
  { id: 'start', x: 0, label: 'Start' },
  { id: 'creator', x: 1760, label: 'Creator' },
  { id: 'why', x: 2760, label: 'Why' },
  { id: 'tradeoffs', x: 3830, label: 'Tradeoffs' },
  { id: 'island', x: 5000, label: 'The island' },
  { id: 'timeline', x: 6560, label: 'Timeline' },
  { id: 'tools', x: 7900, label: 'Tools' },
  { id: 'engine', x: 10940, label: 'The engine', cruise: 12 },
  { id: 'finish', x: 12100, label: '2050' },
];

// The creator's own words (Nury wrote these: don't rephrase them)
export const CREATOR = 'My name is Nursoltan (Nury), and I’m currently an Informatics student at YZU.';
export const WHY = [
  'Well, I’ve always wondered why some politicians make certain decisions, and what would have happened if they had made the decision I wanted. So I made a game, or you could say a simulator, that simulates the decisions you make and shows you their results and consequences.',
  'This way, players can learn and realize that every decision has a reason behind it, because it affects something else. Every SDG improvement leads to something else being affected. The main message I want players to take away is that sustainability is about tradeoffs, and everything requires a sacrifice.',
  'As for why an island: managing an entire country would be complicated, so a simple island is a good starting point, hehehe.',
];
export const ENGINE =
  'The game’s rules live in plain JavaScript files (the “engine”), separate from the interface. Policies, events and citizens are data, so new content can be added without changing the code. Parts of the React code were written with the help of an AI coding assistant.';

// The kilometre signs at sunset. The dates come from the dev log.
export const MILESTONES = [
  { x: 6060, date: [11, 5], title: 'The idea', text: 'Four ideas on paper. I picked the island.' },
  { x: 6330, date: [11, 6], title: 'First playable game', text: '9 policies, 8 events and 5 citizens.' },
  { x: 6600, date: [11, 20], title: 'Time travel', text: 'Scroll from 2026 to 2050, and replay your own 24 years.' },
  { x: 6870, date: [12, 4], title: 'Going online', text: 'A world leaderboard, Chinese, sound and a 3D island.' },
  { x: 7140, date: [12, 11], title: 'Classmates’ feedback', text: 'Simpler, easier to read, and two new citizens.' },
];

// The shops on the night street: [name, what it does, letters on the tall sign, neon color]
export const SHOPS_START = 8300;
export const SHOP_WIDTH = 236;
export const TOOLS = [
  ['React', 'builds the interface from reusable components'],
  ['Vite', 'runs the development server and builds the site'],
  ['React Router', 'gives each page its own URL'],
  ['Framer Motion', 'animations: pop-ups, meters, the island'],
  ['Recharts', 'the charts on the results page'],
  ['SVG', 'the island map is drawn entirely in code'],
  ['Three.js', 'the 3D island'],
  ['Web Audio API', 'the sounds are generated in code, with no audio files'],
  ['localStorage', 'saves your game and past results in the browser'],
  ['Supabase', 'the online database behind the global leaderboard'],
];
// How each shop looks, in the same order: the tall sign, its neon color, the wall and the number of floors
export const SHOPFRONTS = [
  { sign: 'REACT', neon: '#5fe3ff', wall: '#7c8f97', floors: 2 },
  { sign: 'VITE', neon: '#ffd84d', wall: '#9a7f6c', floors: 3 },
  { sign: 'URL', neon: '#ff6f91', wall: '#6f8578', floors: 2 },
  { sign: 'MOVE', neon: '#c79bff', wall: '#93888f', floors: 3 },
  { sign: 'CHART', neon: '#7dffa8', wall: '#8b7a5e', floors: 2 },
  { sign: 'DRAW', neon: '#ff9c4a', wall: '#6d7f93', floors: 3 },
  { sign: '3D', neon: '#5fe3ff', wall: '#97786f', floors: 2 },
  { sign: 'SOUND', neon: '#ff6f91', wall: '#768a86', floors: 2 },
  { sign: 'SAVE', neon: '#ffd84d', wall: '#857591', floors: 3 },
  { sign: 'CLOUD', neon: '#7dffa8', wall: '#8f8467', floors: 2 },
];

// Where each citizen waits for a ride, in driving order
export const HITCHHIKERS = [
  { id: 'wei', x: 1250 },
  { id: 'mei', x: 2260 },
  { id: 'lin', x: 3260 },
  { id: 'anan', x: 4470 },
  { id: 'ahhai', x: 5560 },
  { id: 'fen', x: 8210 },
  { id: 'kai', x: 10600 },
];
