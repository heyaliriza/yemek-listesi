/// <reference lib="webworker" />
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (string | { url: string; revision: string | null })[] }

/**
 * Uygulama kabuğu önbellekte: internet yokken de açılır.
 * Veriler (Supabase) burada önbelleğe alınmaz; onları TanStack Query telefonda saklar.
 * Faz 2: push ve notificationclick olayları buraya eklenecek.
 */
cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST)

// Tüm sayfa gezintileri tek sayfalık uygulamaya (index.html) gider.
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html')))

// Yeni sürüm hazır olunca kullanıcı "Yenile"ye bastığında devreye girer (sessiz yenileme yok).
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') void self.skipWaiting()
})
