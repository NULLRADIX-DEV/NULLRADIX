/** Skills: a power grid. Particles run from every skill to the places where it was really used. */
import { linkSkills } from '../links.js';
import { seeded } from '../shapes.js';
import { wirePick } from '../pick.js';
import { qs, qsa } from '../../utils/dom.js';

const smooth = (k) => k * k * (3 - 2 * k);

export function createSkills(el, { max, skills, projects, experience }) {
  const { nodes, links } = linkSkills(skills, projects, experience);
  const from = qsa('[data-skill]', el), to = qsa('[data-node]', el), say = qs('[data-wires]', el);
  const at = new Float32Array(max), speed = new Float32Array(max), off = new Float32Array(max), R = seeded(17);
  const on = new Uint8Array(max), next = new Uint8Array(max), rest = new Float32Array(max), fade = new Float32Array(max);
  for (let i = 0; i < max; i++) {
    at[i] = R();
    speed[i] = 0.05 + R() * 0.06;
    off[i] = R() + R() - 1;
    fade[i] = 0.1 + R() * 0.3;
    on[i] = next[i] = i % links.length;
  }
  let picked = null, live = links, count = max, wide = 1.5;

  const touches = (l, item) => (item.dataset.skill ? l.skill === item.dataset.skill : l.node === Number(item.dataset.node));
  /** spreads the swarm evenly over the live links, whoever is on one already stays */
  function assign() {
    const ids = (live.length ? live : links).map((l) => links.indexOf(l)), room = new Array(links.length).fill(0), free = [];
    for (const id of ids) room[id] = Math.ceil(count / ids.length);
    for (let i = 0; i < count; i++) {
      if (room[on[i]] > 0) room[(next[i] = on[i])]--;
      else free.push(i);
    }
    let k = 0;
    for (const i of free) {
      while (!room[ids[k % ids.length]]) k++;
      room[(next[i] = ids[k++ % ids.length])]--;
    }
    rest.set(fade);
  }

  function choose(item) {
    if (item === picked) return;
    picked = item;
    live = item ? links.filter((l) => touches(l, item)) : links;
    assign();
    el.classList.toggle('has-pick', !!item);
    for (const x of from) x.classList.toggle('is-on', x === item || (!!item && live.some((l) => l.skill === x.dataset.skill)));
    for (const x of to) x.classList.toggle('is-on', x === item || (!!item && live.some((l) => l.node === Number(x.dataset.node))));
    if (item) {
      const ends = live.map((l) => (item.dataset.skill ? nodes[l.node].label : l.skill));
      say.textContent = `${item.textContent}: ${ends.join(', ') || 'no single project listed'}`;
    } else say.textContent = '';
  }
  wirePick([...from, ...to], choose, () => picked);

  return {
    el,
    layout(L) {
      const clear = L.short ? from[0].closest('.skills__from').getBoundingClientRect().right : 0; // two columns there
      const a = new Map(from.map((x) => [x.dataset.skill, x.getBoundingClientRect()]));
      const b = to.map((x) => x.getBoundingClientRect());
      for (const l of links) {
        const p = a.get(l.skill), q = b[l.node];
        l.w = { x0: Math.max(clear, p.right) + 10, y0: p.top + p.height / 2, x1: q.left - 10, y1: q.top + q.height / 2 };
      }
    },
    step(d) {
      const i = from.indexOf(picked);
      choose(from[i < 0 ? (d > 0 ? 0 : from.length - 1) : (i + d + from.length) % from.length]);
    },
    back() {
      if (!picked) return false;
      choose(null);
      return true;
    },
    leave() {
      choose(null);
      on.set(next);
    },
    fill(out, n, t, dt) {
      if (n !== count) {
        count = n;
        assign();
      }
      const dead = !live.length, glow = dead ? 0.1 : picked ? 0.8 : 0.5;
      wide += ((dead || !picked ? 1.5 : Math.min(9, 2 + 16 / live.length)) - wide) * (1 - Math.exp(-5 * dt));
      for (let i = 0; i < n; i++) {
        at[i] += speed[i] * dt;
        if (at[i] >= 1) {
          at[i] -= 1;
          out.jump[i] = 1;
        }
        // nobody flies across: fade out on the old link, come up on the new one
        const moving = on[i] !== next[i];
        if (moving && (rest[i] -= dt) <= 0) {
          on[i] = next[i];
          out.jump[i] = 1;
        }
        const w = links[on[i]].w, k = at[i], ends = Math.min(1, k * 9, (1 - k) * 9);
        out.x[i] = w.x0 + (w.x1 - w.x0) * k;
        out.y[i] = w.y0 + (w.y1 - w.y0) * smooth(k) + off[i] * wide * (0.35 + Math.sin(Math.PI * k));
        out.b[i] = moving ? 0 : glow * ends;
      }
    },
  };
}
