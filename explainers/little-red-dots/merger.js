/* Two galaxies collide. Each one is a disc of test particles, stars and gas, in orbit around a softened mass. The two
   masses fall towards each other and merge; their gas then loses most of its spin and drops, the stars keep theirs.
   A toy with the right ideas, not a simulation with the right numbers. Unit of length: the radius of a galaxy. */
import { TAU, random, normal } from '../../js/pencil.js';

const STARS = 420, GAS = 260, STEP = 1 / 12;             // particles of each galaxy; seconds between saved moments
const FINE = 4, dt = 0.03, SOFT = 0.3;
const pull = (m, r2) => -m / (r2 + SOFT * SOFT) ** 1.5;

export function merger(seed) {
  const r = random(seed), n = 2 * (STARS + GAS), p = new Float64Array(4 * n), gas = new Uint8Array(n);
  const core = [[-2.35, -0.62, 0.52, 0.03], [2.35, 0.62, -0.52, -0.03]];                 // x, y and their velocities
  const tilt = [0.92, 0.8], turn = [0.3, -0.5];
  for (let i = 0; i < n; i++) {
    const g = i % 2, d = (gas[i] = (i >> 1) >= STARS ? 1 : 0) ? Math.sqrt(0.02 + 0.98 * r()) : Math.min(-0.36 * Math.log((1 - r()) * (1 - r())), 1.25);
    const a = TAU * r(), v = d * Math.sqrt(-pull(1, d * d)), k = 0.03 * (1 - gas[i]);
    const x = d * Math.cos(a), y = d * Math.sin(a) * tilt[g], u = -v * Math.sin(a) + k * normal(r), w = (v * Math.cos(a)) * tilt[g] + k * normal(r);
    const C = Math.cos(turn[g]), S = Math.sin(turn[g]);
    p.set([core[g][0] + C * x - S * y, core[g][1] + S * x + C * y, core[g][2] + C * u - S * w, core[g][3] + S * u + C * w], 4 * i);
  }
  const saved = [];
  let clock = 0, closest = Infinity, met = null;
  function advance() {
    for (let f = 0; f < FINE; f++) {
      const [A, B] = core, dx = B[0] - A[0], dy = B[1] - A[1], d2 = dx * dx + dy * dy, near = Math.exp(-d2 / 1.6), k = pull(1, d2 + 0.1);
      const drag = 0.55 * near;                                 // the two masses hand their motion over to the stars and sink
      const u = dt * (k * dx - drag * (B[2] - A[2]) / 2), w = dt * (k * dy - drag * (B[3] - A[3]) / 2);
      A[2] -= u; A[3] -= w; B[2] += u; B[3] += w;
      for (const m of core) { m[0] += dt * m[2]; m[1] += dt * m[3]; }
      if (d2 < closest) closest = d2; else if (met === null && d2 < 3) met = clock;
      const hit = met === null ? 0 : Math.min((clock - met) / 2.2, 1), brake = clock < 13 ? 0.85 * hit : 0;       // the gas stops falling when the step has been told
      for (let i = 0; i < 4 * n; i += 4) {
        const ax = p[i] - A[0], ay = p[i + 1] - A[1], bx = p[i] - B[0], by = p[i + 1] - B[1], ka = pull(1, ax * ax + ay * ay), kb = pull(1, bx * bx + by * by);
        let fx = ka * ax + kb * bx, fy = ka * ay + kb * by;
        if (gas[i >> 2] && brake) {                             // gas runs into gas: it is left with one fifth of the motion that would hold it up, and settles in a small disc
          const x = p[i] - (A[0] + B[0]) / 2, y = p[i + 1] - (A[1] + B[1]) / 2, d = Math.hypot(x, y), v = (1 - 0.8 * Math.min(Math.max((d - 0.16) / 0.12, 0), 1)) * Math.sqrt(2 / (d * d + SOFT * SOFT) ** 1.5);
          fx -= brake * (p[i + 2] - (A[2] + B[2]) / 2 + v * y); fy -= brake * (p[i + 3] - (A[3] + B[3]) / 2 - v * x);
        }
        p[i + 2] += dt * fx; p[i + 3] += dt * fy; p[i] += dt * p[i + 2]; p[i + 1] += dt * p[i + 3];
      }
      clock += dt;
    }
    const now = new Float32Array(2 * n);
    for (let i = 0; i < n; i++) { now[2 * i] = p[4 * i]; now[2 * i + 1] = p[4 * i + 1]; }
    saved.push(now);
  }
  advance();
  return {
    n, gas,
    at(t) {                                                     // positions t seconds after the start; computed when first needed
      const u = Math.max(t, 0) / STEP, k = Math.floor(u), e = u - k;
      while (saved.length < k + 2) advance();
      const a = saved[k], b = saved[k + 1];
      return (i) => [a[i] + (b[i] - a[i]) * e, a[i + 1] + (b[i + 1] - a[i + 1]) * e];
    },
  };
}
