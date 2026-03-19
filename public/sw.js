const CACHE = 'boteco-quiz-v1';

const PRECACHE = [
  '/',
  '/assets/logo-botecoquiz.png',
  '/assets/backgrounds/splash_home.png',
  '/assets/backgrounds/bg_quiz.png',
  '/assets/backgrounds/bg_reveal.png',
  '/assets/backgrounds/bg_final.png',
  '/assets/sounds/musica-fundo.mp3',
  '/assets/sounds/click.mp3',
  '/assets/sounds/correct.mp3',
  '/assets/sounds/wrong.mp3',
  '/assets/sounds/tick.mp3',
  '/assets/sounds/reveal.mp3',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
