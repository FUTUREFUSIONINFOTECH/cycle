
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  const rootDir = process.cwd();

  return {
    // GitHub Pages repository path: /cycle/
    // Local development uses Vite's normal root path.
    base: process.env.VITE_BASE_PATH || (
      process.env.NODE_ENV === 'production'
        ? '/cycle/'
        : '/'
    ),

    plugins: [
      react(),
      tailwindcss(),

      // Copy unbundled source assets into dist.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',

        closeBundle() {
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(
            rootDir,
            'src/assets'
          );
          const distAssets = path.resolve(
            distDir,
            'src/assets'
          );

          if (
            fs.existsSync(distDir) &&
            fs.existsSync(srcAssets)
          ) {
            fs.cpSync(srcAssets, distAssets, {
              recursive: true,
              force: true,
            });

            console.log(
              'Successfully copied src/assets to dist/src/assets'
            );
          }
        },
      },
    ],

    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      emptyOutDir: true,
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: 2000,
    },

    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'lucide-react',
      ],
    },

    resolve: {
      dedupe: ['react', 'react-dom'],

      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },

    server: {
      // Preserve AI Studio HMR configuration.
      hmr: process.env.DISABLE_HMR !== 'true',

      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : {},
    },
  };
});