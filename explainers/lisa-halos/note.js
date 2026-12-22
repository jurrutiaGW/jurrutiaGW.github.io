/* The note of the explainer: 31 tones, multiples of 110 Hz, and what the cathedral and the halos do to each of them.
   Every list has one number per tone, from low to high: its height in the picture. 1 means as loud as it was played. */

export const TONES = 31;
const F0 = 110;
const tone = Array.from({ length: TONES }, (_, i) => i + 1);

/* Loudness of the tones as they are played: a soft pink spectrum, the note of the talks. */
const played = tone.map((k) => k ** -0.4 * (1 + (F0 * k / 1200) ** 2) ** -0.35);
export const mean = (list) => tone.reduce((a, _, i) => a + played[i] ** 2 * list[i], 0) / tone.reduce((a, _, i) => a + played[i] ** 2, 0);

/* A reverberant hall: direct sound plus a diffuse field, independent from tone to tone. */
export const hall = [0.93, 0.79, 1.23, 0.92, 0.61, 1.1, 1.55, 1.42, 0.93, 0.69, 0.96, 1.13, 0.55, 0.76, 0.26, 0.9,
  1.18, 1.18, 1.28, 1.42, 1.02, 1.58, 0.61, 1.25, 1.35, 0.94, 0.59, 0.73, 0.71, 1, 0.7];

/* The dark timbre: one random draw of Re ΔF, in parts in a thousand, for a source at z = 2 in cold dark matter.
   Covariance of arXiv:2607.11887 with halos of all masses up to 1e8 solar masses; tone k is the frequency 110 k / 2^20 Hz. */
export const change = [0.21, 0.78, 1.11, 0.87, 0.57, 0.16, -0.01, -0.05, -0.14, -0.14, -0.12, -0.06, -0.21, -0.34, -0.23,
  -0.07, 0.08, 0.12, 0.1, 0.1, 0.16, 0.22, 0.26, 0.3, 0.36, 0.43, 0.47, 0.52, 0.6, 0.67, 0.77];

const common = mean(change);                                  // what a nearer pair would do just as well
export const flat = tone.map(() => 1);
export const large = change.map((d) => 1 + d);                // enlarged, see ENLARGED below
export const uneven = change.map((d) => 1 + d - common);
/* The independent ways in which a note can be uneven, from the same covariance: any note is a sum of these with random
   weights. These seven carry 99.7 % of the unevenness. */
export const SHAPES = [
  [0.89, 0.52, 0.22, -0.01, -0.2, -0.35, -0.48, -0.59, -0.68, -0.76, -0.83, -0.89, -0.94, -0.98, -1.02, -1.06, -1.09, -1.12, -1.14, -1.17, -1.18, -1.2, -1.22, -1.23, -1.24, -1.25, -1.26, -1.27, -1.28, -1.29, -1.29],
  [-0.59, -0.12, 0.18, 0.35, 0.44, 0.47, 0.47, 0.45, 0.41, 0.37, 0.32, 0.27, 0.22, 0.17, 0.12, 0.08, 0.04, 0, -0.04, -0.07, -0.1, -0.13, -0.16, -0.18, -0.2, -0.22, -0.23, -0.25, -0.26, -0.27, -0.28],
  [0.33, -0.17, -0.34, -0.33, -0.24, -0.14, -0.04, 0.04, 0.1, 0.14, 0.17, 0.18, 0.18, 0.17, 0.16, 0.14, 0.11, 0.09, 0.06, 0.04, 0.01, -0.01, -0.04, -0.06, -0.08, -0.1, -0.11, -0.13, -0.14, -0.15, -0.16],
  [-0.16, 0.24, 0.2, 0.05, -0.07, -0.14, -0.15, -0.13, -0.09, -0.05, 0, 0.04, 0.07, 0.09, 0.11, 0.11, 0.11, 0.1, 0.09, 0.07, 0.05, 0.03, 0.02, 0, -0.02, -0.04, -0.06, -0.07, -0.08, -0.09, -0.1],
  [0.07, -0.19, -0.02, 0.11, 0.12, 0.07, 0, -0.06, -0.09, -0.1, -0.09, -0.06, -0.03, 0, 0.02, 0.05, 0.06, 0.07, 0.07, 0.07, 0.06, 0.05, 0.03, 0.02, 0, -0.01, -0.03, -0.04, -0.05, -0.06, -0.07],
  [0.03, -0.12, 0.07, 0.1, 0.01, -0.06, -0.08, -0.06, -0.02, 0.02, 0.05, 0.06, 0.06, 0.05, 0.03, 0.01, -0.01, -0.03, -0.04, -0.05, -0.05, -0.05, -0.04, -0.03, -0.02, 0, 0.01, 0.02, 0.03, 0.04, 0.05],
  [-0.01, 0.07, -0.09, -0.02, 0.06, 0.06, 0.01, -0.04, -0.06, -0.05, -0.02, 0.01, 0.03, 0.05, 0.05, 0.04, 0.02, 0.01, -0.01, -0.03, -0.03, -0.04, -0.04, -0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03, 0.04],
];
export const NEARER = 1.55;
export const nearer = tone.map(() => NEARER);

/* ---- Sound. Every button plays the sound as it was and the sound as it becomes, in turns: a timbre is heard by comparing.
   The heights of the picture are levels, as in an equaliser: one unit of height is a factor e^2 in amplitude. In this
   scale the lists above enlarge the change 2000 times. The cathedral is heard on a steady note. The halos are heard on the
   chirp of the pair, which goes through the tones one by one: what they do to the timbre becomes loud and soft moments. ---- */
export const ENLARGED = 2000;
const level = (list) => list.map((h) => Math.exp(2 * (h - 1)));
const even = (list) => { const r = Math.sqrt(mean(list.map((g) => g * g))); return list.map((g) => g / r); };   // same total loudness
const LOUDER = 3.2;                                           // the same for the chirp: how much louder, to the ear, the halos of this draw make it
const ARRIVES = { large: level(large).map((g) => g / LOUDER), nearer: level(nearer) };
ARRIVES.uneven = ARRIVES.large;                               // they differ by a common loudness, which is taken out of both
/* Seconds each sound is held and seconds until the next one. */
const NOTE = { held: 0.9, wait: [1.4, 3.6], times: 2 }, CHIRP = 6, SHORT = { held: 3.6, wait: 4.2, times: 2 };
/* Volume along the last days of a pair of a million suns each, as LISA would weigh it. */
const SWELL = [0, 0.09, 0.09, 0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17, 0.18, 0.19, 0.21, 0.22, 0.23, 0.24, 0.26, 0.27,
  0.29, 0.31, 0.34, 0.4, 0.57, 0.95, 0.57, 0];
/* From 105 Hz to 3.5 kHz: 1e-4 to 3.3e-3 Hz raised twenty octaves. x runs from 0 to 1. */
export const sweep = (x, lo = 104.9, hi = 3507.7) => (lo ** -0.5 - (lo ** -0.5 - hi ** -0.5) * x) ** -2;
export const between = (list, i) => { const j = Math.min(Math.max(i, 0), list.length - 1), k = Math.min(j | 0, list.length - 2); return list[k] + (list[k + 1] - list[k]) * (j - k); };

let ctx, out, echo, run, rest, hush;
/* now: the button that sounds. heard: what sounds at this moment, 'flat' for the sound as it was. tone(): how far the chirp has
   got in the lists above, from 0 to 30, or null if no chirp is being compared. */
export const sound = { now: null, heard: null, since: 0, changed() {}, tone() {
  const x = run?.turns ? (ctx.currentTime - (ctx.outputLatency || 0) - run.turns[run.turn]) / SHORT.held : -1;
  return x >= 0 && x <= 1 ? Math.min(Math.max(sweep(x) / F0 - 1, 0), TONES - 1) : null;
} };

function wake() {
  clearTimeout(rest);
  if (!ctx) {
    if (navigator.audioSession) {                             // otherwise the iPhone's silent switch mutes it
      navigator.audioSession.type = 'playback';
      if (navigator.audioSession.type !== 'playback') hush = silence();   // inside a frame that is ignored; a silent player does the same
    }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = new GainNode(ctx, { gain: 0.06 });
    out.connect(ctx.destination);
  }
  if (hush) { hush.currentTime = 0; hush.play().catch(() => {}); }
  ctx.resume();
}
function silence() {                                          // a WAV file with twenty seconds of nothing, longer than any sound here
  const rate = 8000, size = 20 * 2 * rate, v = new DataView(new ArrayBuffer(44 + size));
  [[0, 'RIFF'], [8, 'WAVEfmt '], [36, 'data']].forEach(([at, word]) => [...word].forEach((c, i) => v.setUint8(at + i, c.charCodeAt())));
  [[4, 36 + size], [16, 16], [24, rate], [28, 2 * rate], [40, size]].forEach(([at, n]) => v.setUint32(at, n, true));
  [[20, 1], [22, 1], [32, 2], [34, 16]].forEach(([at, n]) => v.setUint16(at, n, true));
  const player = new Audio(URL.createObjectURL(new Blob([v], { type: 'audio/wav' })));
  player.loop = player.disableRemotePlayback = true;
  return player;
}
function wave(gain) {                                         // the 31 tones in one wave, with phases that keep its peaks low
  const re = new Float32Array(TONES + 1), im = new Float32Array(TONES + 1);
  tone.forEach((k, i) => { const a = Math.PI * k * (k - 1) / TONES; re[k] = gain[i] * played[i] * Math.cos(a); im[k] = gain[i] * played[i] * Math.sin(a); });
  return ctx.createPeriodicWave(re, im, { disableNormalization: true });
}
function cathedral() {                                        // the echo of a large stone room: noise that dies away, the treble first
  if (!echo) {
    const n = Math.round(3.4 * ctx.sampleRate);
    echo = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: ctx.sampleRate });
    for (const side of [0, 1]) {
      const x = echo.getChannelData(side);
      for (let i = 0, y = 0; i < n; i++) { const t = i / n; y += (2 * Math.random() - 1 - y) * (0.75 - 0.55 * t); x[i] = y * Math.exp(-6.5 * t) * Math.min(1, 60 * t); }
    }
  }
  return new ConvolverNode(ctx, { buffer: echo });
}
function turned(me, i, last, name) {                          // the sound itself tells the picture when the turn changes
  return () => {
    if (run !== me) return;
    if (i === last) return stop();
    me.turn = i + 1; sound.heard = i % 2 ? 'flat' : name; sound.changed();
  };
}
function inHall(name) {
  const { held, wait, times } = NOTE, gate = new GainNode(ctx), osc = [], me = { gate, osc }, waves = [wave(flat), wave(even(level(hall)))], after = new GainNode(ctx);
  after.connect(new GainNode(ctx, { gain: 0.6 })).connect(gate);
  after.connect(cathedral()).connect(new GainNode(ctx, { gain: 1.6 })).connect(gate);
  gate.connect(out);
  for (let i = 0, t = ctx.currentTime + 0.05; i < 2 * times; i++) {
    const o = new OscillatorNode(ctx, { frequency: F0, periodicWave: waves[i % 2] }), v = new GainNode(ctx, { gain: 0 });
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + 0.02);
    v.gain.exponentialRampToValueAtTime(0.6, t + held); v.gain.linearRampToValueAtTime(0, t + held + 0.08);
    o.connect(v).connect(i % 2 ? after : gate);
    o.start(t); t += wait[i % 2]; o.stop(t);
    o.onended = turned(me, i, 2 * times - 1, name);
    osc.push(o);
  }
  return me;
}
/* The chirp with its first two overtones, so that a telephone can play its low part. loud(x, hz): volume along the way. */
const STEPS = 400, RUN = Float32Array.from({ length: STEPS }, (_, i) => sweep(i / (STEPS - 1)));
function chirp(to, t, seconds, loud) {
  return [[1, 1], [2, 0.4], [3, 0.15]].map(([k, a]) => {
    const o = new OscillatorNode(ctx), v = new GainNode(ctx, { gain: 0 }), hz = RUN.map((f) => k * f);
    o.frequency.setValueCurveAtTime(hz, t, seconds);
    v.gain.setValueCurveAtTime(hz.map((f, i) => a * loud(i / (STEPS - 1), f)), t, seconds);
    o.connect(v).connect(to); o.start(t); o.stop(t + seconds + 0.1);
    return o;
  });
}
function wholeChirp() {
  const gate = new GainNode(ctx), osc = chirp(gate, ctx.currentTime + 0.03, CHIRP, (x) => 6 * between(SWELL, x * (SWELL.length - 1))), me = { gate, osc };
  gate.connect(out);
  osc[0].onended = () => { if (run === me) stop(); };
  return me;
}
function inHalos(name) {                                      // every tone leaves equally loud, so that only the halos make it louder or softer
  const { held, wait, times } = SHORT, gate = new GainNode(ctx), osc = [], me = { gate, osc, turn: 0 }, start = ctx.currentTime + 0.05;
  me.turns = Array.from({ length: 2 * times }, (_, i) => start + i * wait);
  gate.connect(out);
  me.turns.forEach((t, i) => {
    const list = i % 2 ? ARRIVES[name] : flat, all = chirp(gate, t, held, (x, hz) => 3 * Math.min(1, 60 * x, 60 * (1 - x)) * between(list, hz / F0 - 1));
    all[0].onended = turned(me, i, 2 * times - 1, name);
    osc.push(...all);
  });
  return me;
}

export function stop() {
  if (!run) return;
  run.gate.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
  for (const o of run.osc) o.stop(ctx.currentTime + 0.4);
  run = null;
  clearTimeout(rest);
  rest = setTimeout(() => { ctx.suspend(); hush?.pause(); }, 2000);
  sound.now = sound.heard = null; sound.since = performance.now();
  sound.changed();
}
export function listen(name) {
  const again = sound.now === name;
  stop();
  if (again) return;
  wake();
  run = name === 'pair' ? wholeChirp() : name === 'hall' ? inHall(name) : inHalos(name);
  sound.now = name; sound.heard = name === 'pair' ? null : 'flat';
  sound.changed();
}
