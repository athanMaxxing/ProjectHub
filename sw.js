// ProjectHub service worker: shows the evening reminder and opens Tonight's post when it's tapped.
// It caches nothing, so the app always loads the latest deploy.

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  let msg = {}
  try {
    msg = event.data ? event.data.json() : {}
  } catch {
    msg = { body: event.data?.text() ?? '' }
  }
  event.waitUntil(
    self.registration.showNotification(msg.title || 'ProjectHub', {
      body: msg.body || '',
      icon: 'icon-192.png',
      tag: 'tonight', // a newer reminder replaces an older one
      data: { url: msg.url || '#tonight' },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL(event.notification.data?.url || '#tonight', self.registration.scope).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((open) => {
      for (const client of open) {
        if ('focus' in client) return client.navigate(url).then((c) => (c ?? client).focus(), () => client.focus())
      }
      return self.clients.openWindow(url)
    }),
  )
})
