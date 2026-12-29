import { Video } from '../types';

/**
 * Calculates a recommendation score for each video based on liked videos and watch history.
 * 
 * Factors considered:
 * - Matching category (high weight)
 * - Matching tags (medium weight)
 * - Matching channel (highest weight)
 * - Popularity base score (for cold start)
 * - Already liked penalty (moderate discount, so they don't clog up the recommendations)
 * - Already watched penalty (high discount, so user discovers fresh, unviewed content first)
 */
export function getPersonalizedRecommendations(
  allVideos: Video[],
  likedVideoIds: string[],
  historyIds: string[]
): { video: Video; score: number; reason: string }[] {
  if (!allVideos || allVideos.length === 0) return [];

  // Compile category, tag, and channel profiles with weights
  const categoryWeights: Record<string, number> = {};
  const tagWeights: Record<string, number> = {};
  const channelWeights: Record<string, number> = {};

  // Track if user has any active likes or history to determine if recommendations are fully cold
  const hasHistory = historyIds && historyIds.length > 0;
  const hasLikes = likedVideoIds && likedVideoIds.length > 0;

  // Process liked videos (explicit high-value interests)
  allVideos.forEach((v) => {
    if (likedVideoIds.includes(v.id)) {
      if (v.category) {
        categoryWeights[v.category] = (categoryWeights[v.category] || 0) + 4.0;
      }
      if (v.tags) {
        v.tags.forEach((t) => {
          const tag = t.toLowerCase().trim();
          tagWeights[tag] = (tagWeights[tag] || 0) + 2.5;
        });
      }
      if (v.channelId) {
        channelWeights[v.channelId] = (channelWeights[v.channelId] || 0) + 5.0;
      }
    }
  });

  // Process watch history (implicit interests, weight decays by frequency or is simple)
  if (hasHistory) {
    historyIds.forEach((histId, index) => {
      const v = allVideos.find((vid) => vid.id === histId);
      if (v) {
        // More recent watches (earlier in history list) get slightly higher weight
        const recencyWeight = Math.max(0.5, 1.5 - (index * 0.1));
        
        if (v.category) {
          categoryWeights[v.category] = (categoryWeights[v.category] || 0) + 1.5 * recencyWeight;
        }
        if (v.tags) {
          v.tags.forEach((t) => {
            const tag = t.toLowerCase().trim();
            tagWeights[tag] = (tagWeights[tag] || 0) + 0.8 * recencyWeight;
          });
        }
        if (v.channelId) {
          channelWeights[v.channelId] = (channelWeights[v.channelId] || 0) + 2.0 * recencyWeight;
        }
      }
    });
  }

  // Score all videos in the pool
  const scoredList = allVideos.map((v) => {
    let score = 0;
    let categoryMatched = false;
    let tagMatched = false;
    let channelMatched = false;

    // A. Base popularity score so that high-quality trending videos are recommended in cold start
    const views = v.viewsCount || 0;
    score += Math.log10(views + 1) * 0.2;

    // B. Category overlap
    if (v.category && categoryWeights[v.category]) {
      score += categoryWeights[v.category] * 2.0;
      categoryMatched = true;
    }

    // C. Tag overlap
    let matchingTagsCount = 0;
    if (v.tags) {
      v.tags.forEach((t) => {
        const tag = t.toLowerCase().trim();
        if (tagWeights[tag]) {
          score += tagWeights[tag] * 1.2;
          matchingTagsCount++;
        }
      });
    }
    tagMatched = matchingTagsCount > 0;

    // D. Channel/Creator overlap
    if (v.channelId && channelWeights[v.channelId]) {
      score += channelWeights[v.channelId] * 3.0;
      channelMatched = true;
    }

    // Determine the most elegant personalization explanation reason
    let reason = '';
    if (!hasLikes && !hasHistory) {
      reason = 'Trending on Videx';
    } else if (channelMatched && categoryMatched) {
      reason = 'Highly matched for you';
    } else if (channelMatched) {
      reason = `From a channel you watch`;
    } else if (categoryMatched) {
      reason = `Recommended in ${v.category}`;
    } else if (tagMatched) {
      reason = 'Based on your recent topics';
    } else {
      reason = 'Recommended for you';
    }

    // E. Penalty adjustments for fresh content delivery
    // If the video has already been liked, decrease its priority slightly so user sees new content
    if (likedVideoIds.includes(v.id)) {
      score *= 0.6; 
    }

    // If already watched, penalize heavily so they don't clog up the list
    if (historyIds.includes(v.id)) {
      score *= 0.35;
    }

    return { video: v, score, reason };
  });

  // Sort by score descending and return
  return scoredList.sort((a, b) => b.score - a.score);
}
