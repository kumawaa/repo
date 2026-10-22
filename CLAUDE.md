# Terminal Portfolio — Project Spec

> History: started as "Node Graph Explorer" (plain JS), repurposed into a
> portfolio 2026-09-14, rewritten in **React + Vite** 2026-09-15. The plain-JS
> version was deleted, not archived. Style reference: haileycheng.com (loose).

## What this is
A single-page React portfolio with three stacked sections:
1. **Top bar** — day/night theme toggle plus the title. No Back button.
2. **Graph view** — a d3-force graph of the portfolio's sections. Clicking a
   node runs that node's command. The content panel overlays this area.
3. **Terminal** — a command line. **Status lines and errors ONLY.** Section
   prose never prints here; it goes in the panel.

## Running it
```
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle into dist/
```
Requires Node (18+). There is no way to open `index.html` directly any more —
JSX needs Vite to compile it.

## Architecture
`createShell(api)` in `src/shell/shell.js` builds the single command registry.
The terminal looks entries up by typed name; the graph looks them up via
`node.command`. Both funnel into `runCommand` in `App.jsx`. `help` describes
itself by iterating the table, and Tab completion draws its candidates from the
same place — so adding a section means adding one entry and editing no control
flow.

The interpreter is a four-stage pipeline, unchanged by the React move because it
contains no UI:
1. `tokenize()` — raw string → tokens. Character-at-a-time state machine,
   single + double quotes. `quoteChar` is `null` or the opening quote.
2. `parseCommand()` — tokens → `{ name, args }`, or `null` for a blank line.
3. dispatch — `shell.run()` routes paths, then looks up the table.
4. execute — the entry's `run(args)`.

Errors belong to the layer that can detect them: unterminated quote →
tokenizer (throws, caught in `run`); unknown command → dispatch; bad path →
`openPath`.

### State ownership
`App.jsx` owns **all** state: `theme`, `openKey`, `activeId`, `collapsed`,
`lines`. Children take props and send callbacks up. No component holds a copy of
anything another component needs.

## Files
- `src/content.js` — **all placeholder text.** The only file to edit to make the
  site yours. `PROFILE` + `CONTENT` + `SECTIONS`. Shape matters; strings don't.
- `src/graph-data.js` — derives `NODES`/`LINKS` from content. Module-level and
  mutated by d3 in place, deliberately outside React.
- `src/constants.js` — shared numbers. Panel width lives here, not only in CSS,
  because Graph needs it to compute its remaining space.
- `src/shell/` — `tokenize.js` (stages 1–2), `shell.js` (stages 3–4).
- `src/components/` — `TopBar`, `Graph`, `Panel`, `Terminal`.
- `src/hooks/useTheme.js` — theme state, `<body>` class, localStorage.
- `src/index.css` — colours as CSS custom properties per theme class.

## Commands
`me`, `about`, `interests`, `experience`, `projects`, `contact` — open the panel.
`return` — leave the open node (same as Escape). `ls` — list nodes.
`theme [day|night]` — swap palette, persisted to localStorage.
`help`, `clear`. Plus paths: `projects/<id>` opens that project in a new tab.
**Tab** completes the first word. There is no `view` command.

## React-specific traps in this codebase
- **`Graph.jsx` is the one place React doesn't help.** d3 owns the canvas and
  mutates node positions 60×/sec. The whole simulation lives in one `useEffect`
  with `[]` deps; props are mirrored into a `latest` ref because d3 callbacks
  are registered once and would otherwise capture first-render values. That
  stale-closure trap is the main hazard when wrapping imperative libraries.
- **Cleanup is mandatory.** StrictMode mounts → unmounts → remounts in dev.
  Without `sim.stop()` you get two simulations fighting over the same nodes.
- **The `<body>` theme class is applied eagerly**, in `useTheme`'s setter and in
  `initTheme()` before render — *not* in an effect. Child effects run before
  parent effects, so an effect in App would set the class after Graph had
  already read the old palette via `getComputedStyle`.
- `graph-data.js` arrays are **not** React state on purpose. Putting positions
  in state would re-render at 60fps for no visible benefit.

## Canvas gotchas (still true)
- Canvas defaults `fillStyle`/`strokeStyle` to **black**. Drawing code that
  "does nothing" is usually black on a dark background. Failures are silent.
- Assigning `canvas.width`/`height` **resets the entire context** (transform,
  colours, font), so `setTransform` must come after.
- **No camera, on purpose.** Focusing pulls a node to the centre with
  `focusForce` instead of panning. A camera fought the "everything stays on
  screen" requirement, and this keeps screen coords == simulation coords, so
  hit-testing needs no conversion.
- **Forces can't guarantee bounds.** `clampNodes()` runs after every tick and
  zeroes velocity on contact — without that, nodes jitter against the wall.
- `arc()` doesn't lift the pen: each circle needs its own `beginPath()`.
- The panel is anchored **right**; `viewport` tracks the leftover strip so the
  cluster slides out from behind it. A centred panel sat on top of the focused
  node, which made the highlight look broken.

## How I want to work with Claude Code (important)
I'm learning as I go. Please act as a **guide, not an autopilot**:
- Explain the approach first, in plain terms, before writing code.
- Prefer skeletons with `// TODO` comments over finished implementations.
- After I write code, review it and point out issues rather than rewriting it.
- If I ask "just show me the code" or "fill it out", that's fine — but default
  to teaching mode unless I say that.
- Explain shell commands and library options concretely before running them.

## Current status (2026-09-15)
React rewrite complete but **never run** — Node was not installed at the time of
writing. First job: install Node, `npm install`, `npm run dev`, fix whatever
breaks. Then replace the PLACEHOLDER strings in `src/content.js`.
