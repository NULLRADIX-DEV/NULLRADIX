/** Which skill was really used where, read from the tech lists in content.js. */

// spellings that mean the same thing
const ALSO = {
  JavaScript: ['Vanilla JS'],
  '.NET 10': ['.NET 10 MAUI'],
  '.NET MAUI': ['.NET 10 MAUI', 'MAUI'],
  Blazor: ['Blazor Hybrid'],
  CSS: ['HTML/CSS'],
  'MySQL / MariaDB': ['MySQL', 'MariaDB'],
};

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** one name per station, a second role at the same place adds its first word */
export function stationLabels(experience) {
  const seen = new Set();
  return experience.map((x) => {
    const label = seen.has(x.org) ? `${x.org} ${x.role.split(' ')[0]}` : x.org;
    seen.add(x.org);
    return label;
  });
}

export function linkSkills(skills, projects, experience) {
  const labels = stationLabels(experience);
  const nodes = [
    ...projects.map((p) => ({ label: p.name, id: p.id, tech: p.tech })),
    ...experience.map((x, i) => ({ label: labels[i], id: slug(labels[i]), tech: x.tech ?? [] })),
  ];
  const links = [];
  for (const skill of skills.flatMap((g) => g.items)) {
    const names = [skill, ...(ALSO[skill] ?? [])];
    nodes.forEach((n, node) => n.tech.some((t) => names.includes(t)) && links.push({ skill, node }));
  }
  return { nodes, links };
}
