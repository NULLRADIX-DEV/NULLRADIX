/** Text to points: draws a word on a hidden canvas and keeps the lit pixels. */
import { cloud, seeded } from './shapes.js';

const W = 1400, H = 420;
let g = null;

/** points around the middle of the ink, with its half size and font size */
export function sampleText(text) {
  if (!g) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    g = c.getContext('2d', { willReadFrequently: true });
  }
  g.clearRect(0, 0, W, H);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff';
  const font = (px) => (g.font = `800 ${px}px "Roboto Flex Variable", system-ui, sans-serif`);
  font(280);
  const px = 280 * Math.min(1, (W - 60) / g.measureText(text).width);
  font(px);
  g.fillText(text, W / 2, H / 2);
  const d = g.getImageData(0, 0, W, H).data, pts = [];
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2)
      if (d[(y * W + x) * 4 + 3] > 120) {
        pts.push(x, y);
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  if (!pts.length) return null;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  for (let i = 0; i < pts.length; i += 2) {
    pts[i] -= mx;
    pts[i + 1] -= my;
  }
  return { pts, hw: (x1 - x0) / 2 + 1, hh: (y1 - y0) / 2 + 1, px, dy: my - H / 2 };
}

function spread(s, max, cx, cy, k) {
  const x = new Float32Array(max), y = new Float32Array(max), R = seeded(5);
  for (let i = 0; i < max; i++) {
    const j = Math.floor((R() * s.pts.length) / 2) * 2;
    x[i] = cx + (s.pts[j] + R() * 2) * k;
    y[i] = cy + (s.pts[j + 1] + R() * 2) * k;
  }
  return { x, y };
}

/** a word across the screen, the same on every page for the same word */
export function placeWord(text, max, L) {
  const s = text.trim() ? sampleText(text) : null;
  if (!s) return null;
  const cy = L.tall ? L.vh * 0.3 : L.vh * 0.5; // above a phone's keyboard
  return spread(s, max, L.vw / 2, cy, Math.min((L.vw * 0.44) / s.hw, (L.vh * 0.26) / s.hh));
}

/** a word exactly over the text of an element */
export function placeWordIn(node, max) {
  const range = document.createRange();
  range.selectNodeContents(node);
  const r = range.getBoundingClientRect(), s = sampleText(node.textContent.trim());
  const k = parseFloat(getComputedStyle(node).fontSize) / s.px;
  return spread(s, max, r.left + r.width / 2, r.top + r.height / 2 + s.dy * k, k);
}

function textCloud(text, n) {
  const s = sampleText(text), out = new Float32Array(n * 3), R = seeded(7);
  if (!s) return out;
  const k = 1 / Math.max(s.hw, s.hh);
  for (let i = 0; i < n; i++) {
    const j = Math.floor((R() * s.pts.length) / 2) * 2;
    out[i * 3] = (s.pts[j] + R() * 2) * k;
    out[i * 3 + 1] = (s.pts[j + 1] + R() * 2) * k;
    out[i * 3 + 2] = (R() - 0.5) * 0.18;
  }
  return out;
}

/** clouds by name, built once, `text:NR` gives letters */
export function createClouds(n) {
  const made = new Map();
  return (id) => {
    if (!made.has(id)) made.set(id, id.startsWith('text:') ? textCloud(id.slice(5), n) : cloud(id, n));
    return made.get(id);
  };
}
