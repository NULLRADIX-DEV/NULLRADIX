/** The track record as a river, every station an arm branching off the one before. */

const PRESENT = Infinity;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const BEND = 0.13; // how much of the axis an arm needs to reach its lane
const smooth = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

/** where the middle of an arm runs at x */
export const middle = (a, x) => a.y0 + (a.y1 - a.y0) * smooth((x - a.x0) / BEND);

/** the arm closest to a point, -1 if none is within reach */
export function armAt(arms, x, y, reach) {
  let best = -1, near = reach;
  arms.forEach((a, i) => {
    const far = Math.abs(y - middle(a, x));
    if (x < a.x0 || x > a.x1 || far > near) return;
    best = i;
    near = far;
  });
  return best;
}

/** the ways through the river, from its source along the branches to every open end */
export function routesOf(arms) {
  const flowsOn = (i) => arms.some((b) => b.parent === i && b.x0 >= arms[i].x1);
  return arms.flatMap((_, end) => {
    if (flowsOn(end)) return [];
    const legs = [];
    for (let i = end, x1 = arms[end].x1; i >= 0; i = arms[i].parent) {
      legs.unshift({ arm: i, x0: arms[i].x0, x1 });
      x1 = arms[i].x0;
    }
    return [legs];
  });
}

/** "2026" or "Sep 2026" as a number, everything else is today */
function when(v) {
  const [, month, year] = v.match(/^(?:([A-Z][a-z]{2}) )?(\d{4})$/) ?? [];
  return year ? Number(year) + Math.max(0, MONTHS.indexOf(month)) / 12 : PRESENT;
}

/** everything in units of the river's box: x along the time, y across it */
export function layoutRiver(experience) {
  const spans = experience.map((x) => ({ from: when(x.from), to: when(x.to) }));
  const years = [...new Set(spans.flatMap((s) => [s.from, s.to]))].filter((y) => y !== PRESENT).sort((a, b) => a - b);

  // long quiet years are squeezed, otherwise everything recent lands on one spot
  const steps = years.map((y, i) => (i + 1 < years.length ? (years[i + 1] - y) ** 0.25 : 1));
  const total = steps.reduce((a, b) => a + b, 0);
  let at = 0;
  const ticks = years.map((y, i) => {
    const x = at / total;
    at += steps[i];
    return { year: y, x, label: y % 1 ? MONTHS[Math.round((y % 1) * 12)] : String(y) };
  });
  const xOf = (y) => (y === PRESENT ? 1 : ticks.find((t) => t.year === y).x);

  // one lane per place, the first one starts in the middle
  const places = [...new Set(experience.map((x) => x.org))];
  const lane = (org) => {
    const i = places.indexOf(org);
    return i === 0 ? 0.5 : places.length === 2 ? 0.5 : 0.17 + (0.63 * (i - 1)) / (places.length - 2);
  };

  const arms = [];
  experience.forEach((x, i) => {
    const { from, to } = spans[i], y1 = lane(x.org);
    const flowing = arms.filter((a) => a.from <= from && a.to >= from);
    const parent = flowing.sort((a, b) => Math.abs(a.y1 - y1) - Math.abs(b.y1 - y1))[0];
    arms.push({ from, to, x0: xOf(from), x1: xOf(to), y0: parent ? parent.y1 : y1, y1, first: i === 0, parent: arms.indexOf(parent) });
  });
  return { ticks, arms };
}
