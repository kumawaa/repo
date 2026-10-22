import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App.jsx';
import { initTheme } from './hooks/useTheme.js';
import './index.css';

/* Set the <body> theme class BEFORE React's first paint. The canvas reads
   its colours from CSS custom properties, and child effects run before
   parent effects -- so doing this inside a component would let Graph read
   the palette before the class existed. */
initTheme();

/* StrictMode is development-only. It intentionally mounts, unmounts and
   remounts every component to expose effects that don't clean up after
   themselves -- which is exactly the risk when wrapping d3. It does
   nothing in a production build. */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
