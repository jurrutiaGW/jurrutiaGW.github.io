/* Drawing tools shared by the scenes of the explainers. s is what the player passes to draw(): size, step, time and colours. */
export const TAU = 2 * Math.PI;
export const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
export const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const part = (p, a, b) => ease((p - a) / (b - a));       // 0 to 1 while p goes from a to b
export const mix = (a, b, e) => a + (b - a) * e;
export const phone = (s) => s.w < 700;
export const edge = (s) => clamp(s.w * 0.05, 20, 64);           // the margin of the text
export function random(seed) {                                  // mulberry32: the same drawing on every visit
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());
const kept = {};                                                // things computed once for each size of the stage
export function keep(name, s, make) {
  const id = `${s.w}x${s.h}`;
  if (kept[name]?.id !== id) kept[name] = { id, value: make() };
  return kept[name].value;
}
export function faded(c, a, draw) { if (a <= 0.002) return; c.save(); c.globalAlpha *= Math.min(a, 1); draw(); c.restore(); }
export function thin(c, s) { c.lineWidth = 0.8; c.strokeStyle = s.soft; }
export function thick(c, s) { c.lineWidth = 2.5; c.strokeStyle = s.accent; }
export function line(c, x0, y0, x1, y1) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
export function dot(c, s, x, y, r, colour = s.ink) { c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
export function word(c, s, text, x, y, align = 'left', colour = s.soft) {
  c.font = `400 ${phone(s) || s.h < 320 ? 16 : 19}px Newsreader, "Iowan Old Style", Georgia, serif`;
  c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = colour;
  c.fillText(text, x, y);
}
function slopes(x, y) {
  const n = x.length, m = x.slice(1).map((v, i) => (y[i + 1] - y[i]) / (v - x[i]));
  return x.map((_, i) => (i === 0 ? m[0] : i === n - 1 ? m[n - 2] : m[i - 1] * m[i] <= 0 ? 0 : 2 * m[i - 1] * m[i] / (m[i - 1] + m[i])));
}
export function string(c, x, y) {                               // a smooth line through the points that never overshoots them
  const d = slopes(x, y);
  c.beginPath(); c.moveTo(x[0], y[0]);
  for (let i = 0; i < x.length - 1; i++) {
    const h = (x[i + 1] - x[i]) / 3;
    c.bezierCurveTo(x[i] + h, y[i] + d[i] * h, x[i + 1] - h, y[i + 1] - d[i + 1] * h, x[i + 1], y[i + 1]);
  }
  c.stroke();
}
export function onString(x, y, at) {                            // the height of that line at a place between its ends
  const d = slopes(x, y), i = Math.max(x.findLastIndex((v, k) => v <= at && k < x.length - 1), 0), w = x[i + 1] - x[i], u = (at - x[i]) / w, v = 1 - u;
  return v * v * (1 + 2 * u) * y[i] + u * u * (3 - 2 * u) * y[i + 1] + w * u * v * (v * d[i] - u * d[i + 1]);
}
/* A scene for the player from a list of pictures { kind, seconds, draw(c, s, p), rests }. Going forward, a picture of another
   kind fades in over the one the reader comes from; one of the same kind goes on without a cut if the last one had been
   told. rests: nothing moves in it once it has been told. */
export function tell(picture, leave) {
  let told = null, from = null, last = null;                    // last: how far the picture on the stage has got
  return {
    duration: picture.map((q) => q.seconds),
    get loop() { return !picture[told].rests; },                // most things keep moving after a step has been told
    enter(step) { leave?.(); from = told === step - 1 && last ? { ...picture[told], ...last } : null; told = step; last = null; },
    draw(c, s) {
      const now = picture[s.step], join = from && (from.kind !== now.kind || from.p < 1) ? ease(s.age / 0.9) : 1;
      if (join < 1) faded(c, 1 - join, () => from.draw(c, { ...s, seconds: from.seconds, age: from.age + s.age }, from.p)); else from = null;
      faded(c, join, () => now.draw(c, { ...s, seconds: now.seconds }, s.p));
      last = { p: s.p, age: s.age };
    },
  };
}
