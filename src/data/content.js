/**
 * NULLRADIX - single source of truth for content.
 * Edit this file to update the site. The headline lives in index.html.
 */

export const profile = {
  name: "Tristan",
  role: "Systems & Software Developer",
  status: "Available for work",
  email: "tristan@nullradix.de",
};

/**
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} name
 * @property {string} blurb
 * @property {string[]} tech
 * @property {number} year
 * @property {'live'|'wip'|'archived'} [status]
 * @property {{live?:string,repo?:string,docs?:string}} links
 */

/** @type {Project[]} */
export const projects = [
  {
    id: "bookheart",
    name: "BookHeart",
    blurb: "A cozy Android app that turns reading into a game. Fully offline.",
    tech: ["C#", ".NET 10 MAUI", "Blazor Hybrid", "EF Core", "SQLite"],
    year: 2025,
    status: "live",
    links: {
      live: "https://play.google.com/store/apps/details?id=com.bookheart.app",
      repo: "https://github.com/NULLRADIX-DEV/BookLoggerApp",
    },
  },
  {
    id: "noose",
    name: "NOOSE",
    blurb: "A live case database for a GTA roleplay law-enforcement faction.",
    tech: ["C#", ".NET 10", "Blazor", "EF Core", "MySQL"],
    year: 2026,
    status: "live",
    links: {
      live: "https://demo.fibhq.com",
      repo: "https://github.com/NULLRADIX-DEV/NOOSE-Website",
    },
  },
  {
    id: "edvaniq",
    name: "Edvaniq",
    blurb: "Turns your own material into questions and a daily plan.",
    tech: ["C#", ".NET 10", "Aspire", "Blazor", "NATS", "MySQL"],
    year: 2026,
    status: "wip",
    links: { repo: "https://github.com/NULLRADIX-DEV/Edvaniq" },
  },
  {
    id: "harness",
    name: "NULLRADIX Harness",
    blurb: "Runs many Claude Code sessions in parallel, steered from one desktop app.",
    tech: ["Rust", "Tauri", "React", "TypeScript"],
    year: 2026,
    status: "wip",
    links: { repo: "https://github.com/NULLRADIX-DEV/NULLRADIX-Harness" },
  },
  {
    id: "fluidsim",
    name: "Fluid Sim",
    blurb: "A real-time fluid sandbox in pure C++. 100k particles, no engine.",
    tech: ["C++", "Win32", "GDI"],
    year: 2025,
    links: { repo: "https://github.com/Tr1sma/FluidSimCpp" },
  },
  {
    id: "nuget",
    name: "NuGet Libraries",
    blurb: "12 open-source .NET packages. 10k+ downloads.",
    tech: ["C#", ".NET 10", "NuGet", "Win32"],
    year: 2025,
    status: "live",
    links: { live: "https://www.nuget.org/profiles/BenSowieja" },
  },
  {
    id: "nullradix",
    name: "NULLRADIX",
    blurb: "This site. One swarm of live particles, no video, no framework.",
    tech: ["Vanilla JS", "WebGL2", "Vite"],
    year: 2026,
    status: "live",
    links: {
      live: "https://nullradix.de",
      repo: "https://github.com/NULLRADIX-DEV/NULLRADIX",
    },
  },
];

/** @type {{lead:string, principles:{k:string,v:string}[]}} */
export const about = {
  lead: "The hard parts stay hidden.",
  principles: [
    {
      k: "Correctness",
      v: "Right under load, loud when it isn't.",
    },
    {
      k: "Clarity",
      v: "Readable at a glance, even for future me.",
    },
    {
      k: "Durability",
      v: "Boring pieces that keep working.",
    },
  ],
};

/**
 * What I do, each with the stack behind it.
 * @type {{k:string, v:string}[]}
 */
export const disciplines = [
  { k: 'Frontend', v: 'Blazor, Vanilla JS, CSS, GSAP' },
  { k: 'Backend', v: '.NET 10, ASP.NET Core, EF Core, SignalR' },
  { k: 'Mobile', v: '.NET MAUI, Blazor Hybrid, SQLite' },
  { k: 'Infrastructure', v: 'CI/CD, containers, zero-downtime deploys' },
];

/** @type {{group:string, items:string[]}[]} */
export const skills = [
  { group: "Languages", items: ["C#", "C++", "JavaScript", "Lua", "SQL"] },
  {
    group: "Backend",
    items: [".NET 10", "ASP.NET Core", "EF Core", "SignalR"],
  },
  {
    group: "Frontend",
    items: ["Blazor", ".NET MAUI", "Vanilla JS", "CSS", "GSAP"],
  },
  {
    group: "Data & Tools",
    items: ["MySQL / MariaDB", "SQLite", "OAuth", "CI/CD", "Git", "TSql"],
  },
];

/** @type {{org:string, role:string, from:string, to:string, summary:string, tech?:string[]}[]} */
export const experience = [
  {
    org: "Self-taught",
    role: "Hobbyist",
    from: "2014",
    to: "2024",
    summary: "From Scratch and Minecraft extensions to graphics and systems programming.",
    tech: ["Scratch", "Java", "C", "C++", "Win32"],
  },
  {
    org: "4SELLERS",
    role: "IT Specialist - Application Development",
    from: "2024",
    to: "Present",
    summary: "Apprenticeship as Fachinformatiker. ERP and web software, end to end.",
    tech: ["C#", ".NET", "SQL"],
  },
  {
    org: "ModernV",
    role: "Developer",
    from: "2025",
    to: "2026",
    summary: "Real-time tools for a GTA roleplay server, NOOSE included.",
    tech: ["Lua", "JavaScript", "HTML/CSS", "C#", ".NET", "Blazor", "MySQL"],
  },
  {
    org: "ModernV",
    role: "Lead Developer",
    from: "2026",
    to: "Sep 2026",
    summary: "Technical direction, reviews and architecture, from gameplay to database.",
    tech: ["Lua", "JavaScript", "HTML/CSS", "C#", ".NET", "Blazor", "MySQL"],
  },
  {
    org: "ModernV",
    role: "Deputy Project Lead",
    from: "Sep 2026",
    to: "Present",
    summary: "Second in charge of the whole project.",
  },
  {
    org: "Fiverr",
    role: "Freelance Developer",
    from: "2026",
    to: "Present",
    summary: "I take on everything I can build, from websites and apps to backends and FiveM scripts.",
    tech: ["C#", "C++", "JavaScript", "Lua", "SQL", ".NET", "Blazor", "MAUI", "FiveM"],
  },
];

/** @type {{label:string, href:string, handle:string}[]} */
export const socials = [
  { label: "GitHub", href: "https://github.com/Tr1sma", handle: "@Tr1sma" },
  {
    label: "Fiverr",
    href: "https://de.fiverr.com/tristan_sowieja",
    handle: "@tristan_sowieja",
  },
  {
    label: "Discord",
    href: "https://discord.com/users/883419902843699250",
    handle: "@Tristan",
  },
];

export default { profile, about, disciplines, projects, skills, experience, socials };
