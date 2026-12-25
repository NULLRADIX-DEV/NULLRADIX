/** Places particles on the rim of the zero or on a turning 3D shape. */
import { RIM, TAU } from './dial.js';
import { MOVES, seeded } from './shapes.js';

export function createRing(n) {
  const c = new Float32Array(n), s = new Float32Array(n), rad = new Float32Array(n), deep = new Float32Array(n);
  const R = seeded(11);
  for (let i = 0; i < n; i++) {
    const a = TAU * R(), t = TAU * R(), r = Math.sqrt(R());
    c[i] = Math.cos(a);
    s[i] = Math.sin(a);
    rad[i] = Math.cos(t) * r;
    deep[i] = Math.sin(t) * r;
  }
  let cr = 1, sr = 0;
  return {
    turn(rot) {
      cr = Math.cos(rot);
      sr = Math.sin(rot);
    },
    put(out, i, L, rim = RIM) {
      const r = 1 + rim * rad[i];
      out.x[i] = L.cx + (c[i] * cr - s[i] * sr) * L.a * r;
      out.y[i] = L.cy + (s[i] * cr + c[i] * sr) * L.b * r;
      out.b[i] = 0.6 - 0.35 * deep[i];
    },
  };
}

const FLAT = new Set(['frontend', 'mobile']);
const TILT = { book: 0.5, backend: 0.42, fluid: 0.18 };

export function createCaster(clouds) {
  const p = [0, 0, 0];
  /** prepares a shape for this frame and returns a function placing particle i on point k */
  return function cast(id, t) {
    const pts = clouds(id), size = pts.length / 3, move = MOVES[id], text = id.startsWith('text:');
    const yaw = FLAT.has(id) ? -0.35 + 0.12 * Math.sin(t * 0.5) : (text ? 0.22 : 0.5) * Math.sin(t * 0.45);
    const pitch = text ? 0 : (TILT[id] ?? 0.16);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
    return (out, i, k, x, y, r) => {
      const j = (k % size) * 3;
      p[0] = pts[j];
      p[1] = pts[j + 1];
      p[2] = pts[j + 2];
      if (move) move(p, t, k % size);
      const x1 = p[0] * cy + p[2] * sy, z1 = p[2] * cy - p[0] * sy;
      const y1 = p[1] * cx - z1 * sx, z2 = z1 * cx + p[1] * sx;
      const f = (r * 3.2) / (3.2 + z2);
      out.x[i] = x + x1 * f;
      out.y[i] = y + y1 * f;
      out.b[i] = Math.max(0.2, Math.min(1, 0.62 - 0.42 * z2));
    };
  };
}
