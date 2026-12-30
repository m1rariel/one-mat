const prefix = 'one-mat-' + self.registration.scope + '-'
const current = prefix + '1.0.0'
const files = [
  './', 'index.html', 'manifest.webmanifest', 'style.css', 'app.js', 'board.js', 'engine.js',
  'art.js', 'latin.woff2', 'cyrillic.woff2', 'fox.webp', 'penguin.webp', 'valley.webp',
  'sunset.webp', 'polar.webp', 'wide.webp', 'icon-192.png', 'icon-512.png', 'apple.png'
]
self.addEventListener('install', event => {
  event.waitUntil(caches.open(current).then(cache =>
    cache.addAll(files.map(file => new Request(file, { cache:'reload' })))))
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== current) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  event.respondWith((async () => {
    const cache = await caches.open(current)
    return await cache.match(request, {ignoreSearch:true}) || fetch(request)
  })())
})
