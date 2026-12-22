/* How I think we can detect dark matter with LISA: the dark timbre, told as an instrument in a room.
   Two kinds of picture take turns: waves in space (thin crests) and a note (one stroke per tone, with a blue string
   on their tops). Blue is always the one thing to follow. Everything that bends or changes is computed. */
import { TAU, clamp, ease, part, mix, phone, edge, random, normal, keep, faded, thin, thick, line, dot, word, string, onString, tell } from '../../js/pencil.js';
import { TONES, SHAPES, ENLARGED, NEARER, hall, large, nearer, uneven, flat, mean, sound, stop, sweep, between } from './note.js';

/* ---- Sound in two rooms: a crest is made of rays that leave the instrument together and bounce off the walls ---- */
function rays(from, reach, wall) {                              // wall(x, y, ux, uy) gives the next hit: distance and normal
  const n = 1000, all = [];
  for (let i = 0; i < n; i++) {
    const th = Math.PI * (1 + (i + 0.5) / n), path = [[...from, 0]];      // it stands on the floor: half a circle is enough
    let [x, y] = from, ux = Math.cos(th), uy = Math.sin(th), l = 0;
    while (l < reach) {
      const [d, nx, ny] = wall(x, y, ux, uy);
      if (!isFinite(d)) break;
      x += d * ux; y += d * uy; l += d; path.push([x, y, l]);
      const k = 2 * (ux * nx + uy * ny); ux -= k * nx; uy -= k * ny;
    }
    all.push(path);
  }
  return { from, reach, all, spread: Math.PI / n };
}
function box(x0, x1, top, floor) {
  return (x, y, ux, uy) => {
    const dx = ux > 0 ? (x1 - x) / ux : (x0 - x) / ux, dy = uy > 0 ? (floor - y) / uy : (top - y) / uy;
    return dx < dy ? [dx, ux > 0 ? -1 : 1, 0] : [dy, 0, uy > 0 ? -1 : 1];
  };
}
function nave(cx, a, spring, floor) {                           // straight walls up to spring; above, two arcs centred on the opposite wall
  return (x, y, ux, uy) => {
    let hit = [Infinity, 0, 0];
    const add = (d, nx, ny) => { if (d > 1e-3 && d < hit[0]) hit = [d, nx, ny]; };
    if (uy > 0) add((floor - y) / uy, 0, -1);
    for (const e of [-1, 1]) {
      const d = (cx + e * a - x) / ux;
      if (y + d * uy >= spring) add(d, -e, 0);
      const ox = x - cx + e * a, oy = y - spring, b = ox * ux + oy * uy, q = b * b - ox * ox - oy * oy + 4 * a * a;
      if (q > 0) {
        const t = Math.sqrt(q) - b, px = x + t * ux - cx, py = y + t * uy - spring;
        if (py < 0 && px * e >= 0) add(t, -(px + e * a) / (2 * a), -py / (2 * a));
      }
    }
    return hit;
  };
}
function crest(c, r, l) {
  const far = 6 * l * r.spread + 4;
  let run = [];
  c.beginPath();
  const pen = () => { if (run.length > 4) run.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); run = []; };
  for (const p of r.all) {
    let k = 1;
    while (k < p.length - 1 && p[k][2] < l) k++;
    const a = p[k - 1], b = p[k], u = clamp((l - a[2]) / (b[2] - a[2])), x = mix(a[0], b[0], u), y = mix(a[1], b[1], u), last = run[run.length - 1];
    if (last && Math.hypot(x - last[0], y - last[1]) > far) pen();
    run.push([x, y]);
  }
  pen();
  c.stroke();
}
const rooms = (s) => keep('rooms', s, () => {
  const small = phone(s), floor = s.h * 0.94, tall = s.h * (small ? 0.8 : 0.88), a = Math.min(tall * 0.3, s.w * (small ? 0.24 : 0.18)), spring = floor - tall + Math.sqrt(3) * a;
  const cx = s.w * (small ? 0.69 : 0.64), bw = Math.min(tall * 0.27, s.w * (small ? 0.17 : 0.13)), bh = tall * 0.36, bx = s.w * (small ? 0.22 : 0.3);
  return {
    floor, spring, a, cx, bx, bw, bh,
    room: rays([bx - 0.3 * bw, floor], s.h * 0.42, box(bx - bw, bx + bw, floor - bh, floor)),
    church: rays([cx - 0.36 * a, floor], s.h * 1.05, nave(cx, a, spring, floor)),
  };
});
const apart = (s) => clamp(s.h / 20, 15, 34);                   // between one crest and the next
function sounding(c, s, r, begun, every) {                      // the first blue crest leaves both rooms at once, and then one in every so many
  const g = apart(s), age = Math.max(s.age - begun, 0), front = age * s.h * 0.17, first = Math.round(0.5 * s.h / g);
  for (let i = Math.floor(front / g); i >= 0; i--) {            // crest i left the instrument i spacings after the first one
    const l = front - i * g, accent = i >= first && (i - first) % every === 0;
    if (l > r.reach) break;
    faded(c, clamp((1 - l / r.reach) * (accent ? 6 : 1.6)), () => { (accent ? thick : thin)(c, s); crest(c, r, l); });
  }
  dot(c, s, ...r.from, phone(s) ? 4.5 : 6);
}
function twoRooms(c, s, p) {
  const r = rooms(s), up = part(p, 0, 0.18);
  c.save(); c.beginPath(); c.rect(0, mix(r.floor + 2, 0, up), s.w, s.h); c.clip();
  c.lineWidth = 1.4; c.strokeStyle = s.ink;
  c.strokeRect(r.bx - r.bw, r.floor - r.bh, 2 * r.bw, r.bh);
  c.beginPath(); c.moveTo(r.cx + r.a, r.floor); c.lineTo(r.cx - r.a, r.floor); c.lineTo(r.cx - r.a, r.spring);
  c.arc(r.cx + r.a, r.spring, 2 * r.a, Math.PI, Math.PI * 4 / 3); c.arc(r.cx - r.a, r.spring, 2 * r.a, Math.PI * 5 / 3, TAU);
  c.closePath(); c.stroke();
  c.restore();
  const often = Math.ceil((r.church.reach / apart(s) + 2) / 3);  // in the small room a crest dies sooner, so there is a blue one three times as often
  sounding(c, s, r.room, 1.2, often);
  sounding(c, s, r.church, 1.2, 3 * often);
}

/* ---- Two black holes and their waves: a crest leaves twice in every turn and moves away at a fixed speed ---- */
const TURNS = 9, FINE = 1200, inspiral = (() => {               // angle of the pair along the step, with the same law as its sound
  const a = [0];
  for (let i = 1; i <= FINE; i++) a.push(a[i - 1] + sweep((i - 0.5) / FINE, 1, 4.6));
  return a.map((v) => v / a[FINE] * TURNS * TAU);
})();
function pair(c, s, p) {
  const cx = s.w / 2, cy = s.h / 2, reach = Math.hypot(s.w, s.h) / 2 * 1.05, near = Math.min(s.w, s.h);
  const apart = near * 0.075 * sweep(p, 1, 4.6) ** -0.667 + 4, now = inspiral[Math.round(p * FINE)];
  for (const [turn, accent] of [[0, false], [1, true]]) {
    (accent ? thick : thin)(c, s);
    c.beginPath();
    for (let i = 0; i <= p * FINE; i++) {
      const r = (p - i / FINE) * reach, th = inspiral[i] + turn * Math.PI;
      if (r < apart * 1.5) break;
      c.lineTo(cx + r * Math.cos(th), cy + r * Math.sin(th));
    }
    c.stroke();
  }
  for (const e of [0, Math.PI]) dot(c, s, cx + apart * Math.cos(now + e), cy + apart * Math.sin(now + e), near < 500 ? 5.5 : 8);
}

/* ---- Waves crossing halos ----
   Each halo is a thin Gaussian lens that delays the wave. Behind it the dent spreads and fades by diffraction:
   the exact paraxial solution, linear in the strength of the lens, for the wavelength that is drawn. When the wave comes from
   a pair on the stage, at from, it is round and the dents also open up on their way. */
const gap = (s) => Math.max(11, s.w / 58);
const NX = 150, NY = 220;
function dents(s, halos, top = 0, high = s.h, from = null) {
  const f = new Float32Array(NX * NY), k = TAU / gap(s);
  for (const [hx, hy, a, m] of halos) {
    for (let i = 0; i < NX; i++) {
      const d = s.w * (i / (NX - 1) * 1.1 - 0.05) - hx;
      if (d < -2.5 * a) continue;
      const open = from ? (hx - from.x) / (hx - from.x + Math.max(d, 0)) : 1;
      const on = d < 0 ? Math.exp(-1.2 * d * d / (a * a)) : 1, q = Math.max(d, 0) * open / (k * a * a);
      const re = 1 / (1 + q * q), im = -q * re, r = re ** 0.25, th = -Math.atan(q) / 2;       // 1 / (1 + iq) and its square root
      for (let j = 0; j < NY; j++) {
        const z = top + high * (j / (NY - 1) * 1.1 - 0.05), y = (from ? from.y + (z - from.y) * open : z) - hy, u = y * y / (2 * a * a), e = u * re;
        if (e < 12) f[i * NY + j] += m * on * r * Math.exp(-e) * Math.cos(th - u * im);
      }
    }
  }
  if (halos.length > 1) {                                       // a delay common to the whole crest cannot be seen
    for (let i = 0; i < NX; i++) {
      let mean = 0;
      for (let j = 0; j < NY; j++) mean += f[i * NY + j] / NY;
      for (let j = 0; j < NY; j++) f[i * NY + j] -= mean;
    }
  }
  return (x, y) => {
    const u = clamp((x / s.w + 0.05) / 1.1 * (NX - 1), 0, NX - 1.001), v = clamp(((y - top) / high + 0.05) / 1.1 * (NY - 1), 0, NY - 1.001);
    const a = u | 0, b = v | 0, q = u - a, t = v - b, n = a * NY + b;
    return (f[n] * (1 - t) + f[n + 1] * t) * (1 - q) + (f[n + NY] * (1 - t) + f[n + NY + 1] * t) * q;
  };
}
/* The blue crest crosses the stage during the step and all the others move with it; then they drift slowly.
   bend(x, y): how far a crest lags at that point. from: the pair, when it is on the stage and the crests are round. */
function crests(c, s, { bend, pair = null, top = -4, bottom = s.h + 4, from = 0.16, to = 0.8 }) {
  const g = gap(s), q = clamp(s.age / s.seconds), run = s.w * mix(from, to, 1 - (1 - q) ** 2) + 0.35 * g * s.age;
  const many = Math.ceil(s.w * 1.1 / g), lead = Math.floor((run + g) / g), step = 3;
  for (const accent of [false, true]) {
    for (let i = 0; i <= many; i++) {
      const n = i - lead;
      if ((n % many === 0) !== accent) continue;                  // one crest in every stage length is the blue one
      const x0 = run + n * g, r = pair ? x0 - pair.x : 0;
      if (pair && r <= 0) continue;
      (accent ? thick : thin)(c, s);
      const a = pair ? Math.max(top, pair.y - r) : top, b = pair ? Math.min(bottom, pair.y + r) : bottom;
      c.beginPath();
      if (pair && r < s.w) c.arc(pair.x, pair.y, r, Math.PI / 2, Math.PI * 3 / 2);        // the half that goes away from us
      for (let y = a; y < b + step; y += step) {
        const v = Math.min(y, b), x = pair ? pair.x + Math.sqrt(Math.max(r * r - (v - pair.y) ** 2, 0)) : x0;
        c.lineTo(x - bend(x, v), v);
      }
      c.stroke();
    }
  }
}
function heap(s, seed, n, top = 0, high = s.h, left = 0.17) {    // n small halos in a strip: x, y, size, delay
  const r = random(seed), u = clamp(gap(s) / 24, 0.6, 1.3);
  return Array.from({ length: n }, () => {
    const x = s.w * mix(left, 1.04, r()), y = top + high * mix(-0.06, 1.06, r()), a = (7 + 12 * r() ** 2) * u;
    return [x, y, a, 0.62 * a];
  });
}
const HILL = [[1.9, 0.35], [1.25, 0.5], [0.7, 0.9]];            // a halo is a pale hill of three flat tints: radius, opacity
function body(c, s, [x, y, a], on = 1) {
  c.fillStyle = s.line;
  for (const [q, o] of HILL) faded(c, on * o, () => { c.beginPath(); c.arc(x, y, q * a, 0, TAU); c.fill(); });
}
const bodies = (c, s, list, e) => list.forEach(([x, y, a], i) => body(c, s, [x, y, 0.75 * a], ease(e * 1.6 - 0.6 * i / list.length)));

/* ---- From the pair to us. The tones that arrive are changed unevenly only by the halos inside the first Fresnel zone, the thin cigar
   where the way through a point is at most half a wave longer. For the wavelength that is drawn, that is this ellipse. Inside the
   real one, for a tone of 1 mHz and a pair at redshift 2, there are some 4000 halos heavier than ten suns. ---- */
const way = (s) => keep('way', s, () => {
  const few = phone(s), left = s.w * (few ? 0.07 : 0.1), us = s.w * (few ? 0.93 : 0.9), mid = (left + us) / 2, half = Math.sqrt(gap(s) * (us - left)) / 2, below = few || s.h < 320 ? 24 : 34;
  const pair = { x: left, y: Math.min(s.h / 2, s.h - 1.45 * half - 4) };
  const narrow = s.w < 1000, many = heap(s, 4, narrow ? 300 : Math.round(clamp(s.w * s.h / 3000, 60, 300))).map(([x, y, r]) => (narrow ? [x, y, 0.7 * r, 0.25 * r] : [x, y, r, 0.36 * r])).filter(([x]) => Math.abs(x - us) > 26);
  const near = ([x, y], k = 1) => ((x - mid) / (mid - left)) ** 2 + ((y - pair.y) / (k * half)) ** 2 < 1, bent = (h) => dents(s, h, 0, s.h, pair);
  const first = many.filter((h, i) => i % 9 === 0 || (i % 3 === 0 && near(h, 0.8)));       // a few to begin with, the rest in the next step
  return { few, pair, below, us, half, mid, many, first, near, bend: { first: bent(first), many: bent(many) } };
});
function zone(c, s, k, half, a, q = 1) {
  faded(c, a, () => { c.setLineDash([2, 5]); c.lineCap = 'round'; c.lineWidth = 1.8; c.strokeStyle = s.ink; c.beginPath(); c.ellipse(k.mid, k.pair.y, k.mid - k.pair.x, half, 0, Math.PI, Math.PI + TAU * q); c.stroke(); });
}
function tag(c, s, text, x, y, align = 'center', colour = s.ink) {                        // a word on top of the waves
  c.save(); c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = s.paper; word(c, s, '', x, y, align); c.strokeText(text, x, y); word(c, s, text, x, y, align, colour); c.restore();
}
function both(c, s, k, x, y, a) {                              // the pair, on its way to its place, and LISA
  const size = k.few ? 3.5 : 5.5;
  for (const e of [-1, 1]) dot(c, s, x + e * size * 1.5, y + e * size * 0.7, size);
  faded(c, a, () => { dot(c, s, k.us, k.pair.y, size * 3, s.paper); for (const [u, v] of [[0, -1], [0.87, 0.5], [-0.87, 0.5]]) dot(c, s, k.us + u * size * 1.6, k.pair.y + v * size * 1.6, size * 0.55); tag(c, s, 'LISA', k.us, k.pair.y - size * 3 - 8); });
}
const place = (c, s, k, list, wide, on) => list.forEach((h, i) => body(c, s, h, on(i / list.length) * (k.near(h, wide) ? 1 : 0.4)));      // pale outside the zone
function room(c, s, p) {                                        // the pair makes way for the Universe, its halos and the zone
  const k = way(s), { few, pair } = k, go = part(p, 0, 0.2), on = part(p, 0.5, 0.75);
  const now = { x: mix(s.w / 2, pair.x, go), y: mix(s.h / 2, pair.y, go) };
  place(c, s, k, k.first, 1, (u) => ease(on * 1.6 - 0.6 * u));
  crests(c, s, { bend: (x, y) => on * k.bend.first(x, y), pair: now, bottom: s.h, from: 0.4, to: few ? 0.7 : 0.78 });
  zone(c, s, k, k.half, part(p, 0.2, 0.24), part(p, 0.2, 0.42));
  both(c, s, k, now.x, now.y, part(p, 0.12, 0.24));
  faded(c, part(p, 0.36, 0.46), () => tag(c, s, few ? 'Fresnel zone' : 'the Fresnel zone', k.mid, pair.y + k.half + k.below));
}
function crowd(c, s, p) {                                       // small halos everywhere, and a zone for each tone
  const k = way(s), { few, bend, pair } = k, m = part(p, 0.05, 0.4), two = part(p, 0.6, 0.78), low = mix(1, 1.45, two), high = mix(1, 0.5, two);
  place(c, s, k, k.many, low, (u) => ease(m * 1.6 - 0.6 * u)); faded(c, 1 - m, () => place(c, s, k, k.first, low, () => 1));
  crests(c, s, { bend: (x, y) => (1 - m) * bend.first(x, y) + m * bend.many(x, y), pair, bottom: s.h, to: few ? 0.72 : 0.8 });
  zone(c, s, k, k.half * low, 1); zone(c, s, k, k.half * high, two);
  both(c, s, k, pair.x, pair.y, 1);
  faded(c, 1 - part(p, 0.55, 0.62), () => tag(c, s, few ? 'Fresnel zone' : 'the Fresnel zone', k.mid, pair.y + k.half + k.below));
  faded(c, part(p, 0.7, 0.8), () => { tag(c, s, 'low tones', k.mid, pair.y + k.half * 0.98 + 6); tag(c, s, 'high tones', k.mid, pair.y + 6); });
}
const strips = (s) => keep('strips', s, () => [0.1, 1, 4].map((many, i) => {
  const high = s.h * 0.235, top = s.h * (0.085 + 0.315 * i), n = Math.round(many * clamp(s.w * high / 6000, 12, 60));
  const h = heap(s, [2186, 47, 48][i], 3 * Math.max(n, 1), top - high, 3 * high);       // also above and below the strip, or every crest would bow
  return { top, high, h, bend: dents(s, h, top, high) };
}));

/* ---- The note: one stroke per tone, closer together towards the high tones, and a blue string on their tops ---- */
const tones = [...Array(TONES).keys()], along = (i) => ((i + 1) ** 0.4 - 1) / (TONES ** 0.4 - 1), spot = tones.map(along);
const toneAt = (u) => (1 + u * (TONES ** 0.4 - 1)) ** 2.5 - 1;       // the tone at a place of the sheet
function sheet(s, unit = 0.33) {                                // unit: height of a tone as loud as it left, as a part of the stage
  const x0 = phone(s) ? edge(s) + 12 : s.w * 0.14, floor = s.h * 0.8;
  return { x0, x1: s.w - x0, floor, unit: s.h * unit, x: (i) => mix(x0, s.w - x0, along(i)), under: floor + (phone(s) || s.h < 320 ? 22 : 30) };
}
/* What is heard is what is drawn: while a timbre sounds the string goes to it, and it comes back when the sound ends. */
const shown = { list: null, last: 0 }, HEARD = { flat, hall, large, uneven, nearer };
function heard(s, list) {
  const now = HEARD[sound.heard], want = now ?? list, dt = s.t - shown.last;
  shown.last = s.t;
  if (!shown.list || s.still || dt > 0.5 || (!now && performance.now() - sound.since > 900)) shown.list = [...want];
  else shown.list = shown.list.map((v, i) => v + (want[i] - v) * (1 - Math.exp(-Math.max(dt, 0) / 0.12)));
  return shown.list;
}
function note(c, s, list, { rise = 1, level = 1, unit } = {}) {
  const b = sheet(s, unit), h = heard(s, list), up = (i) => ease(rise * 1.7 - 0.7 * i / TONES);
  const x = tones.map(b.x), y = tones.map((i) => b.floor - b.unit * h[i] * up(i));
  thin(c, s);
  line(c, b.x0 - 12, b.floor, b.x1 + 12, b.floor);
  faded(c, level, () => { c.setLineDash([2, 5]); line(c, b.x0 - 12, b.floor - b.unit, b.x1 + 12, b.floor - b.unit); });
  const loud = !s.still && HEARD[sound.heard] ? 1 : 0, one = s.still ? null : sound.tone(), chirps = sound.now && sound.now !== 'hall';
  for (const i of tones) {
    if (up(i) <= 0) continue;
    const swing = loud * (chirps ? (one === null ? 0 : 1.6 * Math.exp(-(((along(i) - along(one)) / 0.04) ** 2))) : 1) * 3 * Math.min(h[i], 1.6) * Math.sin(TAU * (5 + i * 0.23) * s.t + i);
    c.beginPath(); c.moveTo(x[i], b.floor); c.quadraticCurveTo(x[i] + swing, (b.floor + y[i]) / 2, x[i], y[i]); c.stroke();
  }
  faded(c, rise * 8, () => { thick(c, s); string(c, x, y); });
  if (one !== null) dot(c, s, b.x(one), onString(x, y, b.x(one)), phone(s) ? 5 : 7);                      // the tone that sounds at this moment
  return b;
}
function ends(c, s, b, a = 1) {
  faded(c, a, () => { word(c, s, 'low tones', b.x0 - 12, b.under); word(c, s, 'high tones', b.x1 + 12, b.under, 'right'); });
}

/* ---- Louder and nothing else is the same as nearer: the pair stands where the common loudness of the note puts it ---- */
const LOW = 0.235;                                              // the note leaves room above it
function road(c, s, b, louder, halos, ghost) {
  const few = phone(s), y = s.h * 0.15, tall = s.h * 0.125, us = b.x1, far = b.x0 + (few ? 4 : 0), at = (k) => us - (us - far) / k, x = at(louder), g = few ? 13 : 20, size = few ? 3 : 4.5;
  c.save(); c.beginPath(); c.rect(x, y - tall, us - x - (few ? 26 : 34), 2 * tall); c.clip();
  for (let i = 0, r; (r = ((0.5 * s.t) % 1 + i) * g + 6) < us - x; i++) faded(c, clamp(1.5 * g * (few ? 5 : 6) / r, 0, 1), () => { thin(c, s); c.beginPath(); c.arc(x, y, r, -0.9, 0.9); c.stroke(); });      // weaker the farther they get
  c.restore();
  const r = random(77); faded(c, halos, () => { for (let i = 0; i < 26; i++) body(c, s, [mix(far + 3 * g, us - 2 * g, r()), y + tall * mix(-0.8, 0.8, r()), (few ? 3 : 4.5) * (0.7 + r())]); });
  const two = (x, draw) => { for (const e of [-1, 1]) draw(x + e * size * 1.5, y + e * size * 0.7); };
  two(x, (a, d) => dot(c, s, a, d, size));
  faded(c, ghost, () => { two(at(NEARER), (a, d) => { c.fillStyle = s.paper; c.beginPath(); c.arc(a, d, size, 0, TAU); c.fill(); c.lineWidth = 1.2; c.strokeStyle = s.ink; c.stroke(); }); });
  for (const [a, d] of [[0, -1], [0.87, 0.5], [-0.87, 0.5]]) dot(c, s, us + a * size * 1.7, y + d * size * 1.7, size * 0.5);         // LISA: three spacecraft
  word(c, s, 'LISA', us + 12, y + size * 1.7 + (few ? 20 : 26), 'right');
  return { near: at(NEARER), under: y + tall };
}

/* ---- Many pairs: the uneven part of each note as one line. SHAPES are the independent ways a note can be uneven. ---- */
const ROWS = 17, MARKED = 7, notes = (() => {
  const r = random(23991);                                      // a draw whose lines do not cross
  return Array.from({ length: ROWS }, (_, n) => {
    const q = SHAPES.map(() => normal(r));
    return n === MARKED ? uneven.map((v) => v - 1) : tones.map((i) => SHAPES.reduce((sum, m, j) => sum + q[j] * m[i], 0));
  }).map((v) => { const middle = v.reduce((a, b) => a + b, 0) / TONES; return v.map((u) => u - middle); });
})();
const order = (() => { const r = random(8); return notes.map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map((v) => v[1]); })();
function rows(c, s, p) {
  const x0 = edge(s), x1 = s.w - x0, b = sheet(s, LOW), away = part(p, 0, 0.12), e = part(p, 0.1, 0.36), tall = s.h * 0.86 / (ROWS - 1);
  order.forEach((n, k) => {
    if (n === MARKED) return;
    const q = part(p, 0.25 + 0.55 * k / ROWS, 0.45 + 0.55 * k / ROWS), y = s.h * 0.07 + tall * n;
    if (q <= 0) return;
    c.save(); c.beginPath(); c.rect(0, 0, mix(x0, x1 + 1, q), s.h); c.clip();
    thin(c, s); string(c, spot.map((u) => mix(x0, x1, u)), notes[n].map((v) => y - 0.5 * tall * v));
    c.restore();
  });
  faded(c, 1 - away, () => { thin(c, s); for (const i of tones) line(c, b.x(i), b.floor - b.unit * uneven[i] * away, b.x(i), b.floor - b.unit * uneven[i]); });
  thick(c, s);
  string(c, spot.map((u) => mix(mix(b.x0, b.x1, u), mix(x0, x1, u), e)),
    notes[MARKED].map((v, i) => mix(b.floor - b.unit * uneven[i], s.h * 0.07 + tall * MARKED - 0.5 * tall * v, e)));
}

/* ---- The tally: every pair adds how uneven its note is, less what noise gives on average ----
   Unevenness is the mean square of four independent shapes in units of the noise. With noise alone the sum goes up and down by
   luck, less and less as a share of the pairs; halos add a quarter of a sigma per loud pair, which gives about 2 sigma with 50
   pairs and 5 with 500 (arXiv:2607.11887, the most favourable merger rates). The blue line is a typical one. ---- */
const PAIRS = 500, walk = (seed, more) => {
  const r = random(seed), sum = [0];
  for (let n = 0; n < PAIRS; n++) { let q = 0; for (let j = 0; j < 4; j++) q += normal(r) ** 2 / 4; sum.push(sum[n] + q * more - 1); }
  return sum;
};
const LUCK = Array.from({ length: 30 }, (_, i) => walk(200 + i, 1)), HALOS = walk(349, 1 + 0.25 * Math.SQRT1_2);
function tally(c, s, p) {
  const few = phone(s), n = p < 0.55 ? 50 * clamp((p - 0.06) / 0.38) : 50 * (PAIRS / 50) ** part(p, 0.6, 0.92), all = Math.max(n, 50);       // first 50, then the stage makes room for the rest
  const x0 = few ? 22 : s.w * 0.2, x1 = few ? s.w - 14 : s.w * 0.76, zero = s.h * 0.59, bottom = s.h * 0.87, top = Math.max(s.h * 0.1, few || s.h < 320 ? 28 : 40), unit = (zero - top) / (4.4 * Math.sqrt(all));
  const x = (i) => mix(x0, x1, i / all), at = (sum, i) => { const k = Math.min(i | 0, PAIRS - 1); return zero - unit * mix(sum[k], sum[k + 1], i - k); }, step = Math.max(all / 240, 0.25), under = few || s.h < 320 ? 20 : 28;
  const draw = (sum) => { c.beginPath(); for (let i = 0; i < n; i += step) c.lineTo(x(i), at(sum, i)); c.lineTo(x(n), at(sum, n)); c.stroke(); };
  thin(c, s); c.beginPath(); c.moveTo(x0, top - 6); c.lineTo(x0, bottom); c.lineTo(x1, bottom); c.stroke();
  word(c, s, few ? 'unevenness, less average noise' : 'unevenness added up, less the average noise', x0, top - 14);
  c.lineJoin = 'round'; faded(c, 0.75, () => LUCK.forEach((sum) => { thin(c, s); draw(sum); }));
  thick(c, s); if (n > 0) draw(HALOS);
  const count = Math.round(n), end = at(HALOS, n);
  faded(c, part(p, 0.28, 0.4), () => {
    if (few) { const up = part(p, 0.6, 0.75); tag(c, s, 'with halos', x1 - 46 * up, end + mix(-26, 2, up), 'right'); tag(c, s, 'noise alone', x0 + 10, mix(zero, bottom, 0.62), 'left'); }
    else { word(c, s, 'with halos', x1 + 16, Math.min(end + 6, zero - 28), 'left', s.ink); word(c, s, 'noise alone', x1 + 16, zero + 6, 'left', s.ink); }
  });
  if (count > 60) { thin(c, s); line(c, x(50), bottom, x(50), bottom + 6); word(c, s, '50', x(50), bottom + under, 'center'); }
  word(c, s, count === 1 ? '1 pair' : `${count} pairs`, x1, bottom + under, 'right', s.ink);
}

/* ---- The steps ---- */
const picture = [
  { kind: 'rooms', seconds: 8, draw: twoRooms },
  { kind: 'note', seconds: 6, draw(c, s, p) {
    const e = part(p, 0.55, 0.95), b = note(c, s, hall.map((g) => mix(1, g, e)), { rise: part(p, 0, 0.5), level: part(p, 0.4, 0.55) });
    ends(c, s, b, part(p, 0.1, 0.3));
    const played = sound.now ? sound.heard === 'flat' : e < 0.5;
    faded(c, part(p, 0.2, 0.4), () => word(c, s, played ? 'as it was played' : 'in a cathedral', b.x1 + 12, s.h * 0.1, 'right', s.ink));
  } },
  { kind: 'pair', seconds: 6, draw: pair, rests: true },
  { kind: 'one', seconds: 9, draw: room },
  { kind: 'many', seconds: 11, draw: crowd },
  { kind: 'note', seconds: 8, draw(c, s, p) {
    const e = part(p, 0.6, 1), b = note(c, s, large.map((g) => mix(1, g, e)), { rise: part(p, 0.05, 0.4), level: part(p, 0.3, 0.45) });
    ends(c, s, b, part(p, 0.1, 0.3));
    faded(c, part(p, 0.2, 0.4), () => {                         // under the tones, their waves: long on the left, short on the right
      const y = b.under + s.h * 0.06, a = s.h * 0.02, turns = phone(s) ? 0.6 : 1;
      thin(c, s); c.beginPath();
      for (let x = b.x0; x <= b.x1; x += 1.5) { const u = (x - b.x0) / (b.x1 - b.x0); c.lineTo(x, y - a * between(shown.list, toneAt(u)) * Math.sin(TAU * turns * (3 * u + 11 * u ** 2.6))); }
      c.stroke();
    });
    const zoom = sound.heard ? ENLARGED : [1, 20, 200, ENLARGED][Math.round(3 * part(p, 0.6, 1))];
    faded(c, part(p, 0.35, 0.45), () => word(c, s, sound.heard === 'flat' ? 'as it left' : `change × ${zoom}`, b.x1 + 12, s.h * 0.1, 'right', s.ink));
  } },
  { kind: 'note', seconds: 12, draw(c, s, p) {
    const back = part(p, 0, 0.12), up = part(p, 0.16, 0.32) - part(p, 0.56, 0.68), u = part(p, 0.74, 0.95), few = phone(s), tight = s.w < 1000, now = sound.now;
    const b = note(c, s, tones.map((i) => mix(large[i], 1, back) + (NEARER - 1) * up + u * (uneven[i] - 1)), { unit: mix(0.33, LOW, back) });
    ends(c, s, b); faded(c, now === 'nearer' ? 0 : now ? 1 : Math.max(1 - back, u), () => word(c, s, `change × ${ENLARGED}`, (b.x0 + b.x1) / 2, b.under, 'center'));
    faded(c, part(p, 0.05, 0.15), () => {                       // halos are on the way only while the note is uneven
      const louder = Math.max(mean(shown.list), 1), rough = Math.max(...shown.list) - Math.min(...shown.list), last = part(p, 0.68, 0.78);
      const k = road(c, s, b, louder, last * clamp(rough / 0.2), last * clamp((NEARER - 0.07 - louder) / 0.15));
      faded(c, Math.max(clamp((louder - 1.2) / 0.2), last), () => tag(c, s, 'a nearer pair', k.near, k.under + (few ? 8 : 14)));
    });
    const level = (text, y) => (tight ? tag(c, s, text, b.x(12), y - 8, 'center', s.soft) : word(c, s, text, b.x0 - 24, y + 6, 'right'));
    faded(c, part(p, 0.05, 0.2), () => level('as it left', b.floor - b.unit));
    faded(c, now === 'nearer' ? 1 : part(p, 0.26, 0.34), () => {
      const y = b.floor - NEARER * b.unit;
      thin(c, s); c.setLineDash([2, 5]); line(c, b.x0 - 12, y, b.x1 + 12, y); level('as if nearer', y);
    });
  } },
  { kind: 'rows', seconds: 7, draw: rows, rests: true },
  { kind: 'tally', seconds: 13, draw: tally, rests: true },
  { kind: 'strips', seconds: 9, draw(c, s, p) {
    const k = part(p, 0.1, 0.4), x = edge(s);
    strips(s).forEach((q, i) => {
      c.save(); c.beginPath(); c.rect(0, q.top, s.w, q.high); c.clip();
      bodies(c, s, q.h, part(p, 0.05, 0.4));
      crests(c, s, { bend: (a, b) => k * q.bend(a, b), top: q.top, bottom: q.top + q.high });
      c.restore();
      word(c, s, ['fewer small halos', 'as we expect', 'many more small halos'][i], x, q.top - (phone(s) || s.h < 320 ? 7 : 10));
    });
  } },
];

export const scene = tell(picture, stop);
