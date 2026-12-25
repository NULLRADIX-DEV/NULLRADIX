import './styles/index.css';

// self-hosted variable fonts
import '@fontsource-variable/roboto-flex/full.css'; // wght + wdth + opsz axes
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';

import content from './data/content.js';
import { ZERO, takeWord, wirePassage } from './modules/passage.js';
import { qs, qsa } from './utils/dom.js';
import { layoutFor } from './zero/dial.js';
import { chaptersHtml } from './zero/markup.js';
import { slug, stationLabels } from './zero/links.js';
import { createRing, createCaster } from './zero/cast.js';
import { createClouds } from './zero/glyphs.js';
import { createField } from './zero/field.js';
import { wireInput } from './zero/input.js';
import { createTop } from './zero/scenes/top.js';
import { createAbout } from './zero/scenes/about.js';
import { createWork } from './zero/scenes/work.js';
import { createSkills } from './zero/scenes/skills.js';
import { createTrack } from './zero/scenes/track.js';
import { createContact } from './zero/scenes/contact.js';

const { projects, experience, skills } = content;
const root = document.documentElement;
const handed = takeWord();

qs('[data-status]').textContent = content.profile.status;
qs('#main').insertAdjacentHTML('beforeend', chaptersHtml(content));

const max = matchMedia('(pointer: coarse)').matches ? 12000 : 32000;
const stations = stationLabels(experience).map(slug);
const kit = {
  max,
  ring: createRing(max),
  cast: createCaster(createClouds(max)),
  projects,
  experience,
  skills,
  ids: stations,
  onTurn: (id) => {
    history.replaceState(null, '', `#${id}`);
    showEntry(id);
  },
};
const BUILD = { top: createTop, about: createAbout, work: createWork, skills: createSkills, track: createTrack, contact: createContact };
const scenes = {};
for (const [id, build] of Object.entries(BUILD)) scenes[id] = build(qs(`[data-chapter="${id}"]`), kit);

const field = createField(qs('[data-field]'), max);
let at = null, L = null;

/** hash to chapter and entry, null for anything else */
function route(hash) {
  const id = decodeURIComponent(hash.replace(/^#/, ''));
  if (!id || id === 'top' || id === 'index') return { chapter: 'top' };
  if (scenes[id]) return { chapter: id };
  if (projects.some((p) => p.id === id)) return { chapter: 'work', entry: id };
  if (stations.includes(id)) return { chapter: 'track', entry: id };
  return null;
}

function showEntry(id) {
  const { el } = scenes[at];
  for (const a of qsa('[data-entry]', el)) a.hidden = a.dataset.entry !== id;
  for (const o of qsa('[data-overview]', el)) o.hidden = !!id;
  for (const a of qsa('.names a, .river__name', el)) a.toggleAttribute('aria-current', a.hash === `#${id}`);
  const copy = qs('.scroll', el);
  if (copy) copy.scrollTop = 0;
}

function lay() {
  if (!at) return; // resized while the fonts are still loading
  const scene = scenes[at];
  L = layoutFor(innerWidth, innerHeight, scene.roomy);
  root.dataset.screen = L.tall ? 'tall' : L.short ? 'short' : 'wide';
  const px = { head: L.head, foot: L.foot, cx: L.cx, cy: L.cy, under: L.cy + L.b * 1.2 - L.head, copy: L.cx - L.a * 1.17 - 44 };
  for (const [k, v] of Object.entries(px)) root.style.setProperty(`--${k}`, `${v.toFixed(1)}px`);
  field.resize(L);
  scene.layout(L);
}

function show({ chapter, entry }) {
  const scene = scenes[chapter], changed = at !== chapter;
  if (changed) {
    const lost = at && scenes[at].el.contains(document.activeElement);
    if (at) scenes[at].leave?.();
    at = chapter;
    root.dataset.at = chapter;
    for (const [id, s] of Object.entries(scenes)) s.el.hidden = id !== chapter;
    for (const a of qsa('[data-nav] a')) a.toggleAttribute('aria-current', a.hash === `#${chapter}`);
    lay();
    if (lost) {
      const h = qs('h1, h2', scene.el);
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
  }
  scene.select?.(entry);
  showEntry(entry ?? scene.first);
  field.show(scene);
}

const input = wireInput({
  field,
  scene: () => scenes[at] ?? {},
  layout: () => L,
  back() {
    if (!at) return;
    if (scenes[at].back?.()) return;
    if (at === 'work' && location.hash !== '#work') location.hash = 'work';
    else if (at !== 'top') location.hash = 'top';
  },
});

addEventListener('hashchange', () => {
  const to = route(location.hash);
  if (!to) return;
  input.quiet();
  show(to);
});
addEventListener('resize', lay);
addEventListener('scroll', () => at && scenes[at].layout(L), { passive: true });

qs('[data-copy]').addEventListener('click', async ({ currentTarget: b }) => {
  try {
    await navigator.clipboard.writeText(b.dataset.copy);
    b.textContent = 'Copied';
  } catch {
    b.textContent = 'Copying is blocked, select the address';
  }
  setTimeout(() => (b.textContent = 'Copy email'), 2200);
});

/** the zero as the 404 page leaves it */
function ringSpots() {
  const spots = { x: new Float32Array(max), y: new Float32Array(max), b: new Float32Array(max) };
  const home = layoutFor(innerWidth, innerHeight, true);
  kit.ring.turn(0);
  for (let i = 0; i < max; i++) kit.ring.put(spots, i, home);
  return spots;
}

// on the way out the swarm writes the name of the next page
wirePassage(
  async (word) => {
    field.haste(2.6);
    field.word(word);
    await new Promise((r) => setTimeout(r, word ? 620 : 0));
  },
  () => {
    field.haste(1);
    field.word('');
  },
);
// the shapes need the display font
Promise.all([document.fonts.load('800 100px "Roboto Flex Variable"'), document.fonts.ready])
  .catch(() => {})
  .then(() => {
    show(route(location.hash) ?? { chapter: 'top' });
    root.classList.add('is-ready');
    if (handed === ZERO) field.put(ringSpots(), 0.6);
    else field.start();
    if (import.meta.env.DEV) window.__nr = { field, scenes };
  });
