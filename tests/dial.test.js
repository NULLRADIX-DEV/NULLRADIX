import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TAU, fanAngle, wheelAngle, rotFor, indexAt, layoutFor, labelAt } from '../src/zero/dial.js';

const SIZES = [[1920, 1080], [1440, 900], [1024, 768], [844, 390], [768, 1024], [390, 844], [375, 667]];

test('turning to an entry takes the short way over the seam', () => {
  const n = 7;
  const rot = rotFor(6, n, 0); // last entry from the first one: one notch, not six
  assert.ok(Math.abs(rot - TAU / n) < 1e-9);
});

test('snapping and picking agree for every entry', () => {
  for (let i = 0; i < 7; i++) assert.equal(indexAt(rotFor(i, 7, 123.4), 7), i);
  assert.equal(indexAt(-0.3 * (TAU / 7), 7), 0); // closer to the first than to the second
});

test('the chosen entry sits at the dock', () => {
  for (const dock of [Math.PI, Math.PI / 2]) {
    const a = wheelAngle(3, 7, rotFor(3, 7, 0), dock);
    assert.ok(Math.abs(Math.cos(a) - Math.cos(dock)) < 1e-9 && Math.abs(Math.sin(a) - Math.sin(dock)) < 1e-9);
  }
});

test('the zero and its names stay on screen at every size', () => {
  for (const [w, h] of SIZES)
    for (const roomy of [false, true]) {
      const L = layoutFor(w, h, roomy);
      const at = `${w}x${h}`;
      assert.ok(L.cx - L.a * 1.17 >= 0 && L.cx + L.a * 1.17 <= w, `${at} width`);
      assert.ok(L.cy - L.b * 1.17 >= L.head && L.cy + L.b * 1.17 <= h - L.foot, `${at} height`);
      if (!L.names) continue;
      const half = { w: 140, h: 12 };
      for (const n of [5, 7])
        for (let i = 0; i < n; i++)
          for (const angle of [fanAngle(i, n), wheelAngle(i, n, 0, L.dock)]) {
            const p = labelAt(L, angle);
            const x0 = p.x - p.ax * half.w;
            assert.ok(x0 >= 0 && x0 + half.w <= w, `${at} name ${i}/${n} x ${x0}`);
            assert.ok(p.y - half.h >= L.head - 4 && p.y + half.h <= h - L.foot + 4, `${at} name ${i}/${n} y ${p.y}`);
          }
    }
});
