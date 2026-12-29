import { Video } from '../types';

/**
 * Calculates a user-friendly read time indicator string (e.g., '5 min read')
 * for video news cards based on story content, description word count,
 * video duration, or deterministic seed.
 */
export function calculateVideoReadTime(video?: Partial<Video> | null): string {
  if (!video) return '4 min read';

  // 1. Explicit readTime property
  if (video.readTime && typeof video.readTime === 'string' && video.readTime.trim()) {
    const trimmed = video.readTime.trim();
    return trimmed.toLowerCase().includes('read') ? trimmed : `${trimmed} read`;
  }

  // 2. Calculate based on description/story word count
  const description = (video.description || '').trim();
  const title = (video.title || '').trim();
  const combinedText = `${title} ${description}`.trim();
  const words = combinedText.split(/\s+/).filter(Boolean).length;

  if (words >= 35) {
    // Average reading speed: ~180-200 wpm; for news summary briefs: ~45 words / min
    const minutes = Math.max(2, Math.min(15, Math.ceil(words / 45)));
    return `${minutes} min read`;
  }

  // 3. Estimate from video duration (seconds or string)
  if (typeof video.durationSeconds === 'number' && video.durationSeconds > 0 && video.durationSeconds !== 99999) {
    const videoMins = Math.max(1, Math.round(video.durationSeconds / 60));
    // Brief reading summary of a news video is typically 40%-70% of video runtime
    const readMins = Math.max(2, Math.min(12, Math.round(videoMins * 0.6) || 3));
    return `${readMins} min read`;
  }

  if (video.duration && video.duration.includes(':')) {
    const parts = video.duration.split(':').map(Number);
    if (parts.length >= 2 && !isNaN(parts[0])) {
      const durationMins = parts.length === 3 ? parts[0] * 60 + parts[1] : parts[0];
      const readMins = Math.max(2, Math.min(12, Math.round(durationMins * 0.6) || 3));
      return `${readMins} min read`;
    }
  }

  // 4. Deterministic hash-based fallback (3 to 7 min read)
  const seed = (video.id || '') + title + (video.category || '');
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const fallbackMins = (Math.abs(hash) % 5) + 3;
  return `${fallbackMins} min read`;
}
