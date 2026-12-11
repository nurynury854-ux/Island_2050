// ─────────────────────────────────────────────────────────────
//  SOUND: all made in code with the Web Audio API
//  (no audio files to download, no copyright questions).
//
//  Where the sounds are used:
//    • while playing (Play.jsx):
//        startMusic()   calm background music + quiet waves
//        cardSound()    picking / un-picking a policy card
//        passSound()    ending the term
//        eventSound()   something happens: a low warning, or a bright chime
//        choiceSound()  answering the event
//        builtSound()   a project is finished
//    • the 2026 → 2050 replay before the report card:
//        oceanBed()  soft waves underneath
//        termNote()  one note per term, climbing as time passes
//        endingChord() when your ending appears
//    • the election result in the term report: electionSound()
//    • the road trip on the About page: honkSound(), pickupSound()
//
//  How a sound is made: an oscillator makes a tone (sine = soft,
//  triangle = a bit brighter), a gain node shapes its volume
//  (fast rise, slow fade = a plucked/bell sound), and everything
//  goes through one "master" volume knob to the speakers.
//
//  Browsers only allow sound after the visitor has clicked
//  something, so the audio system is started on the first click.
//  The mute choice is remembered in the browser.
// ─────────────────────────────────────────────────────────────

const SOUND_KEY = 'island2050.sound';
const MASTER_VOLUME = 0.4;

let ctx = null; // the AudioContext, made on the first click
let master = null; // the master volume knob
let on = readSetting();
const listeners = new Set();

function readSetting() {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

// ── On / off (React components use useSoundOn in SoundToggle.jsx) ──

export const isSoundOn = () => on;

export function setSoundOn(next) {
  on = next;
  try {
    localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
  } catch {
    /* storage unavailable: ignore */
  }
  // Pausing the whole audio system silences anything already playing (like the waves).
  if (ctx) {
    if (next) ctx.resume();
    else ctx.suspend();
  }
  listeners.forEach((fn) => fn());
}

export function subscribeSound(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** The audio system, or null if sound is off or not possible. */
function audio() {
  if (!on) return null;
  if (!ctx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = MASTER_VOLUME;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Start (or wake up) the audio system on the first click or key press.
if (typeof window !== 'undefined') {
  const unlock = () => on && audio();
  window.addEventListener('pointerdown', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });
}

// ── Building blocks ──────────────────────────────────────────

/** One note: rises quickly to `volume`, then fades out over `length` seconds. `out` = where it goes. */
function tone(freq, when, length, { type = 'sine', volume = 0.2, attack = 0.008, bend = 0, out = master } = {}) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  if (bend) osc.frequency.exponentialRampToValueAtTime(freq * bend, when + length);
  env.gain.setValueAtTime(0, when);
  env.gain.linearRampToValueAtTime(volume, when + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, when + length);
  osc.connect(env).connect(out);
  osc.start(when);
  osc.stop(when + length + 0.05);
}

/** A soft bell / marimba: the note plus a quiet, quickly fading overtone. */
function bell(freq, when, length = 0.9, volume = 0.16, out = master) {
  tone(freq, when, length, { volume, out });
  tone(freq * 4, when, length * 0.25, { volume: volume * 0.25, out });
}

// Notes of the C major pentatonic scale (no notes can clash), from C4 upwards.
const PENTATONIC = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0, 880.0, 1046.5, 1174.7, 1318.5];
const note = (name) => ({ A2: 110, D3: 146.8, F3: 174.6, A3: 220, C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392, A4: 440, C5: 523.3, E5: 659.3, G5: 784, C6: 1046.5 })[name];

// ── The sounds ───────────────────────────────────────────────

/**
 * One note per term of the replay. The melody climbs as the years pass.
 * scoreChange > 0: a clear bell. scoreChange < 0: the same note, but duller and sagging,
 * so you can *hear* the good and bad terms.
 */
export function termNote(step, scoreChange) {
  if (!audio()) return;
  const t = ctx.currentTime;
  const freq = PENTATONIC[Math.min(step, PENTATONIC.length - 1)];
  if (scoreChange >= 0) bell(freq, t, 0.9, 0.15);
  else tone(freq, t, 0.6, { type: 'triangle', volume: 0.09, bend: 0.94 });
}

// Which chord each ending gets: bright, bittersweet or dark.
const ENDING_MOOD = {
  greenHaven: 'good',
  balancedFuture: 'good',
  richButBurning: 'mixed',
  strugglingIsland: 'mixed',
  sinkingIsland: 'bad',
  votedOut: 'bad',
};

/** The chord when your ending appears at the end of the replay. */
export function endingChord(endingId) {
  if (!audio()) return;
  const t = ctx.currentTime;
  const mood = ENDING_MOOD[endingId] ?? 'mixed';
  if (mood === 'good') {
    // A quick rising arpeggio that blooms into a bright major chord
    ['C4', 'E4', 'G4', 'C5', 'E5', 'G5'].forEach((n, i) => bell(note(n), t + i * 0.07, 2.2, 0.12));
    tone(note('C6'), t + 0.45, 1.8, { volume: 0.05 });
  } else if (mood === 'mixed') {
    // A gentle major-seventh chord: pretty, but unresolved
    ['F3', 'C4', 'E4', 'A4'].forEach((n, i) => tone(note(n), t + i * 0.12, 2.4, { type: 'triangle', volume: 0.07, attack: 0.05 }));
  } else {
    // A slow, low minor chord that sinks
    ['D3', 'F3', 'A3'].forEach((n, i) => tone(note(n), t + i * 0.18, 2.8, { type: 'triangle', volume: 0.09, attack: 0.15, bend: 0.97 }));
    tone(note('A2'), t, 3, { volume: 0.12, attack: 0.3 });
  }
}

/** The election result: a little rising fanfare, or a falling sigh. */
export function electionSound(won) {
  if (!audio()) return;
  const t = ctx.currentTime;
  if (won) ['G4', 'C5', 'E5'].forEach((n, i) => bell(note(n), t + i * 0.11, 1.1, 0.14));
  else ['E4', 'C4', 'A3'].forEach((n, i) => tone(note(n), t + i * 0.22, 0.9, { type: 'triangle', volume: 0.1, bend: 0.96 }));
}

// ── While playing: short effects ─────────────────────────────

/** Picking a policy card: two quick notes going up. Un-picking it: the same notes going down. */
export function cardSound(picked) {
  if (!audio()) return;
  const t = ctx.currentTime;
  const [first, second] = picked ? ['G4', 'C5'] : ['C5', 'G4'];
  tone(note(first), t, 0.14, { type: 'triangle', volume: 0.22 });
  tone(note(second), t + 0.07, 0.22, { type: 'triangle', volume: 0.22 });
}

/** Ending the term: a soft low "thump", like a stamp on paper. */
export function passSound() {
  if (!audio()) return;
  const t = ctx.currentTime;
  tone(150, t, 0.22, { volume: 0.4, attack: 0.004, bend: 0.45 });
  tone(note('C5'), t + 0.1, 0.3, { type: 'triangle', volume: 0.05 });
}

/** An event appears. Bad news: two low, sagging notes. Good (or no) news: a bright little chime. */
export function eventSound(isBad) {
  if (!audio()) return;
  const t = ctx.currentTime + 0.35; // after the "thump" of ending the term
  if (isBad) {
    ['A3', 'F3'].forEach((n, i) => tone(note(n), t + i * 0.24, 0.9, { type: 'triangle', volume: 0.28, attack: 0.03, bend: 0.97 }));
    tone(82, t, 1.2, { volume: 0.2, attack: 0.05 });
  } else {
    ['E4', 'G4', 'C5'].forEach((n, i) => bell(note(n), t + i * 0.09, 0.9, 0.2));
  }
}

/** Answering an event: one short, neutral note. */
export function choiceSound() {
  if (!audio()) return;
  tone(note('E4'), ctx.currentTime, 0.28, { type: 'triangle', volume: 0.24 });
}

/** A project is finished: three happy notes going up. */
export function builtSound() {
  if (!audio()) return;
  const t = ctx.currentTime;
  ['C5', 'E5', 'G5'].forEach((n, i) => bell(note(n), t + 0.15 + i * 0.1, 0.8, 0.18));
}

// ── While playing: background music ──────────────────────────
// Nothing is recorded: the music is made up as it plays. Every bar (8 seconds) one soft chord
// fades in and out, and on top of it random notes of the same scale, so it never repeats exactly.

const BAR = 8; // seconds per chord
const STEPS = 16; // chances for a melody note per chord (one every half second)
const CHORDS = {
  // The island is doing fine: warm, open chords (C, A minor, F, G)
  bright: [
    [130.8, 196, 329.6],
    [110, 164.8, 261.6],
    [87.3, 174.6, 261.6],
    [98, 196, 293.7],
  ],
  // The island is in trouble: lower and darker (A minor, F, D minor, E minor)
  dark: [
    [110, 164.8, 261.6],
    [87.3, 130.8, 220],
    [73.4, 146.8, 220],
    [82.4, 164.8, 246.9],
  ],
};

let musicMood = 'bright';
/** Changes the chords from the next bar on. score = the island's overall SDG score (0–100). */
export function setMusicMood(score) {
  musicMood = score < 38 ? 'dark' : 'bright';
}

/** Starts the background music and quiet waves. Returns a function that fades them out. */
export function startMusic() {
  if (!audio()) return () => {};

  // The music has its own volume knob, so all of it can fade in and out together.
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0, ctx.currentTime);
  bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 3);
  // Cutting the high tones makes the chords sound soft and far away.
  const soften = ctx.createBiquadFilter();
  soften.type = 'lowpass';
  soften.frequency.value = 900;
  soften.connect(bus);
  bus.connect(master);
  const stopWaves = oceanBed(0.5);

  let bar = 0;
  let nextBar = ctx.currentTime + 0.1;

  function writeBar(start) {
    const chords = CHORDS[musicMood];
    for (const freq of chords[bar % chords.length]) pad(freq, start, soften);
    for (let i = 0; i < STEPS; i++) {
      if (Math.random() > (musicMood === 'dark' ? 0.16 : 0.26)) continue;
      const freq = PENTATONIC[Math.floor(Math.random() * 9)];
      bell(freq, start + (i * BAR) / STEPS, 2.2, 0.035 + Math.random() * 0.025, bus);
    }
    bar++;
  }

  // Check twice a second whether the next bar has to be written (one second before it starts).
  const timer = setInterval(() => {
    if (ctx.currentTime > nextBar - 1) {
      writeBar(Math.max(nextBar, ctx.currentTime));
      nextBar = Math.max(nextBar, ctx.currentTime) + BAR;
    }
  }, 500);

  return () => {
    clearInterval(timer);
    stopWaves();
    const now = ctx.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(bus.gain.value, now);
    bus.gain.linearRampToValueAtTime(0, now + 0.8);
    setTimeout(() => bus.disconnect(), 1500);
  };
}

/** One long, soft note of a chord: fades in, holds, and fades out into the next bar. */
function pad(freq, when, out) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  osc.detune.value = Math.random() * 8 - 4; // a tiny bit out of tune sounds warmer
  env.gain.setValueAtTime(0, when);
  env.gain.linearRampToValueAtTime(0.07, when + 2.5);
  env.gain.setValueAtTime(0.07, when + BAR - 1);
  env.gain.linearRampToValueAtTime(0, when + BAR + 2);
  osc.connect(env).connect(out);
  osc.start(when);
  osc.stop(when + BAR + 2.1);
}

// Don't keep playing in a tab nobody is looking at.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !on) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  });
}

/**
 * Soft ocean waves under the replay and the music: filtered noise whose volume slowly rises
 * and falls like waves. Returns a function that fades it out.
 */
export function oceanBed(volume = 1) {
  if (!audio()) return () => {};
  const t = ctx.currentTime;

  // Two seconds of random noise, looped
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  // Keep only the low rumble of the noise
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;

  // The waves: a very slow wobble (0.18 times a second) on the volume
  const waves = ctx.createGain();
  waves.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  const lfoDepth = ctx.createGain();
  lfo.frequency.value = 0.18;
  lfoDepth.gain.value = 0.035;
  lfo.connect(lfoDepth).connect(waves.gain);

  // Fade in, so it doesn't start abruptly
  const fade = ctx.createGain();
  fade.gain.setValueAtTime(0, t);
  fade.gain.linearRampToValueAtTime(volume, t + 1.2);

  noise.connect(filter).connect(waves).connect(fade).connect(master);
  noise.start(t);
  lfo.start(t);

  return () => {
    const now = ctx.currentTime;
    fade.gain.cancelScheduledValues(now);
    fade.gain.setValueAtTime(fade.gain.value, now);
    fade.gain.linearRampToValueAtTime(0, now + 0.6);
    noise.stop(now + 0.7);
    lfo.stop(now + 0.7);
  };
}

// ── The road trip on the About page ──────────────────────────

/** The truck's horn: two short beeps of two notes at once. */
export function honkSound() {
  if (!audio()) return;
  const t = ctx.currentTime;
  for (const start of [0, 0.2]) {
    tone(392, t + start, 0.15, { type: 'square', volume: 0.07 });
    tone(494, t + start, 0.15, { type: 'square', volume: 0.07 });
  }
}

/**
 * A citizen hops onto the truck. Scrolling doesn't count as a click for the browser, so this only
 * plays if the sound system was already started by an earlier click.
 */
export function pickupSound() {
  if (!on || ctx?.state !== 'running') return;
  const t = ctx.currentTime;
  bell(note('G4'), t, 0.4, 0.12);
  bell(note('C5'), t + 0.08, 0.5, 0.12);
}
