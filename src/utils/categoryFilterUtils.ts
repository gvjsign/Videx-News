import { Video } from '../types';

export interface FeedCategoryOption {
  id: string;
  label: string;
  count: number;
  isPrimary: boolean;
}

export const PRIMARY_FEED_CATEGORIES = [
  'All',
  'Breaking News',
  'Tech',
  'Science',
  'Sports',
] as const;

export function matchesVideoCategory(video: Video, selectedCategory: string): boolean {
  const cat = (selectedCategory || '').trim().toLowerCase();
  if (!cat || cat === 'all' || cat === 'all categories') {
    return true;
  }

  const vCat = (video.category || '').trim().toLowerCase();
  const title = (video.title || '').toLowerCase();
  const desc = (video.description || '').toLowerCase();
  const tags = Array.isArray(video.tags)
    ? video.tags.map((t) => t.toLowerCase().trim())
    : [];

  if (cat === 'breaking news' || cat === 'breaking') {
    if (video.isLive || String(video.status || '').toLowerCase() === 'live') return true;
    if (
      vCat === 'breaking news' ||
      vCat === 'breaking' ||
      vCat === 'news' ||
      vCat === 'local news' ||
      vCat === 'world news' ||
      vCat === 'current affairs' ||
      vCat === 'emergency' ||
      vCat.includes('breaking') ||
      vCat.includes('urgent')
    ) {
      return true;
    }
    if (
      tags.some((t) => t.includes('breaking') || t.includes('urgent') || t.includes('headline')) ||
      title.includes('breaking')
    ) {
      return true;
    }
    return false;
  }

  if (cat === 'tech' || cat === 'technology') {
    if (
      vCat === 'tech' ||
      vCat === 'technology' ||
      vCat === 'tech & gadgets' ||
      vCat === 'tech & cyber' ||
      vCat === 'ai & machine learning' ||
      vCat === 'react' ||
      vCat === 'software' ||
      vCat.includes('tech')
    ) {
      return true;
    }
    if (
      tags.some(
        (t) =>
          t === 'tech' ||
          t.includes('technology') ||
          t.includes('gadgets') ||
          t.includes('software') ||
          t === 'ai'
      ) ||
      /\b(tech|technology|software|ai|semiconductor|cyber|5g|fiber|gadget)\b/i.test(title)
    ) {
      return true;
    }
    return false;
  }

  if (cat === 'science') {
    if (
      vCat === 'science' ||
      vCat === 'space' ||
      vCat === 'space & cosmos' ||
      vCat === 'astronomy' ||
      vCat === 'astrophysics' ||
      vCat === 'research' ||
      vCat.includes('science') ||
      vCat.includes('space')
    ) {
      return true;
    }
    if (
      tags.some(
        (t) =>
          t.includes('science') ||
          t.includes('space') ||
          t.includes('isro') ||
          t.includes('nasa') ||
          t.includes('astronomy') ||
          t.includes('research')
      ) ||
      /\b(science|scientific|space|isro|nasa|quantum|climate|research|galaxy|satellite)\b/i.test(title)
    ) {
      return true;
    }
    return false;
  }

  if (cat === 'sports' || cat === 'sport') {
    if (
      vCat === 'sports' ||
      vCat === 'sport' ||
      vCat === 'cricket' ||
      vCat === 'football' ||
      vCat === 'olympics' ||
      vCat.includes('sport')
    ) {
      return true;
    }
    if (
      tags.some(
        (t) =>
          t.includes('sport') ||
          t.includes('cricket') ||
          t.includes('football') ||
          t.includes('olympics') ||
          t.includes('tournament')
      ) ||
      /\b(sports|cricket|football|soccer|tennis|badminton|olympics|championship|tournament|match)\b/i.test(
        title
      )
    ) {
      return true;
    }
    return false;
  }

  return (
    vCat === cat ||
    vCat.includes(cat) ||
    cat.includes(vCat) ||
    tags.some((t) => t === cat || t.includes(cat)) ||
    title.includes(cat) ||
    desc.includes(cat)
  );
}

export function buildDynamicFeedCategories(videos: Video[]): FeedCategoryOption[] {
  return PRIMARY_FEED_CATEGORIES.map((cat) => ({
    id: cat,
    label: cat,
    count:
      cat === 'All'
        ? videos.length
        : videos.filter((v) => matchesVideoCategory(v, cat)).length,
    isPrimary: true,
  }));
}
