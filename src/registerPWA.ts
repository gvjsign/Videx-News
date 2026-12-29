// Standard Progressive Web App service worker registration
export function setupPWARegistration(onNeedRefresh?: () => void, onOfflineReady?: () => void) {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  try {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('[PWA] Service Worker registered:', registration);
          registration.onupdatefound = () => {
            const installingWorker = registration.installing;
            if (installingWorker) {
              installingWorker.onstatechange = () => {
                if (installingWorker.state === 'installed') {
                  if (navigator.serviceWorker.controller) {
                    console.log('[PWA] New content available, ready to refresh.');
                    if (onNeedRefresh) onNeedRefresh();
                  } else {
                    console.log('[PWA] App ready to work offline.');
                    if (onOfflineReady) onOfflineReady();
                  }
                }
              };
            }
          };
        })
        .catch((error) => {
          console.warn('[PWA] Service Worker registration failed:', error);
        });
    });
  } catch (err) {
    console.warn('[PWA] Service Worker initialization error:', err);
  }
}
