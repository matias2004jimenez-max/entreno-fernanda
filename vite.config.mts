import { defineConfig, type Plugin } from 'vite';
import { readdirSync } from 'node:fs';

// Genera dist/sw.js con la lista de todos los archivos del build, para que la app
// funcione sin señal (en el gimnasio) desde la primera visita.
function serviceWorker(): Plugin {
  return {
    name: 'sw-precache',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = [...Object.keys(bundle), ...readdirSync('public')].filter((f) => f !== 'sw.js');
      const version = Object.keys(bundle).sort().join('|');
      let h = 0; for (const c of version) h = (h * 31 + c.charCodeAt(0)) | 0;
      const source = `// Generado en el build.
const CACHE = 'entreno-${(h >>> 0).toString(36)}';
const FILES = ${JSON.stringify(['./', ...files.map((f) => './' + f)])};
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req).catch(() => caches.match('./index.html'))); return; }
  e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })));
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './', // rutas relativas: funciona en GitHub Pages (usuario.github.io/repo/) o en cualquier hosting
  plugins: [serviceWorker()],
  define: { __BUILD__: JSON.stringify(new Date().toLocaleString('es-CL', { timeZone: 'America/Santiago', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) },
  build: { target: 'es2020', assetsInlineLimit: 0 },
  server: { host: true },
});
