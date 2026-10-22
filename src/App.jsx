import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import TopBar from './components/TopBar.jsx';
import Graph from './components/Graph.jsx';
import Panel from './components/Panel.jsx';
import Terminal from './components/Terminal.jsx';

import { useTheme } from './hooks/useTheme.js';
import { createShell } from './shell/shell.js';
import { PROFILE, CONTENT } from './content.js';

/* ============================================================
   App owns every piece of state. Children receive values as props
   and send changes back as callbacks -- data down, events up.

   Compare with the plain-JS version: there, `theme` lived in a
   module variable and applyTheme() had to remember six separate
   places to update. Here `theme` is one useState, and everything
   that displays it re-renders automatically. Nothing to keep in
   sync, so nothing that can fall out of sync.
   ============================================================ */

let lineId = 0;   // stable keys for the terminal log

export default function App() {
  const [theme, setTheme]   = useTheme();
  const [openKey, setOpen]  = useState(null);   // section showing in the panel
  const [activeId, setActive] = useState(null); // highlighted node
  const [collapsed, setCollapsed] = useState(true);
  const [lines, setLines]   = useState([]);

  /* The shell's callbacks are built once, so reading state directly
     inside them would capture the values from first render forever.
     This ref is the escape hatch: always the latest. */
  const latest = useRef({ openKey, activeId, theme });
  useEffect(() => { latest.current = { openKey, activeId, theme }; });

  const print = useCallback((text, kind) => {
    setLines(prev => [...prev, { id: ++lineId, text, kind }]);
  }, []);

  const closeAll = useCallback(() => {
    setOpen(null);
    setActive(null);
  }, []);

  /* useMemo so the shell isn't rebuilt on every keystroke. Its api is the
     complete list of things a command is allowed to do to the app. */
  const shell = useMemo(() => createShell({
    log:      text => print(text),
    logError: text => print(text, 'error'),
    echo:     text => print(text, 'echo'),
    clearLog: () => setLines([]),

    open: (key) => {
      setOpen(key);
      setActive(key);
      print(`opened ${key}`);
    },

    close: () => {
      const { openKey, activeId } = latest.current;
      if (openKey === null && activeId === null) return false;
      closeAll();
      return true;
    },

    focus: id => setActive(id),

    getTheme: () => latest.current.theme,
    setTheme,
  }), [print, setTheme, closeAll]);

  /* The single entry point both front ends funnel into: the terminal
     calls it with typed text, the graph with node.command. */
  const runCommand = useCallback((raw) => {
    setCollapsed(false);          // running anything reveals the log
    shell.run(raw);
  }, [shell]);

  // Greeting, once. The ref guard is for StrictMode, which deliberately
  // runs effects twice in development to surface missing cleanup.
  const greeted = useRef(false);
  useEffect(() => {
    if (greeted.current) return;
    greeted.current = true;
    print(`${PROFILE.name} — type 'help', or click a node.`);
  }, [print]);

  // Escape is the keyboard equivalent of the `return` command.
  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') closeAll(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [closeAll]);

  const title =
    openKey === null || openKey === PROFILE.id
      ? PROFILE.name
      : `${PROFILE.name} / ${CONTENT[openKey].label}`;

  return (
    <>
      <TopBar
        title={title}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'night' ? 'day' : 'night')}
      />

      {/* The panel is passed as a child so it lands inside .graph-view and
          can position itself against the canvas. `openKey && ...` is the
          usual React way to render something conditionally -- when openKey
          is null the expression is null, and React draws nothing. */}
      <Graph
        activeId={activeId}
        panelOpen={openKey !== null}
        theme={theme}
        onNodeCommand={runCommand}
      >
        {openKey && <Panel sectionKey={openKey} onClose={closeAll} />}
      </Graph>

      <Terminal
        lines={lines}
        collapsed={collapsed}
        onToggle={() => setCollapsed(c => !c)}
        onSubmit={runCommand}
        onPrint={print}
        candidates={shell.candidates}
      />
    </>
  );
}
