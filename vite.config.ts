import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// export default defineConfig({
//   plugins: [react()],
//   build: {
//     outDir: 'dist',
//     chunkSizeWarningLimit: 1500, // increases threshold to 1.5MB
//   },
// });

export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1500,
  },
});
