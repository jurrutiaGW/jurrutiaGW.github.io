/* What I think Little Red Dots are: the growth spurts of black holes. Red is always the dot, or its light, or the gas
   that makes it. The numbers behind the drawings are in data.js, and the collision is computed in merger.js. */
import { TAU, clamp, ease, part, mix, phone, edge, random, keep, faded, thin, thick, line, dot, word, string, tell } from '../../js/pencil.js';
import { between, colours, seen, model, stars, envelope, AGES, abundance, REDSHIFT, life, born, END, SPURTS, folds, needed, found } from './data.js';
import { merger } from './merger.js';

const ring = (c, s, x, y, r) => { thick(c, s); c.beginPath(); c.arc(x, y, Math.max(r, 0.1), 0, TAU); c.stroke(); };
const under = (s) => (phone(s) || s.h < 320 ? 24 : 32);         // from a drawing to the word below it
function lens(c, s, [x0, y0, r0], [x1, y1, r1], p) {            // a closer look: a small circle opens into a large one
  if (p <= 0) return;
  const x = mix(x0, x1, p), y = mix(y0, y1, p), r = mix(r0, r1, p), d = Math.hypot(x - x0, y - y0);
  thin(c, s); c.beginPath(); c.arc(x0, y0, r0, 0, TAU); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU);
  if (d > r - r0) { const a = Math.atan2(y - y0, x - x0), b = Math.acos((r0 - r) / d); for (const q of [a + b, a - b]) { c.moveTo(x0 + r0 * Math.cos(q), y0 + r0 * Math.sin(q)); c.lineTo(x + r * Math.cos(q), y + r * Math.sin(q)); } }
  c.stroke();
}
const dotted = (c, draw) => { c.save(); c.lineCap = 'butt'; c.setLineDash([2, 5]); draw(); c.restore(); };
function scatter(n, seed, x0, x1, y0, y1) {                     // n places far from each other
  const r = random(seed), all = [];
  for (let i = 0; i < n; i++) {
    let best = null, far = -1;
    for (let k = 0; k < 60; k++) {
      const q = [mix(x0, x1, r()), mix(y0, y1, r())], d = Math.min(1e9, ...all.map((a) => Math.hypot(a[0] - q[0], a[1] - q[1])));
      if (d > far) { far = d; best = q; }
    }
    all.push(best);
  }
  return all;
}

/* ---- Galaxies: a disc of thin spiral lines that crowd into two arms. The larger it is on the stage, the more lines. ---- */
const spread = (k) => { let f = 0.5, v = 0; while (k) { if (k & 1) v += f; k >>= 1; f /= 2; } return v; };       // evenly spread, however many
const LINES = Array.from({ length: 64 }, (_, k) => { const r = random(900 + k); return [TAU * spread(k), 0.05 + 0.1 * r(), 0.8 + 0.2 * r()]; });
function galaxy(c, x, y, R, { tilt = 0.85, turn = 0.5, sense = 1, core = 0 } = {}, t = 0) {
  const many = clamp(Math.round(2.1 * Math.sqrt(R)) * 2, 8, 64), pts = clamp(Math.round(R / 3), 9, 60), C = Math.cos(turn), S = Math.sin(turn);
  c.beginPath();
  for (let k = 0; k < many; k++) {
    const [a, q, r1] = LINES[k], r0 = Math.max(core, q);
    for (let i = 0; i <= pts; i++) {
      const u = r0 * (r1 / r0) ** (i / pts), l = Math.log(u / 0.1), th = sense * (a + 0.42 * Math.sin(2 * a) + 2.1 * l / (1 + 0.32 * Math.abs(l)) + 0.12 * t);
      const X = R * u * Math.cos(th), Y = R * u * Math.sin(th) * tilt;
      c[i ? 'lineTo' : 'moveTo'](x + C * X - S * Y, y + S * X + C * Y);
    }
  }
  c.stroke();
}
const looks = (r) => ({ tilt: mix(0.18, 0.95, r()), turn: Math.PI * r(), sense: r() < 0.5 ? 1 : -1 });

/* ---- How many there are, in a patch of sky as large as the full Moon; then one of them next to an ordinary galaxy ---- */
const WIDER = 7, MOON = 300;                                    // dots side by side in a galaxy with as many stars: 7.2 on average; dots in a full Moon: 260 in 640 square arcminutes
const PATCH = (() => { const r = random(41); return Array.from({ length: MOON }, () => { const d = 0.97 * Math.sqrt(r()), a = TAU * r(); return [d * Math.cos(a), d * Math.sin(a), r()]; }); })();
function first(s) {                                             // the places of the first picture
  const few = phone(s), mid = s.h * 0.45, R = Math.min(s.h * 0.33, s.w * 0.17), wide = Math.min(s.h * 0.32, s.w * 0.19);
  return { few, mid, big: Math.min(s.h * 0.41, s.w * 0.42), R, x: s.w * (few ? 0.2 : 0.22), X: s.w * (few ? 0.71 : 0.68), wide, r: wide / WIDER };
}
const alone = (s) => { const k = first(s); return [k.X - k.wide * (1 - 1 / WIDER), k.mid, k.r]; };         // the dot, once it has crossed the galaxy
function many(c, s, p) {
  const k = first(s), { few, mid, wide, r } = k, go = part(p, 0.4, 0.5), R = mix(k.big, k.R, go), x = mix(s.w / 2, k.x, go), size = clamp(R / 85, 1.3, 3.2);
  faded(c, part(p, 0, 0.06), () => { c.lineWidth = 1.2; c.strokeStyle = s.ink; c.beginPath(); c.arc(x, mid, R, 0, TAU); c.stroke(); });
  const lit = MOON * clamp((p - 0.06) / 0.24) ** 1.7;
  c.fillStyle = s.accent; c.beginPath();
  PATCH.forEach(([a, b], i) => { const q = clamp(lit - i); if (q > 0) { c.moveTo(x + R * a + size * q, mid + R * b); c.arc(x + R * a, mid + R * b, size * q, 0, TAU); } });
  c.fill();
  faded(c, part(p, 0.2, 0.3), () => (few ? ['300 in a', 'full Moon'] : ['about 300 in a full Moon']).forEach((text, i) => word(c, s, text, x, Math.min(mid + R + under(s) + 20 * i, s.h - (few ? 28 - 20 * i : 8)), 'center', s.ink)));
  const [a, b] = PATCH[7], eye = [x + R * a, mid + R * b, few ? 5 : 8], open = part(p, 0.52, 0.62), side = 1.26 * wide;
  lens(c, s, eye, [k.X, mid, side], open);
  if (open <= 0) return;
  const zoom = open < 1 ? mix(0.05, 1, open) : 1, gx = mix(eye[0], k.X, open), gy = mix(eye[1], mid, open);
  faded(c, open, () => { thin(c, s); galaxy(c, gx, gy, wide * zoom, { tilt: 0.94, turn: 0, sense: 1 }, s.t); });
  const step = clamp((p - 0.68) / 0.27) * WIDER, n = Math.floor(step), q = ease((step - n) * 1.25), at = (i) => k.X + wide * (1 - (2 * i + 1) / WIDER);         // the dot measures the galaxy, as a coin would
  const from = [gx + 0.84 * wide * zoom, gy - 0.64 * wide * zoom], place = (i) => (i < 0 ? from : [at(i), mid]), u = place(n - 1), v = place(Math.min(n, WIDER - 1)), e = n >= WIDER ? 1 : q;
  const hop = n >= WIDER || step === 0 ? 0 : Math.sin(Math.PI * e) * r * 0.35;
  for (let i = 0; i < Math.min(n, WIDER); i++) {
    faded(c, 0.8, () => dot(c, s, at(i), mid, r, s.paper));
    c.lineWidth = 1.2; c.strokeStyle = s.ink; if (i < WIDER - 1) { c.beginPath(); c.arc(at(i), mid, r - 0.6, 0, TAU); c.stroke(); }
  }
  ring(c, s, mix(u[0], v[0], e), mix(u[1], v[1], e) - hop, r * zoom);
  faded(c, part(p, 0.88, 0.96), () => word(c, s, few ? 'seven across a galaxy' : 'seven across an ordinary galaxy', k.X, Math.min(mid + side + under(s), s.h - 8), 'center', s.ink));
}

/* ---- The sky of the last picture: ordinary galaxies and little red dots ---- */
const sky = (s) => keep('sky', s, () => {
  const r = random(12), u = clamp(Math.sqrt(s.w * s.h) / 58, 7.5, 16), R = 1.55 * u, n = Math.round(clamp(s.w * s.h / (u * u) / 52, 30, 90));
  const x = s.w * 0.47, y = s.h * 0.52, all = [{ x, y, R, tilt: 0.94, turn: 0, sense: 1 }, { x: x + 1.1 * R, y: y - 0.6 * R, R: R / WIDER, red: true }];
  for (let i = all.length; i < n; i++) {
    let best = null, far = -1;
    for (let k = 0; k < 14; k++) {
      const q = [s.w * mix(0.02, 0.98, r()), s.h * mix(0.04, 0.96, r())], d = Math.min(...all.map((g) => Math.hypot(g.x - q[0], g.y - q[1])));
      if (d > far) { far = d; best = q; }
    }
    const red = i % 13 === 6;
    all.push({ x: best[0], y: best[1], R: red ? R / WIDER : u * (0.5 + 0.95 * r() ** 1.6), ...looks(r), red });
  }
  return { all, x, y };
});
function field(c, s, Z, X, Y, lit) {                            // Z: how close; its centre is drawn at X, Y
  const k = sky(s), reds = k.all.filter((g) => g.red);
  k.all.forEach((g) => {
    const x = X + (g.x - k.x) * Z, y = Y + (g.y - k.y) * Z, R = g.R * Z;
    if (!g.red && x > -R && y > -R && x < s.w + R && y < s.h + R) faded(c, clamp(R / 2 - 0.5), () => { thin(c, s); galaxy(c, x, y, R, g, s.t); });
  });
  reds.forEach((g, i) => faded(c, clamp(lit * reds.length - i), () => ring(c, s, X + (g.x - k.x) * Z, Y + (g.y - k.y) * Z, Math.max(g.R * Z, phone(s) ? 1.7 : 2.2))));
}

/* ---- Its light, from the ultraviolet to the red, next to that of a young galaxy. Heights are logarithms. ---- */
const ALONG = colours.map((v) => Math.log(v / colours[0]) / Math.log(colours.at(-1) / colours[0]));
function prism(s) {
  const x0 = phone(s) ? edge(s) : s.w * 0.24, x1 = s.w - x0, floor = s.h * 0.84, top = Math.max(s.h * 0.13, 38);
  return { x0, x1, floor, top, x: ALONG.map((u) => mix(x0, x1, u)), y: (v) => floor - (floor - top) * Math.log(Math.max(v, 1e-3) / 0.12) / Math.log(1.7 / 0.12) };
}
function axes(c, s, b, a, q = a) {                              // a: the axes, q: their words
  faded(c, a, () => { thin(c, s); c.beginPath(); c.moveTo(b.x0 - 8, b.top - 8); c.lineTo(b.x0 - 8, b.floor); c.lineTo(b.x1 + 8, b.floor); c.stroke(); });
  faded(c, q, () => { word(c, s, 'flux', b.x0 - 8, b.top - 18); word(c, s, 'ultraviolet', b.x0 - 8, b.floor + under(s)); word(c, s, 'red', b.x1 + 8, b.floor + under(s), 'right'); });
}
function spectrum(c, s, p) {                                    // the dot opens into a line, and the line is its light
  const b = prism(s), [cx, cy, r] = alone(s), e = part(p, 0.12, 0.6), n = 120;
  axes(c, s, b, part(p, 0.5, 0.6), part(p, 0.5, 0.7));
  faded(c, part(p, 0.65, 0.8), () => {                          // the light of new stars, as strong as that of the dot in the ultraviolet
    const young = stars.map((v) => v * seen[0] / stars[0]), few = phone(s), u = few ? 0.42 : 0.45;
    dotted(c, () => { c.lineWidth = 1.4; c.strokeStyle = s.ink; string(c, b.x, young.map(b.y)); });
    word(c, s, 'a young galaxy', mix(b.x0, b.x1, u) - 12, b.y(between(u, ALONG, young)) + (few ? 26 : 30), 'right');
  });
  thick(c, s); c.lineJoin = 'round'; c.beginPath();
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = Math.PI / 2 + TAU * u, v = b.y(between(u, ALONG, seen));
    c[i ? 'lineTo' : 'moveTo'](mix(cx + r * Math.cos(a), mix(b.x0, b.x1, u), e), mix(cy + r * Math.sin(a), v, e));
  }
  if (e === 0) c.closePath();
  c.stroke();
}
function twoLights(c, s, p) {                                   // new stars and envelope, and both together
  const b = prism(s), low = (list) => list.map((v) => Math.max(v, 0.12)), few = phone(s);
  axes(c, s, b, 1, part(p, 0, 0.15));
  const drawn = (list, q, from) => {
    c.save(); c.beginPath(); c.rect(from ? mix(b.x1 + 9, b.x0 - 9, q) : 0, 0, from ? s.w : mix(b.x0 - 9, b.x1 + 9, q), b.floor - 1.5); c.clip();
    string(c, b.x, low(list).map(b.y)); c.restore();
  };
  c.lineWidth = 1.4; c.strokeStyle = s.ink;
  drawn(stars, part(p, 0.08, 0.35)); drawn(envelope, part(p, 0.32, 0.6), true);
  const at = (u, list) => [mix(b.x0, b.x1, u), b.y(between(u, ALONG, list))];
  faded(c, part(p, 0.2, 0.35), () => { const [x, y] = at(few ? 0.3 : 0.28, stars); word(c, s, 'new stars', x - 12, y + (few ? 26 : 30), 'right', s.ink); });
  faded(c, part(p, 0.45, 0.6), () => { const [, y] = at(0.82, envelope); word(c, s, 'envelope', b.x1, y + (few ? 32 : 40), 'right', s.ink); });
  faded(c, part(p, 0.62, 0.72), () => { thick(c, s); c.beginPath(); c.rect(0, 0, mix(b.x0 - 9, b.x1 + 9, part(p, 0.62, 0.95)), s.h); c.clip(); string(c, b.x, model.map(b.y)); });
}

const WHIRL = (() => { const r = random(51); return Array.from({ length: 46 }, () => [Math.sqrt(r()), TAU * r(), 0.9 + 0.2 * r()]); })();
/* ---- What it shares with a black hole that feeds, and what it does not ---- */
const BUMP = Array.from({ length: 81 }, (_, i) => i / 80), bell = (u, w) => Math.exp(-(((u - 0.5) / w) ** 2) / 2);
const RAYS = Array.from({ length: 40 }, (_, i) => [TAU * i / 40, i * 0.618]);
function rays(c, s, x, y, r0, r1, long, a = 1) {                // light that flies away from a black hole
  thin(c, s);
  for (const [th, at] of RAYS) { const u = (s.age * 0.3 + at) % 1, r = mix(r0, r1, u); faded(c, a * Math.sin(Math.PI * u), () => line(c, x + r * Math.cos(th), y + r * Math.sin(th), x + (r + long) * Math.cos(th), y + (r + long) * Math.sin(th))); }
}
function signs(c, s, p) {
  const few = phone(s), W = few ? s.w * 0.36 : Math.min(s.w * 0.25, 360), x = [s.w * (few ? 0.27 : 0.32), s.w * (few ? 0.77 : 0.7)], y = s.h * 0.32, R = Math.min(s.h * 0.15, s.w * 0.11), floor = Math.min(s.h * 0.86, s.h - under(s) - 8), high = Math.min(s.h * 0.27, floor - y - R - 34);
  ['a black hole', 'a little red dot'].forEach((name, k) => {
    const from = 0.46 * k, X = x[k], left = X - W / 2, show = (a, b, draw) => faded(c, part(p, from + a, from + b), draw);
    show(0, 0.08, () => {
      word(c, s, few && k ? 'a dot' : name, X, Math.max(s.h * 0.05, 18), 'center', s.ink);
      if (k) ring(c, s, X, y, R * 0.42);
      else { thin(c, s); c.beginPath(); for (const [d, a, v] of WHIRL) { const r = R * (0.24 + 0.4 * d), q = a + v * 0.9 * s.t / (0.3 + d); for (let i = 0; i < 5; i++) c[i ? 'lineTo' : 'moveTo'](X + r * Math.cos(q - 0.07 * i), y + 0.42 * r * Math.sin(q - 0.07 * i)); } c.stroke(); dot(c, s, X, y, 2.5); }
    });
    show(0.08, 0.18, () => { if (!k) rays(c, s, X, y, R * 0.72, R * 1.35, R * 0.17); word(c, s, k ? 'hardly any X-rays' : 'X-rays', X + (k ? 0 : R * 1.6), k ? y + R * 0.42 + under(s) : y + 6, k ? 'center' : 'left', s.ink); });
    show(0.16, 0.22, () => { word(c, s, 'bluer', left, floor + under(s)); word(c, s, 'redder', left + W, floor + under(s), 'right'); thin(c, s); line(c, left, floor, left + W, floor); dotted(c, () => { c.lineWidth = 1.2; c.strokeStyle = s.ink; c.beginPath(); for (let i = 0; i <= 200; i++) c.lineTo(left + W * i / 200, floor - 3 - high * bell(i / 200, 0.012)); c.stroke(); }); });
    const e = part(p, from + 0.2, from + 0.46);
    if (e > 0) { if (k) thick(c, s); else { c.lineWidth = 1.6; c.strokeStyle = s.ink; } c.beginPath(); BUMP.filter((u) => u <= e).forEach((u) => c.lineTo(left + u * W, floor - 3 - high * 0.72 * bell(u, 0.14))); c.stroke(); }
  });
  faded(c, part(p, 0.24, 0.32), () => { const X = x[0] + (few ? 6 : 10), Y = floor - 3 - high; word(c, s, few ? 'pure red' : 'the pure red of hydrogen', X, Y + 8); });
  faded(c, part(p, 0.36, 0.44), () => word(c, s, 'smeared', x[0] + W * (few ? 0.2 : 0.24), floor - 3 - high * 0.42, 'left', s.ink));
}

/* ---- When there were dots: one column every hundred million years since the Big Bang ---- */
function epoch(c, s, p) {
  const few = phone(s), last = 3.45, tall = 15, high = few ? 44 : Math.max(s.h * 0.13, 48), low = Math.min(s.h * 0.85, s.h - under(s) - 8), x0 = few ? 26 : Math.max(s.w * 0.16, s.w / 2 - (low - high) * 1.15), d = Math.min((s.w - 2 * x0) / (10 * last), (low - high - 22) / tall), r = d * (few ? 0.36 : 0.29);
  const spare = low - high - 22 - tall * d, top = high + spare / 2, floor = low - spare / 2;
  const left = (s.w - 10 * last * d) / 2, at = (t) => left + 10 * d * t, right = at(last);
  faded(c, part(p, 0, 0.08), () => {
    thin(c, s); line(c, left, floor, right, floor); line(c, left, top, right, top);
    c.lineWidth = 2; c.strokeStyle = s.ink; line(c, left, top - 8, left, floor + 8);
    word(c, s, 'Big Bang', left - (few ? 18 : 0), floor + under(s), few ? 'left' : 'center', s.ink);
  });
  faded(c, part(p, 0.08, 0.18), () => {
    thin(c, s);
    for (const [t, name] of [[1, '1'], [2, '2'], [3, '3 billion years']]) { line(c, at(t), floor, at(t), floor + 6); word(c, s, name, at(t), floor + under(s), 'center'); }
    for (const [z, t] of REDSHIFT) { line(c, at(t), top - 6, at(t), top); word(c, s, String(z), at(t), top - 13, 'center'); }
    word(c, s, 'redshift', few ? s.w - 6 : left - 16, few ? top - 30 : top + 5, 'right');
  });
  faded(c, part(p, 0.8, 0.92), () => word(c, s, few ? '1 to 3 in 100 galaxies' : '1 to 3 in every 100 galaxies', at(1.15) + 6, floor - tall * d - (few ? 4 : 2), 'left', s.ink));
  AGES.forEach((age, i) => {
    const h = Math.max(Math.round(tall * abundance[i]), 1);
    for (let j = 0; j < h; j++) {
      const from = 0.16 + 0.68 * i / AGES.length + 0.012 * j, e = clamp((p - from) / 0.12), y = mix(-20, floor - d * (j + 0.62), 1 - (1 - e) ** 2);
      if (e > 0) dot(c, s, at(age), y, r, s.accent);
    }
  });
}

/* ---- Three clouds of gas alike but for their spin. Each falls until it goes round fast enough to stay: the less it turned, the
   smaller it ends. Nothing is lost on the way, so half the radius means four times the turns. ---- */
const SPIN = [0.78, 0.39, 0.11], PULL = 0.42;                   // radius at which each one stops, in units of the first; speed at which all end
const TURNS = SPIN.map((f) => { const all = [0]; for (let i = 0; i < 300; i++) { const g = mix(1, f, ease((i + 0.5) / 300)); all.push(all[i] + f / (g * g) / 300); } return all; });
const CLOUD = (() => { const r = random(23); return Array.from({ length: 190 }, () => [Math.sqrt(mix(0.09, 1, r())), TAU * r()]); })();
function spins(c, s, p) {
  const few = phone(s), gap = few ? s.w * 0.32 : Math.min(s.w * 0.27, s.h * 0.78), R = Math.min(gap * (few ? 0.42 : 0.4), s.h * 0.31), y = s.h * 0.44, lasts = 0.62 * s.seconds, start = 0.14 * s.seconds;
  const names = few ? ['turns', 'half as much', 'hardly turns'] : ['turns as usual', 'turns half as much', 'hardly turns'], ends = few ? ['a galaxy', '', 'a dot'] : ['ends as a wide galaxy', 'ends half as wide', 'ends as a dot'];
  SPIN.forEach((f, k) => {
    const x = s.w / 2 + gap * (k - 1), long = 2.5 * f / SPIN[0];
    faded(c, part(p, 0, 0.08), () => {
      dotted(c, () => { c.lineWidth = 1.2; c.strokeStyle = s.soft; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); });
      word(c, s, names[k], x, y + R + under(s), 'center', s.ink);
      const a1 = -Math.PI / 2 + long / 2, q = R * 1.1, head = few ? 6 : 9;                 // the arrow is as long as the spin
      c.lineWidth = 1.6; c.strokeStyle = s.ink; c.beginPath(); c.arc(x, y, q, a1 - long, a1); c.stroke();
      const X = x + q * Math.cos(a1), Y = y + q * Math.sin(a1), dir = a1 + Math.PI / 2; c.beginPath(); for (const e of [2.6, -2.6]) { c.moveTo(X, Y); c.lineTo(X + head * Math.cos(dir + e), Y + head * Math.sin(dir + e)); } c.stroke();
    });
    faded(c, part(p, 0.78, 0.88), () => word(c, s, ends[k], x, y + R + 2 * under(s) - (few ? 4 : 6), 'center'));
    const place = (t) => {
      const u = clamp((t - start) / lasts), after = Math.max(t - start - lasts, 0), before = Math.min(t, start), i = Math.min(Math.floor(u * 300), 299), e = u * 300 - i;
      return [mix(1, f, ease(u)), PULL * (f * before + lasts * mix(TURNS[k][i], TURNS[k][i + 1], e) + after / f), mix(1, 0.62, ease(u))];
    };
    const now = place(s.age), was = place(Math.max(s.age - 0.1, 0));
    if (k === 2) { c.lineWidth = few ? 1.2 : 1.6; c.strokeStyle = s.accent; } else { c.lineWidth = few ? 0.8 : 1.1; c.strokeStyle = s.soft; }
    c.lineCap = 'round'; c.beginPath();
    for (const [a, th] of CLOUD) [now, was].forEach(([g, turn, flat], i) => { const q = th + turn / a; c[i ? 'lineTo' : 'moveTo'](x + R * a * g * Math.cos(q), y + R * a * g * Math.sin(q) * flat + 0.01 * i); });
    c.stroke();
  });
}

/* ---- The collision: stars in graphite, gas in red ---- */
const crash = merger(3);
function strokes(c, x, y, u, t, gas) {
  const now = crash.at(t), was = crash.at(Math.max(t - 0.05, 0));
  c.beginPath();
  for (let i = 0; i < crash.n; i++) if (crash.gas[i] === gas) { const a = now(2 * i), b = was(2 * i); c.moveTo(x + u * a[0], y + u * a[1]); c.lineTo(x + u * b[0], y + u * b[1] + 0.01); }
  c.stroke();
}
function collision(c, s, p) {                                      // once it is told, it calms down little by little
  const u = Math.min(s.h * 0.235, s.w * 0.145), few = phone(s), told = Math.min(s.age, s.seconds), t = told + 40 * (1 - Math.exp((told - s.age) / 40));
  c.lineCap = 'round';
  c.lineWidth = few ? 0.8 : 1.1; c.strokeStyle = s.soft; strokes(c, s.w / 2, s.h / 2, u, t, 0);
  c.lineWidth = few ? 1.2 : 1.6; c.strokeStyle = s.accent; strokes(c, s.w / 2, s.h / 2, u, t, 1);
  faded(c, part(p, 0.86, 0.97), () => { const X = s.w / 2 + 1.35 * u, Y = s.h / 2 - 1.45 * u; c.lineWidth = 0.8; c.strokeStyle = s.ink; line(c, s.w / 2 + 0.2 * u, s.h / 2 - 0.2 * u, X - 4, Y + 4); word(c, s, 'the new disc', X, Y, 'left', s.ink); });
}

/* ---- What is in a dot: old stars all around, the new disc in their middle, and in its centre a point, the black hole ---- */
const crowd = (seed, n, far) => { const r = random(seed); return Array.from({ length: n }, () => [far(r), TAU * r(), 0.8 + 0.4 * r()]); };
const OLD = crowd(5, 330, (r) => Math.min(0.2 - 0.27 * Math.log((1 - r()) * (1 - r()) + 1e-3) * 0.75, 1.05)), NEW = crowd(6, 170, (r) => 0.1 + 0.9 * r() ** 0.7);
const FLAT = 0.5, LEAN = -0.32;                                 // how the new disc is seen
function oldStars(c, s, x, y, R, size, hole = 0) {
  c.fillStyle = s.soft; c.beginPath();
  for (const [d, th, v] of OLD) if (d > hole && d < 0.97) { const q = th + v * 0.02 * s.t / (d + 0.12), X = x + R * d * Math.cos(q), Y = y + R * d * Math.sin(q); c.moveTo(X + size, Y); c.arc(X, Y, size, 0, TAU); }
  c.fill();
}
const inDisc = (c, s, x, y, r) => { dot(c, s, x, y, r * 1.6, s.paper); dot(c, s, x, y, r, s.accent); };      // the envelope among new stars, with a little air around it
function newDisc(c, s, x, y, R, size, gas) {                    // new stars, or the gas that makes them, as short strokes along its turn
  const C = Math.cos(LEAN), S = Math.sin(LEAN), at = (d, q) => { const X = R * d * Math.cos(q), Y = R * d * Math.sin(q) * FLAT; return [x + C * X - S * Y, y + S * X + C * Y]; };
  c.beginPath();
  for (const [d, th] of NEW) {
    const q = th + 0.32 * s.t / (0.25 + d);
    if (gas) for (let i = 0; i < 4; i++) c[i ? 'lineTo' : 'moveTo'](...at(d, q - 0.05 * i / (0.2 + d))); else { const [X, Y] = at(d, q); c.moveTo(X + size, Y); c.arc(X, Y, size, 0, TAU); }
  }
  if (gas) { c.lineCap = 'round'; c.lineWidth = size; c.strokeStyle = s.accent; c.stroke(); } else { c.fillStyle = s.ink; c.fill(); }
}
function wrapped(c, s, x, y, r) {                               // the envelope: a ball of gas with a black hole in it
  const k = clamp(r / 45, 1, 2.4);
  c.lineCap = 'round'; c.lineWidth = r < 60 ? 1.1 : 1.7; c.strokeStyle = s.accent; c.beginPath();
  FALLING.slice(0, r < 60 ? 70 : 130).forEach(([a, , luck, jit]) => { const d = r * (0.2 + 0.72 * Math.sqrt(luck)), w = a + 0.5 * Math.sin(1.1 * s.age + jit), X = x + d * Math.cos(w), Y = y + d * Math.sin(w); c.moveTo(X, Y); c.lineTo(X + k * Math.cos(jit + s.age), Y + k * Math.sin(jit + s.age)); });
  c.stroke();
  ring(c, s, x, y, r);
}
const POINT = 2.6;                                              // a black hole is always a point
/* The gas of the new disc falls on the black hole. First a little, and the light sends half of it back; then so much that the light
   goes in with it, and what does not fit swells into the envelope. */
const FALLING = (() => { const r = random(61); return Array.from({ length: 300 }, (_, i) => [TAU * r(), (i * 0.618) % 1, r(), TAU * r()]); })();
function feeding(c, s, p) {
  const few = phone(s), y = s.h * 0.46, r1 = Math.min(s.h * 0.3, s.w * (few ? 0.155 : 0.15)), r2 = Math.min(s.h * 0.42, s.w * (few ? 0.29 : 0.26)), x1 = s.w * (few ? 0.18 : 0.22), x2 = s.w * (few ? 0.69 : 0.64), eye = few ? 5 : 8;
  faded(c, part(p, 0, 0.1), () => {
    oldStars(c, s, x1, y, r1 * 1.25, few ? 0.7 : 1.1, 0.4); newDisc(c, s, x1, y, r1 * 0.5, few ? 1.2 : 1.7, true); dot(c, s, x1, y, few ? 2 : POINT);
    word(c, s, few ? 'new disc' : 'the new disc', x1, Math.min(y + r1 * 1.25 + under(s), s.h - 8), 'center', s.ink);
  });
  const open = part(p, 0.12, 0.24);
  lens(c, s, [x1, y, eye], [x2, y, r2], open);
  if (open < 1) return;
  const front = clamp((p - 0.44) / 0.26), flood = part(p, 0.46, 0.6), Re = 0.44 * r2 * part(p, 0.52, 0.92), life = 7;
  const path = (a, u, half) => {                                // where one bit of gas is, u from 0 to 1 along its way: radius and angle
    const back = half && u > 0.42 ? 1 - 0.9 * Math.sin(Math.PI * clamp((1 - u) / 1.16)) : null, share = 0.55, out = 1 - (Math.min(u / share, 1)) ** 1.7;
    let r = Math.max(mix(Re, r2, out), 1); if (u > share) r = Math.max(Re, POINT) * (1 - (u - share) / (1 - share)) ** 0.6;
    if (back !== null) r = mix(mix(0.24, 1, ease((u - 0.42) / 0.5)) * r2, r, flood);
    else if (half) r = mix(mix(1, 0.24, ease(u / 0.42)) * r2, r, flood);
    return [r, a + 1.5 * Math.log(1.12 * r2 / (r + 0.12 * r2))];
  };
  c.save(); c.beginPath(); c.arc(x2, y, r2 - 0.5, 0, TAU); c.clip();
  rays(c, s, x2, y, 8, r2, 0.1 * r2, part(p, 0.24, 0.34) * (1 - flood)); rays(c, s, x2, y, Math.max(0.6 * Re, 0.16 * r2), 5, 0.045 * r2, flood);
  c.strokeStyle = s.accent; c.lineCap = 'round'; c.lineWidth = few ? 1.2 : 1.7; c.beginPath();
  FALLING.forEach(([a, at, , jit], i) => {
    const u = (s.age / life + at) % 1, half = i % 10 === 0;
    if (i % 5 && u > front) return;                             // the flood comes in from the edge
    const [r, q] = path(a, u, half);
    if (r < Re * 0.98) { const w = q + 0.5 * Math.sin(1.1 * s.age + jit), X = x2 + r * Math.cos(w), Y = y + r * Math.sin(w), k = few ? 1.5 : 2.2; c.moveTo(X, Y); c.lineTo(X + k * Math.cos(jit + s.age), Y + k * Math.sin(jit + s.age)); }
    else for (let k = 0; k < 5; k++) { const [d, w] = path(a, Math.max(u - 0.012 * k, 0), half); c[k ? 'lineTo' : 'moveTo'](x2 + d * Math.cos(w), y + d * Math.sin(w) + 0.01 * k); }
  });
  faded(c, part(p, 0.24, 0.34), () => c.stroke());
  c.restore();
  faded(c, part(p, 0.54, 0.6), () => ring(c, s, x2, y, Re));
  faded(c, part(p, 0.24, 0.3), () => dot(c, s, x2, y, few ? 2 : POINT));
  if (x2 + r2 + 140 > s.w) {
    const Y = Math.min(y + r2 + under(s), s.h - 8), name = (text, side, a, to) => faded(c, a, () => { word(c, s, text, x2 + 14 * side, Y, side < 0 ? 'right' : 'left', s.ink); c.lineWidth = 0.8; c.strokeStyle = s.ink; line(c, x2 + 40 * side, Y - (few ? 14 : 17), ...to); });
    name('black hole', -1, part(p, 0.28, 0.38), [x2 - 1, y + 4]); name('envelope', 1, part(p, 0.8, 0.9), [x2 + 0.15 * r2, y + 0.41 * r2]); return;
  }
  const say = (text, a, h, to) => faded(c, a, () => { const X = x2 + r2 + 40, Y = y + h * r2; word(c, s, text, X, Y + 6, 'left', s.ink); c.lineWidth = 0.8; c.strokeStyle = s.ink; line(c, X - 8, Y, ...to); });
  say('its light', part(p, 0.3, 0.38) * (1 - part(p, 0.46, 0.52)), -0.42, [x2 + 0.5 * r2, y - 0.2 * r2]); say('light falls in', part(p, 0.56, 0.62) * (1 - part(p, 0.74, 0.8)), -0.42, [x2 + 0.16 * r2, y - 0.07 * r2]); say('black hole', part(p, 0.28, 0.38), 0.42, [x2 + 5, y + 2]); say('envelope', part(p, 0.8, 0.9), -0.42, [x2 + 0.44 * r2 * 0.94, y - 0.44 * r2 * 0.36]);
}
function anatomy(c, s, p) {                                     // three looks, each much closer than the one before
  const few = phone(s), r = Math.min(s.h * 0.35, s.w * (few ? 0.152 : 0.13)), y = s.h * 0.42, x = [0.18, 0.5, 0.82].map((v) => s.w * (few ? v : mix(0.5, v, 0.98))), k = few ? 0.7 : 1, eye = few ? 4 : 7;
  const two = s.w < 1000, says = two ? [['old stars', 'far out'], ['new stars', 'in a disc'], ['envelope and', 'black hole']] : [['old stars, spread wide'], ['new stars, in the new disc'], ['the envelope, and in it the black hole']];
  const tell = (i, a) => faded(c, a, () => says[i].forEach((text, j) => word(c, s, text, x[i], Math.min(y + r + under(s) + (few ? 20 : 23) * j, s.h - (two ? 30 - 22 * j : 8)), 'center', s.ink)));
  faded(c, part(p, 0, 0.1), () => { oldStars(c, s, x[0], y, r, 1.3 * k, 0.16); thin(c, s); c.beginPath(); c.arc(x[0], y, r, 0, TAU); c.stroke(); });
  faded(c, part(p, 0.18, 0.28), () => newDisc(c, s, x[0], y, r * 0.13, 0.9 * k));
  tell(0, part(p, 0.05, 0.15));
  lens(c, s, [x[0], y, r * 0.17], [x[1], y, r], part(p, 0.28, 0.4));
  faded(c, part(p, 0.38, 0.48), () => { newDisc(c, s, x[1], y, r * 0.9, 2.1 * k); inDisc(c, s, x[1], y, 4 * k); }); tell(1, part(p, 0.4, 0.5));
  lens(c, s, [x[1], y, eye], [x[2], y, r], part(p, 0.62, 0.74));
  faded(c, part(p, 0.72, 0.82), () => { wrapped(c, s, x[2], y, r * 0.74); dot(c, s, x[2], y, few ? 2 : POINT); }); tell(2, part(p, 0.74, 0.84));
}

/* ---- How the light gets out: X-rays stay inside; the red of hydrogen turns at every electron it meets, and ends up smeared.
   Under it, the smear that weighs other black holes ---- */
const WAY = [[-0.24, -0.71], [-0.36, -0.78], [-0.42, -0.65], [-0.42, -0.5], [-0.53, -0.57], [-0.13, -0.6], [0.03, -0.79], [0.09, -0.62], [0.2, -0.69], [0.28, -0.86], [0.41, -0.86],
  [0.38, -0.74], [0.54, -0.69], [0.51, -0.5], [0.6, -0.39], [0.77, -0.42], [0.79, -0.29], [0.7, -0.19], [0.76, -0.07], [0.91, -0.01], [1, -0.08]];    // a random walk in the outer part of the envelope that leaves it towards the right
const smear = (u, w) => Math.exp(-(((u - 0.5) / w) ** 2) / 2);
function rows(s) {                                              // the two rows of the picture: a ball or an orbit on the left, colours on the right
  const few = phone(s), R = Math.min(s.h * 0.17, s.w * 0.1);
  return { few, R, x: few ? 12 + R : s.w * 0.27, y: [s.h * (few ? 0.29 : 0.27), s.h * (few ? 0.77 : 0.77)], x0: s.w * (few ? 0.36 : 0.47), x1: few ? s.w * 0.97 : Math.min(s.w * 0.77, s.w - 215), floor: [s.h * (few ? 0.42 : 0.4), few ? s.h * 0.88 : Math.min(s.h * 0.9, s.h - 32)], high: s.h * 0.27 };
}
function fog(c, s, k, p) {                                      // light that bounces its way out of the envelope
  const { few, R, x, x0, x1, high } = k, y = k.y[0], floor = k.floor[0], turn = 0.35, C = Math.cos(turn), S = Math.sin(turn);
  rays(c, s, x, y, 0.09 * R, 0.36 * R, 0.1 * R, part(p, 0, 0.08));
  faded(c, part(p, 0, 0.06), () => { c.lineWidth = 1.4; c.strokeStyle = s.ink; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); dot(c, s, x, y, few ? 2 : POINT); });
  const road = [...WAY.map(([a, b]) => [x + R * (C * a - S * b), y + R * (S * a + C * b)]), ...Array.from({ length: 121 }, (_, i) => [mix(x0, x1, i / 120), floor - high * 0.72 * smear(i / 120, 0.13)])];
  // one stroke: it zigzags out of the envelope and goes on to draw its own colours
  const long = road.slice(1).map((q, i) => Math.hypot(q[0] - road[i][0], q[1] - road[i][1])), all = long.reduce((a, b) => a + b, 0);
  let left = all * clamp((p - 0.06) / 0.32);
  thick(c, s); c.lineJoin = 'round'; c.beginPath(); c.moveTo(...road[0]);
  long.forEach((d, i) => { if (left <= 0) return; const u = Math.min(left / d, 1); c.lineTo(mix(road[i][0], road[i + 1][0], u), mix(road[i][1], road[i + 1][1], u)); left -= d; });
  if (p > 0.06) c.stroke();
}
/* Gas that goes round a black hole sends us waves: closer together as it comes, farther apart as it goes. First round a light one,
   then round one four times heavier, where it goes twice as fast. */
const SLOW = 1.15, TURN = [6.5, 6];                             // turns of the first, in radians a second; when it gets heavier, and seconds until it changes again
function orbit(s) {
  const t = Math.max(s.age - 0.4 * s.seconds, 0), told = (0.72 - 0.4) * s.seconds, heavyFor = (v) => { const u = Math.max(v - told, 0), late = Math.max(v - 0.6 * s.seconds - TURN[1], 0), n = Math.floor(late / (2 * TURN[1])); return u - (late ? n * TURN[1] + Math.min(late - n * 2 * TURN[1], TURN[1]) : 0); };
  return { t, angle: (v) => SLOW * (v + heavyFor(v)), heavy: (v) => (heavyFor(v + 0.01) - heavyFor(v)) > 0.005 };
}
function doppler(c, s, k, p) {
  const { few, R, x, x0, x1, high } = k, y = k.y[1], floor = k.floor[1], o = orbit(s), A = o.angle(o.t), W = R * 0.92, flat = 0.34, X = x + W * Math.cos(A), Y = y + W * flat * Math.sin(A), wave = x0 - (x + R) - (few ? 6 : 26);
  const towards = (v) => -Math.sin(o.angle(v)) * (o.heavy(v) ? 1 : 0.5);              // speed of the gas towards the right, where we are
  thin(c, s); c.beginPath(); c.ellipse(x, y, W, W * flat, 0, 0, TAU); c.stroke(); dot(c, s, x, y, few ? 2 : POINT);
  c.fillStyle = s.soft; c.beginPath(); for (let i = 1; i < 9; i++) { const q = A + TAU * i / 9, a = x + W * Math.cos(q), b = y + W * flat * Math.sin(q); c.moveTo(a + 2, b); c.arc(a, b, few ? 1.4 : 2, 0, TAU); } c.fill();
  const marked = (a, b) => { const q = few ? 3 : 4.5; dot(c, s, a, b, q, s.paper); c.lineWidth = 1.4; c.strokeStyle = s.ink; c.beginPath(); c.arc(a, b, q, 0, TAU); c.stroke(); };
  marked(X, Y);
  // the wave that has left the marked gas: its phase is the one it had when it left
  const speed = few ? 46 : 95, base = 4.2, phase = (v) => TAU * base * v + 0.62 * TAU * base * integral(o, v), from = x + R + (few ? 4 : 12), end = Math.min(from + speed * o.t, from + wave);
  c.lineWidth = few ? 1 : 1.3; c.strokeStyle = s.ink; c.beginPath(); for (let a = from; a <= end; a += 1) c.lineTo(a, y + (few ? 5 : 9) * Math.sin(phase(o.t - (a - from) / speed))); c.stroke();
  // the colours that arrive: bluer to the left, redder to the right
  const got = o.t - wave / speed, narrow = 0.055, wide = 0.13, bells = (w, top, q, solid) => { if (q <= 0) return; c.lineWidth = solid ? 2 : 1.4; c.strokeStyle = s.ink; c.beginPath(); for (let i = 0; i <= 160 * q; i++) c.lineTo(mix(x0, x1, i / 160), floor - top * smear(i / 160, w)); c.stroke(); };
  thin(c, s); line(c, x0, floor, x1, floor);
  const heavy = s.still || o.heavy(o.t), late = part(p, 0.78, 0.96);
  bells(narrow, high * 0.95, part(p, 0.52, 0.68), !heavy); bells(wide, high * 0.72, late, heavy && p > 0.78);
  if (got > 0) { const u = 0.5 - 0.23 * towards(got); marked(mix(x0, x1, u), floor); }
}
const integral = (o, v) => { let a = 0; const n = 24, k = Math.floor(v * n); const T = o.memo ??= [0]; for (let i = T.length; i <= k + 1; i++) { const q = (i - 0.5) / n; T[i] = T[i - 1] - Math.sin(o.angle(q)) * (o.heavy(q) ? 1 : 0.5) / n; } a = mix(T[Math.max(k, 0)], T[Math.max(k, 0) + 1] ?? 0, v * n - k); return v > 0 ? a : 0; };
function twoSmears(c, s, p) {
  const k = rows(s), { few, x0, x1, R, x, floor, high } = k, right = few ? s.w - 8 : x1 + 22;
  fog(c, s, k, p); thin(c, s); faded(c, part(p, 0.05, 0.12), () => line(c, x0, floor[0], x1, floor[0]));
  faded(c, part(p, 0.4, 0.46), () => doppler(c, s, k, p));
  const top = [k.y[0] - R - (few ? 10 : 18), k.y[1] - R - (few ? 0 : 4)];
  faded(c, part(p, 0, 0.08), () => word(c, s, few ? 'the dots: light bounces' : 'in the envelope, light bounces', few ? 8 : x - R, Math.max(top[0], 16), 'left', s.ink));
  faded(c, part(p, 0.4, 0.48), () => word(c, s, 'usually, gas goes round', few ? 8 : x - R, few ? s.h * 0.55 : top[1], 'left', s.ink));
  faded(c, part(p, 0.46, 0.54), () => { const Y = floor[1] + (few ? 19 : 24); word(c, s, 'bluer', x0, Y); word(c, s, 'redder', x1, Y, 'right'); });
  if (few) { faded(c, part(p, 0.34, 0.42), () => { word(c, s, 'same if', right, floor[0] - high * 0.68, 'right', s.ink); word(c, s, 'heavier', right, floor[0] - high * 0.68 + 19, 'right', s.ink); }); faded(c, part(p, 0.88, 0.98), () => { word(c, s, 'wider if', right, floor[1] - high * 0.68, 'right', s.ink); word(c, s, 'heavier', right, floor[1] - high * 0.68 + 19, 'right', s.ink); }); }
  else {
    faded(c, part(p, 0.34, 0.42), () => ['the same smear', 'for any black hole'].forEach((text, i) => word(c, s, text, right, floor[0] - high * 0.5 + 24 * i, 'left', s.ink)));
    faded(c, part(p, 0.05, 0.12), () => { const X = x - R - 26, Y = k.y[0]; word(c, s, 'X-rays', X, Y - 5, 'right', s.ink); word(c, s, 'stay in', X, Y + 17, 'right', s.ink); c.lineWidth = 0.8; c.strokeStyle = s.ink; line(c, X + 8, Y, x - 0.5 * R, Y); });
    faded(c, part(p, 0.6, 0.68), () => word(c, s, 'a light black hole', mix(x0, x1, 0.5) + 14, floor[1] - high * 0.95 + 4, 'left', s.ink));
    faded(c, part(p, 0.88, 0.98), () => word(c, s, 'a heavy one', mix(x0, x1, 0.68), floor[1] - high * 0.4, 'left', s.ink));
  }
}

/* ---- Four moments of one galaxy ---- */
function moments(c, s, p) {
  const few = phone(s), W = few ? s.w / 2 : s.w * 0.22, u = Math.min(W * (few ? 0.38 : 0.44), s.h * (few ? 0.17 : 0.32)), hole = few ? 1.8 : 2.4, small = 0.27 * u;
  const x = [0, 1, 2, 3].map((i) => (few ? W * (i % 2 + 0.5) : s.w / 2 + W * (i - 1.5))), y = [0, 1, 2, 3].map((i) => (few ? s.h * (i < 2 ? 0.22 : 0.68) : s.h * 0.44));
  const g = { tilt: 0.75, turn: 0.4, sense: 1 };
  faded(c, part(p, 0, 0.15), () => { thin(c, s); galaxy(c, x[0], y[0], u, g, s.t); dot(c, s, x[0], y[0], hole); });
  faded(c, part(p, 0.22, 0.37), () => {
    thin(c, s); galaxy(c, x[1] - 0.36 * u, y[1] - 0.2 * u, u * 0.72, { tilt: 0.8, turn: 0.4, sense: 1 }, s.t); galaxy(c, x[1] + 0.36 * u, y[1] + 0.2 * u, u * 0.72, { tilt: 0.6, turn: 2.2, sense: 1 }, s.t);
    dot(c, s, x[1] - 0.36 * u, y[1] - 0.2 * u, hole); dot(c, s, x[1] + 0.36 * u, y[1] + 0.2 * u, hole);
  });
  faded(c, part(p, 0.44, 0.59), () => { oldStars(c, s, x[2], y[2], u, few ? 0.6 : 1, 0.36); newDisc(c, s, x[2], y[2], small, few ? 0.8 : 1.3); inDisc(c, s, x[2], y[2], few ? 3 : 4.4); });
  faded(c, part(p, 0.7, 0.85), () => { thin(c, s); galaxy(c, x[3], y[3], u * 1.02, { ...g, core: 0.36 }, s.t); newDisc(c, s, x[3], y[3], small, few ? 0.8 : 1.3); dot(c, s, x[3], y[3], hole * 1.4 + (few ? 2 : 3), s.paper); dot(c, s, x[3], y[3], hole * 1.4); });
  if (!few) faded(c, part(p, 0.85, 0.95), () => { const Y = y[3] - u - 14; c.lineWidth = 0.8; c.strokeStyle = s.ink; line(c, x[3], Y + 6, x[3], y[3] - hole * 1.4 - 1); word(c, s, 'black hole', x[3], Y, 'center', s.ink); });
  if (!few) faded(c, part(p, 0.55, 0.65), () => {               // names, once, next to the spurt
    c.lineWidth = 0.8; c.strokeStyle = s.ink; const X = x[2], Y = y[2] - u - 14; line(c, X - 30, Y + 6, X - 0.6 * small, y[2] - 0.45 * small); line(c, X + 46, Y + 6, X + 3, y[2] - 5);
    word(c, s, 'new stars', X - 26, Y, 'right', s.ink); word(c, s, 'envelope', X + 22, Y, 'left', s.ink);
  });
  ['before', 'collision', 'spurt', 'after'].forEach((name, i) => faded(c, part(p, 0.22 * i, 0.22 * i + 0.15), () => word(c, s, name, x[i], y[i] + u + under(s) * (few ? 0.8 : 1.2), 'center', i === 2 ? s.ink : s.soft)));
}

/* ---- How the weight of a black hole grows with time, and under it one mark for each e-fold ---- */
function plane(s) {
  const few = phone(s), low = s.h < 320, x0 = few ? 87 : Math.max(s.w * 0.2, 172), x1 = s.w - (few ? 12 : Math.max(s.w * 0.2, 90)), row = few ? 20 : low ? 22 : 30, top = few ? 34 : Math.max(s.h * 0.1, low ? 34 : 46), rows = s.h - (low ? 7 : Math.max(s.h * 0.05, 14)) - row, floor = rows - (few ? 40 : low ? 45 : 62);
  return { few, x0, x1, top, floor, row, rows, x: (t) => mix(x0, x1, t / (few ? 800 : 770)), y: (w) => mix(floor, top + 8, (w - 1) / 8.7), step: (x1 - x0) / 19 };
}
function ground(c, s, b, a) {
  const { few, x0, x1, top, floor, x, y } = b;
  faded(c, a, () => {
    thin(c, s); c.beginPath(); c.moveTo(x1, floor); c.lineTo(x0, floor); c.lineTo(x0, top); c.lineTo(x1, top); c.stroke();
    for (const [w, name] of [[9, few ? 'a billion' : 'a billion suns'], [6, 'a million'], [3, 'a thousand']]) { line(c, x0 - 5, y(w), x0, y(w)); word(c, s, name, x0 - (few ? 8 : 12), y(w) + 6, 'right', w === 9 ? s.ink : s.soft); }
    dotted(c, () => { c.lineWidth = 1.2; c.strokeStyle = s.ink; line(c, x0, y(9), x1, y(9)); });
    thin(c, s); for (const [z, t] of [[30, 99], [20, 178], [15, 268], [10, 471], [7.5, END]]) if (!few || z !== 30) { line(c, x(t), top - 6, x(t), top); word(c, s, String(z), x(t), top - 12, 'center'); }
    word(c, s, 'redshift', x0 - (few ? 8 : 12), top - (few ? 12 : 4), 'right');
    line(c, x(END), floor, x(END), floor + 6); word(c, s, 'Big Bang', x0 - (few ? 20 : 0), floor + (few ? 19 : 26), few ? 'left' : 'center'); word(c, s, '700 million years', few ? x1 + 4 : x(END), floor + (few ? 19 : 26), few ? 'right' : 'center');
    c.lineWidth = 1.4; c.strokeStyle = s.ink; c.beginPath(); c.arc(x(END), y(9.17), few ? 4 : 6, 0, TAU); c.stroke(); word(c, s, 'seen', x(END) + (few ? 8 : 14), y(9.17) - (few ? 1 : 2), 'left', s.ink);
  });
}
function curve(c, b, name, from, to) { c.beginPath(); for (let i = 0; i <= 240; i++) { const t = mix(from, to, i / 240); c.lineTo(b.x(t), b.y(life(name, t))); } c.stroke(); }
function growth(c, s, b, name, p, k, says) {                    // one black hole and its e-folds; what it gains inside an envelope is red
  const { few, x0, row, rows, step, x, y } = b, t0 = born(name), now = mix(t0, END, clamp(p)), Y = rows + row * k, tall = few ? 11 : 16;
  c.lineWidth = 1.8; c.strokeStyle = s.ink; c.lineJoin = 'round'; if (p > 0) curve(c, b, name, t0, now); dot(c, s, x(t0), y(life(name, t0)), few ? 3 : 4);
  if (name === 'spurts') for (const [a, e] of SPURTS) if (now > a) { c.lineWidth = few ? 3 : 4; c.strokeStyle = s.accent; curve(c, b, name, a, Math.min(e, now)); }
  word(c, s, says, x0 - (few ? 8 : 12), Y + 1, 'right', s.ink);
  const all = folds(name);
  for (let i = 0; i < needed(name); i++) {
    const X = x0 + step * (i + 0.5), q = all[i];
    if (q && q.t <= now) { c.lineWidth = q.spurt ? 3 : 1.8; c.strokeStyle = q.spurt ? s.accent : s.ink; line(c, X, Y + 2, X, Y + 2 - tall); if (!few) dot(c, s, x(q.t), y(q.w), 3, q.spurt ? s.accent : s.ink); }
    else { thin(c, s); dotted(c, () => line(c, X, Y + 2, X, Y + 2 - tall)); }
  }
}
function puzzle(c, s, p) {
  const b = plane(s); ground(c, s, b, part(p, 0, 0.1));
  faded(c, part(p, 0.12, 0.2), () => growth(c, s, b, 'limit', (p - 0.2) / 0.62, 0, 'e-folds')); puzzleWords(c, s, b, p);
}
function puzzleWords(c, s, b, p) {
  faded(c, part(p, 0.2, 0.3), () => word(c, s, 'left by the first stars', b.x(69) + 14, b.y(2.48) + (b.few ? 14 : 18), 'left'));
  faded(c, part(p, 0.4, 0.5), () => { const X = b.x(410), Y = b.y(life('limit', 410)); word(c, s, b.few ? 'at the limit' : 'as fast as its light allows', X + 16, Y + (b.few ? 22 : 26), 'left', s.ink); });
  faded(c, part(p, 0.86, 0.96), () => word(c, s, b.few ? '1 short' : '14 of the 15 it needs', b.few ? s.w - 4 : b.x0 + b.step * 15.6, b.rows + 1, b.few ? 'right' : 'left', s.ink));
}
function waysOut(c, s, p) {
  const b = plane(s), { few, x, y } = b; ground(c, s, b, 1);
  faded(c, 1 - part(p, 0, 0.05), () => { growth(c, s, b, 'limit', 1, 0, 'e-folds'); puzzleWords(c, s, b, 1); });
  faded(c, part(p, 0.05, 0.1), () => growth(c, s, b, 'heavy', (p - 0.1) / 0.24, 0, few ? 'heavy' : 'e-folds, born heavy'));
  faded(c, part(p, 0.4, 0.46), () => {
    dotted(c, () => { c.lineWidth = 1.2; c.strokeStyle = s.ink; const q = part(p, 0.46, 0.6); line(c, x(244), y(1.43), x(mix(244, END, q)), y(1.43 + q * (END - 244) / 45 / Math.log(10))); });
    growth(c, s, b, 'spurts', (p - 0.5) / 0.44, 1, few ? 'light' : 'e-folds, born light');
  });
  faded(c, part(p, 0.1, 0.18), () => word(c, s, few ? 'heavy' : 'born heavy', x(250) - 12, y(5.54) + 2, 'right', s.ink));
  faded(c, part(p, 0.44, 0.52), () => word(c, s, few ? 'light' : 'born light', x(244) - 12, y(1.43) + 2, 'right', s.ink));
  faded(c, part(p, 0.56, 0.64), () => word(c, s, 'at the limit', x(few ? 555 : 600), few ? y(3.35) : y(4.98) + 30, 'left'));
  if (!few) faded(c, part(p, 0.88, 0.97), () => word(c, s, 'red: in an envelope', b.x0 + b.step * 9.4, b.rows + 1, 'left', s.ink));
}

/* ---- How many galaxies need a black hole. A dot lights up now and then where there is one ---- */
const places = (s) => keep('places', s, () => {
  const few = phone(s), n = few ? 20 : 30, r = random(77), y0 = s.h * 0.09, y1 = s.h * 0.83, x = few ? [0.05, 0.46, 0.54, 0.95] : [0.09, 0.46, 0.54, 0.91];
  const u = Math.min(Math.sqrt((x[1] - x[0]) * s.w * (y1 - y0) / n) * 0.36, 34);
  return [0, 1].map((k) => ({ x: s.w * (x[2 * k] + x[2 * k + 1]) / 2, u, all: scatter(n, 31 + k, s.w * x[2 * k] + u, s.w * x[2 * k + 1] - u, y0 + u, y1 - u).map((q, i) => ({ q, R: u * mix(0.6, 1, r()), ...looks(r), hole: k ? i === 9 : i % 13 !== 5, at: (0.618 * i + 0.19 * k + 0.015) % 1 })) }));
});
function whoHasOne(c, s, p) {
  const few = phone(s);
  places(s).forEach((side, k) => {
    faded(c, part(p, 0.1 * k, 0.15 + 0.1 * k), () => { word(c, s, k ? 'born heavy' : 'born light', side.x, Math.min(s.h * 0.83 + under(s) * 1.3, s.h - 9), 'center', s.ink); thin(c, s); for (const g of side.all) galaxy(c, ...g.q, g.R, { ...g, tilt: mix(0.6, 1, g.tilt), core: 0.3 }, s.t); });
    side.all.forEach((g, i) => {
      if (!g.hole) return;
      faded(c, part(p, 0.3 + 0.2 * i / side.all.length, 0.4 + 0.2 * i / side.all.length), () => dot(c, s, ...g.q, few ? 2.2 : 3));
      const u = (g.at + (s.still ? 0 : s.age / 45)) % 1, on = Math.min(u, 1.7 / side.all.length - u) / 0.008;       // one or two at a time
      faded(c, part(p, 0.5, 0.6) * clamp(on), () => { dot(c, s, ...g.q, few ? 6 : 8.5, s.accent); dot(c, s, ...g.q, few ? 3.8 : 5, s.paper); dot(c, s, ...g.q, few ? 2.2 : 3); });
    });
  });
}

/* ---- The same dots in red light and in ultraviolet ---- */
const NEWBORN = crowd(8, 16, (r) => 0.9 * Math.sqrt(r()));
function twoKinds(c, s, p) {
  const few = phone(s), n = 5, x0 = few ? edge(s) + 18 : s.w * 0.24, x1 = few ? s.w - 36 : s.w * 0.86, gap = (x1 - x0) / (n - 1), u = Math.min(gap * 0.52, s.h * 0.27), y = [s.h * (few ? 0.2 : 0.18), s.h * (few ? 0.64 : 0.66)], r = u / WIDER;
  ['in red light', 'in ultraviolet'].forEach((name, k) => faded(c, part(p, 0.35 * k, 0.1 + 0.35 * k), () => word(c, s, name, few ? edge(s) : s.w * 0.06, few ? y[k] + (k ? u + 32 : -26) : y[k] + 6, 'left', s.ink)));
  for (let i = 0; i < n; i++) {
    const x = mix(x0, x1, i / (n - 1)), wide = i % 2 === 1, a = part(p, 0.05 * i, 0.05 * i + 0.1), b = part(p, 0.38 + 0.03 * i, 0.5 + 0.03 * i), e = part(p, 0.55, 0.9);
    faded(c, a, () => ring(c, s, x, y[0], Math.max(r, 3)));
    faded(c, b, () => {
      if (wide && e > 0) faded(c, e, () => { thin(c, s); galaxy(c, x, y[1], u * mix(0.25, 1, e), { tilt: 0.9, turn: i, sense: i === 1 ? 1 : -1, core: 0.2 }, s.t); });
      thin(c, s); dotted(c, () => line(c, x, y[0] + r + 8, x, y[1] - (wide ? mix(r, u, e) : r) - 8));
      c.fillStyle = s.ink; c.beginPath(); for (const [d, th] of NEWBORN) { const X = x + r * d * Math.cos(th), Y = y[1] + r * d * Math.sin(th); c.moveTo(X + 1.3, Y); c.arc(X, Y, few ? 1 : 1.4, 0, TAU); } c.fill();
    });
  }
}

/* ---- Where they live: an even net that gathers under its own weight into threads and knots, as matter does ---- */
const web = (s) => keep('web', s, () => {
  const r = random(17), few = phone(s), d = few ? 7.5 : 10, m = Math.ceil(s.w * 1.16 / d) + 1, n = Math.ceil(s.h * 1.3 / d) + 1, H = Math.min(s.h, 460), waves = [];
  for (let i = 0; i < 70; i++) { const l = H / mix(1.3, 7, r()), a = TAU * r(); waves.push([TAU / l * Math.cos(a), TAU / l * Math.sin(a), TAU * r(), Math.cos(a) * (l / H) ** 0.9, Math.sin(a) * (l / H) ** 0.9]); }
  const q = new Float32Array(2 * m * n), v = new Float32Array(2 * m * n);
  let rms = 0;
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const k = 2 * (i * n + j), x = d * i - 0.08 * s.w, y = d * j - 0.15 * s.h;
    let a = 0, b = 0;
    for (const [kx, ky, f, ux, uy] of waves) { const z = Math.sin(kx * x + ky * y + f); a += ux * z; b += uy * z; }
    q[k] = x; q[k + 1] = y; v[k] = a; v[k + 1] = b; rms += a * a + b * b;
  }
  const size = 0.036 * H / Math.sqrt(rms / (m * n));
  for (let k = 0; k < v.length; k++) v[k] *= size;
  const cell = 2.4 * d, W = Math.ceil(s.w / cell), Q = Math.ceil(s.h / cell), many = new Float32Array(W * Q), X = new Float32Array(W * Q), Y = new Float32Array(W * Q);
  for (let k = 0; k < q.length; k += 2) { const x = q[k] + v[k], y = q[k + 1] + v[k + 1], i = Math.floor(x / cell), j = Math.floor(y / cell); if (i >= 0 && j >= 0 && i < W && j < Q) { const e = i * Q + j; many[e]++; X[e] += x; Y[e] += y; } }
  const top = [...many.keys()].filter((e) => { const x = X[e] / many[e], y = Y[e] / many[e]; return many[e] > 12 && x > 24 && y > 20 && x < s.w - 24 && y < s.h - 20; }).sort((a, b) => many[b] - many[a]), knots = [];
  for (const e of top) { const x = X[e] / many[e], y = Y[e] / many[e]; if (knots.every((k) => Math.hypot(k[0] - x, k[1] - y) > (few ? 52 : 95))) knots.push([x, y]); if (knots.length === (few ? 13 : 22)) break; }
  return { m, n, q, v, knots: knots.slice(Math.round(0.4 * knots.length)) };                    // the heaviest knots stay without a dot
});
function net(c, s, p) {
  const { m, n, q, v, knots } = web(s), g = 0.08 + 0.92 * part(p, 0.05, 0.75);
  thin(c, s); c.beginPath();
  const at = (i, j) => { const k = 2 * (i * n + j); return [q[k] + g * v[k], q[k + 1] + g * v[k + 1]]; };
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) c[j ? 'lineTo' : 'moveTo'](...at(i, j));
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) c[i ? 'lineTo' : 'moveTo'](...at(i, j));
  faded(c, 0.62, () => c.stroke());
  knots.forEach(([x, y], i) => faded(c, part(p, 0.68 + 0.2 * i / knots.length, 0.76 + 0.2 * i / knots.length), () => dot(c, s, x, y, phone(s) ? 4 : 5.5, s.accent)));
}

/* ---- The black hole as the smear says and as I expect, to scale: twenty-seven times lighter is twenty-seven times smaller ---- */
function lighter(c, s, p) {
  const few = phone(s), low = few ? 62 : 0, R = Math.min((s.h - low) * 0.26, s.w * 0.17), r = Math.max(R / 27, 2.5), e = part(p, 0.3, 0.6), x = s.w * (few ? 0.6 : 0.5), y = (s.h - low) / 2;
  faded(c, part(p, 0, 0.15), () => dotted(c, () => { c.lineWidth = 1.4; c.strokeStyle = s.ink; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); }));
  dot(c, s, x, y, mix(R, r, e) * part(p, 0, 0.15));
  const a = 1.75 * R, k = 0.35, on = (E) => [x + a * (Math.cos(E) - k), y + a * Math.sqrt(1 - k * k) * Math.sin(E)];
  const M = s.still ? 2.6 : 1.1 * Math.max(s.age - 0.6 * s.seconds, 0) + 2.6;
  let E = M; for (let i = 0; i < 6; i++) E -= (E - k * Math.sin(E) - M) / (1 - k * Math.cos(E));
  faded(c, part(p, 0.55, 0.7), () => { thin(c, s); c.beginPath(); for (let i = 0; i <= 100; i++) c.lineTo(...on(TAU * i / 100)); c.stroke(); dot(c, s, ...on(E), few ? 4 : 6, s.accent); });
  const say = (text, q, h, to) => faded(c, q, () => { const X = x + 1.14 * R + 44, Y = y + h * R; word(c, s, text, X, Y + 6, 'left', s.ink); c.lineWidth = 0.8; c.strokeStyle = s.ink; line(c, X - 8, Y, ...to); });
  if (few) { faded(c, part(p, 0.05, 0.2), () => word(c, s, 'dotted: as the smear says', s.w / 2, s.h - 36, 'center', s.ink)); faded(c, part(p, 0.55, 0.7), () => word(c, s, 'black: as I expect', s.w / 2, s.h - 12, 'center', s.ink)); }
  else { say('as the smear says', part(p, 0.05, 0.2), -0.6, [x + 0.8 * R + 3, y - 0.6 * R]); say('as I expect', part(p, 0.55, 0.7), 0.35, [x + r + 4, y + 2]); }
}

/* ---- What Roman could find. First one dot for every ten, sorted from bright to faint ---- */
const SIZES = [5, 4.1, 3.2, 2.4, 1.7];
const heaps = (s) => keep('heaps', s, () => {
  const few = phone(s), x = few ? [0.05, 0.48, 0.52, 0.95] : [0.17, 0.52, 0.55, 0.9], k = few ? 0.78 : 1.45, W = (x[1] - x[0]) * s.w;
  const kinds = SIZES.map((v, i) => { const size = v * k, gap = size * 2 + (few ? 2.4 : 5), row = Math.floor(W / gap); return { size, gap, row, high: (Math.ceil(Math.round(found.light[i] / 10) / row) - 1) * gap }; });
  const top = s.h * 0.08, end = s.h * 0.82, free = (end - top - kinds.reduce((a, q) => a + q.high, 0)) / (kinds.length - 1);
  return ['light', 'heavy'].map((name, j) => {
    const mid = s.w * (x[2 * j] + x[2 * j + 1]) / 2, all = [];
    let y = top;
    kinds.forEach(({ size, gap, row, high }, i) => {
      const m = Math.round(found[name][i] / 10);
      for (let q = 0; q < m; q++) { const line = Math.floor(q / row), here = Math.min(m - line * row, row); all.push([mid + gap * (q % row - (here - 1) / 2), y + line * gap, size, i]); }
      y += high + free;
    });
    return { mid, all, top, end };
  });
});
function sorted(c, s, p) {
  const few = phone(s), both = heaps(s), y0 = both[0].top, y1 = both[0].end;
  both.forEach(({ mid, all }, j) => {
    word(c, s, j ? 'if born heavy' : 'if born light', mid, s.h * 0.94, 'center', s.ink);
    for (const [x, y, size, i] of all) faded(c, part(p, 0.05 + 0.16 * i, 0.17 + 0.16 * i), () => dot(c, s, x, y, size, s.accent));
  });
  const mark = (both[0].all.findLast((q) => q[3] === 3)[1] + both[0].all.find((q) => q[3] === 4)[1]) / 2, w = few ? 30 : 62, [, heavy] = both;
  faded(c, part(p, 0.7, 0.8), () => { c.lineWidth = 2; c.strokeStyle = s.ink; line(c, heavy.mid - w / 2, mark, heavy.mid + w / 2, mark); word(c, s, 'at birth', heavy.mid + w / 2 + (few ? 8 : 14), mark + 6); });
  const X = s.w * 0.09;
  if (few) { word(c, s, 'bright', edge(s) - 6, y0 + 5); word(c, s, 'faint', both[1].mid, y1 - 8, 'center'); }
  else { word(c, s, 'bright', X, y0 + 6, 'center'); word(c, s, 'faint', X, y1, 'center'); thin(c, s); line(c, X, y0 + 18, X, y1 - 20); }
}
/* Then all of them, one by one, in the sky of its deep survey, seen from farther and farther away. */
const AWAY = 80, SKY = 0.85;                                    // how much farther; the part of the stage that the sky takes
const deep = (s) => keep('deep', s, () => {
  const r = random(29), k = phone(s) ? 0.8 : 1, all = found.light.map((n, i) => Array.from({ length: Math.max(n, found.heavy[i]) }, () => [s.w * r(), s.h * SKY * r()]));
  return { all, size: [3.7, 3, 2.3, 1.7, 1.15].map((v) => v * k), moon: 0.26 * Math.sqrt(s.w * s.h * SKY / 19.2) };
});
function patch(c, s, p) {
  const { all, size, moon } = deep(s), few = phone(s), Z = AWAY ** (1 - part(p, 0.12, 0.8)), X = s.w * 0.47, Y = s.h * 0.45, at = ([x, y]) => [X + (x - X) * Z, Y + (y - Y) * Z];
  c.save(); c.beginPath(); c.rect(0, 0, s.w, s.h * mix(1, SKY, part(p, 0.6, 0.8))); c.clip();
  if (Z > 1.5) field(c, s, Z / AWAY, X, Y, clamp(20 * Z / AWAY - 1));
  const wait = s.still ? 0 : Math.max(s.age - s.seconds, 0) % 12, heavy = part(wait, 3, 4.5) - part(wait, 9, 10.5);          // the same sky, with one answer and with the other
  all.forEach((list, i) => {
    const batch = (from, to, a) => faded(c, a, () => {
      c.fillStyle = s.accent; c.beginPath();
      for (let j = from; j < to; j++) { const [x, y] = at(list[j]); if (x > -5 && y > -5 && x < s.w + 5 && y < s.h + 5) { c.moveTo(x + size[i], y); c.arc(x, y, size[i], 0, TAU); } }
      c.fill();
    });
    batch(0, Math.min(found.heavy[i], list.length), 1); batch(found.heavy[i], list.length, 1 - heavy);
  });
  const M = at([s.w * (few ? 0.8 : 0.86), s.h * SKY * 0.3]);
  c.lineWidth = 1.6; c.strokeStyle = s.ink; c.beginPath(); c.arc(...M, moon * Z, 0, TAU); if (Z < AWAY * 0.98) c.stroke();
  c.restore();
  faded(c, part(p, 0.8, 0.92), () => {
    faded(c, 1 - 2 * Math.min(heavy, 0.5), () => word(c, s, 'if born light', edge(s), s.h * 0.94, 'left', s.ink)); faded(c, 2 * Math.max(heavy, 0.5) - 1, () => word(c, s, 'if born heavy', edge(s), s.h * 0.94, 'left', s.ink));
    word(c, s, few ? 'circle: the Moon' : 'the circle is the size of the full Moon', s.w - edge(s), s.h * 0.94, 'right');
  });
}

const picture = [
  { kind: 'many', seconds: 15, draw: many },
  { kind: 'spectrum', seconds: 6, draw: spectrum, rests: true },
  { kind: 'signs', seconds: 9, draw: signs },
  { kind: 'epoch', seconds: 7, draw: epoch, rests: true },
  { kind: 'spins', seconds: 10, draw: spins },
  { kind: 'collision', seconds: 9, draw: collision },
  { kind: 'feeding', seconds: 13, draw: feeding },
  { kind: 'anatomy', seconds: 9, draw: anatomy },
  { kind: 'lights', seconds: 8, draw: twoLights, rests: true },
  { kind: 'smears', seconds: 17, draw: twoSmears },
  { kind: 'moments', seconds: 8, draw: moments },
  { kind: 'growth', seconds: 9, draw: puzzle, rests: true },
  { kind: 'growth', seconds: 14, draw: waysOut, rests: true },
  { kind: 'fields', seconds: 8, draw: whoHasOne },
  { kind: 'kinds', seconds: 7, draw: twoKinds },
  { kind: 'web', seconds: 9, draw: net, rests: true },
  { kind: 'lighter', seconds: 7, draw: lighter },
  { kind: 'heaps', seconds: 7, draw: sorted, rests: true },
  { kind: 'patch', seconds: 11, draw: patch },
];
export const scene = tell(picture);
