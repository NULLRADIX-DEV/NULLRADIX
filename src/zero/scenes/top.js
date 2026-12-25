/** Start: the full zero, the five chapters fanned out around it. */
import { fanAngle } from '../dial.js';
import { createNames } from '../names.js';
import { qsa } from '../../utils/dom.js';

export function createTop(el, { ring }) {
  const names = createNames(qsa('.names a', el));
  let L = null, spin = 0;
  return {
    el,
    roomy: true,
    layout: (next) => (L = next),
    fill(out, n, t, dt) {
      spin += dt * 0.1;
      ring.turn(spin);
      for (let i = 0; i < n; i++) ring.put(out, i, L);
      names.place(L, (i) => fanAngle(i, names.links.length), dt);
    },
  };
}
