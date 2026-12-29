/**
 * Utility functions for formatting numbers, views, subscribers, currency, and metrics
 * into human-readable compact strings like '1.2M' or '550K'.
 */

export interface FormatViewOptions {
  /**
   * Whether to append ' views' or ' view' at the end.
   * Default: true
   */
  withSuffix?: boolean;
  /**
   * Number of decimal places for K/M/B abbreviations when fraction is non-zero.
   * Default: 1
   */
  decimalPlaces?: number;
  /**
   * Use uppercase for units (K, M, B). Default: true
   */
  uppercase?: boolean;
}

/**
 * Formats large view counts or numbers into compact human-readable formats (e.g. '1.2M', '550K', '890').
 *
 * @param count - Raw number, numeric string, or existing formatted string
 * @param options - Optional formatting configuration
 * @returns Formatted view count string (e.g., '1.2M views', '550K views', '850 views')
 */
export function formatViewCount(
  count?: number | string | null,
  options: FormatViewOptions = {}
): string {
  const { withSuffix = true, decimalPlaces = 1, uppercase = true } = options;

  if (count === undefined || count === null || count === '') {
    return withSuffix ? '0 Views' : '0';
  }

  let numericVal: number;

  if (typeof count === 'number') {
    numericVal = count;
  } else {
    const raw = String(count).trim();
    // If it already contains explicit formatting like '1.2M views' or '550K'
    // Extract the numeric portion and multiplier if possible
    const match = raw.match(/^([\d.,]+)\s*([kKmMbBtT])?(?:\s*views?)?$/i);
    if (match) {
      const baseNum = parseFloat(match[1].replace(/,/g, ''));
      const unit = (match[2] || '').toUpperCase();
      if (!isNaN(baseNum)) {
        if (unit === 'K') numericVal = baseNum * 1_000;
        else if (unit === 'M') numericVal = baseNum * 1_000_000;
        else if (unit === 'B') numericVal = baseNum * 1_000_000_000;
        else if (unit === 'T') numericVal = baseNum * 1_000_000_000_000;
        else numericVal = baseNum;
      } else {
        return raw;
      }
    } else {
      const parsed = parseFloat(raw.replace(/[^\d.-]/g, ''));
      if (isNaN(parsed)) {
        return raw;
      }
      numericVal = parsed;
    }
  }

  if (isNaN(numericVal) || numericVal < 0) {
    return withSuffix ? '0 Views' : '0';
  }

  const kUnit = uppercase ? 'K' : 'k';
  const mUnit = uppercase ? 'M' : 'm';
  const bUnit = uppercase ? 'B' : 'b';

  let formattedNum = '';

  if (numericVal >= 1_000_000_000) {
    const val = (numericVal / 1_000_000_000).toFixed(decimalPlaces);
    formattedNum = `${val.replace(/\.0+$/, '')}${bUnit}`;
  } else if (numericVal >= 1_000_000) {
    const val = (numericVal / 1_000_000).toFixed(decimalPlaces);
    formattedNum = `${val.replace(/\.0+$/, '')}${mUnit}`;
  } else if (numericVal >= 10_000) {
    // Over 10k: e.g. 550K, 12.4K
    const val = (numericVal / 1_000).toFixed(decimalPlaces);
    formattedNum = `${val.replace(/\.0+$/, '')}${kUnit}`;
  } else if (numericVal >= 1_000) {
    // 1k - 9.9k: e.g. 1.2K or 5.4K
    const val = (numericVal / 1_000).toFixed(decimalPlaces);
    formattedNum = `${val.replace(/\.0+$/, '')}${kUnit}`;
  } else {
    formattedNum = Math.floor(numericVal).toLocaleString();
  }

  if (!withSuffix) {
    return formattedNum;
  }

  const suffix = numericVal === 1 ? ' View' : ' Views';
  return `${formattedNum}${suffix}`;
}

/**
 * Formats a generic number into compact '1.2M' or '550K' notation without 'views' suffix
 */
export function formatCompactNumber(
  num?: number | string | null,
  decimalPlaces: number = 1
): string {
  return formatViewCount(num, { withSuffix: false, decimalPlaces });
}

/**
 * Formats subscriber count with optional 'subscribers' suffix
 */
export function formatSubscriberCount(
  count?: number | string | null,
  withSuffix: boolean = true
): string {
  const compact = formatCompactNumber(count);
  if (!withSuffix) return compact;
  return `${compact} subscribers`;
}

/**
 * Sanitizes channel names:
 * - Removes 'District' from 'Visakhapatnam District' -> 'Visakhapatnam'
 * - Strips live/news suffixes
 */
export function sanitizeChannelName(name?: string | null): string {
  if (!name) return '';
  return name
    .replace(/\s*(\(Live News\)|\(Live & News\)|Live & News|Live News)\s*/gi, '')
    .replace(/\s+News$/i, '')
    .replace(/\bVisakhapatnam\s+District\b/gi, 'Visakhapatnam')
    .replace(/^Visakhapatnam\s+District$/gi, 'Visakhapatnam')
    .trim();
}

/**
 * Formats and sanitizes channel handles by removing 'news' (e.g., @visakhapatnam_news -> @visakhapatnam,
 * @visakhapatnam-news -> @visakhapatnam, @visakhapatnamnews -> @visakhapatnam).
 * Ensures a uniform, clean handle format prefixed with '@' and stripped of any 'news' suffixes or tags.
 */
export function formatChannelHandle(
  handle?: string | null,
  fallbackName?: string | null
): string {
  let h = (handle || '').trim();
  const cleanFallbackName = fallbackName ? sanitizeChannelName(fallbackName) : '';
  if (!h && cleanFallbackName) {
    h = `@${cleanFallbackName.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  }
  if (!h) return '@channel';
  if (!h.startsWith('@')) {
    h = `@${h}`;
  }

  // Remove trailing news variations: _news, -news, .news, or news (case-insensitive)
  // E.g. @visakhapatnam_news -> @visakhapatnam
  // @visakhapatnam-news -> @visakhapatnam
  // @visakhapatnamnews -> @visakhapatnam
  h = h.replace(/([_.-]?news)$/i, '');

  // If handle contains visakhapatnamdistrict, normalize to visakhapatnam
  h = h.replace(/@visakhapatnam[_.-]?district/gi, '@visakhapatnam');

  // If news is embedded as an isolated token/segment, e.g. @visakhapatnam_news_official -> @visakhapatnam_official
  h = h.replace(/([_.-]news)(?=[_.-]|$)/gi, '').replace(/(^@[_.-]?news[_.-])/gi, '@');

  // Strip trailing or duplicate underscores/dots/hyphens
  h = h.replace(/_+/g, '_').replace(/([_.-]+)$/, '');

  // If handle became just '@' or empty, derive from cleanFallbackName or default to '@channel'
  if (h === '@' || !h) {
    if (cleanFallbackName) {
      const cleanFallback = cleanFallbackName.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/news$/i, '');
      h = `@${cleanFallback || 'channel'}`;
    } else {
      h = '@channel';
    }
  }

  return h;
}

/**
 * Computes a standardized canonical key for a channel to prevent duplicate channels.
 * Distinguishes unique channels while collapsing duplicate variations
 * (e.g. "Dr. B. R. Ambedkar Konaseema", "Konaseema District News", "@konaseema", "@drbrambedkarkonaseema").
 */
export function getCanonicalChannelKey(c: {
  id?: string;
  name?: string;
  handle?: string;
  channelType?: string;
  locationInfo?: { state?: string; district?: string; city?: string };
} | null | undefined): string {
  if (!c) return '';
  if (c.id === 'ch-home') return 'ch-home';

  const rawName = (c.name || '').toLowerCase().trim();
  const rawHandle = (c.handle || '').toLowerCase().trim();
  const rawId = (c.id || '').toLowerCase().trim();
  const rawDistrict = (c.locationInfo?.district || '').toLowerCase().trim();
  const rawState = (c.locationInfo?.state || '').toLowerCase().trim();

  // Special canonicalization for West Godavari / Tadepalligudem channel
  if (
    rawName.includes('west godavari') ||
    rawName.includes('tadepalligudem') ||
    rawHandle.includes('westgodavari') ||
    rawHandle.includes('tadepalligudem') ||
    rawId.includes('westgodavari') ||
    rawDistrict.includes('west godavari')
  ) {
    return 'canonical-west-godavari';
  }

  // Special canonicalization for Konaseema / Dr. B. R. Ambedkar Konaseema
  if (
    rawName.includes('konaseema') ||
    rawHandle.includes('konaseema') ||
    rawId.includes('konaseema') ||
    rawDistrict.includes('konaseema')
  ) {
    return 'canonical-konaseema';
  }

  // Special canonicalization for Alluri Sitharama Raju
  if (
    rawName.includes('alluri') ||
    rawHandle.includes('alluri') ||
    rawId.includes('alluri') ||
    rawDistrict.includes('alluri')
  ) {
    return 'canonical-alluri-sitharama-raju';
  }

  // Special canonicalization for YSR Kadapa / Kadapa
  if (
    rawName.includes('kadapa') ||
    rawHandle.includes('kadapa') ||
    rawId.includes('kadapa') ||
    rawDistrict.includes('kadapa')
  ) {
    return 'canonical-ysr-kadapa';
  }

  // Generalized canonical key from handle & name
  const cleanName = rawName
    .replace(/\s*(\(live news\)|\(live & news\)|live & news|live news)\s*/gi, '')
    .replace(/\s+news$/i, '')
    .replace(/\s+district$/i, '')
    .replace(/^(dr\.?|shri|sri)\s+/i, '')
    .replace(/[^a-z0-9]/g, '');

  const cleanHandle = rawHandle
    .replace(/^@/, '')
    .replace(/([_.-]?news)$/i, '')
    .replace(/^(dr\.?|shri|sri)/i, '')
    .replace(/[^a-z0-9]/g, '');

  const stateSlug = rawState.replace(/[^a-z0-9]/g, '');
  const districtSlug = rawDistrict
    .replace(/^(dr\.?|shri|sri)\s+/i, '')
    .replace(/\s+district$/i, '')
    .replace(/[^a-z0-9]/g, '');

  if (districtSlug && stateSlug) {
    return `dist-${stateSlug}-${districtSlug}`;
  }

  return cleanHandle || cleanName || rawId;
}

/**
 * Deduplicates a list of channels ensuring exactly one canonical channel per handle/entity.
 * Specifically guarantees that duplicate representations (like two Dr. B. R. Ambedkar Konaseema channels)
 * are collapsed into a single canonical entry.
 */
export function deduplicateChannelsList<T extends {
  id?: string;
  name?: string;
  handle?: string;
  channelType?: any;
  locationInfo?: any;
  [key: string]: any;
}>(channelsList: T[]): T[] {
  const seenCanonicalKeys = new Set<string>();
  const seenHandles = new Set<string>();
  const seenNames = new Set<string>();
  const seenIds = new Set<string>();
  const result: T[] = [];

  for (const channel of channelsList) {
    if (!channel) continue;

    // Home channel is always preserved
    if (channel.id === 'ch-home') {
      if (!seenCanonicalKeys.has('ch-home')) {
        seenCanonicalKeys.add('ch-home');
        result.push(channel);
      }
      continue;
    }

    const canonKey = getCanonicalChannelKey(channel);
    const cleanHandle = formatChannelHandle(channel.handle, channel.name).toLowerCase();
    const cleanName = (channel.name || '').trim().replace(/\s+news$/i, '').toLowerCase();
    const channelId = (channel.id || '').toLowerCase();

    // Check if duplicate
    if (
      (canonKey && seenCanonicalKeys.has(canonKey)) ||
      (cleanHandle && seenHandles.has(cleanHandle)) ||
      (cleanName && seenNames.has(cleanName)) ||
      (channelId && seenIds.has(channelId))
    ) {
      continue;
    }

    if (canonKey) seenCanonicalKeys.add(canonKey);
    if (cleanHandle) seenHandles.add(cleanHandle);
    if (cleanName) seenNames.add(cleanName);
    if (channelId) seenIds.add(channelId);

    result.push({
      ...channel,
      handle: formatChannelHandle(channel.handle, channel.name),
    } as T);
  }

  return result;
}

/**
 * Removes prefix symbols, emojis, bullets, redundant tags from breaking news headlines.
 * e.g. "🔴 BREAKING: Live Regional..." -> "BREAKING: Live Regional..."
 * e.g. "⚡ [BREAKING HEADLINES]: Civic updates..." -> "Civic updates..."
 */
export function removeBreakingNewsPrefixSymbols(text?: string | null): string {
  if (!text) return '';
  return text
    // Strip leading emojis (red circle, lightning, agriculture, globe, etc.)
    .replace(/^[\s\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}🔴⚡🌾🏛️🌐🩺📚💡🌧️⭐🚨🔥📢✨🎉●★☆►▶•·\-_–—:]+/gu, '')
    // Strip redundant leading bracketed tags like [LIVE BROADCAST]:, [BREAKING HEADLINES]:
    .replace(/^\[\s*(LIVE BROADCAST|BREAKING HEADLINES|TODAY LIVE|TODAY HEADLINES|TOMORROW PREVIEW|TOMORROW SCHEDULE|BREAKING|LIVE)[^\]]*\]\s*:?\s*/i, '')
    // Clean any leftover leading punctuation, bullets, dashes or spaces
    .replace(/^[•●★☆►▶·\-_–—:\s]+/gu, '')
    .trim();
}

/**
 * Detects whether a news item headline or text refers to local / regional / district news
 * so that the header ticker strictly excludes local news and displays only international news,
 * events, greetings, and occasions.
 */
export function isLocalNewsText(text?: string | null): boolean {
  if (!text) return false;
  const lower = text.toLowerCase();
  const localKeywords = [
    'godavari', 'collectorate', 'panchayat', 'mandal', 'andhra', 'telangana',
    'hyderabad', 'visakhapatnam', 'amaravati', 'vijayawada', 'guntur', 'kurnool',
    'tirupati', 'kadapa', 'anantapur', 'nellore', 'prakasam', 'chittoor', 'krishna',
    'west godavari', 'east godavari', 'eluru', 'kakinada', 'bhimavaram', 'rajahmundry',
    'secunderabad', 'warangal', 'karimnagar', 'khammam', 'nizamabad', 'nalgonda',
    'district collector', 'taluk', 'village', 'rural health diagnostics', 'civic grievance',
    'civic dispatch', 'canal discharge', 'irrigation canal', 'paddy procurement',
    'state development', 'regional news', 'local infrastructure', 'southern districts',
    'regional ground reports', 'local markets', 'local market', 'regional civic',
    'district preparedness', 'local artisans', 'regional school', 'rural panchayats',
    'civic bulletin', 'district review', 'canal water', 'ground reports'
  ];
  return localKeywords.some((kw) => lower.includes(kw));
}

/**
 * Extracts capital prefix subheadings (e.g. "HEADLINE DISPATCH: ...") from main news headlines
 * so the capital prefix heading is placed on the red broadcast badge and the clean headline on the yellow banner.
 */
export function extractSubheadingPrefixAndTitle(headline?: string | null): { prefix: string; title: string } {
  if (!headline) return { prefix: 'Videx News', title: 'Global News & Regional Updates' };

  const clean = removeBreakingNewsPrefixSymbols(headline);

  // Match capital prefix before colon (e.g., "HEADLINE DISPATCH: ...", "SPECIAL BULLETIN: ...", "GLOBAL MARKETS: ...")
  const match = clean.match(/^([A-Z0-9\s&'/\\-]{2,35})\s*[:\u2014\-]\s*(.+)$/);
  if (match) {
    const rawPrefix = match[1].trim();
    const rawTitle = match[2].trim();
    if (rawPrefix.length >= 2 && rawTitle.length >= 3) {
      return {
        prefix: rawPrefix,
        title: rawTitle,
      };
    }
  }

  return {
    prefix: 'Videx News',
    title: clean || 'Global News & Regional Updates',
  };
}

export function getTodayHeaderNewsSamples(date: Date = new Date()): string[] {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const day = date.getDate();
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();

  return [
    `GLOBAL GREETINGS: Videx News extends heartfelt greetings and warmest wishes to international viewers worldwide celebrating today, ${month} ${day}, ${year}!`,
    `INTERNATIONAL OCCASION: Global communities celebrate World Peace, Cultural Harmony and Multilateral Innovation across all continents today.`,
    `WORLD SUMMIT: United Nations General Assembly ratifies landmark international treaty on peaceful space exploration, AI safety and climate resilience.`,
    `GLOBAL EVENTS: International World Clean Energy & Robotics Exposition convenes 140 nations unveiling next-generation fusion and green hydrogen grids.`,
    `INTERNATIONAL SCIENCE: James Webb Space Telescope and international astrophysics network confirm breakthrough atmospheric water vapor biosignatures on exoplanet.`,
    `GLOBAL OCCASIONS: Season's warmest greetings and felicitations to viewers across Europe, Americas, Asia, Africa, and Oceania on this joyous international occasion!`,
    `WORLD HEALTH DISPATCH: World Health Organization convenes global pandemic readiness taskforce, establishing universal diagnostics sharing framework.`,
    `INTERNATIONAL SPORTS: 32 national squads advance in the World Championship qualifiers before record-breaking global broadcast audiences worldwide.`,
    `GLOBAL MARKETS: International trade council reports cross-border clean tech investments exceed $180B with stabilization across global supply corridors.`,
    `WORLD CULTURAL HERITAGE: UNESCO designates four ancient maritime trade routes and international biosphere reserves onto the World Heritage Register.`
  ];
}

/**
 * Estimates video duration based on file size in bytes if metadata is unavailable.
 * Uses a conservative average bitrate estimate of 5 Mbps (standard 1080p).
 */
export function estimateVideoDuration(fileSize?: number | null): number {
  if (!fileSize || fileSize <= 0) return 0;
  // Bitrate estimation: 5 Mbps = 625,000 bytes per second
  const averageBitrateBytesPerSecond = 625000;
  return Math.floor(fileSize / averageBitrateBytesPerSecond);
}

/**
 * Formats a duration in total seconds into a readable time string (e.g., 125 -> "2:05").
 */
export function formatDurationSeconds(totalSeconds: number): string {
  if (isNaN(totalSeconds) || totalSeconds <= 0) return '0:00';
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  if (hrs > 0) {
    return `${hrs}:${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export const isDarkColor = (hex?: string): boolean => {
  if (!hex) return false;
  let cleanHex = hex.replace('#', '').trim();
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map((c) => c + c).join('');
  }
  if (cleanHex.length !== 6) return false;
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness < 155;
};

export const getTextColorForBg = (hex?: string): string => {
  return isDarkColor(hex) ? '#FFFFFF' : '#000000';
};
