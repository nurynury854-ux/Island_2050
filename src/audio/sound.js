// ─────────────────────────────────────────────────────────────
//  SOUND: a few short sounds, all made in code with the Web Audio
//  API (no audio files to download, no copyright questions).
//
//  Used in only two places, so they stay special:
//    • the 2026 → 2050 replay before the report card:
//        oceanBed()  soft waves underneath
//        termNote()  one note per term, climbing as time passes
//        endingChord() when your ending appears
//    • the election result in the term report: electionSound()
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

/** One note: rises quickly to `volume`, then fades out over `length` seconds. */
function tone(freq, when, length, { type = 'sine', volume = 0.2, attack = 0.008, bend = 0 } = {}) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  if (bend) osc.frequency.exponentialRampToValueAtTime(freq * bend, when + length);
  env.gain.setValueAtTime(0, when);
  env.gain.linearRampToValueAtTime(volume, when + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, when + length);
  osc.connect(env).connect(master);
  osc.start(when);
  osc.stop(when + length + 0.05);
}

/** A soft bell / marimba: the note plus a quiet, quickly fading overtone. */
function bell(freq, when, length = 0.9, volume = 0.16) {
  tone(freq, when, length, { volume });
  tone(freq * 4, when, length * 0.25, { volume: volume * 0.25 });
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

/**
 * Soft ocean waves under the replay: filtered noise whose volume slowly rises and
 * falls like waves. Returns a function that fades it out.
 */
export function oceanBed() {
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
  fade.gain.linearRampToValueAtTime(1, t + 1.2);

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
