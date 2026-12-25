/** The swarm: a scene says where every particle belongs, they drift there on their own. */
import { createPoints } from '../particles/points.js';
import { createSwarm, stepSwarm } from '../particles/swarm-sim.js';
import { seeded } from './shapes.js';
import { placeWord } from './glyphs.js';

const PACES = 16; // particles share a few speeds to save maths
const SLOW = 20; // ms per frame, above that the swarm shrinks
const FEWEST = 8000;

export function createField(canvas, max) {
  const points = createPoints(canvas, { crisp: 0.8 });
  const sim = createSwarm(max);
  const x = new Float32Array(max), y = new Float32Array(max), b = new Float32Array(max);
  const out = { x: new Float32Array(max), y: new Float32Array(max), b: new Float32Array(max), jump: new Uint8Array(max) };
  const pace = new Uint8Array(max), data = new Float32Array(max * 3), step = new Float32Array(PACES);
  const pointer = { x: 0, y: 0, radius: 90, on: false };
  const R = seeded(3);
  for (let i = 0; i < max; i++) pace[i] = Math.floor(R() * PACES);

  let n = max, scene = null, word = null, L = null, last = 0, t = 0, calm = 0, frames = 0, spent = 0, gain = 1, haste = 1, raf = 0;

  function setWord(text) {
    if (!L) return;
    const next = placeWord(text, max, L);
    if (!next && word) calm = t + 1.2;
    word = next;
  }

  /** how far the pointer pushes, a scene may ask for a lighter touch */
  function reach() {
    if (L) pointer.radius = Math.max(60, Math.min(130, L.vw * 0.07)) * (scene?.touch ?? 1);
  }

  function measure(ms) {
    if (ms > 60) return; // away or throttled
    spent += ms;
    if (++frames < 120) return;
    if (spent / frames > SLOW && n > FEWEST) n = Math.max(FEWEST, n >> 1);
    frames = spent = 0;
  }

  function run() {
    cancelAnimationFrame(raf);
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const ms = now - (last || now);
    last = now;
    if (!L || !scene) return;
    measure(ms);
    const dt = Math.min(1 / 30, ms / 1000);
    t += dt;
    scene.fill(out, n, t, dt);
    if (word) {
      out.x.set(word.x);
      out.y.set(word.y);
      out.b.fill(0.75);
      out.jump.fill(0);
    }
    for (let k = 0; k < PACES; k++) step[k] = 1 - Math.exp(-(3 + (6.5 * k) / PACES) * haste * dt);
    for (let i = 0; i < n; i++) {
      if (out.jump[i]) {
        out.jump[i] = 0;
        if (t > calm) {
          x[i] = out.x[i];
          y[i] = out.y[i];
          b[i] = 0;
          sim.ox[i] = sim.oy[i] = sim.vx[i] = sim.vy[i] = 0; // a push stays where it happened
        }
      }
      const k = step[pace[i]];
      x[i] += (out.x[i] - x[i]) * k;
      y[i] += (out.y[i] - y[i]) * k;
      b[i] += (out.b[i] - b[i]) * k;
    }
    sim.n = n;
    stepSwarm(sim, x, y, dt, pointer);
    for (let i = 0, j = 0; i < n; i++, j += 3) {
      data[j] = x[i] + sim.ox[i];
      data[j + 1] = y[i] + sim.oy[i];
      data[j + 2] = b[i] * gain + Math.min(0.4, (Math.abs(sim.vx[i]) + Math.abs(sim.vy[i])) * 0.0015);
    }
    points.draw(data.subarray(0, n * 3), n);
  }

  return {
    pointer,
    show(next) {
      if (next !== scene) calm = t + 1.2; // streams wait until everyone has arrived
      scene = next;
      reach();
    },
    resize(layout) {
      L = layout;
      points.resize(L.vw, L.vh);
      reach();
      gain = Math.min(0.8, 0.42 + L.b / 1200); // small screens pack the points closer
    },
    word: setWord,
    /** everything bursts out of the middle of the zero */
    start() {
      for (let i = 0; i < max; i++) {
        x[i] = L.cx;
        y[i] = L.cy;
        const a = R() * Math.PI * 2, v = R() * L.vw * 1.6;
        sim.vx[i] = Math.cos(a) * v;
        sim.vy[i] = Math.sin(a) * v;
      }
      run();
    },
    /** everyone sits on these spots at once */
    put(spots, light) {
      x.set(spots.x);
      y.set(spots.y);
      b.fill(light);
      for (const a of [sim.ox, sim.oy, sim.vx, sim.vy]) a.fill(0);
      cancelAnimationFrame(raf);
      last = 0;
      frame(performance.now()); // now, a frame later it blinks
    },
    /** faster than usual, for the way out */
    haste: (k) => (haste = k),
    stop() {
      cancelAnimationFrame(raf);
      points.clear();
    },
    get count() {
      return n;
    },
  };
}
