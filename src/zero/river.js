/** The track record as a river, every station an arm branching off the one before. */

const PRESENT = Infinity;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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
    arms.push({ from, to, x0: xOf(from), x1: xOf(to), y0: parent ? parent.y1 : y1, y1, first: i === 0 });
  });
  return { ticks, arms };
}
