import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutRiver } from '../src/zero/river.js';
import { experience } from '../src/data/content.js';

const R = layoutRiver(experience);

test('years run in order along the axis', () => {
  const years = R.ticks.map((t) => t.year), xs = R.ticks.map((t) => t.x);
  assert.deepEqual(years, [...years].sort((a, b) => a - b));
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] > 0.12, 'no tick on top of another');
});

test('a month lands inside its year and is named by itself', () => {
  const { ticks, arms } = layoutRiver([
    { org: 'A', from: '2025', to: 'Sep 2026' },
    { org: 'A', from: 'Sep 2026', to: 'Present' },
    { org: 'B', from: '2026', to: 'Present' },
  ]);
  assert.deepEqual(ticks.map((t) => t.label), ['2025', '2026', 'Sep']);
  assert.ok(ticks[1].x < ticks[2].x && ticks[2].x < 1);
  assert.equal(arms[0].x1, arms[1].x0);
});

test('running stations reach the right edge, finished ones do not', () => {
  experience.forEach((x, i) => {
    if (x.to === 'Present') assert.equal(R.arms[i].x1, 1);
    else assert.ok(R.arms[i].x1 < 1);
    assert.ok(R.arms[i].x1 > R.arms[i].x0);
  });
});

test('an arm branches off where another one flows', () => {
  R.arms.slice(1).forEach((a) => assert.ok(R.arms.some((b) => b !== a && b.y1 === a.y0)));
});

test('running arms never share a lane', () => {
  const lanes = R.arms.filter((a) => a.x1 === 1).map((a) => a.y1);
  assert.equal(new Set(lanes).size, lanes.length);
  for (const a of R.arms) assert.ok(a.y1 > 0 && a.y1 < 1);
});
