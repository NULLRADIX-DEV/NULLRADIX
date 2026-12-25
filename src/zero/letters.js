/** Words that travel: every letter flies on its own. */
import { el, qsa } from '../utils/dom.js';

const FLIGHT = 480; // ms one letter is in the air
const SPREAD = 170; // ms between the first and the last one taking off

/** wraps each letter, screen readers keep the plain word */
export function split(node) {
  const text = node.textContent;
  const words = text.split(' ').flatMap((w, i) => [i ? ' ' : null, el('span', { class: 'word' }, [...w].map((c) => el('span', { class: 'letter' }, c)))]);
  node.replaceChildren(el('span', { class: 'sr-only' }, text), el('span', { 'aria-hidden': 'true' }, words));
}

/** where the letters are right now, also in the middle of a flight */
export function spots(node) {
  if (!node.getClientRects().length) return []; // not on screen
  const size = parseFloat(getComputedStyle(node).fontSize);
  return qsa('.letter', node).map((l) => {
    const r = l.getBoundingClientRect(), k = l.offsetHeight ? r.height / l.offsetHeight : 1;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, size: size * k };
  });
}

/** lets the letters of a word arrive from those spots */
export function flyFrom(from, node) {
  const letters = qsa('.letter', node);
  for (const l of letters) for (const a of l.getAnimations()) a.cancel();
  const to = spots(node), last = letters.length - 1;
  const right = from.length && to.length && to[0].x > from[0].x; // then the end leads
  letters.forEach((l, i) => {
    const a = from[i], b = to[i];
    if (!a) return;
    const start = `translate(${(a.x - b.x).toFixed(1)}px, ${(a.y - b.y).toFixed(1)}px) scale(${(a.size / b.size).toFixed(3)})`;
    l.animate([{ transform: start }, { transform: 'none' }], {
      duration: FLIGHT,
      delay: (SPREAD * (right ? last - i : i)) / letters.length,
      easing: 'cubic-bezier(0.3, 0.9, 0.25, 1)',
      fill: 'backwards',
    });
  });
}

export const LANDED = FLIGHT + SPREAD;
