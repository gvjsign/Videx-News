import React from 'react';
import { Video } from '../types';

export const DEFAULT_VIDEO_THUMBNAIL = '/default-video-thumbnail.svg';

/**
 * Returns a safe thumbnail URL, falling back to the branded default thumbnail
 * when the provided URL is empty, whitespace, or invalid.
 */
export function getVideoThumbnail(url?: string | null): string {
  if (!url || typeof url !== 'string') return DEFAULT_VIDEO_THUMBNAIL;
  const trimmed = url.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined' || trimmed === 'about:blank') {
    return DEFAULT_VIDEO_THUMBNAIL;
  }
  return trimmed;
}

/**
 * React image error handler that replaces broken thumbnails with the default thumbnail.
 * Guarded against infinite error loops.
 */
export function handleThumbnailError(e: React.SyntheticEvent<HTMLImageElement>): void {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = DEFAULT_VIDEO_THUMBNAIL;
}

// Curated high-resolution alternate scene frames for various categories
// Each video will have distinct, realistic companion keyframes
const CATEGORY_ALTERNATE_FRAMES: Record<string, string[]> = {
  News: [
    'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80', // News anchor desk
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&auto=format&fit=crop&q=80', // Press conference microphones
    'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&auto=format&fit=crop&q=80', // Global newspaper & headlines
    'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?w=800&auto=format&fit=crop&q=80', // Broadcast control room
  ],
  Technology: [
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80', // Cyber warfare / tech grid
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80', // Microchip architecture
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80', // Quantum neural visualizer
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80', // Software code development
  ],
  Environment: [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80', // Ocean coastline
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&auto=format&fit=crop&q=80', // Forest mist canopy
    'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=800&auto=format&fit=crop&q=80', // Wind turbines & green energy
    'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&auto=format&fit=crop&q=80', // Marine reef survey
  ],
  Science: [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80', // Earth orbit & satellite
    'https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=800&auto=format&fit=crop&q=80', // Laboratory research pipettes
    'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=800&auto=format&fit=crop&q=80', // Deep space observatory nebula
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80', // Scientific microscopy
  ],
  Entertainment: [
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80', // Concert stage & lasers
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&auto=format&fit=crop&q=80', // Cinema hall projector
    'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=800&auto=format&fit=crop&q=80', // Film camera shooting
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80', // Studio recording microphone
  ],
  Sports: [
    'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80', // Stadium night floodlights
    'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=800&auto=format&fit=crop&q=80', // Track sprint race
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop&q=80', // Athletic championship
    'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&auto=format&fit=crop&q=80', // Football pitch arena
  ],
  Business: [
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&auto=format&fit=crop&q=80', // Stock market trading screens
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80', // Financial district architecture
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&auto=format&fit=crop&q=80', // Executive strategic analysis
    'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&auto=format&fit=crop&q=80', // Financial growth telemetry
  ],
  Education: [
    'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&auto=format&fit=crop&q=80', // Classic library stacks
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&auto=format&fit=crop&q=80', // Digital classroom learning
    'https://images.unsplash.com/photo-1532619675605-1ede6c2ed2b0?w=800&auto=format&fit=crop&q=80', // Research study seminar
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80', // Academic campus notebook
  ],
};

// Fallback high quality frames
const GENERAL_ALTERNATE_FRAMES = [
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80',
];

/**
 * Returns a stable numeric hash from a string
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Retrieves an array of all available thumbnail frames for a video.
 * Always includes the primary thumbnail, plus 2-4 alternative keyframes.
 */
export function getAllThumbnailFrames(video: Video): string[] {
  const frames: string[] = [];

  // 1. Primary thumbnail
  frames.push(getVideoThumbnail(video.thumbnailUrl || video.thumbnail));

  // 2. Explicit previewFrames if specified on the video
  if (Array.isArray(video.previewFrames) && video.previewFrames.length > 0) {
    video.previewFrames.forEach((frame) => {
      if (frame && !frames.includes(frame)) {
        frames.push(frame);
      }
    });
  }

  // 3. Category or thematic companion frames
  const categoryKey = video.category && CATEGORY_ALTERNATE_FRAMES[video.category]
    ? video.category
    : 'News';
  const categoryPool = CATEGORY_ALTERNATE_FRAMES[categoryKey] || GENERAL_ALTERNATE_FRAMES;
  
  const seed = hashString(video.id || video.title || 'video');
  const poolLen = categoryPool.length;

  for (let i = 0; i < poolLen; i++) {
    const candidate = categoryPool[(seed + i) % poolLen];
    if (candidate && !frames.includes(candidate) && frames.length < 5) {
      frames.push(candidate);
    }
  }

  // 4. Ensure at least two distinct frames exist
  if (frames.length < 2 && video.thumbnailUrl) {
    const altFrame = video.thumbnailUrl.includes('?')
      ? `${video.thumbnailUrl}&crop=entropy&sat=120`
      : `${video.thumbnailUrl}?crop=entropy&sat=120`;
    frames.push(altFrame);
  }

  return frames;
}

/**
 * Gets a different thumbnail frame for a video when hovered.
 * Defaults to the 2nd frame (index 1), or cycles if index is provided.
 */
export function getAlternativeThumbnailFrame(video: Video, frameIndex = 1): string {
  const allFrames = getAllThumbnailFrames(video);
  if (allFrames.length === 0) {
    return getVideoThumbnail(video.thumbnailUrl || video.thumbnail);
  }
  if (allFrames.length === 1) {
    return allFrames[0];
  }

  // Select alternative frame (non-zero index)
  const normalizedIndex = (Math.max(1, frameIndex)) % allFrames.length;
  return allFrames[normalizedIndex] || allFrames[1] || allFrames[0];
}
