/* ============================================================
   CONTENT  --  all placeholder text lives here

   This file is the ONLY place you need to edit to make the site
   yours. Swap the strings; keep the SHAPE the same, because the
   components read these exact property names.

   Rules that matter:
     - every `id` must be unique across the whole graph, and must
       not contain spaces or a "/" (they become node ids and
       command paths)
     - projects[].url opens in a new tab; leave it null and the
       shell will say the project has no link yet
   ============================================================ */

export const PROFILE = {
  id: 'me',                          // the centre node + the `me` command
  name: 'Kuma Ho',                 // shown in the top bar
  tagline: 'Trolling around like an idiot.',
  body: [
    'Aspiring student who likes to code and solve my problems.',
    'I vibecoded this website and learnt nothing.',
    'Currently trying to automate gameplay. Might do machine learning on pokemon soon',
  ],
};


export const CONTENT = {

  about: {
    label: 'about',
    description: 'who I am',
    body: [
      'My name\'s Kuma. I like to see things I built work. ',
    ],
  },

  interests: {
    label: 'interests',
    description: 'what I spend time on',
    body: [
      '',
    ],
    list: [
      'Sports — volleyball, soccer',
      'Games — pokemon battles, sudoku',
    ],
  },

  experience: {
    label: 'experience',
    description: 'where I have worked',
    entries: [
      {
        role:   'Assistant Engineer',
        org:    'Otis',
        period: '2025 — 2026',
        detail: 'Worked with Customers, ServiceTeam, SupplyChain, Sales',
      },
      {
        role:   'Mechanical Engineering Intern',
        org:    'Guangzhou Institute of Industrial Intelligence',
        period: '2023',
        detail: 'Developed 3D models for USV',
      },
    ],
  },

  projects: {
    label: 'projects',
    description: 'Things I have built',
    // Each entry becomes a NODE in the graph AND a path command:
    //   projects/graph-explorer
    entries: [
      {
        id:    'p&d',
        name:  'P&D solver',
        blurb: 'Automated some gameplay',
        url:   'https://github.com/kumawaa/P-D_auto',
      },
      {
        id:    'graph-explorer',
        name:  'This website',
        blurb: 'Vibecoded this',
        url:   'https://github.com/kumawaa/repo',
      },
      {
        id:    'previous-projects',
        name:  'Previous Projects',
        blurb: 'Contains robot arm, delivery robot etc. Have a look!',
        url:   'https://sites.google.com/berkeley.edu/kumas-portfolio',          // no link yet -- the shell handles this
      },
    ],
  },

  contact: {
    label: 'contact',
    description: 'how to reach me',
    body: [
      'Let\'s get in touch!',
    ],
    links: [
      { label: 'email',    url: 'mailto:kuma1002@berkeley.edu' },
      { label: 'github',   url: 'https://github.com/kumawaa' },
      { label: 'linkedin', url: 'https://www.linkedin.com/in/hcw-waaa/' },
    ],
  },

};

// The sections that get a node, a command and a panel, in graph order.
export const SECTIONS = ['about', 'interests', 'experience', 'projects', 'contact'];
