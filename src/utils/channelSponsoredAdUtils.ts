import {
  SponsoredAdPlaceholder,
  INITIAL_50_SPONSORED_AD_PLACEHOLDERS,
} from '../data/sponsoredAdPlaceholders';

export const MAX_ADS_PER_CHANNEL = 100;

export const CHANNEL_SPONSORED_ADS_STORAGE_KEY = 'videx_channel_sponsored_ad_placeholders';
export const CHANNEL_SPONSORED_ADS_MAP_KEY = 'videx_channel_adspace_ads_map';
export const CHANNEL_ADSPACE_CONFIG_KEY = 'videx_channel_adspace_configs';

export const CHANNEL_SPONSORED_ADS_EVENT = 'videx_channel_sponsored_ads_updated';
export const CHANNEL_ADSPACE_CONFIG_EVENT = 'videx_channel_adspace_configs_updated';

export interface ChannelAdSpaceConfig {
  channelId: string;
  enabled: boolean;
  maxAds: number; // Controlled by Channel Management: 0..100
  rotationSeconds: number;
  updatedAt: string;
}

export const DEFAULT_CHANNEL_ADSPACE_CONFIG: Omit<ChannelAdSpaceConfig, 'channelId' | 'updatedAt'> = {
  enabled: true,
  maxAds: MAX_ADS_PER_CHANNEL,
  rotationSeconds: 15,
};

function clampMaxAds(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return MAX_ADS_PER_CHANNEL;
  return Math.max(0, Math.min(MAX_ADS_PER_CHANNEL, Math.round(value)));
}

function getStarterAdsForChannel(channelId: string, channelName?: string): SponsoredAdPlaceholder[] {
  const scopeLabel = channelName?.trim() || channelId;
  // Seed a compact starter set of 5 ads per channel; channel management can expand up to 100 ads.
  return INITIAL_50_SPONSORED_AD_PLACEHOLDERS.slice(0, 5).map((item, idx) => ({
    ...item,
    id: `${channelId}-ad-${idx + 1}`,
    channelId,
    slotNumber: idx + 1,
    channelScope: scopeLabel,
  }));
}

/**
 * Read all Channel Management AdSpace configurations keyed by channelId.
 */
export function getAllChannelAdSpaceConfigs(): Record<string, ChannelAdSpaceConfig> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(CHANNEL_ADSPACE_CONFIG_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Retrieve the Channel Management AdSpace configuration for a specific channel.
 */
export function getChannelAdSpaceConfig(channelId: string): ChannelAdSpaceConfig {
  const all = getAllChannelAdSpaceConfigs();
  const existing = all[channelId];
  if (existing) {
    return {
      channelId,
      enabled: existing.enabled !== false,
      maxAds: clampMaxAds(existing.maxAds),
      rotationSeconds: existing.rotationSeconds > 0 ? existing.rotationSeconds : 15,
      updatedAt: existing.updatedAt || new Date().toISOString(),
    };
  }
  return {
    channelId,
    ...DEFAULT_CHANNEL_ADSPACE_CONFIG,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Update a channel's AdSpace settings (controlled by Channel Management).
 */
export function updateChannelAdSpaceConfig(
  channelId: string,
  updates: Partial<Omit<ChannelAdSpaceConfig, 'channelId'>>
): ChannelAdSpaceConfig {
  const current = getChannelAdSpaceConfig(channelId);
  const next: ChannelAdSpaceConfig = {
    channelId,
    enabled: updates.enabled ?? current.enabled,
    maxAds: updates.maxAds !== undefined ? clampMaxAds(updates.maxAds) : current.maxAds,
    rotationSeconds:
      typeof updates.rotationSeconds === 'number' && updates.rotationSeconds > 0
        ? updates.rotationSeconds
        : current.rotationSeconds,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      const all = getAllChannelAdSpaceConfigs();
      all[channelId] = next;
      localStorage.setItem(CHANNEL_ADSPACE_CONFIG_KEY, JSON.stringify(all));
      window.dispatchEvent(new CustomEvent(CHANNEL_ADSPACE_CONFIG_EVENT, { detail: { channelId, config: next } }));
      window.dispatchEvent(new CustomEvent(CHANNEL_SPONSORED_ADS_EVENT));
    } catch (err) {
      console.error('Failed to save channel AdSpace config:', err);
    }
  }

  return next;
}

function getChannelAdsMap(): Record<string, SponsoredAdPlaceholder[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(CHANNEL_SPONSORED_ADS_MAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveChannelAdsMap(map: Record<string, SponsoredAdPlaceholder[]>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CHANNEL_SPONSORED_ADS_MAP_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent(CHANNEL_SPONSORED_ADS_EVENT));
  } catch (err) {
    console.error('Failed to save per-channel ads map:', err);
  }
}

/**
 * Retrieve all ads configured for a specific channel (capped at MAX_ADS_PER_CHANNEL = 100).
 */
export function getChannelAds(channelId: string, channelName?: string): SponsoredAdPlaceholder[] {
  if (!channelId) return getStoredChannelSponsoredAds();
  const map = getChannelAdsMap();
  if (Array.isArray(map[channelId])) {
    return map[channelId].slice(0, MAX_ADS_PER_CHANNEL);
  }
  return getStarterAdsForChannel(channelId, channelName);
}

/**
 * Save the complete ad list for a specific channel (enforcing MAX_ADS_PER_CHANNEL = 100).
 */
export function saveChannelAds(channelId: string, ads: SponsoredAdPlaceholder[]): SponsoredAdPlaceholder[] {
  const capped = ads.slice(0, MAX_ADS_PER_CHANNEL);
  const map = getChannelAdsMap();
  map[channelId] = capped;
  saveChannelAdsMap(map);
  return capped;
}

/**
 * Add a new ad to a specific channel, enforcing the channel's maxAds cap (up to 100).
 */
export function addChannelAd(
  channelId: string,
  channelName: string,
  newAd: Partial<SponsoredAdPlaceholder>
): { ad?: SponsoredAdPlaceholder; error?: string } {
  const config = getChannelAdSpaceConfig(channelId);
  const current = getChannelAds(channelId, channelName);
  const effectiveCap = Math.min(MAX_ADS_PER_CHANNEL, config.maxAds);

  if (current.length >= effectiveCap) {
    return {
      error: `Channel ad limit reached (${current.length}/${effectiveCap}). Adjust limit in Channel Management (max ${MAX_ADS_PER_CHANNEL}).`,
    };
  }

  const usedSlots = new Set(current.map((a) => a.slotNumber));
  let nextSlot = newAd.slotNumber && newAd.slotNumber >= 1 && newAd.slotNumber <= MAX_ADS_PER_CHANNEL
    ? newAd.slotNumber
    : 1;
  while (usedSlots.has(nextSlot) && nextSlot < MAX_ADS_PER_CHANNEL) {
    nextSlot += 1;
  }

  const now = new Date().toISOString();
  const created: SponsoredAdPlaceholder = {
    id: newAd.id || `${channelId}-ad-${Date.now().toString(36)}`,
    channelId,
    slotNumber: Math.min(MAX_ADS_PER_CHANNEL, Math.max(1, nextSlot)),
    title: newAd.title?.trim() || `Ad Slot #${nextSlot}`,
    advertiser: newAd.advertiser?.trim() || 'Channel Sponsor',
    category: newAd.category?.trim() || 'General Sponsor',
    imageUrl:
      newAd.imageUrl?.trim() ||
      'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&auto=format&fit=crop&q=80',
    targetUrl: newAd.targetUrl?.trim() || 'https://videx.news/sponsors',
    ctaText: newAd.ctaText?.trim() || 'Learn More',
    description: newAd.description?.trim() || 'Sponsored placement managed by channel operations.',
    aspectRatio: newAd.aspectRatio || '16:9',
    badge: newAd.badge?.trim() || 'SPONSORED',
    isActive: newAd.isActive ?? true,
    clicks: newAd.clicks ?? 0,
    impressions: newAd.impressions ?? 0,
    channelScope: channelName || channelId,
    createdAt: now,
    updatedAt: now,
  };

  saveChannelAds(channelId, [...current, created]);
  return { ad: created };
}

/**
 * Update an ad belonging to a specific channel.
 */
export function updateChannelAd(
  channelId: string,
  adId: string,
  updates: Partial<SponsoredAdPlaceholder>,
  channelName?: string
): SponsoredAdPlaceholder | null {
  const current = getChannelAds(channelId, channelName);
  const index = current.findIndex((a) => a.id === adId);
  if (index === -1) return null;

  const updated: SponsoredAdPlaceholder = {
    ...current[index],
    ...updates,
    channelId,
    slotNumber:
      updates.slotNumber !== undefined
        ? Math.min(MAX_ADS_PER_CHANNEL, Math.max(1, updates.slotNumber))
        : current[index].slotNumber,
    updatedAt: new Date().toISOString(),
  };

  const next = [...current];
  next[index] = updated;
  saveChannelAds(channelId, next);
  return updated;
}

/**
 * Delete an ad from a specific channel.
 */
export function deleteChannelAd(channelId: string, adId: string, channelName?: string): boolean {
  const current = getChannelAds(channelId, channelName);
  const next = current.filter((a) => a.id !== adId);
  if (next.length === current.length) return false;
  saveChannelAds(channelId, next);
  return true;
}

/**
 * Reset a channel's ad slots back to starter defaults.
 */
export function resetChannelAds(channelId: string, channelName?: string): SponsoredAdPlaceholder[] {
  const starter = getStarterAdsForChannel(channelId, channelName);
  return saveChannelAds(channelId, starter);
}

/**
 * Quick stats summary for a channel (used in Channel Management table & badges).
 */
export function getChannelAdSummary(channelId: string, channelName?: string): {
  total: number;
  active: number;
  maxAds: number;
  enabled: boolean;
  rotationSeconds: number;
} {
  const config = getChannelAdSpaceConfig(channelId);
  const ads = getChannelAds(channelId, channelName);
  const eligible = ads.slice(0, config.maxAds);
  return {
    total: ads.length,
    active: config.enabled ? eligible.filter((a) => a.isActive).length : 0,
    maxAds: config.maxAds,
    enabled: config.enabled,
    rotationSeconds: config.rotationSeconds,
  };
}

/**
 * Retrieve active sponsored ads for display.
 * When channelId is provided, respects that channel's Channel Management AdSpace settings (enabled & maxAds up to 100).
 * When channelId is omitted, aggregates active ads across enabled channels and falls back to stored defaults.
 */
export function getStoredChannelSponsoredAds(channelId?: string): SponsoredAdPlaceholder[] {
  if (channelId) {
    const config = getChannelAdSpaceConfig(channelId);
    if (!config.enabled || config.maxAds <= 0) return [];
    return getChannelAds(channelId).slice(0, config.maxAds);
  }

  if (typeof window === 'undefined') return INITIAL_50_SPONSORED_AD_PLACEHOLDERS;

  // Gather active ads from any channel-specific configurations managed in Channel Management
  const map = getChannelAdsMap();
  const channelKeys = Object.keys(map);
  if (channelKeys.length > 0) {
    const combined: SponsoredAdPlaceholder[] = [];
    for (const cid of channelKeys) {
      const cfg = getChannelAdSpaceConfig(cid);
      if (!cfg.enabled || cfg.maxAds <= 0) continue;
      const list = (map[cid] || []).slice(0, cfg.maxAds).filter((a) => a.isActive);
      combined.push(...list);
    }
    if (combined.length > 0) {
      return combined;
    }
  }

  try {
    const raw = localStorage.getItem(CHANNEL_SPONSORED_ADS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(0, MAX_ADS_PER_CHANNEL);
      }
    }
  } catch (err) {
    console.warn('Failed to parse stored channel sponsored ads:', err);
  }

  return INITIAL_50_SPONSORED_AD_PLACEHOLDERS;
}

/**
 * Save global fallback sponsored ads to localStorage and notify listeners.
 */
export function saveChannelSponsoredAds(ads: SponsoredAdPlaceholder[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CHANNEL_SPONSORED_ADS_STORAGE_KEY, JSON.stringify(ads.slice(0, MAX_ADS_PER_CHANNEL)));
    window.dispatchEvent(new CustomEvent(CHANNEL_SPONSORED_ADS_EVENT, { detail: ads }));
  } catch (err) {
    console.error('Failed to save channel sponsored ads:', err);
  }
}

/**
 * Legacy helper: add ad to default deck (capped at MAX_ADS_PER_CHANNEL = 100).
 */
export function addChannelSponsoredAd(
  newAd: Partial<SponsoredAdPlaceholder>
): SponsoredAdPlaceholder {
  if (newAd.channelId) {
    const res = addChannelAd(newAd.channelId, newAd.channelScope || newAd.channelId, newAd);
    if (res.ad) return res.ad;
  }
  const current = getStoredChannelSponsoredAds();
  const nextSlot = Math.min(
    MAX_ADS_PER_CHANNEL,
    current.length > 0 ? Math.max(...current.map((a) => a.slotNumber || 0)) + 1 : 1
  );
  const now = new Date().toISOString();

  const created: SponsoredAdPlaceholder = {
    id: newAd.id || `sp-ad-${Date.now().toString(36)}`,
    slotNumber: newAd.slotNumber ? Math.min(MAX_ADS_PER_CHANNEL, Math.max(1, newAd.slotNumber)) : nextSlot,
    title: newAd.title?.trim() || `Sponsored Campaign Slot #${nextSlot}`,
    advertiser: newAd.advertiser?.trim() || 'Regional Sponsor Partner',
    category: newAd.category?.trim() || 'General Sponsor',
    imageUrl:
      newAd.imageUrl?.trim() ||
      'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&auto=format&fit=crop&q=80',
    targetUrl: newAd.targetUrl?.trim() || 'https://videx.news/sponsors',
    ctaText: newAd.ctaText?.trim() || 'Learn More',
    description: newAd.description?.trim() || 'Promotional announcement featured for local station viewers.',
    aspectRatio: newAd.aspectRatio || '16:9',
    badge: newAd.badge?.trim() || 'SPONSORED',
    isActive: newAd.isActive ?? true,
    clicks: newAd.clicks ?? 0,
    impressions: newAd.impressions ?? 0,
    channelScope: newAd.channelScope?.trim() || 'All Channel Operations',
    createdAt: now,
    updatedAt: now,
  };

  const updatedList = [created, ...current].slice(0, MAX_ADS_PER_CHANNEL);
  saveChannelSponsoredAds(updatedList);
  return created;
}

/**
 * Update an ad across either per-channel storage or legacy global storage.
 */
export function updateChannelSponsoredAd(
  id: string,
  updates: Partial<SponsoredAdPlaceholder>
): SponsoredAdPlaceholder | null {
  // First check per-channel map
  const map = getChannelAdsMap();
  for (const cid of Object.keys(map)) {
    const idx = map[cid].findIndex((a) => a.id === id);
    if (idx !== -1) {
      return updateChannelAd(cid, id, updates);
    }
  }

  const current = getStoredChannelSponsoredAds();
  const index = current.findIndex((a) => a.id === id);
  if (index === -1) return null;

  const updated: SponsoredAdPlaceholder = {
    ...current[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  current[index] = updated;
  saveChannelSponsoredAds(current);
  return updated;
}

/**
 * Delete an ad from either per-channel storage or legacy global storage.
 */
export function deleteChannelSponsoredAd(id: string): boolean {
  const map = getChannelAdsMap();
  for (const cid of Object.keys(map)) {
    if (map[cid].some((a) => a.id === id)) {
      return deleteChannelAd(cid, id);
    }
  }

  const current = getStoredChannelSponsoredAds();
  const next = current.filter((a) => a.id !== id);
  if (next.length === current.length) return false;
  saveChannelSponsoredAds(next);
  return true;
}

/**
 * Reset legacy deck back to defaults.
 */
export function resetChannelSponsoredAdsToDefault(): SponsoredAdPlaceholder[] {
  saveChannelSponsoredAds(INITIAL_50_SPONSORED_AD_PLACEHOLDERS);
  return INITIAL_50_SPONSORED_AD_PLACEHOLDERS;
}

/**
 * Get distinct categories present across sponsored ad placeholders.
 */
export function getChannelSponsoredAdCategories(): string[] {
  const list = getStoredChannelSponsoredAds();
  const cats = new Set<string>();
  list.forEach((item) => {
    if (item.category) cats.add(item.category);
  });
  return ['All', ...Array.from(cats).sort()];
}

/**
 * Subscribe to any channel ad or Channel Management AdSpace config updates.
 */
export function subscribeToChannelSponsoredAds(
  callback: (ads: SponsoredAdPlaceholder[]) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => {
    callback(getStoredChannelSponsoredAds());
  };
  window.addEventListener(CHANNEL_SPONSORED_ADS_EVENT, handler);
  window.addEventListener(CHANNEL_ADSPACE_CONFIG_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(CHANNEL_SPONSORED_ADS_EVENT, handler);
    window.removeEventListener(CHANNEL_ADSPACE_CONFIG_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}
