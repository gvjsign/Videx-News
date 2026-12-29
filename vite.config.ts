import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

import { VitePWA } from 'vite-plugin-pwa';

/**
 * Rewrites named imports from `lucide-react` directly to individual icon ESM files
 * during production builds so Rollup only transforms the ~256 icons actually used
 * instead of parsing all 1,439 icon modules from the barrel file.
 */
function lucideDirectImportPlugin(): Plugin {
  const iconMap = new Map<string, string>();
  let initialized = false;

  const initMap = () => {
    if (initialized) return;
    initialized = true;
    const barrelPath = path.resolve(__dirname, 'node_modules/lucide-react/dist/esm/lucide-react.js');
    if (!fs.existsSync(barrelPath)) return;
    const barrel = fs.readFileSync(barrelPath, 'utf8');
    const re = /export\s*\{([^}]+)\}\s*from\s*['"](\.\/icons\/[^'"]+)['"]/g;
    for (const m of barrel.matchAll(re)) {
      const target = `lucide-react/dist/esm/${m[2].slice(2)}`;
      for (const part of m[1].split(',')) {
        const asMatch = part.trim().match(/default\s+as\s+(\w+)/);
        if (asMatch) {
          iconMap.set(asMatch[1], target);
        }
      }
    }
  };

  return {
    name: 'lucide-direct-imports',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (!code.includes('lucide-react') || id.includes('node_modules')) return null;
      if (!/\.(tsx?|jsx?)$/.test(id.split('?')[0])) return null;
      initMap();
      if (iconMap.size === 0) return null;

      let changed = false;
      const transformed = code.replace(
        /import\s*\{([^}]+)\}\s*from\s*(['"])lucide-react\2\s*;?/g,
        (fullMatch, specifiers: string) => {
          const directImports: string[] = [];
          const fallbackSpecifiers: string[] = [];

          for (const rawPart of specifiers.split(',')) {
            const part = rawPart.trim();
            if (!part) continue;
            if (part.startsWith('type ')) {
              fallbackSpecifiers.push(part);
              continue;
            }
            const asMatch = part.match(/^(\w+)\s+as\s+(\w+)$/);
            const importedName = asMatch ? asMatch[1] : part;
            const localName = asMatch ? asMatch[2] : part;
            const target = iconMap.get(importedName);
            if (target) {
              directImports.push(`import ${localName} from '${target}';`);
            } else {
              fallbackSpecifiers.push(part);
            }
          }

          if (directImports.length === 0) return fullMatch;
          changed = true;
          if (fallbackSpecifiers.length > 0) {
            directImports.push(`import { ${fallbackSpecifiers.join(', ')} } from 'lucide-react';`);
          }
          return directImports.join('\n');
        }
      );

      return changed ? { code: transformed, map: null } : null;
    },
  };
}

export default defineConfig({
  plugins: [
    lucideDirectImportPlugin(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectManifest: {
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
      },
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
      manifest: {
        id: '/',
        name: 'Videx News',
        short_name: 'Videx',
        description: "India's First Citizen News Network",
        theme_color: '#000033',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      devOptions: {
        enabled: false,
        type: 'module'
      }
    })
  ],
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'lucide-react',
      'motion/react',
      'recharts',
      'd3',
      'qrcode.react',
      'jszip',
      'clsx',
      'tailwind-merge',
      'date-fns',
      'firebase/app',
      'firebase/auth',
      'firebase/firestore',
      'firebase/analytics',
      'workbox-window',
    ],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('/node_modules/react/') || id.includes('/node_modules/react-dom/') || id.includes('/node_modules/scheduler/')) {
              return 'vendor-react';
            }
            if (id.includes('/node_modules/firebase/')) {
              return 'vendor-firebase';
            }
            if (id.includes('/node_modules/lucide-react/')) {
              return 'vendor-lucide';
            }
            if (id.includes('/node_modules/recharts/') || id.includes('/node_modules/d3') || id.includes('/node_modules/victory-vendor/')) {
              return 'vendor-charts';
            }
            if (id.includes('/node_modules/motion/') || id.includes('/node_modules/framer-motion/')) {
              return 'vendor-motion';
            }
            if (id.includes('/node_modules/three/')) {
              return 'vendor-three';
            }
            if (id.includes('/node_modules/jszip/')) {
              return 'vendor-zip';
            }
          }
        }
      }
    }
  },
  server: {
    port: 3000,
    host: true
  },
  resolve: {
    dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
