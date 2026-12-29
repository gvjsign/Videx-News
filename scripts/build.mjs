import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import { injectManifest } from 'workbox-build';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const buildDir = path.join(rootDir, 'build');
const assetsDir = path.join(distDir, 'assets');
const publicDir = path.join(rootDir, 'public');

function loadEnvVars() {
  const env = {};
  const envFiles = ['.env', '.env.local', '.env.production', '.env.production.local'];
  for (const file of envFiles) {
    const filePath = path.join(rootDir, file);
    if (!fs.existsSync(filePath)) continue;
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key.startsWith('VITE_') && key !== 'VITE_GEMINI_API_KEY') {
        env[key] = val;
      }
    }
  }
  for (const [key, val] of Object.entries(process.env)) {
    if (key.startsWith('VITE_') && key !== 'VITE_GEMINI_API_KEY' && val !== undefined) {
      env[key] = val;
    }
  }
  return {
    ...env,
    MODE: 'production',
    BASE_URL: '/',
    PROD: true,
    DEV: false,
    SSR: false,
  };
}

function contentHash(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
}

async function buildCss() {
  const cssPath = path.join(rootDir, 'src', 'index.css');
  const rawCss = fs.readFileSync(cssPath, 'utf8');
  const postcssResult = await postcss([tailwindcss(), autoprefixer()]).process(rawCss, {
    from: cssPath,
  });
  const minified = await esbuild.transform(postcssResult.css, {
    loader: 'css',
    minify: true,
  });
  const hash = contentHash(minified.code);
  const fileName = `index-${hash}.css`;
  fs.writeFileSync(path.join(assetsDir, fileName), minified.code, 'utf8');
  return `/assets/${fileName}`;
}

async function buildClient(clientEnv) {
  const virtualPwaCode = `
export function registerSW(options = {}) {
  const {
    immediate = true,
    onNeedRefresh,
    onOfflineReady,
    onRegistered,
    onRegisteredSW,
    onRegisterError,
  } = options;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return async () => {};
  }
  const swUrl = '/sw.js';
  const register = () => {
    navigator.serviceWorker.register(swUrl, { scope: '/' }).then((registration) => {
      if (onRegisteredSW) onRegisteredSW(swUrl, registration);
      else if (onRegistered) onRegistered(registration);
      if (registration.waiting && onNeedRefresh) onNeedRefresh();
      registration.addEventListener('updatefound', () => {
        const installing = registration.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          if (installing.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              if (onNeedRefresh) onNeedRefresh();
            } else if (onOfflineReady) {
              onOfflineReady();
            }
          }
        });
      });
    }).catch((err) => {
      if (onRegisterError) onRegisterError(err);
    });
  };
  if (immediate || document.readyState === 'complete') {
    register();
  } else {
    window.addEventListener('load', register, { once: true });
  }
  return async (reloadPage = true) => {
    const reg = await navigator.serviceWorker.getRegistration('/');
    if (reg && reg.waiting) {
      reg.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
    if (reloadPage) window.location.reload();
  };
}
`;

  const clientPlugin = {
    name: 'videx-client-build',
    setup(build) {
      build.onResolve({ filter: /^virtual:pwa-register$/ }, () => ({
        path: 'virtual:pwa-register',
        namespace: 'virtual-pwa',
      }));
      build.onLoad({ filter: /.*/, namespace: 'virtual-pwa' }, () => ({
        contents: virtualPwaCode,
        loader: 'js',
      }));
      build.onResolve({ filter: /^@\// }, (args) => {
        const target = path.resolve(rootDir, 'src', args.path.slice(2));
        for (const ext of ['', '.ts', '.tsx', '.js', '.jsx', '.json']) {
          const candidate = target + ext;
          if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
            return { path: candidate };
          }
        }
        return null;
      });
      build.onLoad({ filter: /\.css$/ }, () => ({
        contents: '',
        loader: 'js',
      }));
    },
  };

  const result = await esbuild.build({
    entryPoints: { index: path.join(rootDir, 'src', 'main.tsx') },
    bundle: true,
    format: 'esm',
    splitting: true,
    minify: true,
    metafile: true,
    platform: 'browser',
    target: ['es2020'],
    jsx: 'automatic',
    outdir: distDir,
    entryNames: 'assets/[name]-[hash]',
    chunkNames: 'assets/[name]-[hash]',
    mainFields: ['browser', 'module', 'main'],
    define: {
      'process.env.NODE_ENV': '"production"',
      'import.meta.env': JSON.stringify(clientEnv),
      'import.meta.env.PROD': 'true',
      'import.meta.env.DEV': 'false',
      'import.meta.env.SSR': 'false',
      'import.meta.env.MODE': '"production"',
      'import.meta.env.BASE_URL': '"/"',
    },
    plugins: [clientPlugin],
    logLevel: 'warning',
  });

  const outputs = Object.keys(result.metafile.outputs);
  const entryOut = outputs.find((out) => /dist\/assets\/index-[^/]+\.js$/.test(out.replace(/\\/g, '/')));
  if (!entryOut) {
    throw new Error('Failed to locate built client entry script.');
  }
  const rel = '/' + path.relative(distDir, path.resolve(rootDir, entryOut)).replace(/\\/g, '/');
  return rel;
}

async function buildServer() {
  await esbuild.build({
    entryPoints: [path.join(rootDir, 'server.ts')],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'esm',
    outfile: path.join(distDir, 'server.js'),
    packages: 'external',
    logLevel: 'warning',
  });
}

async function buildServiceWorker() {
  const swTempOut = path.join(distDir, 'sw.mjs');
  await esbuild.build({
    entryPoints: [path.join(rootDir, 'src', 'sw.ts')],
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    target: ['es2020'],
    outfile: swTempOut,
    define: {
      'process.env.NODE_ENV': '"production"',
    },
    logLevel: 'warning',
  });

  await injectManifest({
    swSrc: swTempOut,
    swDest: path.join(distDir, 'sw.js'),
    globDirectory: distDir,
    globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
    globIgnores: ['server.js', 'sw.mjs', 'sw.js', '**/*.map', 'src/assets/**'],
    maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
  });

  fs.rmSync(swTempOut, { force: true });
}

function writeManifest() {
  const manifest = {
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
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
  fs.writeFileSync(
    path.join(distDir, 'manifest.webmanifest'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8'
  );
}

async function main() {
  const t0 = Date.now();
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(assetsDir, { recursive: true });

  if (fs.existsSync(publicDir)) {
    fs.cpSync(publicDir, distDir, { recursive: true });
  }
  const srcImagesDir = path.join(rootDir, 'src', 'assets', 'images');
  if (fs.existsSync(srcImagesDir)) {
    const destImagesDir = path.join(distDir, 'src', 'assets', 'images');
    fs.mkdirSync(destImagesDir, { recursive: true });
    fs.cpSync(srcImagesDir, destImagesDir, { recursive: true });
  }
  writeManifest();

  const clientEnv = loadEnvVars();

  const [entryJsUrl, cssUrl] = await Promise.all([
    buildClient(clientEnv),
    buildCss(),
    buildServer(),
  ]);

  let html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  html = html.replace(
    /<script\s+type="module"\s+src="\/src\/main\.tsx"><\/script>/,
    `<script type="module" crossorigin src="${entryJsUrl}"></script>`
  );
  html = html.replace(
    /<\/head>/,
    `  <link rel="stylesheet" crossorigin href="${cssUrl}" />\n  </head>`
  );
  fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');

  await buildServiceWorker();

  fs.rmSync(buildDir, { recursive: true, force: true });
  fs.cpSync(distDir, buildDir, { recursive: true });

  console.log(`Built dist/ and build/ cleanly in ${((Date.now() - t0) / 1000).toFixed(2)}s`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
