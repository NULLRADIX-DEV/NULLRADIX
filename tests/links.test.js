import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stationLabels, slug, linkSkills } from '../src/zero/links.js';
import { projects, experience, skills } from '../src/data/content.js';

const { nodes, links } = linkSkills(skills, projects, experience);
const usedIn = (skill) => links.filter((l) => l.skill === skill).map((l) => nodes[l.node].label);

test('station names are unique', () => {
  const s = stationLabels(experience);
  assert.deepEqual(s, ['Self-taught', '4SELLERS', 'ModernV', 'ModernV Lead', 'ModernV Deputy', 'Fiverr']);
  assert.equal(slug('ModernV Lead'), 'modernv-lead');
});

test('C# flows to exactly the places that list it', () => {
  assert.deepEqual(usedIn('C#'), ['BookHeart', 'NOOSE', 'Edvaniq', 'NuGet Libraries', '4SELLERS', 'ModernV', 'ModernV Lead', 'Fiverr']);
});

test('different spellings of one thing meet', () => {
  assert.ok(usedIn('MySQL / MariaDB').includes('NOOSE'));
  assert.ok(usedIn('.NET MAUI').includes('BookHeart') && usedIn('.NET MAUI').includes('Fiverr'));
  assert.ok(usedIn('CSS').includes('ModernV'));
});

test('C++ is not C and not C#', () => {
  assert.deepEqual(usedIn('C++'), ['Fluid Sim', 'Self-taught', 'Fiverr']);
});

test('a skill nobody lists gets no link', () => {
  assert.deepEqual(usedIn('Git'), []);
  assert.deepEqual(usedIn('OAuth'), []);
});
