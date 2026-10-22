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
  name: 'YOUR NAME',                 // shown in the top bar
  tagline: 'PLACEHOLDER — one line about what you do.',
  body: [
    'PLACEHOLDER — a sentence or two that shows when someone clicks the centre node.',
    'Type `help` to see every command, or click any node in the graph.',
  ],
};


export const CONTENT = {

  about: {
    label: 'about',
    description: 'who I am',
    body: [
      'PLACEHOLDER — first paragraph. Who you are, what you study or build.',
      'PLACEHOLDER — second paragraph. What you care about, what you are looking for.',
    ],
  },

  interests: {
    label: 'interests',
    description: 'what I spend time on',
    body: [
      'PLACEHOLDER — a line framing the list below.',
    ],
    list: [
      'PLACEHOLDER — interest one',
      'PLACEHOLDER — interest two',
      'PLACEHOLDER — interest three',
      'PLACEHOLDER — interest four',
    ],
  },

  experience: {
    label: 'experience',
    description: 'where I have worked',
    entries: [
      {
        role:   'PLACEHOLDER — Job Title',
        org:    'PLACEHOLDER — Company',
        period: '2025 — present',
        detail: 'PLACEHOLDER — one or two lines on what you did and what came of it.',
      },
      {
        role:   'PLACEHOLDER — Earlier Title',
        org:    'PLACEHOLDER — Earlier Company',
        period: '2024 — 2025',
        detail: 'PLACEHOLDER — one or two lines.',
      },
    ],
  },

  projects: {
    label: 'projects',
    description: 'things I have built',
    // Each entry becomes a NODE in the graph AND a path command:
    //   projects/graph-explorer
    entries: [
      {
        id:    'graph-explorer',
        name:  'PLACEHOLDER — Graph Explorer',
        blurb: 'PLACEHOLDER — one line on what it is and what you used.',
        url:   'https://example.com',
      },
      {
        id:    'project-two',
        name:  'PLACEHOLDER — Second Project',
        blurb: 'PLACEHOLDER — one line.',
        url:   'https://example.com',
      },
      {
        id:    'project-three',
        name:  'PLACEHOLDER — Third Project',
        blurb: 'PLACEHOLDER — one line.',
        url:   null,          // no link yet -- the shell handles this
      },
    ],
  },

  contact: {
    label: 'contact',
    description: 'how to reach me',
    body: [
      'PLACEHOLDER — a line inviting people to get in touch.',
    ],
    links: [
      { label: 'email',    url: 'mailto:you@example.com' },
      { label: 'github',   url: 'https://github.com/' },
      { label: 'linkedin', url: 'https://linkedin.com/in/' },
    ],
  },

};

// The sections that get a node, a command and a panel, in graph order.
export const SECTIONS = ['about', 'interests', 'experience', 'projects', 'contact'];
