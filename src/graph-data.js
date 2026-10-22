import { PROFILE, CONTENT, SECTIONS } from './content.js';

/* Nodes and links are DERIVED from content.js, not written by hand --
   adding a project there adds a node, a link, a path command and a Tab
   completion, with no code change anywhere.

   These arrays are module-level and MUTATED BY d3 in place:
     - every node gains  x, y, vx, vy
     - every link's .source / .target become node objects, replacing the
       id strings below
   That is why they live outside React. Putting them in state would mean
   React re-rendering 60 times a second for no reason. */

export const NODES = [
  { id: PROFILE.id, label: PROFILE.name, kind: 'root', command: PROFILE.id },
];

export const LINKS = [];

for (const id of SECTIONS) {
  NODES.push({ id, label: id, kind: 'section', command: id });
  LINKS.push({ source: PROFILE.id, target: id });
}

for (const project of CONTENT.projects.entries) {
  NODES.push({
    id: project.id,
    label: project.id,
    kind: 'project',
    command: `projects/${project.id}`,
  });
  LINKS.push({ source: 'projects', target: project.id });
}
