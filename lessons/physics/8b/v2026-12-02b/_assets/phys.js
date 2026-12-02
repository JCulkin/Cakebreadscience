/* Cakebread Science lessons: shared physics widgets & helpers (lessons/assets/phys.js)
   Loaded by Physics Class Slides (deck.html) and Revision Notes (index.html) when data-comp
   Physics simulations are embedded. Follows the same Lesson.comps contract as bio.js & chem.js.

   Design & PER standards for all phys.js widgets:
   1. Projector readability: >= 28px controls/labels in deck mode (`isDeck(el)`), >= 13.5px in Notes.
   2. Transient Information Principle (Mayer): every animated widget MUST include a Pause/Step
      control and pause off-screen via `L.physLoop(el, stepFn)` (IntersectionObserver).
   3. Consistent vector palette (matches lesson.css & study.css):
      - Force: #dc2626  | Velocity: #1d4ed8  | Acceleration: #7c3aed
      - Conventional current (+ -> -): #b45309 | Magnetic field (N -> S): #0f766e | Light ray: #ea580c
   4. Edexcel IGCSE Double Award (4SD0 / 4SS0) scope: g = 10 N/kg on exam problems;
      rearrange algebraically (never formula triangles).
*/
(function(){
const L = window.Lesson = window.Lesson || {};
L.comps = L.comps || {};
const C = L.comps;
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const isDeck = el => !!el.closest('#stage');

/* Shared vector palette & reusable SVG arrowhead <defs> */
const VEC = L.PHYS_VEC = {
  force: '#dc2626',
  vel: '#1d4ed8',
  acc: '#7c3aed',
  current: '#b45309',
  electron: '#15803d',
  field: '#0f766e',
  ray: '#ea580c'
};

L.physArrowDefs = function(uid){
  return `<defs>` + Object.entries(VEC).map(([k, col]) =>
    `<marker id="${uid}-${k}" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${col}"/></marker>`
  ).join('') + `</defs>`;
};

/* Visibility-aware animation loop helper with built-in Pause/Step state */
L.physLoop = function(el, tick){
  let paused = false, visible = true, raf = 0, last = 0;
  const loop = ts => {
    if (!visible || paused) { raf = 0; return; }
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
    last = ts;
    tick(dt);
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!raf && visible && !paused) { last = 0; raf = requestAnimationFrame(loop); } };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      visible = entries.some(e => e.isIntersecting);
      if (visible) start();
    }, { threshold: 0.05 });
    io.observe(el);
  }
  start();
  return {
    get paused(){ return paused; },
    toggle(){ paused = !paused; if (!paused) start(); return paused; },
    step(dt = 0.05){ paused = true; tick(dt); }
  };
};

/* Export helpers for upcoming P1-P7 widgets (gas-kelvin-box, em-motor-gen, sankey-builder, thermal-transfer, ac-dc-plug, fission-reactor) */
L.physUtil = { $, $$, isDeck };
})();
