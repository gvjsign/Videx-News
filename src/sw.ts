/// <reference lib="webworker" />
import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { NetworkFirst, StaleWhileRevalidate, CacheFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';

declare let self: ServiceWorkerGlobalScope;

// Precache static assets compiled by Vite
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST || []);

const NEWS_CACHE_NAME = 'videx-news-feed-cache-v1';
const SYNC_TAG_PERIODIC = 'breaking-news-sync';
const SYNC_TAG_ONESHOT = 'sync-news-feed';

// NetworkFirst strategy for news feed API requests so fresh news is always loaded when online,
// but instantly falls back to cached news when offline or loading from background sync
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/latest-news'),
  new NetworkFirst({
    cacheName: NEWS_CACHE_NAME,
    networkTimeoutSeconds: 4,
    plugins: [
      new ExpirationPlugin({
        maxEntries: 20,
        maxAgeSeconds: 24 * 60 * 60, // 24 hours
      }),
    ],
  })
);

// CacheFirst strategy for media & images
registerRoute(
  ({ request }) => request.destination === 'image',
  new CacheFirst({
    cacheName: 'videx-images-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 60,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
      }),
    ],
  })
);

// Core Background Sync function: Keeps news feed fresh even when app is closed
async function performNewsBackgroundSync(reason: string = 'background-sync') {
  console.log(`[PWA Service Worker] Performing Background News Sync (reason: ${reason})...`);
  try {
    const response = await fetch('/api/latest-news?sync=true', {
      headers: {
        'X-PWA-Sync': 'true',
        'X-Sync-Reason': reason,
      },
    });

    if (!response.ok) {
      console.warn(`[PWA Service Worker] Background sync request returned HTTP ${response.status}`);
      return;
    }

    const data = await response.json();
    const headlines = data?.headlines || [];

    if (Array.isArray(headlines) && headlines.length > 0) {
      // 1. Store in CacheStorage so it's instantly available when the PWA opens
      const cache = await caches.open(NEWS_CACHE_NAME);
      const cacheResponse = new Response(JSON.stringify(data), {
        headers: {
          'Content-Type': 'application/json',
          'X-PWA-Synced-At': new Date().toISOString(),
        },
      });
      await cache.put('/api/latest-news', cacheResponse);
      console.log(`[PWA Service Worker] Background sync saved ${headlines.length} fresh headlines to cache.`);

      // 2. Broadcast sync completion to open clients via BroadcastChannel & postMessage
      try {
        const payload = {
          type: 'NEWS_FEED_SYNC_COMPLETE',
          headlines,
          urgentAlerts: data?.urgentAlerts || [],
          timestamp: Date.now(),
          reason,
        };

        if (typeof BroadcastChannel !== 'undefined') {
          const bc = new BroadcastChannel('videx-news-sync');
          bc.postMessage(payload);
          bc.close();
        }

        const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of clients) {
          client.postMessage(payload);
        }
      } catch (e) {
        console.warn('[PWA Service Worker] Broadcast message error:', e);
      }

      // 3. Check for urgent breaking news and notify the user
      await inspectAndNotifyUrgentNews(headlines, data?.urgentAlerts || []);
    }
  } catch (err) {
    console.error('[PWA Service Worker] Background news sync failed:', err);
  }
}

// Check for urgent breaking news headlines and trigger notification
async function inspectAndNotifyUrgentNews(headlines: any[], explicitAlerts: any[] = []) {
  try {
    if (Notification.permission !== 'granted') {
      return;
    }

    // Read list of already notified headline IDs to prevent duplicate alerts
    const cache = await caches.open('videx-notified-alerts-v1');
    const seenReq = new Request('/notified-alerts-registry');
    let seenIds: string[] = [];

    const existing = await cache.match(seenReq);
    if (existing) {
      try {
        seenIds = await existing.json();
      } catch {}
    }

    // Identify candidate urgent news items
    const candidates = [...explicitAlerts, ...headlines].filter((item) => {
      if (!item) return false;
      const text = (item.headline || item.title || '').toLowerCase();
      const isUrgentTag = item.urgency === 'critical' || item.urgency === 'breaking' || item.isUrgent;
      const hasKeywords =
        text.includes('breaking') ||
        text.includes('urgent') ||
        text.includes('alert') ||
        text.includes('record') ||
        text.includes('historic') ||
        text.includes('just in') ||
        text.includes('explosion') ||
        text.includes('summit') ||
        text.includes('emergency');
      return isUrgentTag || hasKeywords;
    });

    // Find the first candidate that hasn't been notified yet
    const candidateToNotify = candidates.find((item) => {
      const id = String(item.id || item.headline);
      return !seenIds.includes(id);
    });

    if (candidateToNotify) {
      const candidateId = String(candidateToNotify.id || candidateToNotify.headline);
      const headlineText = candidateToNotify.headline || candidateToNotify.title || 'Urgent breaking news telecast';
      const category = candidateToNotify.source || candidateToNotify.category || 'Breaking News';

      await (self.registration.showNotification as any)(`🚨 Urgent Breaking News: ${category}`, {
        body: headlineText,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: `urgent-news-${candidateId.slice(0, 30)}`,
        data: {
          url: '/',
          headlineId: candidateId,
          timestamp: Date.now(),
        },
        vibrate: [300, 100, 300, 100, 300],
        requireInteraction: true,
      });

      seenIds.push(candidateId);
      if (seenIds.length > 50) seenIds = seenIds.slice(-50);

      await cache.put(
        seenReq,
        new Response(JSON.stringify(seenIds), {
          headers: { 'Content-Type': 'application/json' },
        })
      );

      console.log(`[PWA Service Worker] Urgent notification displayed: "${headlineText}"`);
    }
  } catch (error) {
    console.error('[PWA Service Worker] Error while displaying urgent breaking news notification:', error);
  }
}

// 1. Periodic Background Sync Event: Browser wakes service worker periodically even when closed
self.addEventListener('periodicsync', (event: any) => {
  if (event.tag === SYNC_TAG_PERIODIC || event.tag === 'news-feed-sync') {
    console.log('[PWA Service Worker] periodicsync event received with tag:', event.tag);
    event.waitUntil(performNewsBackgroundSync('periodic-background-sync'));
  }
});

// 2. One-Off Background Sync Event: Runs when device regains internet connectivity
self.addEventListener('sync', (event: any) => {
  if (event.tag === SYNC_TAG_ONESHOT || event.tag === 'sync-news-feed') {
    console.log('[PWA Service Worker] sync event received with tag:', event.tag);
    event.waitUntil(performNewsBackgroundSync('network-reconnected-sync'));
  }
});

// 3. Web Push Event: Server-sent urgent alert push
self.addEventListener('push', (event: any) => {
  let payload: any = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = {
      headline: event.data ? event.data.text() : 'Urgent Breaking News report from Videx News Network.',
    };
  }

  const title = payload.title || '🚨 Urgent Breaking News | Videx News';
  const body = payload.body || payload.headline || 'Tap to view live broadcast coverage.';

  const options: any = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: payload.tag || `push-news-${Date.now()}`,
    data: payload.data || { url: '/' },
    vibrate: [300, 100, 300],
    requireInteraction: true,
  };

  event.waitUntil(
    Promise.all([
      (self.registration.showNotification as any)(title, options),
      performNewsBackgroundSync('push-notification-event'),
    ])
  );
});

// 4. Notification Click Event: Focus or open the PWA window
self.addEventListener('notificationclick', (event: any) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.postMessage({
            type: 'NOTIFICATION_CLICKED',
            data: event.notification.data,
          });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

// 5. Message listener: Handle manual sync triggers or test notifications from UI
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data.type === 'TRIGGER_NEWS_SYNC') {
    event.waitUntil(performNewsBackgroundSync('manual-client-trigger'));
  }

  if (event.data.type === 'TEST_URGENT_NOTIFICATION') {
    const headline =
      event.data.headline ||
      'ISRO successfully conducts high-thrust cryogenic engine qualification test for lunar mission';
    event.waitUntil(
      (self.registration.showNotification as any)('🚨 Urgent Breaking News | Videx News', {
        body: headline,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: `test-urgent-alert-${Date.now()}`,
        data: { url: '/', id: 'test-urgent', timestamp: Date.now() },
        vibrate: [300, 100, 300, 100, 300],
        requireInteraction: true,
      })
    );
  }
});
