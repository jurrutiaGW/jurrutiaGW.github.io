/* The numbers behind the drawings, taken from the figures and tables of the two papers. */

/* Light of a dot from the ultraviolet to the red (1200 to 6500 angstrom, 1 at 5100): the median of the observed ones,
   and the model as a sum of new stars and envelope. The colours are evenly spaced in the logarithm of the wavelength, so
   what is drawn is the flux density times the wavelength. */
export const colours = [1200, 1310, 1420, 1550, 1690, 1840, 2010, 2190, 2390, 2600, 2830, 3090, 3270, 3460, 3670, 3880, 4110, 4350, 4610, 4880, 5170, 5470, 5800, 6140, 6500];
const drawn = (flux) => flux.map((v, i) => v * colours[i] / 5100);
export const seen = drawn([5.28, 4.53, 3.88, 3.32, 2.85, 2.44, 2.09, 1.79, 1.53, 1.31, 1.13, 0.964, 0.87, 0.785, 0.719, 0.761, 0.806, 0.854, 0.904, 0.957, 1.01, 1.07, 1.14, 1.2, 1.27]);
export const model = drawn([3.87, 3.26, 2.75, 2.31, 1.95, 1.64, 1.39, 1.18, 1.01, 0.88, 0.793, 0.747, 0.738, 0.746, 0.767, 0.799, 0.84, 0.885, 0.93, 0.972, 1.01, 1.03, 1.05, 1.05, 1.04]);
export const stars = drawn([3.87, 3.26, 2.75, 2.31, 1.95, 1.64, 1.38, 1.16, 0.98, 0.825, 0.695, 0.585, 0.522, 0.465, 0.415, 0.37, 0.33, 0.294, 0.262, 0.234, 0.209, 0.186, 0.166, 0.148, 0.132]);
export const envelope = drawn([0, 0, 0, 0, 0.001, 0.002, 0.005, 0.013, 0.028, 0.055, 0.098, 0.162, 0.216, 0.28, 0.352, 0.429, 0.51, 0.591, 0.668, 0.738, 0.799, 0.847, 0.882, 0.901, 0.906]);

/* Redshift and age of the Universe in billions of years (Planck 2018). */
export const REDSHIFT = [[10, 0.471], [7, 0.761], [5, 1.171], [4, 1.538], [3, 2.144], [2, 3.277]];
/* How many dots there are, with respect to the maximum, when the Universe has 0.4, 0.5... 3.3 billion years. */
const age = [0.471, 0.513, 0.561, 0.617, 0.682, 0.761, 0.855, 0.971, 1.06, 1.17, 1.3, 1.45, 1.63, 1.86, 2.14, 2.51, 2.98, 3.28];
const many = [0.111, 0.175, 0.267, 0.395, 0.552, 0.725, 0.888, 0.992, 1, 0.964, 0.849, 0.686, 0.471, 0.286, 0.157, 0.083, 0.043, 0.03];
export const between = (x, a, b) => { let k = 1; while (k < a.length - 1 && a[k] < x) k++; const u = (x - a[k - 1]) / (a[k] - a[k - 1]); return Math.max(b[k - 1] + u * (b[k] - b[k - 1]), 0); };
export const AGES = Array.from({ length: 30 }, (_, i) => 0.4 + 0.1 * i), abundance = AGES.map((t) => between(t, age, many));

/* Three black holes, from their birth until the first giants are seen, at redshift 7.5: age of the Universe in millions of
   years, weight as a power of ten in suns. limit: a light one that feeds nonstop at the Eddington limit, one e-fold every 45
   million years. heavy and spurts are the ones of the letter: a heavy one that never passes the limit, and a light one that does. */
export const END = 693;
const E = Math.log(10), lives = {
  limit: [[69, 2.48], [END, 2.48 + (END - 69) / 45 / E]],
  heavy: [[250, 5.54], [517, 8.07], [605, 8.6], [END, 8.99]],
  spurts: [[244, 1.43], [245.1, 1.75], [245.6, 1.93], [247.1, 2.22], [250.1, 2.48], [254.1, 2.64], [261.6, 2.79], [273.6, 2.88], [285.6, 3], [304.6, 3.29], [315.1, 3.56], [328.6, 4.1], [343.6, 4.43], [378.6, 4.89], [527.6, 6.32], [528.6, 7.35], [529.1, 7.63], [530.1, 7.92], [531.6, 8.15], [534.1, 8.38], [538.1, 8.59], [550.6, 8.93], [573.6, 9.2], [607.6, 9.4], [END, 9.51]],
};
export const life = (name, t) => between(t, lives[name].map((v) => v[0]), lives[name].map((v) => v[1]));
export const born = (name) => lives[name][0][0];
export const SPURTS = [[244, 273.6], [527.6, 607.6]];        // when it is inside an envelope
/* The e-folds of each one, that is, how many times it has grown 2.7 times: when each is reached, and if it was in an envelope. */
const known = {};
export const folds = (name) => known[name] ??= count(name);
function count(name) {
  const w0 = life(name, born(name)), all = [];
  for (let t = born(name); t <= END; t += 0.1) if ((life(name, t) - w0) * E >= all.length + 0.5) all.push({ t, w: life(name, t), spurt: name === 'spurts' && SPURTS.some(([a, b]) => t >= a && t <= b) });
  return all;
}
export const needed = (name) => Math.round((9 - life(name, born(name))) * E);                // to weigh a billion suns

/* Dots that Roman should find in its deep survey, two to three billion years after the Big Bang, from the brightest to the
   faintest: if black holes were born with up to 300 suns, and if they were born with more than 30 000. */
export const found = { light: [42, 84, 207, 530, 1600], heavy: [14, 90, 147, 51, 0] };
