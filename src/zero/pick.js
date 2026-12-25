const LINGER = 400; // ms

/** Pointing, focusing or tapping an item picks it. */
export function wirePick(items, pick, current) {
  let going = 0;
  const choose = (el) => {
    clearTimeout(going);
    pick(el);
  };
  // the way to the next item must not drop the pick
  const linger = () => {
    clearTimeout(going);
    going = setTimeout(pick, LINGER, null);
  };
  for (const el of items) {
    let touched = false;
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && choose(el));
    el.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && linger());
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
