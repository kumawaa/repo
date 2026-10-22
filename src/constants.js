/* Shared numbers. The panel width lives here rather than only in CSS
   because the graph needs it too -- it shrinks its layout area to the
   strip left of the panel. One definition, two consumers. */

export const PANEL_WIDTH        = 560;   // px, the panel's maximum width
export const PANEL_MAX_FRACTION = 0.62;  // ...but never more than this much
export const PANEL_GUTTER       = 24;    // px between panel and canvas edge

export const NODE_RADIUS = { root: 13, section: 9, project: 6 };

export const HIT_SLOP  = 6;    // extra grab radius, so aim needn't be exact
export const CLICK_TOL = 4;    // px of drag still counted as a click
export const MARGIN    = 34;   // keep-out band at the canvas edge
