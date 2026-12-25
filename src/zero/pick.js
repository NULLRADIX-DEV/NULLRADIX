/** Pointing, focusing or tapping an item picks it. */
export function wirePick(items, choose, current) {
  for (const el of items) {
    let touched = false;
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && choose(el));
    el.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && choose(null));
    el.addEventListener('pointerdown', (e) => (touched = e.pointerType !== 'mouse'));
    el.addEventListener('focus', () => !touched && el.matches(':focus-visible') && choose(el));
    el.addEventListener('blur', () => choose(null));
    if (el.tagName === 'BUTTON')
      el.addEventListener('click', () => {
        if (touched) choose(current() === el ? null : el);
        touched = false;
      });
  }
}
