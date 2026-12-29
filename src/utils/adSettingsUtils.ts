import { VidexAd } from '../types';

export const STORAGE_KEYS = {
  ENABLED: 'videx_sponsored_ads_enabled',
  BLOCKED_CATEGORIES: 'videx_blocked_ad_categories',
  BLOCKED_KEYWORDS: 'videx_blocked_ad_keywords',
  PREFERRED_CATEGORY: 'videx_preferred_ad_category',
  ROTATION_SECS: 'videx_sponsored_rotation_secs',
  ROTATION_MODE: 'videx_sponsored_rotation_mode',
  PLACEMENTS: 'videx_sponsored_placements',
};

export const SESSION_KEYS = {
  GO_AD_FREE: 'videx_session_go_ad_free',
};

export type SponsoredRotationMode = 'timed' | 'per_refresh' | 'manual';

export const POPULAR_BLOCKABLE_CATEGORIES = [
  { id: 'Sports Betting & Analytics', label: 'Sports Betting & Gambling', icon: '🎲' },
  { id: 'Web3 & Crypto Assets', label: 'Crypto & Web3 Speculation', icon: '🪙' },
  { id: 'Political & Advocacy', label: 'Political & Social Advocacy', icon: '🏛️' },
  { id: 'Wine & Craft Spirits', label: 'Alcohol & Craft Spirits', icon: '🍷' },
  { id: 'Dating & Matrimony', label: 'Dating & Matchmaking', icon: '❤️' },
  { id: 'Diet & Weight Loss', label: 'Weight Loss & Supplements', icon: '💊' },
  { id: 'Personal Finance & Credit', label: 'High-Interest Loans & Debt', icon: '💳' },
  { id: 'Real Estate & Luxury', label: 'Luxury Real Estate Penthouses', icon: '🏢' },
  { id: 'Mobile Gaming & Esports', label: 'Mobile Games & In-App Purchases', icon: '🎮' },
  { id: 'Affiliate Marketing Networks', label: 'Affiliate Marketing & Get-Rich Schemes', icon: '📈' },
];

export const SUGGESTED_BLOCK_KEYWORDS = [
  'crypto',
  'casino',
  'betting',
  'poker',
  'forex',
  'loan',
  'diet',
  'nft',
  'gambling',
  'jackpot',
  'weight loss',
  'fast cash',
];

export interface SponsoredPlacementsConfig {
  sidebar: boolean;
  playerOverlay: boolean;
  fixedFloating: boolean;
}

export const DEFAULT_PLACEMENTS: SponsoredPlacementsConfig = {
  sidebar: true,
  playerOverlay: true,
  fixedFloating: true,
};

/**
 * Check if sponsored ads are enabled globally by user
 */
export function getSponsoredAdsEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = localStorage.getItem(STORAGE_KEYS.ENABLED);
    return val !== 'false';
  } catch {
    return true;
  }
}

export function setSponsoredAdsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.ENABLED, String(enabled));
    notifyAdSettingsChanged();
  } catch {}
}

/**
 * Session-scoped "Go Ad-Free" preference:
 * Disables the AdSpace banner and removes interstitial ad mockups for the current browser session.
 */
export function getSessionGoAdFree(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(SESSION_KEYS.GO_AD_FREE) === 'true';
  } catch {
    return false;
  }
}

export function setSessionGoAdFree(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (enabled) {
      sessionStorage.setItem(SESSION_KEYS.GO_AD_FREE, 'true');
    } else {
      sessionStorage.removeItem(SESSION_KEYS.GO_AD_FREE);
    }
    window.dispatchEvent(new CustomEvent('videx_go_ad_free_changed', { detail: enabled }));
    notifyAdSettingsChanged();
  } catch {}
}

/**
 * Get blocked ad categories
 */
export function getBlockedAdCategories(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BLOCKED_CATEGORIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setBlockedAdCategories(categories: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const unique = Array.from(new Set(categories.map(c => c.trim()).filter(Boolean)));
    localStorage.setItem(STORAGE_KEYS.BLOCKED_CATEGORIES, JSON.stringify(unique));
    notifyAdSettingsChanged();
  } catch {}
}

export function addBlockedAdCategory(category: string): void {
  const current = getBlockedAdCategories();
  if (!current.includes(category)) {
    setBlockedAdCategories([...current, category]);
  }
}

export function removeBlockedAdCategory(category: string): void {
  const current = getBlockedAdCategories();
  setBlockedAdCategories(current.filter(c => c.toLowerCase() !== category.toLowerCase()));
}

/**
 * Get blocked ad keywords
 */
export function getBlockedAdKeywords(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BLOCKED_KEYWORDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setBlockedAdKeywords(keywords: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const unique = Array.from(new Set(keywords.map(k => k.trim().toLowerCase()).filter(Boolean)));
    localStorage.setItem(STORAGE_KEYS.BLOCKED_KEYWORDS, JSON.stringify(unique));
    notifyAdSettingsChanged();
  } catch {}
}

export function addBlockedAdKeyword(keyword: string): void {
  const clean = keyword.trim().toLowerCase();
  if (!clean) return;
  const current = getBlockedAdKeywords();
  if (!current.includes(clean)) {
    setBlockedAdKeywords([...current, clean]);
  }
}

export function removeBlockedAdKeyword(keyword: string): void {
  const clean = keyword.trim().toLowerCase();
  const current = getBlockedAdKeywords();
  setBlockedAdKeywords(current.filter(k => k !== clean));
}

/**
 * Preferred ad category
 */
export function getPreferredAdCategory(): string {
  if (typeof window === 'undefined') return 'all';
  try {
    return localStorage.getItem(STORAGE_KEYS.PREFERRED_CATEGORY) || 'all';
  } catch {
    return 'all';
  }
}

export function setPreferredAdCategory(cat: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.PREFERRED_CATEGORY, cat);
    notifyAdSettingsChanged();
  } catch {}
}

/**
 * Rotation seconds
 */
export function getSponsoredRotationSecs(): number {
  if (typeof window === 'undefined') return 12;
  try {
    const val = localStorage.getItem(STORAGE_KEYS.ROTATION_SECS);
    const num = Number(val);
    return num > 0 ? num : 12;
  } catch {
    return 12;
  }
}

export function setSponsoredRotationSecs(secs: number): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.ROTATION_SECS, String(secs));
    notifyAdSettingsChanged();
  } catch {}
}

/**
 * Rotation mode: 'timed' (e.g. 10s, 15s, 30s) | 'per_refresh' | 'manual'
 */
export function getSponsoredRotationMode(): SponsoredRotationMode {
  if (typeof window === 'undefined') return 'timed';
  try {
    const val = localStorage.getItem(STORAGE_KEYS.ROTATION_MODE);
    if (val === 'per_refresh' || val === 'manual' || val === 'timed') return val;
    return 'timed';
  } catch {
    return 'timed';
  }
}

export function setSponsoredRotationMode(mode: SponsoredRotationMode): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.ROTATION_MODE, mode);
    notifyAdSettingsChanged();
  } catch {}
}

/**
 * Trigger manual rotation step across all banners/listeners
 */
export function triggerManualAdRotation(step: number = 1): void {
  if (typeof window === 'undefined') return;
  try {
    const current = Number(sessionStorage.getItem('videx_feed_refresh_rotation_count') || '0');
    sessionStorage.setItem('videx_feed_refresh_rotation_count', String(current + step));
    window.dispatchEvent(new CustomEvent('videx_manual_ad_rotate', { detail: { step, count: current + step } }));
    window.dispatchEvent(new CustomEvent('videx_feed_refreshed'));
  } catch {}
}

/**
 * Placements config
 */
export function getSponsoredPlacements(): SponsoredPlacementsConfig {
  if (typeof window === 'undefined') return DEFAULT_PLACEMENTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PLACEMENTS);
    if (!raw) return DEFAULT_PLACEMENTS;
    return { ...DEFAULT_PLACEMENTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PLACEMENTS;
  }
}

export function setSponsoredPlacements(config: SponsoredPlacementsConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.PLACEMENTS, JSON.stringify(config));
    notifyAdSettingsChanged();
  } catch {}
}

/**
 * Evaluate if an ad is blocked by the user's category or keyword blocking rules
 */
export function isAdBlocked(
  ad: Partial<VidexAd>,
  blockedCategories = getBlockedAdCategories(),
  blockedKeywords = getBlockedAdKeywords()
): { isBlocked: boolean; reason?: string } {
  if (!ad) return { isBlocked: false };

  // 1. Check category blocking
  const adCategory = (ad.category || '').trim().toLowerCase();
  for (const cat of blockedCategories) {
    const cleanCat = cat.trim().toLowerCase();
    if (adCategory === cleanCat || adCategory.includes(cleanCat) || cleanCat.includes(adCategory)) {
      return { isBlocked: true, reason: `Blocked category: "${cat}"` };
    }
  }

  // 2. Check keyword blocking across text fields
  const anyAd = ad as any;
  const textBlob = [
    anyAd.title || '',
    anyAd.description || '',
    anyAd.advertiser || '',
    anyAd.category || '',
    anyAd.headline || '',
    anyAd.ctaText || '',
    ...(anyAd.tags || []),
  ].join(' ').toLowerCase();

  for (const kw of blockedKeywords) {
    const cleanKw = kw.trim().toLowerCase();
    if (!cleanKw) continue;
    if (textBlob.includes(cleanKw)) {
      return { isBlocked: true, reason: `Matches blocked keyword: "${kw}"` };
    }
  }

  return { isBlocked: false };
}

/**
 * Filter an array of ads based on user category and keyword blocklists
 */
export function filterAdsByPreferences(
  ads: Partial<VidexAd>[],
  options?: {
    blockedCategories?: string[];
    blockedKeywords?: string[];
    preferredCategory?: string;
  }
): Partial<VidexAd>[] {
  const blockedCategories = options?.blockedCategories || getBlockedAdCategories();
  const blockedKeywords = options?.blockedKeywords || getBlockedAdKeywords();
  const preferredCategory = options?.preferredCategory || getPreferredAdCategory();

  let eligible = ads.filter(ad => {
    const check = isAdBlocked(ad, blockedCategories, blockedKeywords);
    return !check.isBlocked;
  });

  if (preferredCategory && preferredCategory !== 'all') {
    const matchesPreferred = eligible.filter(
      ad => (ad.category || '').toLowerCase() === preferredCategory.toLowerCase()
    );
    if (matchesPreferred.length > 0) {
      eligible = matchesPreferred;
    }
  }

  return eligible;
}

/**
 * Reset all ad personalization and blocklists back to default
 */
export function resetAllAdSettings(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.ENABLED);
    localStorage.removeItem(STORAGE_KEYS.BLOCKED_CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.BLOCKED_KEYWORDS);
    localStorage.removeItem(STORAGE_KEYS.PREFERRED_CATEGORY);
    localStorage.removeItem(STORAGE_KEYS.ROTATION_SECS);
    localStorage.removeItem(STORAGE_KEYS.ROTATION_MODE);
    localStorage.removeItem(STORAGE_KEYS.PLACEMENTS);
    sessionStorage.removeItem(SESSION_KEYS.GO_AD_FREE);
    window.dispatchEvent(new CustomEvent('videx_go_ad_free_changed', { detail: false }));
    notifyAdSettingsChanged();
  } catch {}
}

/**
 * Notify all running components across the window that ad settings have been updated
 */
export function notifyAdSettingsChanged(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('videx_sponsored_ad_settings_changed'));
}
