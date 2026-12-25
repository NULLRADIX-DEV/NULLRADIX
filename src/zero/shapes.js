/** Seeded point clouds the swarm can turn into, all in a box of about -1 to 1. */
const TAU = Math.PI * 2;

export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
/** a point on the edges of a box */
function edge(R, w, h, d, x = 0, y = 0, z = 0) {
  const along = Math.floor(R() * 3);
  const q = [0, 1, 2].map((a) => (a === along ? R() * 2 - 1 : R() < 0.5 ? -1 : 1));
  return [x + q[0] * w, y + q[1] * h, z + q[2] * d];
}
function onSphere(R, r) {
  const y = R() * 2 - 1, q = Math.sqrt(1 - y * y), a = TAU * R();
  return [q * Math.cos(a) * r, y * r, q * Math.sin(a) * r];
}
const NODES = Array.from({ length: 13 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 13, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [r * Math.cos(a), y, r * Math.sin(a) * 0.8];
});

export const SHAPES = {
  // BookHeart: an open book, a heart above it
  book(i, R) {
    if (i % 5 < 3) {
      const s = R() * 2 - 1;
      return [s, 0.7 - 0.24 * Math.sin(Math.abs(s) * 2.8) + Math.floor(R() * 4) * 0.045, (R() * 2 - 1) * 0.6];
    }
    let x, y;
    do {
      x = R() * 2.4 - 1.2;
      y = R() * 2.4 - 1.2;
    } while ((x * x + y * y - 1) ** 3 - x * x * y ** 3 > 0);
    return [x * 0.44, -0.4 - y * 0.44, (R() - 0.5) * 0.16];
  },
  // NOOSE: a relationship graph
  graph(i, R) {
    const n = i % 13, p = NODES[n];
    if (i % 2) return onSphere(R, (n % 5 ? 0.07 : 0.14) * Math.cbrt(R())).map((v, j) => v + p[j]);
    const o = NODES[(i % 4 ? n * 3 + 1 : n + 4) % 13], u = R();
    return p.map((v, j) => v + (o[j] - v) * u);
  },
  // Edvaniq: three rings of progress
  rings(i, R) {
    const k = [0, 0, 0, 1, 1, 2][i % 6], done = [0.78, 0.55, 0.9][k];
    const r = [0.95, 0.66, 0.38][k] + (R() - 0.5) * 0.13;
    const a = -TAU / 4 + TAU * (i % 11 ? R() * done : done + R() * (1 - done));
    return [Math.cos(a) * r, Math.sin(a) * r, (R() - 0.5) * 0.12];
  },
  // Harness: seven lanes that part and meet again, each with a runner
  lanes(i, R) {
    const k = i % 7, runner = i % 6 === 0;
    const s = runner ? [-0.2, 0.35, 0.05, 0.5, -0.4, 0.2, -0.05][k] + (R() - 0.5) * 0.09 : R() * 2 - 1;
    const e = smooth((1 - Math.abs(s)) / 0.45), j = runner ? 0.08 : 0.018;
    return [s * 1.08, (k - 3) * 0.28 * e + (R() - 0.5) * j, ((k % 2) - 0.5) * 0.35 * e + (R() - 0.5) * j];
  },
  // Fluid Sim: y is the depth below the surface, MOVES.fluid adds the waves
  fluid: (i, R) => [R() * 2 - 1, R(), (R() - 0.5) * 0.6],
  // NuGet Libraries: twelve packages
  cubes(i, R) {
    const c = i % 12;
    return edge(R, 0.2, 0.2, 0.2, ((c % 3) - 1) * 0.62, (Math.floor(c / 3) - 1.5) * 0.58);
  },
  correctness: (i, R) => onSphere(R, 1),
  clarity: (i, R) => [
    ((i % 13) - 6) / 6.4 + (R() - 0.5) * 0.02,
    ((Math.floor(i / 13) % 13) - 6) / 6.4 + (R() - 0.5) * 0.02,
    ((Math.floor(i / 169) % 5) - 2) * 0.3,
  ],
  durability(i, R) {
    const row = i % 6, col = Math.floor(i / 6) % 4;
    return edge(R, 0.22, 0.13, 0.18, (col - 1.5) * 0.5 + (row % 2 ? 0.12 : -0.12), (row - 2.5) * 0.32);
  },
  frontend(i, R) {
    const k = i % 5;
    if (k === 0) return [-1 + 2 * R(), -0.44, 0];
    if (k === 1) return [[-0.89, -0.77, -0.65][Math.floor(i / 5) % 3] + (R() - 0.5) * 0.055, -0.56 + (R() - 0.5) * 0.055, 0];
    if (k === 2) return [-0.79 + R() * [1.15, 0.8, 1.35, 0.45][Math.floor(i / 5) % 4], -0.25 + (Math.floor(i / 5) % 4) * 0.2, (R() - 0.5) * 0.04];
    return edge(R, 1, 0.68, 0.045);
  },
  backend(i, R) {
    const k = i % 4, side = Math.floor(i / 4) % 3, a = TAU * R(), r = side ? 1 : Math.sqrt(R());
    const y = side === 1 ? (R() - 0.5) * 0.24 : R() < 0.5 ? 0.12 : -0.12;
    return [Math.cos(a) * r * 0.9, (k - 1.5) * 0.5 + y, Math.sin(a) * r * 0.9];
  },
  mobile(i, R) {
    const k = Math.floor(i / 6);
    if (i % 6 === 0) return [(R() - 0.5) * 0.3, 0.84, 0.07];
    if (i % 6 === 1) return [((k % 3) - 1) * 0.29 + (R() - 0.5) * 0.18, (Math.floor(k / 3) % 4) * 0.32 - 0.62 + (R() - 0.5) * 0.18, 0.07];
    return edge(R, 0.54, 1.04, 0.07);
  },
  infrastructure(i, R) {
    const c = [[-0.6, 0.62], [0.6, 0.62], [0, 0.1], [-0.6, -0.42], [0.6, -0.42]][i % 5];
    if (i % 3) return edge(R, 0.54, 0.23, 0.32, c[0], c[1]);
    return [c[0] + (Math.floor(R() * 7) - 3) * 0.155, c[1] + (R() - 0.5) * 0.46, -0.32];
  },
};

const wander = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

/** shapes that never hold still: they change a point p in place at time t */
export const MOVES = {
  fluid(p, t) {
    const top = 0.12 * Math.sin(3 * p[0] + t * 1.8) + 0.07 * Math.sin(7 * p[0] - t * 2.6);
    p[1] = top + p[1] * (0.8 - top);
  },
  // dented under load, back in shape right after
  correctness(p, t) {
    const hit = Math.max(0, Math.sin(t * 1.6)) ** 3, d = Math.max(0, p[0] * 0.8 - p[1] * 0.55);
    const f = 1 - 0.55 * hit * d * d * d;
    p[0] *= f;
    p[1] *= f;
    p[2] *= f;
  },
  // noise that sorts itself into a grid
  clarity(p, t, i) {
    const k = smooth(0.5 - 0.95 * Math.cos(t * 0.9));
    for (let a = 0; a < 3; a++) p[a] = p[a] * k + wander(i, a) * (a === 2 ? 0.5 : 1) * (1 - k);
  },
};

export function cloud(id, n) {
  const make = SHAPES[id], R = seeded(id.length * 7919 + id.charCodeAt(0)), out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) out.set(make(i, R), i * 3);
  return out;
}

const OF_PROJECT = { bookheart: 'book', noose: 'graph', edvaniq: 'rings', harness: 'lanes', fluidsim: 'fluid', nuget: 'cubes', nullradix: 'text:NR' };

export const initials = (name) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 3).toUpperCase();

/** a project's shape, or its initials */
export const shapeOf = (project) => OF_PROJECT[project.id] ?? `text:${initials(project.name)}`;
