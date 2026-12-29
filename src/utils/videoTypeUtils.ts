import { Video } from '../types';

export type ContentTypeFilter = 'all' | 'live' | 'shorts' | 'long-form';

/**
 * Checks if a video represents a Live broadcast or live stream.
 */
export const isLiveVideo = (video: Video): boolean => {
  if (!video) return false;
  const statusUpper = video.status?.toUpperCase();
  if (statusUpper === 'LIVE') return true;
  if (video.duration?.toUpperCase() === 'LIVE') return true;
  if (video.category?.toLowerCase() === 'live') return true;
  if (video.tags && video.tags.some((t) => t.toLowerCase() === 'live' || t.toLowerCase() === 'livestream')) {
    return true;
  }
  if (video.title && /\b(live stream|livestream|🔴 live|live now)\b/i.test(video.title)) {
    return true;
  }
  return false;
};

/**
 * Checks if a video is short-form (<= 60 seconds or marked as Short).
 */
export const isShortVideo = (video: Video): boolean => {
  if (!video) return false;
  if (video.isShort) return true;
  if (video.category?.toLowerCase() === 'shorts') return true;
  if (video.tags && video.tags.some((t) => t.toLowerCase() === 'shorts' || t.toLowerCase() === 'short')) {
    return true;
  }
  if (video.title && (/#shorts\b/i.test(video.title) || /\b#short\b/i.test(video.title))) {
    return true;
  }
  if (typeof video.durationSeconds === 'number' && video.durationSeconds > 0 && video.durationSeconds <= 60) {
    return true;
  }
  if (video.duration && typeof video.duration === 'string') {
    const parts = video.duration.trim().split(':');
    if (parts.length === 2) {
      const min = parseInt(parts[0], 10);
      const sec = parseInt(parts[1], 10);
      if (!isNaN(min) && !isNaN(sec) && min * 60 + sec <= 60 && min * 60 + sec > 0) {
        return true;
      }
    }
  }
  return false;
};

/**
 * Checks if a video is standard long-form (not live and not short).
 */
export const isLongFormVideo = (video: Video): boolean => {
  if (!video) return false;
  return !isLiveVideo(video) && !isShortVideo(video);
};

/**
 * Evaluates whether a video matches the given ContentTypeFilter.
 */
export const matchesContentType = (video: Video, filter: ContentTypeFilter): boolean => {
  if (filter === 'all') return true;
  if (filter === 'live') return isLiveVideo(video);
  if (filter === 'shorts') return isShortVideo(video);
  if (filter === 'long-form') return isLongFormVideo(video);
  return true;
};

/**
 * Parses a video's duration into total seconds, returning null for live or unknown durations.
 */
export const parseDurationSeconds = (video: Video): number | null => {
  if (!video || isLiveVideo(video)) return null;
  if (typeof video.durationSeconds === 'number' && !isNaN(video.durationSeconds) && video.durationSeconds > 0) {
    return video.durationSeconds;
  }
  if (video.duration && typeof video.duration === 'string') {
    const clean = video.duration.trim();
    if (!clean || clean.toUpperCase() === 'LIVE') return null;
    const parts = clean.split(':').map((p) => parseInt(p, 10));
    if (parts.some((n) => isNaN(n) || n < 0)) return null;
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
    if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
  }
  return null;
};

