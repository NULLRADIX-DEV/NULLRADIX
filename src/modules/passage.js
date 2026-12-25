/** Moving between pages: one plays its exit and hands its word to the next. */
const KEY = 'nr-word';
/** handed to the start page when the zero is already in place */
export const ZERO = '0';
const WORDS = { '/impressum': 'Impressum', '/datenschutz': 'Datenschutzerklärung' };

/** the word a page opens with, none for the start page */
const wordOf = (url) => WORDS[url.pathname.replace(/\.html$/, '')] ?? '';

/** the word handed over by the page before, read once */
export function takeWord() {
  try {
    const word = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return word;
  } catch {
    return null;
  }
}

/** exit plays the way out, undo takes it back */
export function wirePassage(exit, undo = () => {}) {
  const root = document.documentElement;
  let leaving = false;
  document.addEventListener('click', async (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.protocol === 'mailto:') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
    e.preventDefault();
    if (leaving) return;
    leaving = true;
    root.classList.add('is-leaving');
    const word = wordOf(url), handover = (await exit(word)) || word;
    try {
      if (handover) sessionStorage.setItem(KEY, handover);
    } catch {
      /* no handover then */
    }
    location.href = url.href;
  });
  // the back button can restore this page mid exit
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    leaving = false;
    root.classList.remove('is-leaving');
    undo();
  });
}
