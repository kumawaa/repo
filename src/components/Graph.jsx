import { useEffect, useRef } from 'react';
import {
  forceSimulation, forceLink, forceManyBody, forceCollide, forceX, forceY,
} from 'd3-force';
import { drag } from 'd3-drag';
import { select } from 'd3-selection';

import { NODES, LINKS } from '../graph-data.js';
import {
  NODE_RADIUS, HIT_SLOP, CLICK_TOL, MARGIN,
  PANEL_WIDTH, PANEL_MAX_FRACTION, PANEL_GUTTER,
} from '../constants.js';

/* ============================================================
   The one component React does NOT make nicer.

   d3 owns this canvas: it mutates node positions ~60 times a
   second and paints imperatively. React must be told to keep its
   hands off, which is what useRef is for -- a ref is a mutable box
   whose contents changing does NOT trigger a re-render.

   So the whole simulation lives inside one useEffect with an empty
   dependency array (= run once on mount, clean up on unmount), and
   the props are mirrored into a ref so the d3 callbacks, which are
   registered only once, can read current values instead of the ones
   captured on first render. That stale-closure trap is the single
   most common bug when wrapping an imperative library in React.
   ============================================================ */

export default function Graph({ activeId, panelOpen, theme, onNodeCommand, children }) {
  const wrapRef   = useRef(null);
  const canvasRef = useRef(null);
  const apiRef    = useRef(null);   // handles the effects below call into

  // Mirror the latest props. Runs after every render, no dependency array.
  const latest = useRef({ activeId, panelOpen, onNodeCommand });
  useEffect(() => {
    latest.current = { activeId, panelOpen, onNodeCommand };
  });

  useEffect(() => {
    const wrap   = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');

    let palette  = null;
    let viewport = { right: 0, cx: 0, cy: 0 };
    let dragOrigin = null;

    const size = () => {
      const dpr = window.devicePixelRatio || 1;
      return { w: canvas.width / dpr, h: canvas.height / dpr };
    };

    /* ---- forces ---- */

    // Pulls the focused node to the middle of whatever is still visible.
    // A force rather than a camera, so neighbours follow along the links,
    // everything stays on screen, and releasing focus lets it drift back.
    function focusForce(alpha) {
      const id = latest.current.activeId;
      if (!id) return;
      const node = NODES.find(n => n.id === id);
      if (!node) return;
      node.vx += (viewport.cx - node.x) * 0.14 * alpha;
      node.vy += (viewport.cy - node.y) * 0.14 * alpha;
    }

    const sim = forceSimulation(NODES)
      // Project children sit closer to their parent than sections do to
      // the root, which stops the three of them bunching into a knot.
      .force('link', forceLink(LINKS)
        .id(d => d.id)
        .distance(l => (l.target.kind === 'project' ? 58 : 105))
        .strength(l => (l.target.kind === 'project' ? 0.9 : 0.45)))
      .force('charge', forceManyBody()
        .strength(d => (d.kind === 'project' ? -220 : -170))
        .distanceMax(340))
      // Sized to the label, not the dot, so text doesn't collide.
      .force('collide', forceCollide(d => NODE_RADIUS[d.kind] + 22))
      // Targets start at 0 and are set by updateViewport(). forceX caches
      // its target at initialise time, so it must be re-set on resize.
      .force('x', forceX(0).strength(0.06))
      .force('y', forceY(0).strength(0.06))
      .force('focus', focusForce)
      .on('tick', () => { clampNodes(); draw(); });

    /* Hard boundary. Forces can only suggest; this guarantees. Zeroing
       velocity on contact matters -- without it nodes press against the
       wall and jitter, as the force pushes and the clamp cancels. */
    function clampNodes() {
      const { w, h } = size();
      if (w === 0 || h === 0) return;

      for (const node of NODES) {
        const pad  = NODE_RADIUS[node.kind] + MARGIN;
        const maxX = Math.max(pad, viewport.right - pad);
        const maxY = Math.max(pad, h - pad);

        if (node.x < pad)  { node.x = pad;  node.vx = 0; }
        if (node.x > maxX) { node.x = maxX; node.vx = 0; }
        if (node.y < pad)  { node.y = pad;  node.vy = 0; }
        if (node.y > maxY) { node.y = maxY; node.vy = 0; }
      }
    }

    /* The graph's share of the canvas. Shrinks to the strip left of the
       panel while one is open, so the layout slides out from behind it
       rather than hiding. A centred panel used to sit exactly on top of
       the focused node, which made the highlight invisible. */
    function updateViewport() {
      const { w, h } = size();
      let right = w;

      if (latest.current.panelOpen) {
        const panelW = Math.min(PANEL_WIDTH, w * PANEL_MAX_FRACTION);
        right = Math.max(150, w - panelW - PANEL_GUTTER - 16);
      }

      viewport = { right, cx: right / 2, cy: h / 2 };
      sim.force('x').x(viewport.cx);
      sim.force('y').y(viewport.cy);
      sim.alpha(0.5).restart();
    }

    /* Canvas can't use CSS variables, so pull the same values out once per
       theme change. Reading them inside draw() would force a style
       recalculation 60 times a second. */
    function applyPalette() {
      const cs = getComputedStyle(document.body);
      const read = name => cs.getPropertyValue(name).trim();

      palette = {
        node:   read('--node-fill'),
        active: read('--node-active'),
        dim:    read('--node-dim'),
        root:   read('--node-root'),
        link:   read('--link-stroke'),
        label:  read('--label'),
      };
      draw();
    }

    function resize() {
      const rect = wrap.getBoundingClientRect();
      const dpr  = window.devicePixelRatio || 1;

      // Assigning width/height RESETS the context: transform, colours,
      // font. So setTransform must come after.
      canvas.width  = Math.round(rect.width  * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      updateViewport();
      clampNodes();
      draw();
    }

    /* ---- painting ---- */

    function draw() {
      if (!palette) return;

      const { w, h } = size();
      const activeNow = latest.current.activeId;
      ctx.clearRect(0, 0, w, h);

      // All links share a style, so one path and one stroke() covers them.
      // moveTo() lifts the pen, so the lines don't join up.
      ctx.strokeStyle = palette.link;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const link of LINKS) {
        ctx.moveTo(link.source.x, link.source.y);
        ctx.lineTo(link.target.x, link.target.y);
      }
      ctx.stroke();

      ctx.font = '11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      for (const node of NODES) {
        const isActive = node.id === activeNow;
        const dimmed   = Boolean(activeNow) && !isActive;
        // The entered node grows as well as changing colour -- two signals
        // are far easier to spot than a hue shift alone.
        const r = NODE_RADIUS[node.kind] + (isActive ? 4 : 0);

        // Each circle needs its own beginPath(): arc() doesn't lift the
        // pen, so two arcs in one path get joined by a stray line.
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = dimmed   ? palette.dim
                      : isActive ? palette.active
                      : node.kind === 'root' ? palette.root
                      : palette.node;
        ctx.fill();

        if (isActive) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, r + 6, 0, Math.PI * 2);
          ctx.strokeStyle = palette.active;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.fillStyle = dimmed   ? palette.dim
                      : isActive ? palette.active
                      : palette.label;
        ctx.fillText(node.label, node.x, node.y + r + 5);
      }
    }

    /* ---- pointer ----
       No camera, so pointer coordinates ARE graph coordinates.
       d3-drag owns mousedown, so a click is detected as "a drag that
       barely moved" rather than with a separate click listener. */

    function findNodeAt(x, y) {
      // Backwards: later nodes are painted on top, so they win overlaps.
      for (let i = NODES.length - 1; i >= 0; i--) {
        const node = NODES[i];
        const reach = NODE_RADIUS[node.kind] + HIT_SLOP;
        if (Math.hypot(node.x - x, node.y - y) <= reach) return node;
      }
      return undefined;
    }

    const dragBehaviour = drag()
      .subject(event => findNodeAt(event.x, event.y))
      .on('start', (event) => {
        if (!event.active) sim.alphaTarget(0.3).restart();
        dragOrigin = { x: event.x, y: event.y };
        // fx/fy pin a node where you put it; null hands it back to physics.
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      })
      .on('drag', (event) => {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
      })
      .on('end', (event) => {
        if (!event.active) sim.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;

        const moved = Math.hypot(event.x - dragOrigin.x, event.y - dragOrigin.y);
        if (moved < CLICK_TOL) {
          // Barely moved: a click. Same path as typing the command.
          latest.current.onNodeCommand(event.subject.command);
        }
      });

    select(canvas).call(dragBehaviour);

    const onMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      const hit = findNodeAt(event.clientX - rect.left, event.clientY - rect.top);
      canvas.style.cursor = hit ? 'pointer' : 'default';
    };
    canvas.addEventListener('mousemove', onMove);

    const observer = new ResizeObserver(resize);
    observer.observe(wrap);

    applyPalette();
    resize();

    apiRef.current = {
      applyPalette,
      updateViewport,
      reheat: () => sim.alpha(0.5).restart(),
    };

    /* Cleanup. Not optional: StrictMode deliberately mounts, unmounts and
       remounts every component in development to surface exactly this
       kind of leak. Without sim.stop() you would end up with two
       simulations fighting over the same nodes. */
    return () => {
      observer.disconnect();
      canvas.removeEventListener('mousemove', onMove);
      select(canvas).on('.drag', null);
      sim.stop();
      apiRef.current = null;
    };
  }, []);   // <- empty deps: set up once, tear down once

  // Props change -> poke the imperative world. These are the only bridges.
  useEffect(() => { apiRef.current?.applyPalette(); }, [theme]);
  useEffect(() => { apiRef.current?.updateViewport(); }, [panelOpen]);
  useEffect(() => { apiRef.current?.reheat(); }, [activeId]);

  return (
    <section className="graph-view" ref={wrapRef}>
      <canvas className="graph-canvas" ref={canvasRef} />
      {children}
    </section>
  );
}
