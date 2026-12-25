/** Impressum and Datenschutz: the swarm carries the heading in and out. */
import './styles/legal.css';
import '@fontsource-variable/roboto-flex/full.css';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import { takeWord, wirePassage } from './modules/passage.js';
import { qs } from './utils/dom.js';
import { layoutFor } from './zero/dial.js';
import { createField } from './zero/field.js';
import { placeWord, placeWordIn } from './zero/glyphs.js';

const HASTE = 2.6;
const root = document.documentElement;
const title = qs('h1');
const max = matchMedia('(pointer: coarse)').matches ? 12000 : 32000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fonts = Promise.all([document.fonts.load('800 100px "Roboto Flex Variable"'), document.fonts.ready]).catch(() => {});

for (const y of document.querySelectorAll('[data-year]')) y.textContent = String(new Date().getFullYear());

const goal = { x: null, y: null, b: 0 };
const scene = {
  fill(out) {
    out.x.set(goal.x);
    out.y.set(goal.y);
    out.b.fill(goal.b);
  },
};
let field = null;
const aim = (spots, b) => Object.assign(goal, spots, { b });
const layout = () => layoutFor(innerWidth, innerHeight, true);

function frame() {
  const L = layout();
  root.dataset.screen = L.tall ? 'tall' : L.short ? 'short' : 'wide';
  return L;
}

/** the swarm on stage, already sitting on those spots */
function enter(spots, b) {
  field ??= createField(qs('[data-field]'), max);
  field.haste(HASTE);
  field.resize(layout());
  aim(spots, b);
  field.show(scene);
  field.put(spots, b);
}

async function arrive(word) {
  await fonts;
  enter(placeWord(word, max, layout()), 0.75);
  root.classList.add('is-landing');
  await wait(160);
  aim(placeWordIn(title, max), 0.75);
  await wait(430);
  root.classList.remove('is-arriving', 'is-landing');
  goal.b = 0; // the real heading takes over
  await wait(700);
  field.stop();
}

frame();
addEventListener('resize', frame);

const word = takeWord();
if (word) arrive(word);

wirePassage(
  async (next) => {
    await fonts;
    const L = layout(), from = placeWordIn(title, max);
    enter(from, 0.75);
    await wait(60);
    if (next) aim(placeWord(next, max, L), 0.75);
    else aim({ x: from.x.map(() => L.cx), y: from.y.map(() => L.cy) }, 0.6); // the zero bursts out of here
    await wait(next ? 620 : 520);
  },
  () => field?.stop(),
);
