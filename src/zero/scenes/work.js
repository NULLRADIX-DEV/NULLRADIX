/** Work: the zero is a dial, half the swarm forms the chosen project inside it. */
import { TAU, fanAngle, indexAt, nearest, rotFor, wheelAngle } from '../dial.js';
import { createNames } from '../names.js';
import { shapeOf } from '../shapes.js';
import { LANDED, flyFrom, split, spots } from '../letters.js';
import { qs, qsa } from '../../utils/dom.js';

export function createWork(el, { ring, cast, projects, onTurn }) {
  const names = createNames(qsa('.names a', el)), n = projects.length;
  const copy = qs('.copy', el), titles = projects.map((p) => qs(`[data-entry="${p.id}"] .title`, el));
  for (const x of [...names.links, ...titles]) split(x);
  let L = null, at = -1, rot = 0, to = 0, drag = null, spin = 0;
  let trip = null, back = -1, landing = 0;

  function pick(i) {
    if (i === at) return;
    // the old headline is still on screen here
    trip = { home: at, left: at >= 0 ? spots(titles[at]) : null };
    at = i;
  }

  /** the new name leaves for the headline, the old one returns */
  function fly() {
    const { home, left } = trip;
    trip = null;
    clearTimeout(landing);
    copy.classList.add('is-flying');
    landing = setTimeout(() => {
      copy.classList.remove('is-flying');
      back = -1;
    }, LANDED);
    if (at >= 0) {
      flyFrom(spots(names.links[at]), titles[at]);
      if (L.names && document.activeElement === names.links[at]) {
        titles[at].tabIndex = -1;
        titles[at].focus({ preventScroll: true });
      }
    }
    back = home;
    if (home >= 0 && L.names && left.length) flyFrom(left, names.links[home]);
  }

  function turnTo(i) {
    pick(i);
    if (i >= 0) to = rotFor(i, n, rot);
  }
  const angle = (x, y) => Math.atan2((y - L.cy) / L.b, (x - L.cx) / L.a);

  return {
    el,
    layout: (next) => (L = next),
    select: (id) => turnTo(projects.findIndex((p) => p.id === id)),
    step(d) {
      turnTo(at < 0 ? (d > 0 ? 0 : n - 1) : (at + d + n) % n);
      onTurn(projects[at].id);
    },
    /** true if the pointer took hold of the rim, or of a name riding on it */
    grab(x, y, name) {
      const r = Math.hypot((x - L.cx) / L.a, (y - L.cy) / L.b);
      if (name ? !L.names : r < 0.7 || r > 1.5) return false;
      drag = { a: angle(x, y), name: name ? names.links.indexOf(name) : -1 };
      return true;
    },
    drag(x, y) {
      const a = angle(x, y);
      // out of the overview the wheel closes around the name in hand
      if (at < 0 && drag.name >= 0) rot = nearest(drag.a - wheelAngle(drag.name, n, 0, L.dock), rot);
      rot += Math.atan2(Math.sin(a - drag.a), Math.cos(a - drag.a));
      drag.a = a;
      to = rot;
      const i = indexAt(rot, n);
      if (i !== at) {
        pick(i);
        onTurn(projects[i].id);
      }
    },
    drop() {
      drag = null;
      if (at >= 0) turnTo(at);
    },
    fill(out, count, t, dt) {
      spin += dt * 0.1;
      if (!drag) rot += (to - rot) * (1 - Math.exp(-7 * dt));
      ring.turn(rot + spin);
      const put = at < 0 ? null : cast(shapeOf(projects[at]), t);
      const r = L.a * 0.64;
      for (let i = 0; i < count; i++) {
        if (put && i % 2) put(out, i, i >> 1, L.cx, L.cy, r);
        else ring.put(out, i, L, put ? 0.085 : undefined);
      }
      const ride = { tight: !!drag, dock: at < 0 ? null : L.dock, gone: at, back };
      names.place(L, (i) => (at < 0 ? fanAngle(i, n) : wheelAngle(i, n, rot % TAU, L.dock)), dt, ride);
      if (trip) fly();
    },
  };
}
