const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function parseDateOrRelative(input?: string | number | Date): Date | null {
  if (!input) return null;
  if (input instanceof Date) return isNaN(input.getTime()) ? null : input;
  if (typeof input === 'number') {
    const d = new Date(input);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return null;

    // Check if numeric timestamp string (e.g. "1725900000000" or seconds "1725900000")
    if (/^\d{10,13}$/.test(trimmed)) {
      const num = parseInt(trimmed, 10);
      const d = new Date(trimmed.length === 10 ? num * 1000 : num);
      if (!isNaN(d.getTime())) return d;
    }

    // Check relative format like "4 days ago", "2 hours ago", "1 day ago", "3 weeks ago"
    const relMatch = trimmed.toLowerCase().match(/^(\d+)\s*(second|sec|minute|min|hour|hr|day|d|week|wk|month|mo|year|yr)s?\s*ago$/);
    if (relMatch) {
      const amount = parseInt(relMatch[1], 10);
      const unit = relMatch[2];
      const now = Date.now();
      let ms = 0;
      if (unit.startsWith('sec')) ms = amount * 1000;
      else if (unit.startsWith('min')) ms = amount * 60 * 1000;
      else if (unit.startsWith('h')) ms = amount * 3600 * 1000;
      else if (unit.startsWith('d')) ms = amount * 24 * 3600 * 1000;
      else if (unit.startsWith('w')) ms = amount * 7 * 24 * 3600 * 1000;
      else if (unit.startsWith('m')) ms = amount * 30 * 24 * 3600 * 1000;
      else if (unit.startsWith('y')) ms = amount * 365 * 24 * 3600 * 1000;
      return new Date(now - ms);
    }

    if (/^(just now|recently|today)$/i.test(trimmed)) {
      return new Date();
    }
    if (/^yesterday$/i.test(trimmed)) {
      return new Date(Date.now() - 24 * 3600 * 1000);
    }

    // YYYY-MM-DD or standard parseable string
    const match = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (match) {
      const year = parseInt(match[1], 10);
      const month = parseInt(match[2], 10) - 1;
      const day = parseInt(match[3], 10);
      const d = new Date(year, month, day);
      if (!isNaN(d.getTime())) return d;
    }

    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return null;
}

export function formatJoinedDate(input?: string | number | Date): string {
  if (!input) return '30 Aug 2026';
  return formatStrikeDate(input);
}

export function formatStrikeDate(input?: string | number | Date): string {
  if (!input) return '';
  const d = parseDateOrRelative(input);
  if (d) {
    const day = String(d.getDate()).padStart(2, '0');
    const month = MONTH_NAMES[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  }
  // If string contains relative or unparseable text, return a fallback real date rather than "4 days ago"
  if (typeof input === 'string') {
    if (/ago|recently|now/i.test(input)) {
      const now = new Date();
      const day = String(now.getDate()).padStart(2, '0');
      return `${day} ${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`;
    }
    return input;
  }
  return '';
}

export { formatViewCount, formatCompactNumber, formatSubscriberCount, estimateVideoDuration, formatDurationSeconds } from './formatUtils';

export function formatVideoDate(timestamp?: number | string | Date): string {
  if (!timestamp) return '08 Sep 2026';
  const d = parseDateOrRelative(timestamp);
  if (d) {
    const day = String(d.getDate()).padStart(2, '0');
    const month = MONTH_NAMES[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  }
  const formatted = formatStrikeDate(timestamp);
  if (formatted) return formatted;
  return '08 Sep 2026';
}

export function getVideoTimestamp(
  video?: { uploadTimestamp?: number | string; uploadedAt?: string | number; timestamp?: number | string; createdAt?: number | string } | number | string | null,
  hoverTimeSeconds?: number
): number {
  if (!video && (hoverTimeSeconds === undefined || hoverTimeSeconds === null)) return 0;

  let baseMs = 0;
  if (typeof video === 'number') {
    baseMs = video;
  } else if (typeof video === 'string') {
    const parsed = parseDateOrRelative(video);
    baseMs = parsed && !isNaN(parsed.getTime()) ? parsed.getTime() : 0;
  } else if (video) {
    const anyVid = video as any;
    const raw = anyVid.uploadTimestamp ?? anyVid.uploadedAt ?? anyVid.timestamp ?? anyVid.createdAt;
    if (typeof raw === 'number' && !isNaN(raw) && raw > 0) {
      baseMs = raw;
    } else if (raw) {
      const parsed = parseDateOrRelative(raw);
      if (parsed && !isNaN(parsed.getTime())) {
        baseMs = parsed.getTime();
      }
    }
  }

  // If hoverTimeSeconds is specified, return the video's absolute or relative timestamp offset
  if (typeof hoverTimeSeconds === 'number' && !isNaN(hoverTimeSeconds) && hoverTimeSeconds >= 0) {
    if (baseMs > 0) {
      return baseMs + Math.round(hoverTimeSeconds * 1000);
    }
    return Math.round(hoverTimeSeconds * 1000);
  }

  return baseMs;
}

export function formatCount(count?: number | string): string {
  if (count === undefined || count === null) return '0';
  if (typeof count === 'string') {
    const trimmed = count.trim();
    const cleaned = trimmed.replace(/\b(members|subscribers|subscriber|member|subs|views|view)\b/gi, '').trim();
    
    if (cleaned.match(/[KMB]$/i)) {
      return cleaned.toUpperCase();
    }
    
    const num = parseFloat(cleaned.replace(/,/g, ''));
    if (isNaN(num)) return cleaned;
    count = num;
  }
  
  if (count >= 1_000_000_000) {
    return (count / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + 'B';
  }
  if (count >= 1_000_000) {
    return (count / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (count >= 1_000) {
    return (count / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return count.toLocaleString();
}

export function formatTimeAgo(timestamp?: number | string | Date): string {
  if (!timestamp) return 'Recently';
  try {
    const time = typeof timestamp === 'number' ? timestamp : new Date(timestamp).getTime();
    if (isNaN(time)) return String(timestamp);
    const now = Date.now();
    const diff = Math.max(0, now - time);
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (years > 0) return `${years} year${years > 1 ? 's' : ''} ago`;
    if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
    if (weeks > 0) return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
  } catch {
    return 'Recently';
  }
}
