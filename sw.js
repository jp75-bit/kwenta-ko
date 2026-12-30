/* Keeps the starter page of Kwenta Ko on the phone, so it opens without internet. It never stores your records or requests to Google. */
const NAME = 'kk-start-1', FONTS = 'kk-fonts', SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(SHELL))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('kk-') && n !== NAME && n !== FONTS).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {                             // newest version first, the saved one when there is no answer in 4 seconds
    const net = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(NAME).then(s => s.put('./', c)); } return r; });
    e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]).catch(() => caches.match('./').then(r => r || net)));
  } else if (u.origin === location.origin) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.open(FONTS).then(c => c.match(e.request).then(r => r || fetch(e.request).then(x => { c.put(e.request, x.clone()); return x; }))));
});
