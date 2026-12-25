/** Track record: the zero unrolls into a river with an arm for every station. */
import { BEND, armAt, layoutRiver, middle, routesOf } from '../river.js';
import { seeded } from '../shapes.js';
import { el as make, qs, qsa } from '../../utils/dom.js';

const girth = (across) => Math.max(9, Math.min(26, across * 0.055));

export function createTrack(el, { max, experience, ids, onTurn }) {
  const { ticks, arms } = layoutRiver(experience);
  const box = qs('[data-river]', el), names = qsa('.river__name', el);
  const marks = ticks.map((k) => box.appendChild(make('span', { class: 'river__year', 'aria-hidden': 'true' }, k.label)));
  const routes = routesOf(arms), shore = arms[0].x1;
  // shared stretches carry several streams, dimmed so they do not outshine the rest
  const BINS = 256, armOf = (legs, u) => legs.find((l) => u < l.x1)?.arm ?? legs.at(-1).arm;
  const dim = routes.map((legs) => Float32Array.from({ length: BINS }, (_, b) => {
    const u = (b + 0.5) / BINS, here = armOf(legs, u);
    return routes.filter((other) => armOf(other, u) === here).length ** -0.6;
  }));
  const at = new Float32Array(max), speed = new Float32Array(max), off = new Float32Array(max), leg = new Uint8Array(max), R = seeded(23);
  for (let i = 0; i < max; i++) {
    at[i] = R();
    speed[i] = 0.028 + R() * 0.02;
    off[i] = R() + R() - 1;
  }
  let L = null, r = null, now = 0, over = -1;

  function open(i) {
    now = i;
    onTurn(ids[i]);
  }

  return {
    el,
    first: ids[0],
    touch: 0.42,
    layout(next) {
      L = next;
      r = box.getBoundingClientRect();
      const put = (node, along, across, dx = 0, dy = 0) => {
        const [x, y] = L.tall ? [across * r.width, along * r.height] : [along * r.width, across * r.height];
        node.style.transform = `translate(${(x + dx).toFixed(1)}px,${(y + dy).toFixed(1)}px)`;
      };
      const thick = girth(L.tall ? r.width : r.height);
      arms.forEach((a, i) => {
        const straight = a.y0 === a.y1, falls = a.y1 > a.y0;
        if (L.tall && a.x1 === 1) put(names[i], 1, a.y1, -names[i].offsetWidth / 2, 2); // named where it ends
        else if (L.tall && straight && !a.first) put(names[i], a.x0 + 0.015, a.y1, -thick - 8 - names[i].offsetWidth);
        else if (L.tall) put(names[i], a.x0 + (straight ? 0.015 : BEND * 0.8), a.y1, thick + 8);
        // outside of the bend, clear of the arm
        else put(names[i], a.x0 + (a.first ? 0 : straight ? 0.012 : BEND * 0.7), a.y1, 0, falls ? thick + 8 : -thick - 36);
      });
      marks.forEach((m, i) => put(m, ticks[i].x, 0));
    },
    select(id) {
      now = Math.max(0, ids.indexOf(id));
      over = id ? null : -1; // a linked station stays open under a resting mouse
    },
    hover({ target, clientX, clientY }) {
      const x = clientX - r.left, y = clientY - r.top, across = L.tall ? r.width : r.height;
      const [u, v] = L.tall ? [y / r.height, x / r.width] : [x / r.width, y / r.height];
      const name = names.indexOf(target.closest('.river__name'));
      const i = name >= 0 ? name : armAt(arms, u, v, (girth(across) * 1.3) / across);
      if (i === over) return;
      const fresh = over !== null;
      over = i;
      if (fresh && i >= 0 && i !== now) open(i);
    },
    step: (d) => open((now + d + ids.length) % ids.length),
    fill(out, n, t, dt) {
      const along = L.tall ? r.height : r.width, across = L.tall ? r.width : r.height;
      const thick = girth(across);
      for (let i = 0; i < n; i++) {
        const legs = routes[i % routes.length];
        at[i] += speed[i] * dt;
        if (at[i] >= 1) {
          at[i] -= 1;
          leg[i] = 0;
          out.jump[i] = 1;
        }
        const u = legs[0].x0 + (1 - legs[0].x0) * at[i];
        while (leg[i] < legs.length - 1 && u >= legs[leg[i]].x1) leg[i]++;
        const k = legs[leg[i]].arm;
        const w = thick * (0.08 + 0.92 * Math.min(1, u / shore)); // thin at the source
        const p = u * along, q = middle(arms[k], u) * across + off[i] * w + Math.sin(u * 14 - t * 1.2) * thick * 0.25;
        out.x[i] = r.left + (L.tall ? q : p);
        out.y[i] = r.top + (L.tall ? p : q);
        out.b[i] = (k === now ? 0.85 : 0.26) * dim[i % routes.length][Math.min(BINS - 1, (u * BINS) | 0)] * Math.min(1, at[i] * 40, (1 - at[i]) * 16);
      }
    },
  };
}
