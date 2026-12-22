/* The drawing of one explainer. The player calls draw() for every frame.
   c     2D context of the canvas, already cleared and scaled: 1 unit = 1 CSS pixel
   s.w, s.h    size of the stage          s.step  current step, from 0
   s.p         0 to 1 along this step     s.t     seconds since the page opened (for motion that never stops)
   s.age       seconds since this step began, also after it ends          s.still  true with reduced motion
   s.ink, s.line, s.soft, s.accent, s.paper   the colours of the site */
export const scene = {
  duration: [2, 3, 2],      // seconds that each step takes to play
  loop: false,              // true: keep drawing after a step ends, for motion that depends on s.t
  draw(c, s) {
    const x = s.w * (0.25 + 0.25 * (Math.max(s.step - 1, 0) + (s.step ? s.p : 0)));
    const r = Math.min(s.w, s.h) * 0.15 * (s.step ? 1 : s.p);
    c.lineWidth = 2.5; c.strokeStyle = s.accent;
    c.beginPath(); c.arc(x, s.h / 2, r, 0, 2 * Math.PI); c.stroke();
  },
};
