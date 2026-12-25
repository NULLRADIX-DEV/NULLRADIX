import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHAPES, MOVES, cloud, shapeOf, initials } from '../src/zero/shapes.js';
import { projects } from '../src/data/content.js';

test('every shape is finite and stays in its box', () => {
  for (const id of Object.keys(SHAPES)) {
    const c = cloud(id, 3000);
    let max = 0;
    for (const v of c) {
      assert.ok(Number.isFinite(v), id);
      max = Math.max(max, Math.abs(v));
    }
    assert.ok(max <= 1.2 && max > 0.5, `${id} reaches ${max}`);
  }
});

test('moving shapes stay finite and in their box over time', () => {
  for (const id of Object.keys(MOVES)) {
    const c = cloud(id, 500), p = [0, 0, 0];
    for (let t = 0; t < 20; t += 0.37)
      for (let i = 0; i < 500; i++) {
        p[0] = c[i * 3]; p[1] = c[i * 3 + 1]; p[2] = c[i * 3 + 2];
        MOVES[id](p, t, i);
        assert.ok(p.every((v) => Number.isFinite(v) && Math.abs(v) <= 1.2), `${id} t=${t}`);
      }
  }
});

test('the same shape comes out the same every time', () => {
  assert.deepEqual(cloud('book', 200), cloud('book', 200));
});

test('every project has a shape, a new one gets its initials', () => {
  for (const p of projects) assert.ok(shapeOf(p).startsWith('text:') || SHAPES[shapeOf(p)], p.id);
  assert.equal(shapeOf({ id: 'brand-new', name: 'Brand New Thing' }), 'text:BNT');
  assert.equal(initials('Solo'), 'S');
});
