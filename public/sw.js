// Service worker má tři úkoly:
//  1. přijmout hlasovku poslanou přes Sdílet (Android) a předat ji appce,
//  2. držet appku v mobilu, aby šla spustit i bez internetu,
//  3. přidat hlavičky, díky kterým Whisper využije víc jader procesoru.
const SHELL_CACHE = 'hlasovky-shell-v1'
const INBOX_CACHE = 'hlasovky-inbox' // stejný název je v src/services/CacheSharedInbox.ts
const SCOPE = new URL('./', self.location.href)

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return

  if (request.method === 'POST' && url.pathname === `${SCOPE.pathname}share`) {
    event.respondWith(receiveShare(request))
  } else if (request.method === 'GET') {
    const isHashedAsset = url.pathname.startsWith(`${SCOPE.pathname}assets/`)
    event.respondWith(isHashedAsset ? cacheFirst(request) : networkFirst(request))
  }
})

async function receiveShare(request) {
  const form = await request.formData()
  const files = form.getAll('audio').filter((entry) => entry instanceof File)
  const inbox = await caches.open(INBOX_CACHE)
  await Promise.all(
    files.map((file, index) =>
      inbox.put(
        new URL(`inbox/${Date.now()}-${index}`, SCOPE),
        new Response(file, {
          headers: {
            'Content-Type': file.type || 'application/octet-stream',
            'X-File-Name': encodeURIComponent(file.name),
          },
        }),
      ),
    ),
  )
  return Response.redirect(SCOPE.href, 303)
}

async function cacheFirst(request) {
  const cached = await caches.match(request)
  return withIsolation(cached ?? (await fetchAndStore(request)))
}

async function networkFirst(request) {
  try {
    return withIsolation(await fetchAndStore(request))
  } catch (error) {
    const cached = await caches.match(request, { ignoreSearch: true })
    if (cached) return withIsolation(cached)
    throw error
  }
}

async function fetchAndStore(request) {
  const response = await fetch(request)
  if (response.ok && response.status === 200) {
    const cache = await caches.open(SHELL_CACHE)
    await cache.put(request, response.clone())
  }
  return response
}

function withIsolation(response) {
  if (response.status === 0 || response.redirected) return response
  const headers = new Headers(response.headers)
  headers.set('Cross-Origin-Opener-Policy', 'same-origin')
  headers.set('Cross-Origin-Embedder-Policy', 'require-corp')
  headers.set('Cross-Origin-Resource-Policy', 'same-origin')
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}
