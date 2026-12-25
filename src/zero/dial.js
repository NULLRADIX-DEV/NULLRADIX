/** Geometry of the zero: an upright ellipse that is also the dial its entries ride on. */
export const TAU = Math.PI * 2;
export const RATIO = 0.74; // width of the zero against its height
export const RIM = 0.17; // half the rim's thickness against the radius
const GAP = 14;

export const mod = (a, n) => ((a % n) + n) % n;

/** overview: entries fan out on the right, the left stays free for the copy */
export const fanAngle = (i, n) => (n === 1 ? 0 : -2.18 + (4.36 * i) / (n - 1));

/** dial: entries all the way round, the chosen one at the dock */
export const wheelAngle = (i, n, rot, dock) => dock + (i * TAU) / n + rot;

/** the same angle, on the turn closest to `from` */
export const nearest = (angle, from) => angle + TAU * Math.round((from - angle) / TAU);

export const rotFor = (i, n, from) => nearest((-i * TAU) / n, from);
export const indexAt = (rot, n) => mod(Math.round((-rot * n) / TAU), n);

export function layoutFor(vw, vh, roomy = false) {
  const tall = vw < 700 ? vw / vh < 1 : vw / vh < 0.85;
  const short = !tall && vh < 500;
  const head = tall ? 84 : short ? 46 : 72;
  const foot = tall ? 46 : short ? 36 : 60;
  const room = vh - head - foot;
  if (tall) {
    const b = Math.min((vw * 0.4) / RATIO, room * (roomy ? 0.21 : 0.165));
    return { vw, vh, head, foot, tall, short, names: false, dock: Math.PI / 2, cx: vw / 2, cy: head + 6 + b * (1 + RIM), a: b * RATIO, b };
  }
  const cx = vw * 0.64;
  const b = Math.min((room / 2 - GAP - 10) / (1 + RIM), (vw - cx - GAP - 172) / RATIO / (1 + RIM), (vw * 0.21) / RATIO);
  return { vw, vh, head, foot, tall, short, names: true, dock: Math.PI, cx, cy: head + room / 2, a: b * RATIO, b };
}

/** where a name sits, ax is the share of its width left of x */
export function labelAt(L, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return { x: L.cx + c * (L.a * (1 + RIM) + GAP), y: L.cy + s * (L.b * (1 + RIM) + GAP), ax: 0.5 - 0.5 * Math.max(-1, Math.min(1, c * 1.7)) };
}
