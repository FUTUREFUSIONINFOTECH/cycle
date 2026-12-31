
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  const rootDir = process.cwd();

  return {
    // Default to root path '/' for AI Studio hosting; override with VITE_BASE_PATH (e.g. '/cycle/') for subpath deploys.
    base: process.env.VITE_BASE_PATH || '/',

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
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // Preserve AI Studio HMR configuration.
      hmr: process.env.DISABLE_HMR !== 'true',

      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : {},
    },
  };
});