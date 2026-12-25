/** Names riding on the zero. On tall screens they are a plain row and CSS places them. */
import { TAU, labelAt, mod, nearest } from './dial.js';

export function createNames(links) {
  const now = links.map(() => null);
  return {
    links,
    /** want gives the angle of a name, gone is the headline now, back is flying home */
    place(L, want, dt, { tight = false, dock = null, gone = -1, back = -1 } = {}) {
      const k = 1 - Math.exp(-(tight ? 34 : 11) * dt);
      links.forEach((a, i) => {
        if (!L.names) {
          if (a.style.transform) a.removeAttribute('style');
          return;
        }
        const w = want(i);
        now[i] = now[i] === null ? w : now[i] + (nearest(w, now[i]) - now[i]) * k;
        const p = labelAt(L, now[i]);
        a.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(${(-100 * p.ax).toFixed(1)}%,-50%)`;
        const off = dock === null ? 1 : Math.abs(mod(now[i] - dock + Math.PI, TAU) - Math.PI) / (TAU / links.length);
        const seen = i === gone ? 0 : i === back ? 1 : Math.min(1, off * 1.3);
        a.style.opacity = seen.toFixed(2);
        a.style.visibility = seen < 0.06 ? 'hidden' : '';
      });
    },
  };
}
