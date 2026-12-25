/** About: three principles, each proven by a living shape. */
import { wirePick } from '../pick.js';
import { qsa } from '../../utils/dom.js';

export function createAbout(el, { cast }) {
  const slots = qsa('[data-slot]', el), items = qsa('[data-pick]', el), proofs = slots.length;
  let L = null, boxes = [], stage = null, picked = null;

  function choose(item) {
    picked = item;
    el.classList.toggle('has-pick', !!item);
    for (const x of items) x.classList.toggle('is-on', x === item);
  }
  wirePick(items, choose, () => picked);

  const box = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.min(r.width * 0.42, r.height * 0.41) });

  return {
    el,
    layout(next) {
      L = next;
      boxes = slots.map((s) => box(s.getBoundingClientRect()));
      stage = box(slots[0].parentElement.getBoundingClientRect());
    },
    step(d) {
      const i = items.indexOf(picked);
      choose(items[i < 0 ? (d > 0 ? 0 : items.length - 1) : (i + d + items.length) % items.length]);
    },
    back() {
      if (!picked) return false;
      choose(null);
      return true;
    },
    leave: () => choose(null),
    fill(out, n, t) {
      const at = items.indexOf(picked);
      if (at >= 0 || L.tall) {
        const id = items[Math.max(0, at)].dataset.pick, put = cast(id, t);
        const b = !L.tall && at < proofs ? boxes[at] : stage;
        for (let i = 0; i < n; i++) put(out, i, i, b.x, b.y, b.r);
        return;
      }
      const puts = boxes.map((_, k) => cast(items[k].dataset.pick, t));
      for (let i = 0; i < n; i++) {
        const k = i % proofs, b = boxes[k];
        puts[k](out, i, Math.floor(i / proofs), b.x, b.y, b.r);
      }
    },
  };
}
