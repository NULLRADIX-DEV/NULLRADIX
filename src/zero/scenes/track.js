/** Track record: the zero unrolls into a river with an arm for every station. */
import { BEND, armAt, layoutRiver, middle } from '../river.js';
import { seeded } from '../shapes.js';
import { el as make, qs, qsa } from '../../utils/dom.js';

const girth = (across) => Math.max(9, Math.min(26, across * 0.055));

export function createTrack(el, { max, experience, ids, onTurn }) {
  const { ticks, arms } = layoutRiver(experience);
  const box = qs('[data-river]', el), names = qsa('.river__name', el);
  const marks = ticks.map((k) => box.appendChild(make('span', { class: 'river__year', 'aria-hidden': 'true' }, k.label)));
  const at = new Float32Array(max), speed = new Float32Array(max), off = new Float32Array(max), arm = new Uint8Array(max), R = seeded(23);
  // longer arms get more of the swarm
  const share = arms.map((a) => a.x1 - a.x0 + 0.06), sum = share.reduce((a, b) => a + b, 0);
  for (let i = 0; i < max; i++) {
    let r = R() * sum, k = 0;
    while (k < arms.length - 1 && (r -= share[k]) > 0) k++;
    arm[i] = k;
    at[i] = R();
    speed[i] = (0.03 + R() * 0.03) / Math.max(0.3, arms[k].x1 - arms[k].x0);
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
        const a = arms[arm[i]];
        at[i] += speed[i] * dt;
        if (at[i] >= 1) {
          at[i] -= 1;
          out.jump[i] = 1;
        }
        const k = at[i], u = a.x0 + (a.x1 - a.x0) * k;
        const w = thick * (a.first ? 0.08 + 0.92 * k : 0.7 + 0.3 * k);
        const p = u * along, q = middle(a, u) * across + off[i] * w + Math.sin(u * 14 - t * 1.2) * thick * 0.25;
        out.x[i] = r.left + (L.tall ? q : p);
        out.y[i] = r.top + (L.tall ? p : q);
        out.b[i] = (arm[i] === now ? 0.85 : 0.24) * Math.min(1, k * 14 + (a.first ? 0 : 0.4), a.x1 === 1 ? (1 - k) * 14 : 1);
      }
    },
  };
}
