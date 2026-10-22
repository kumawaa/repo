import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The react plugin is what compiles JSX. Without it, the browser would
// choke on the first `<div>` it sees inside a .jsx file.
// export default defineConfig({
//   plugins: [react()],
// });
export default {
  base: 'kumawaa.github.io',
}