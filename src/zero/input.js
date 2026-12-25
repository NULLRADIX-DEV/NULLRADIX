/** Hands on the swarm: pointer, wheel, arrows, and letters that become words. */
import { qs } from '../utils/dom.js';

const MAX = 14;
const IDLE = 6000; // ms without a key, then the word lets go
const NOTCH = 50; // wheel travel for one step
const REST = 240; // ms between two steps, one trackpad flick is one step
const CHARS = /^[\p{L}\p{N} .,!?&@#+*'-]$/u;
const NOT_CHARS = /[^\p{L}\p{N} .,!?&@#+*'-]/gu;

export function wireInput({ field, scene, layout, back }) {
  const input = qs('[data-type]'), root = document.documentElement;
  let word = '', idle = 0, held = null, tapped = false, wheel = 0, rested = 0;

  function say(next) {
    next = next.slice(0, MAX);
    clearTimeout(idle);
    if (next) idle = setTimeout(() => say(''), IDLE);
    if (next === word) return;
    word = next;
    if (input.value !== word) input.value = word;
    root.classList.toggle('is-typing', !!word.trim());
    field.word(word);
  }

  function step(d) {
    if (word) say('');
    scene().step?.(d);
  }

  /* ---- keys ---- */
  const STEPS = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.isComposing || e.target === input || e.metaKey || (e.ctrlKey && !e.altKey)) return;
    if (STEPS[e.key] && !e.altKey && !e.shiftKey) step(STEPS[e.key]);
    else if (e.key === 'Escape') word ? say('') : back();
    else if (e.key === 'Backspace' && word) say(word.slice(0, -1));
    else if (CHARS.test(e.key) && !(e.key === ' ' && !word)) say(word + e.key);
    else return;
    e.preventDefault();
  });
  input.addEventListener('input', () => say(input.value.replace(NOT_CHARS, '')));
  input.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === 'Escape') && input.blur());

  /* ---- wheel ---- */
  addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) return; // zooming
      const box = e.target.closest?.('.scroll');
      if (box && box.scrollHeight > box.clientHeight + 1) return;
      if (root.scrollHeight > innerHeight + 1) return;
      const now = performance.now();
      if (now - rested < REST) return;
      if (Math.sign(e.deltaY) !== Math.sign(wheel)) wheel = 0;
      wheel += e.deltaMode === 1 ? e.deltaY * 20 : e.deltaY;
      if (Math.abs(wheel) < NOTCH) return;
      step(Math.sign(wheel));
      wheel = 0;
      rested = now;
    },
    { passive: true },
  );

  /* ---- pointer ---- */
  const free = (e) => !e.target.closest?.('a, button, input, .copy, .track__copy');
  let turned = false;
  addEventListener('pointerdown', (e) => {
    turned = false;
    const name = e.target.closest?.('.names a'); // names are handles too
    if (e.button !== 0 || !(name || free(e))) return;
    held = { x: e.clientX, y: e.clientY, far: false, rim: !!scene().grab?.(e.clientX, e.clientY, name) };
    if (held.rim && !name) root.classList.add('is-turning');
  });
  addEventListener('dragstart', (e) => e.target.closest?.('.names') && e.preventDefault());
  addEventListener(
    'click',
    (e) => {
      if (!turned) return;
      turned = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
  addEventListener('pointermove', (e) => {
    field.pointer.x = e.clientX;
    field.pointer.y = e.clientY;
    field.pointer.on = !held?.rim;
    if (e.pointerType === 'mouse' && !e.buttons && !word) scene().hover?.(e);
    if (!held) return;
    if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > 6) held.far = true;
    if (!held.rim || !held.far) return;
    turned = true;
    root.classList.add('is-turning');
    scene().drag(e.clientX, e.clientY);
  });
  function release(e) {
    if (e.pointerType !== 'mouse') field.pointer.on = false;
    if (!held) return;
    const h = held;
    held = null;
    root.classList.remove('is-turning');
    if (h.rim) scene().drop();
    const L = layout();
    if (!L) return;
    const inside = Math.hypot((h.x - L.cx) / L.a, (h.y - L.cy) / L.b) < 1;
    tapped = e.type === 'pointerup' && e.pointerType !== 'mouse' && !h.far && inside;
  }
  // focus on click, a tap's own mousedown would steal it again
  addEventListener('click', () => {
    if (tapped) input.focus({ preventScroll: true });
    tapped = false;
  });
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  document.documentElement.addEventListener('pointerleave', () => (field.pointer.on = false));

  return { quiet: () => say('') };
}
