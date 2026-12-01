import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    // Read by scripts/inline-shell.mjs (route preloads), then deleted.
    manifest: true,
    rollupOptions: {
      output: {
        // Merge tiny chunks (single icons) into their users: fewer round
        // trips on phone networks.
        experimentalMinChunkSize: 8000,
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-query': ['@tanstack/react-query'],
          'vendor-motion': ['framer-motion'],
        },
      },
    },
  },
});
