// Offline support: keeps a copy of the app on the phone.
// When you change any file, bump CACHE (and APP_VERSION in js/version.js) so phones update.
const CACHE = 'grow-v1.0.0';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'js/app.js', 'js/core.js', 'js/db.js', 'js/data.js', 'js/util.js', 'js/icons.js', 'js/sheets.js', 'js/backup.js', 'js/version.js', 'js/quotes.js', 'js/quote-bank.js', 'js/topics.js',
  'js/screens/today.js', 'js/screens/workout.js', 'js/screens/food.js', 'js/screens/journal.js', 'js/screens/money.js',
  'js/screens/calendar.js', 'js/screens/goals.js', 'js/screens/progress.js', 'js/screens/photos.js',
  'js/screens/discipline.js', 'js/screens/settings.js', 'js/screens/speak.js',
];
// cache: 'reload' skips the browser's HTTP cache, so an update always stores the newest files.
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Only use this version's own copy, so files from two versions are never mixed.
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
