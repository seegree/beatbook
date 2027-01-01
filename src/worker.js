// The build inserts a release identifier and the complete list of offline files.
const prefix = 'beatbook:' + self.registration.scope + ':'
const cacheName = prefix + RELEASE
const paths = FILES.map(file => new URL(file, self.registration.scope).href)
const home = new URL('./', self.registration.scope).href

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll(paths.map(url => new Request(url, {cache:'reload'})))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const obsolete = (await caches.keys()).filter(k => k.startsWith(prefix) && k !== cacheName)
    await Promise.all(obsolete.map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.search = url.hash = ''
  const key = url.href === home ? home + 'index.html' : url.href
  if (!paths.includes(key)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    const hit = await cache.match(key)
    if (hit) return hit
    const response = await fetch(key)
    if (response.ok && !response.redirected) await cache.put(key, response.clone())
    return response
  })())
})
