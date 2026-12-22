/* Step player shared by the explainers. The texts of the steps are the <p> of .steps in each page. In a long one,
   data-part="..." on the first <p> of each part names it next to the count, in the .part of the controls.
   Next/Back, the arrow keys, the space bar and #3 at the end of the address move between steps.
   Returns redraw() and replay() (the current step from its beginning) for pages with controls of their own. */
export function play(scene) {
  const steps = [...document.querySelectorAll('.steps > p')];
  const controls = document.querySelector('.controls');
  const [back, next] = controls.querySelectorAll('button'), part = controls.querySelector('.part');
  const canvas = document.querySelector('.stage canvas');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const css = getComputedStyle(document.documentElement);
  const colour = Object.fromEntries(Object.entries({
    ink: '--tinta', soft: '--grafito', line: '--linea', accent: '--acento', paper: '--papel',
  }).map(([k, v]) => [k, css.getPropertyValue(v).trim()]));
  let step = 0, opened = performance.now(), began = opened, left = opened, frame = 0;

  const seconds = () => [].concat(scene?.duration ?? 3)[step] ?? 3;

  function draw(now) {
    frame = 0;
    if (!scene || !canvas) return;
    const w = canvas.clientWidth, h = canvas.clientHeight, k = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) {
      canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
    }
    const p = still.matches ? 1 : Math.min(Math.max((now - began) / 1000 / seconds(), 0), 1);
    const t = still.matches ? 0 : (now - opened) / 1000;
    const age = still.matches ? seconds() : Math.max(now - began, 0) / 1000;
    const c = canvas.getContext('2d');
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, w, h);
    scene.draw(c, { w, h, step, p, t, age, still: still.matches, ...colour });
    if (p < 1 || (scene.loop && !still.matches)) ask();
  }
  function ask() { frame ||= requestAnimationFrame(draw); }

  function go(to) {
    const again = to < step;
    step = Math.min(Math.max(to, 0), steps.length - 1);
    steps.forEach((el, i) => { el.hidden = i !== step; });
    controls.querySelector('.count').textContent = `${step + 1} / ${steps.length}`;
    if (part) part.textContent = steps.slice(0, step + 1).reduce((name, el) => el.dataset.part ?? name, '');
    back.setAttribute('aria-disabled', step === 0);                // disabled would drop the keyboard focus
    next.setAttribute('aria-disabled', step === steps.length - 1);
    began = performance.now() - (again ? 1000 * seconds() : 0);    // going back shows the step already told
    scene?.enter?.(step);
    if (steps.length > 1) history.replaceState(null, '', `#${step + 1}`);
    ask();
  }
  const asked = () => (parseInt(location.hash.slice(1), 10) || 1) - 1;

  controls.hidden = steps.length < 2;
  controls.addEventListener('click', (e) => {
    const by = Number(e.target.closest('button')?.dataset.go);
    if (by && steps[step + by]) go(step + by);
  });
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === ' ' && e.target.closest('a, button')) return;
    const by = { ArrowRight: 1, ' ': 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (by && steps.length > 1) { e.preventDefault(); if (step + by >= 0 && step + by < steps.length) go(step + by); }
  });
  addEventListener('hashchange', () => go(asked()));
  if (canvas) new ResizeObserver(ask).observe(canvas);
  document.fonts.addEventListener('loadingdone', ask);           // the words of the drawing, once their font has arrived
  document.addEventListener('visibilitychange', () => {          // the clock stops while the tab is hidden
    if (document.hidden) { left = performance.now(); return; }
    const away = performance.now() - left;
    opened += away; began += away; ask();
  });
  still.addEventListener('change', ask);
  go(asked());
  return { redraw: ask, replay() { began = performance.now(); ask(); } };
}
