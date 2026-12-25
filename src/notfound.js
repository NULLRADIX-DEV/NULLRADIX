/** 404: the fours keep falling apart, the zero holds and glides back to the start page. */
import './styles/notfound.css';
import '@fontsource-variable/roboto-flex/full.css';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import { ZERO, wirePassage } from './modules/passage.js';
import { qs } from './utils/dom.js';
import { createRing } from './zero/cast.js';
import { RATIO, RIM, layoutFor } from './zero/dial.js';
import { createField } from './zero/field.js';
import { sampleText } from './zero/glyphs.js';
import { seeded } from './zero/shapes.js';

const FAT = 0.3; // the rim next to the heavy fours
const GAP = 0.2;
const root = document.documentElement;
const max = matchMedia('(pointer: coarse)').matches ? 12000 : 32000;
const field = createField(qs('[data-field]'), max);
const ring = createRing(max);
const fx = new Float32Array(max), fy = new Float32Array(max), dx = new Float32Array(max), dy = new Float32Array(max);
let L = null, four = null, zero = null, half = 0, reach = 0, spin = 0, leaving = false;

const R = seeded(29);
for (let i = 0; i < max; i++) {
  const a = R() * Math.PI * 2, r = R() ** 2;
  dx[i] = Math.cos(a) * r;
  dy[i] = Math.sin(a) * r + r * 0.6; // crumbs fall
}

function layout() {
  L = layoutFor(innerWidth, innerHeight, true);
  root.dataset.screen = L.tall ? 'tall' : L.short ? 'short' : 'wide';
  field.resize(L);
  if (!four) return;
  const wide = four.hw / four.hh, room = L.vh - L.head - L.foot;
  half = Math.min(room * (L.short ? 0.27 : 0.25), (L.vw * 0.86) / (4 * wide + 2 * RATIO + 2 * GAP));
  const b = half / (1 + FAT), cy = L.head + room * 0.4;
  zero = { cx: L.vw / 2, cy, a: b * RATIO, b };
  reach = half * (RATIO + GAP + wide);
  root.style.setProperty('--under', `${(cy + half).toFixed(1)}px`);
  const q = seeded(31), k = half / four.hh;
  for (let i = 0; i < max; i++) {
    const j = Math.floor((q() * four.pts.length) / 2) * 2;
    fx[i] = zero.cx + (i % 2 ? reach : -reach) + (four.pts[j] + q() * 2) * k;
    fy[i] = cy + (four.pts[j + 1] + q() * 2) * k;
  }
}

const scene = {
  fill(out, n, t, dt) {
    if (leaving) {
      ring.turn(0);
      for (let i = 0; i < n; i++) ring.put(out, i, L, RIM);
      return;
    }
    spin += dt * 0.1;
    ring.turn(spin);
    const crumble = Math.max(0, Math.sin(t * 0.9)) ** 5 * half * 0.9;
    for (let i = 0; i < n; i++) {
      if (i % 5 < 2) ring.put(out, i, zero, FAT);
      else {
        out.x[i] = fx[i] + dx[i] * crumble;
        out.y[i] = fy[i] + dy[i] * crumble;
        out.b[i] = 0.55;
      }
    }
  },
};

layout();
addEventListener('resize', layout);
addEventListener('pointermove', (e) => Object.assign(field.pointer, { x: e.clientX, y: e.clientY, on: true }));
addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && (field.pointer.on = false));
root.addEventListener('pointerleave', () => (field.pointer.on = false));

document.fonts.load('800 100px "Roboto Flex Variable"').catch(() => {}).then(() => {
  four = sampleText('4');
  layout();
  field.show(scene);
  field.start();
});

wirePassage(
  async (word) => {
    field.haste(2.6);
    field.pointer.on = false;
    if (word) field.word(word);
    else leaving = true;
    await new Promise((r) => setTimeout(r, 640));
    return word || ZERO;
  },
  () => {
    leaving = false;
    field.haste(1);
    field.word('');
  },
);
