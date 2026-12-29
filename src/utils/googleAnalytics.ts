/**
 * Google Analytics (GA4) & Firebase Analytics Integration Utility for Videx News
 * Supports dynamic configuration via VITE_FIREBASE_MEASUREMENT_ID, VITE_GA_MEASUREMENT_ID, or fallback
 */

import { logFirebaseAnalyticsEvent, initAnalytics } from '../lib/firebase';
import firebaseConfig from '../../firebase-applet-config.json';

declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

// Default GA4 Measurement ID synced from Firebase project configuration
export const DEFAULT_GA_MEASUREMENT_ID =
  (firebaseConfig as { measurementId?: string }).measurementId || 'G-RMX1YNE4RG';

/**
 * Get current Google Analytics Measurement ID
 */
export function getMeasurementId(): string {
  const envId =
    (import.meta as any).env?.VITE_GA_MEASUREMENT_ID ||
    (import.meta as any).env?.VITE_FIREBASE_MEASUREMENT_ID;
  if (envId && typeof envId === 'string' && envId.trim()) {
    return envId.trim();
  }
  try {
    const localId = localStorage.getItem('videx_custom_ga_measurement_id');
    if (localId && localId.trim() && localId.trim() !== 'G-VIDEXNEWS01') {
      return localId.trim();
    }
  } catch (e) {
    // Ignore storage read error
  }
  return DEFAULT_GA_MEASUREMENT_ID;
}

let isInitialized = false;
let lastConfiguredId: string | null = null;

/**
 * Initialize or reconfigure Google Analytics (gtag.js)
 */
export function initGoogleAnalytics(customId?: string): void {
  if (typeof window === 'undefined') return;

  const measurementId = (customId || getMeasurementId()).trim();
  if (!measurementId) return;

  // Initialize dataLayer and gtag stub if not present
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
  }

  // Check if script tag for this Measurement ID is already in DOM
  const existingScript = document.getElementById('google-analytics-script') as HTMLScriptElement | null;
  if (!existingScript) {
    const script = document.createElement('script');
    script.id = 'google-analytics-script';
    script.type = 'text/javascript';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
  }

  if (!isInitialized || lastConfiguredId !== measurementId) {
    if (!isInitialized) {
      window.gtag('js', new Date());
    }
    window.gtag('config', measurementId, {
      send_page_view: false, // We manually trigger page views on SPA route changes
      cookie_flags: 'SameSite=None;Secure',
    });
    isInitialized = true;
    lastConfiguredId = measurementId;
    console.log(`[Google Analytics] Configured successfully with ID: ${measurementId}`);
    // Also initialize Firebase Analytics
    initAnalytics().catch(() => {});
  }
}

/**
 * Track SPA Page View in GA4 & Firebase Analytics
 */
export function trackPageView(pagePath: string, pageTitle?: string): void {
  // Log to Firebase Analytics
  logFirebaseAnalyticsEvent('page_view', {
    page_path: pagePath,
    page_title: pageTitle || (typeof document !== 'undefined' ? document.title : ''),
    page_location: typeof window !== 'undefined' ? window.location.href : '',
  });

  if (typeof window === 'undefined' || !window.gtag) return;

  const measurementId = getMeasurementId();
  window.gtag('event', 'page_view', {
    send_to: measurementId,
    page_path: pagePath,
    page_title: pageTitle || document.title,
    page_location: window.location.href,
  });
}

/**
 * Track custom Event in GA4 & Firebase Analytics
 */
export function trackGAEvent(eventName: string, params: Record<string, any> = {}): void {
  // Log to Firebase Analytics
  logFirebaseAnalyticsEvent(eventName, params);

  if (typeof window === 'undefined') return;

  if (!window.gtag) {
    initGoogleAnalytics();
  }
  if (!window.gtag) return;

  const measurementId = getMeasurementId();
  window.gtag('event', eventName, {
    send_to: measurementId,
    ...params,
  });
}

/**
 * Track Video playback start
 */
export function trackVideoPlay(video: { id: string; title: string; channelName?: string; category?: string; duration?: string }): void {
  trackGAEvent('video_start', {
    video_id: video.id,
    video_title: video.title,
    video_channel: video.channelName || 'Unknown Channel',
    video_category: video.category || 'News',
    video_duration: video.duration || '0:00',
  });
}

/**
 * Track Short reel view
 */
export function trackShortPlay(short: { id: string; title: string; channelName?: string }): void {
  trackGAEvent('short_view', {
    short_id: short.id,
    short_title: short.title,
    channel_name: short.channelName || 'Unknown Channel',
  });
}

/**
 * Track Search Query
 */
export function trackSearchEvent(query: string, resultsCount?: number): void {
  trackGAEvent('search', {
    search_term: query,
    results_count: resultsCount !== undefined ? resultsCount : 0,
  });
}

/**
 * Track Share Action
 */
export function trackShareAction(contentType: string, title: string, platform?: string): void {
  trackGAEvent('share', {
    content_type: contentType,
    item_name: title,
    method: platform || 'copy_link',
  });
}

/**
 * Track Channel Subscription Action
 */
export function trackChannelSubscribe(channelId: string, channelName: string, isSubscribed: boolean): void {
  trackGAEvent(isSubscribed ? 'subscribe_channel' : 'unsubscribe_channel', {
    channel_id: channelId,
    channel_name: channelName,
  });
}

export interface AdClickTrackingPayload {
  adId?: string;
  adTitle?: string;
  advertiser?: string;
  category?: string;
  placement?: string;
  targetUrl?: string;
  elementType?: 'banner_image' | 'headline' | 'cta_button' | 'card';
}

/**
 * Track Ad Space holder clicks & user engagement events in Google Analytics (GA4) & Firebase Analytics
 */
export function trackAdSpaceClick(payload: AdClickTrackingPayload): void {
  const eventParams = {
    event_category: 'Ad Space Engagement',
    event_label: payload.adTitle || payload.advertiser || 'Sponsored Ad',
    ad_id: payload.adId || 'unknown',
    ad_title: payload.adTitle || 'Sponsored Campaign',
    advertiser: payload.advertiser || 'Featured Partner',
    ad_category: payload.category || 'General',
    ad_placement: payload.placement || 'sidebar',
    target_url: payload.targetUrl || '',
    click_target: payload.elementType || 'card',
    engagement_type: 'ad_click',
    non_interaction: false,
  };

  trackGAEvent('ad_space_click', eventParams);
  trackGAEvent('user_engagement', {
    ...eventParams,
    engagement_time_msec: 1,
  });
}
