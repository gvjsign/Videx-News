import { useEffect, useState, useCallback } from 'react';
import { ReactionType, VideoReactions } from '../types';
import { offlineActionSyncService } from '../services/offlineActionSyncService';

const STORAGE_PREFIX = 'videx_reactions_';
const EVENT_NAME = 'videx_reactions_updated';

/**
 * Returns initial reaction values deterministically based on videoId and initialLikes
 */
export function getInitialReactions(videoId: string, initialLikes = 0, isLiked = false): VideoReactions {
  if (typeof window === 'undefined') {
    return {
      like: initialLikes,
      insightful: Math.max(1, Math.floor(initialLikes * 0.3)),
      breaking: Math.max(1, Math.floor(initialLikes * 0.15)),
      userReaction: isLiked ? 'like' : null,
    };
  }

  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${videoId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.like === 'number') {
        return {
          like: parsed.like || 0,
          insightful: parsed.insightful ?? parsed.love ?? Math.max(1, Math.floor(parsed.like * 0.3)),
          breaking: parsed.breaking ?? parsed.surprise ?? Math.max(1, Math.floor(parsed.like * 0.15)),
          userReaction: parsed.userReaction || null,
        };
      }
    }
  } catch {
    // Ignore storage errors
  }

  // Derive pseudo-random but deterministic counts from videoId characters
  let seed = 0;
  for (let i = 0; i < videoId.length; i++) {
    seed += videoId.charCodeAt(i);
  }
  const insightfulMultiplier = 0.2 + (seed % 20) / 100; // 0.20 to 0.39
  const breakingMultiplier = 0.08 + (seed % 15) / 100; // 0.08 to 0.22

  const baseLikes = Math.max(0, initialLikes);
  const insightfulCount = Math.max(2, Math.floor(baseLikes * insightfulMultiplier) || (seed % 12) + 3);
  const breakingCount = Math.max(1, Math.floor(baseLikes * breakingMultiplier) || (seed % 8) + 2);

  const initial: VideoReactions = {
    like: isLiked && baseLikes === 0 ? 1 : baseLikes,
    insightful: insightfulCount,
    breaking: breakingCount,
    userReaction: isLiked ? 'like' : null,
  };

  try {
    localStorage.setItem(`${STORAGE_PREFIX}${videoId}`, JSON.stringify(initial));
  } catch {
    // Ignore storage errors
  }

  return initial;
}

export function saveVideoReactions(videoId: string, reactions: VideoReactions): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${videoId}`, JSON.stringify(reactions));
  } catch {
    // Ignore storage errors
  }

  // Enqueue for background offline sync to Firestore
  offlineActionSyncService.enqueueAction('REACTION', {
    videoId,
    reactions,
    video: {
      id: videoId,
      likesCount: reactions.like,
      userReaction: reactions.userReaction,
    },
  });

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(EVENT_NAME, {
        detail: { videoId, reactions },
      })
    );
  }
}

export function updateVideoReaction(
  videoId: string,
  type: ReactionType,
  current: VideoReactions
): VideoReactions {
  const next: VideoReactions = {
    like: current.like || 0,
    insightful: current.insightful || 0,
    breaking: current.breaking || 0,
    heart: current.heart,
    laugh: current.laugh,
    userReaction: null,
  };

  const key = (type === 'heart' || type === 'love') ? 'insightful' : (type === 'laugh' || type === 'surprise') ? 'breaking' : type;

  if (current.userReaction === key) {
    // Toggle off
    const currentVal = next[key] ?? 0;
    next[key] = Math.max(0, currentVal - 1);
    next.userReaction = null;
  } else {
    // If switching from another reaction, decrement the previous one
    if (current.userReaction) {
      const prevKey = current.userReaction;
      if (prevKey in next) {
        const prevVal = next[prevKey as keyof VideoReactions] as number | undefined;
        if (typeof prevVal === 'number') {
          (next as any)[prevKey] = Math.max(0, prevVal - 1);
        }
      }
    }
    // Increment the new reaction
    const currentVal = (next[key] as number | undefined) ?? 0;
    (next as any)[key] = currentVal + 1;
    next.userReaction = key as ReactionType;
  }

  saveVideoReactions(videoId, next);
  return next;
}

/**
 * Hook to manage video reaction state and stay synchronized across multiple components
 */
export function useVideoReactions(videoId: string, initialLikes = 0, isLiked = false) {
  const [reactions, setReactions] = useState<VideoReactions>(() =>
    getInitialReactions(videoId, initialLikes, isLiked)
  );

  useEffect(() => {
    setReactions(getInitialReactions(videoId, initialLikes, isLiked));
  }, [videoId, initialLikes, isLiked]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<{ videoId: string; reactions: VideoReactions }>;
      if (customEvent.detail && customEvent.detail.videoId === videoId) {
        setReactions(customEvent.detail.reactions);
      }
    };

    window.addEventListener(EVENT_NAME, handleUpdate);
    return () => window.removeEventListener(EVENT_NAME, handleUpdate);
  }, [videoId]);

  const react = useCallback(
    (type: ReactionType) => {
      setReactions((prev) => updateVideoReaction(videoId, type, prev));
    },
    [videoId]
  );

  return { reactions, react };
}
