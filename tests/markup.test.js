import { test } from 'node:test';
import assert from 'node:assert/strict';
import content from '../src/data/content.js';
import { chaptersHtml, esc } from '../src/zero/markup.js';

const html = chaptersHtml(content);
const section = (id) => html.split('<section ').find((s) => s.includes(`data-chapter="${id}"`));
const has = (id, text) => assert.ok(section(id).includes(esc(String(text))), `${id} lacks "${text}"`);

test('about shows the lead, every principle and every discipline', () => {
  has('about', content.about.lead);
  for (const x of [...content.about.principles, ...content.disciplines]) {
    has('about', x.k);
    has('about', x.v);
  }
});

test('work shows every project in full', () => {
  for (const p of content.projects) {
    for (const x of [p.name, p.blurb, p.year, ...p.tech, ...Object.values(p.links)]) has('work', x);
  }
});

test('skills shows every group and skill', () => {
  for (const g of content.skills) for (const x of [g.group, ...g.items]) has('skills', x);
});

test('track shows every station in full', () => {
  for (const x of content.experience) for (const v of [x.org, x.role, x.from, x.to, x.summary, ...(x.tech ?? [])]) has('track', v);
});

test('contact shows the address and every social', () => {
  has('contact', content.profile.email);
  for (const s of content.socials) for (const v of [s.label, s.href, s.handle]) has('contact', v);
});

test('text from content.js cannot break the markup', () => {
  assert.equal(esc('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
});
