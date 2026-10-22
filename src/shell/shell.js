import { PROFILE, CONTENT, SECTIONS } from '../content.js';
import { NODES } from '../graph-data.js';
import { parseCommand } from './tokenize.js';

/* ============================================================
   STAGES 3 & 4: the command table and the dispatcher.

   createShell() takes an `api` of things the shell is allowed to
   do to the app -- log a line, open a panel, change the theme --
   and hands back { run, candidates }.

   Why a factory instead of a plain module? Because in React the
   "change the app" functions are state setters that only exist
   inside a component. Passing them in keeps every command a pure
   function of its api, and keeps this file free of React.
   ============================================================ */

export function createShell(api) {

  const COMMANDS = {

    [PROFILE.id]: {
      description: 'the short version',
      run: () => api.open(PROFILE.id),
    },

    ...Object.fromEntries(SECTIONS.map(key => [key, {
      description: CONTENT[key].description,
      run: () => api.open(key),
    }])),

    return: {
      description: 'leave the open node (same as Escape)',
      run() {
        if (api.close()) api.log('returned');
        else api.logError('nothing open');
      },
    },

    ls: {
      description: 'list every node in the graph',
      run() {
        for (const node of NODES) {
          api.log(`  ${node.id.padEnd(20)} ${node.kind}`);
        }
      },
    },

    theme: {
      usage: 'theme [day|night]',
      description: 'switch colours (omit the argument to toggle)',
      run(args) {
        const want = args[0] ?? (api.getTheme() === 'night' ? 'day' : 'night');
        if (want !== 'day' && want !== 'night') {
          return api.logError('usage: theme [day|night]');
        }
        api.setTheme(want);
        api.log(`theme: ${want}`);
      },
    },

    help: {
      description: 'list every command',
      run() {
        for (const [name, cmd] of Object.entries(COMMANDS)) {
          api.log(`  ${(cmd.usage ?? name).padEnd(20)} ${cmd.description}`);
        }
        api.log(`  ${'projects/<id>'.padEnd(20)} open a project link in a new tab`);
        api.log(`  ${'(click a node)'.padEnd(20)} same as typing its command`);
      },
    },

    clear: {
      description: 'clear this log',
      run: () => api.clearLog(),
    },

  };


  /* ---- dispatch ----
     One entry point. The terminal calls it with typed text; the graph
     calls it with node.command. Neither knows about the other. */

  function run(raw) {
    api.echo(`> ${raw}`);

    let parsed;
    try {
      parsed = parseCommand(raw);
    } catch (err) {
      return api.logError(err.message);
    }

    if (parsed === null) return;   // blank line

    const { name, args } = parsed;

    // Paths (projects/<id>) are routed before the table is consulted.
    if (name.includes('/')) return openPath(name);

    const command = COMMANDS[name];
    if (!command) {
      return api.logError(`unknown command: ${name}  (try 'help')`);
    }

    if (command.minArgs && args.length < command.minArgs) {
      return api.logError(`usage: ${command.usage}`);
    }

    command.run(args);
  }

  function openPath(path) {
    const [section, child, ...rest] = path.split('/');

    if (section !== 'projects' || rest.length > 0) {
      return api.logError(`no such path: ${path}  (try 'projects/<id>')`);
    }
    if (!child) {
      return api.logError("which project? try 'projects' to list them");
    }

    const project = CONTENT.projects.entries.find(p => p.id === child);
    if (!project) {
      return api.logError(`no such project: ${child}  (try 'projects')`);
    }
    if (!project.url) {
      return api.logError(`${project.id} has no link yet`);
    }

    api.focus(project.id);
    api.log(`opening ${project.id} in a new tab`);
    window.open(project.url, '_blank', 'noopener');
  }


  /* ---- Tab completion ----
     Candidates come straight from the command table plus the project
     paths, so a new section in content.js becomes completable with no
     completion code touched. */

  function candidates(prefix) {
    const names = Object.keys(COMMANDS);
    const paths = CONTENT.projects.entries.map(p => `projects/${p.id}`);
    return [...names, ...paths].filter(name => name.startsWith(prefix));
  }

  return { run, candidates };
}


/* Trim the prefix one character at a time until every candidate starts
   with it. Whatever survives is the longest string they all share. */
export function commonPrefix(list) {
  let prefix = list[0] ?? '';
  for (const item of list) {
    while (!item.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}
