/** Contact: the whole zero turns into an @. */
export function createContact(el, { cast }) {
  let L = null;
  return {
    el,
    roomy: true,
    layout: (next) => (L = next),
    fill(out, n, t) {
      const put = cast('text:@', t), r = Math.min(L.b * 1.08, (L.vw - L.cx) * 0.9);
      for (let i = 0; i < n; i++) put(out, i, i, L.cx, L.cy, r);
    },
  };
}
