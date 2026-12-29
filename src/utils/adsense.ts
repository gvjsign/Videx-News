// Google AdSense client-side loader driven strictly by public Vite env vars.
// No secrets or hardcoded publisher IDs are stored in source code.

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const RAW_CLIENT_ID = ((import.meta as any).env?.VITE_ADSENSE_CLIENT_ID || '').trim();
const RAW_SLOT_ID = ((import.meta as any).env?.VITE_ADSENSE_SLOT_ID || '').trim();

export const ADSENSE_CLIENT_ID = RAW_CLIENT_ID;
export const ADSENSE_SLOT_ID = RAW_SLOT_ID;

export function isAdSenseConfigured(): boolean {
  return Boolean(
    ADSENSE_CLIENT_ID &&
      /^ca-pub-\d{10,20}$/.test(ADSENSE_CLIENT_ID) &&
      ADSENSE_SLOT_ID &&
      /^\d{6,20}$/.test(ADSENSE_SLOT_ID)
  );
}

let loadPromise: Promise<boolean> | null = null;

export function loadAdSenseScript(): Promise<boolean> {
  if (typeof window === 'undefined' || !isAdSenseConfigured()) {
    return Promise.resolve(false);
  }
  if (loadPromise) return loadPromise;

  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-videx-adsense="true"], script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
  );
  if (existing) {
    loadPromise = Promise.resolve(true);
    return loadPromise;
  }

  loadPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
      ADSENSE_CLIENT_ID
    )}`;
    script.setAttribute('data-videx-adsense', 'true');
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return loadPromise;
}
