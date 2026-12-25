/** The five chapters as HTML strings, built from content.js. */
import { linkSkills, stationLabels, slug } from './links.js';

const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => MAP[c]);
const each = (list, fn) => list.map(fn).join('');

const STATUS = { wip: 'in progress', archived: 'archived' }; // a live one has its link
const LINK = { live: 'Open it', repo: 'Repository', docs: 'Docs' };

const pick = ({ k, v }) => `
    <li><button type="button" class="pick" data-pick="${slug(k)}"><strong>${esc(k)}</strong><span>${esc(v)}</span></button></li>`;

const about = ({ about: a, disciplines }) => `
<section class="ch ch-about" data-chapter="about" aria-labelledby="h-about" hidden>
  <header class="about__head">
    <h2 class="title" id="h-about">${esc(a.lead)}</h2>
  </header>
  <div class="about__stage" aria-hidden="true">${each(a.principles, () => '<i data-slot></i>')}</div>
  <ul class="about__proofs">${each(a.principles, pick)}
  </ul>
  <ul class="about__fields">${each(disciplines, pick)}
  </ul>
</section>`;

const work = ({ projects }) => `
<section class="ch ch-work" data-chapter="work" aria-labelledby="h-work" hidden>
  <div class="copy scroll" aria-live="polite">
    <div data-overview>
      <h2 class="title" id="h-work">Things I've built</h2>
    </div>${each(projects, (p) => `
    <article data-entry="${esc(p.id)}" hidden>
      <h3 class="title">${esc(p.name)}</h3>
      <p class="text">${esc(p.blurb)}</p>
      <p class="meta">${esc([p.year, STATUS[p.status]].filter(Boolean).join(', '))}<br />${esc(p.tech.join(', '))}</p>
      <p class="links">${each(Object.entries(p.links ?? {}), ([k, href]) => `<a href="${esc(href)}" target="_blank" rel="noopener">${LINK[k] ?? esc(k)}</a>`)}</p>
    </article>`)}
  </div>
  <p class="hint" data-overview aria-hidden="true">Turn it</p>
  <nav class="names" aria-label="Projects">${each(projects, (p) => `<a href="#${esc(p.id)}">${esc(p.name)}</a>`)}</nav>
</section>`;

function skills({ skills: groups, projects, experience }) {
  const { nodes } = linkSkills(groups, projects, experience);
  return `
<section class="ch ch-skills" data-chapter="skills" aria-labelledby="h-skills" hidden>
  <h2 class="sr-only" id="h-skills">Skills, and where I used them</h2>
  <div class="skills__from">${each(groups, (g) => `
    <div class="skills__group"><h3>${esc(g.group)}</h3><ul>${each(g.items, (s) => `
      <li><button type="button" class="wire" data-skill="${esc(s)}">${esc(s)}</button></li>`)}</ul></div>`)}
  </div>
  <ul class="skills__to" style="--n: ${nodes.length}">${nodes.map((n, i) => `
    <li><a class="wire" href="#${esc(n.id)}" data-node="${i}">${esc(n.label)}</a></li>`).join('')}
  </ul>
  <p class="sr-only" data-wires aria-live="polite"></p>
</section>`;
}

function track({ experience }) {
  const labels = stationLabels(experience);
  // a later role flows on in the same arm, its place is only read out
  const name = (l, org) => (l === org ? esc(l) : `<span class="sr-only">${esc(org)} </span>${esc(l.slice(org.length + 1))}`);
  return `
<section class="ch ch-track" data-chapter="track" aria-labelledby="h-track" hidden>
  <h2 class="sr-only" id="h-track">Track record</h2>
  <div class="river" data-river>${labels.map((l, i) => `<a class="river__name" href="#${slug(l)}">${name(l, experience[i].org)}</a>`).join('')}</div>
  <div class="track__copy scroll" aria-live="polite">${experience.map((x, i) => `
    <article data-entry="${slug(labels[i])}" hidden>
      <h3 class="title">${esc(x.role)}</h3>
      <p class="meta">${esc(x.org)}, ${esc(x.from)} - ${esc(x.to)}</p>
      <p class="text">${esc(x.summary)}</p>
      ${x.tech ? `<p class="meta">${esc(x.tech.join(', '))}</p>` : ''}
    </article>`).join('')}
  </div>
</section>`;
}

const contact = ({ profile, socials }) => `
<section class="ch ch-contact" data-chapter="contact" aria-labelledby="h-contact" hidden>
  <div class="copy scroll">
    <h2 class="title" id="h-contact">Have a system worth building?</h2>
    <p><a class="mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p>
    <p class="meta">${esc(profile.name)}, ${esc(profile.role)}</p>
    <ul class="socials">
      <li><button class="btn" type="button" data-copy="${esc(profile.email)}" aria-live="polite">Copy email</button></li>${each(socials, (s) => `
      <li><a href="${esc(s.href)}" target="_blank" rel="noopener" title="${esc(s.handle)}">${esc(s.label)}</a></li>`)}
    </ul>
  </div>
</section>`;

export const chaptersHtml = (c) => [about, work, skills, track, contact].map((f) => f(c)).join('\n');
