import { Channel, Video, ShortVideo } from '../types';

const SAMPLE_VIDEO_URLS = [
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
];

const SAMPLE_THUMBNAILS = [
  'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=960&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=960&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=960&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=960&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=960&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=960&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=960&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=960&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=960&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=960&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=960&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=960&auto=format&fit=crop&q=80',
];

const SHORT_THUMBNAILS = [
  'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=720&h=1280&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=720&h=1280&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=720&h=1280&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=720&h=1280&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=720&h=1280&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=720&h=1280&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1448375240586-882707db888b?w=720&h=1280&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=720&h=1280&auto=format&fit=crop&q=80',
];

interface VideoTemplate {
  title: (loc: string, state: string) => string;
  description: (loc: string, state: string) => string;
  category: string;
  duration: string;
  durationSeconds: number;
  tags: (loc: string) => string[];
  hoursAgo: number;
  status?: string;
}

const VIDEO_TEMPLATES: VideoTemplate[] = [
  {
    title: (loc) => `${loc} Morning Bulletin: Top Local Headlines & Civic Updates`,
    description: (loc, state) => `Complete morning news roundup covering infrastructure progress, public transit updates, and citizen reports across ${loc}, ${state}.`,
    category: 'Government',
    duration: '04:18',
    durationSeconds: 258,
    tags: (loc) => [loc, 'Morning Bulletin', 'Civic Updates', 'Local News'],
    hoursAgo: 2,
    status: 'NEW',
  },
  {
    title: (loc) => `${loc} Infrastructure Review: Road Expansion & Smart Lighting Plan`,
    description: (loc, state) => `Officials outline the latest timeline for arterial road upgrades, drainage restoration, and LED street lighting across ${loc}, ${state}.`,
    category: 'Business',
    duration: '06:42',
    durationSeconds: 402,
    tags: (loc) => [loc, 'Infrastructure', 'Development', 'Smart City'],
    hoursAgo: 9,
  },
  {
    title: (loc) => `Weather & Monsoon Outlook for ${loc}: 7-Day Forecast & Safety Tips`,
    description: (loc, state) => `Regional meteorological briefing detailing temperature trends, rainfall chances, and travel advisories for residents of ${loc}, ${state}.`,
    category: 'Weather',
    duration: '03:15',
    durationSeconds: 195,
    tags: (loc) => [loc, 'Weather', 'Forecast', 'Safety'],
    hoursAgo: 18,
  },
  {
    title: (loc) => `${loc} Market Watch: Commodity Prices, Traders & Supply Chain Brief`,
    description: (loc) => `Ground report from major wholesale and retail markets in ${loc} tracking fresh produce rates, farmer arrivals, and seasonal demand.`,
    category: 'Local Markets',
    duration: '05:27',
    durationSeconds: 327,
    tags: (loc) => [loc, 'Market Watch', 'Economy', 'Prices'],
    hoursAgo: 29,
  },
  {
    title: (loc) => `Inside ${loc}'s Digital Governance & Citizen Service Centers`,
    description: (loc, state) => `A closer look at how online utility billing, fast-track permits, and mobile grievance portals are transforming services in ${loc}, ${state}.`,
    category: 'Technology',
    duration: '07:54',
    durationSeconds: 474,
    tags: (loc) => [loc, 'Technology', 'Digital Governance', 'Services'],
    hoursAgo: 46,
  },
  {
    title: (loc) => `${loc} Agriculture Focus: Irrigation Update & Seasonal Crop Advisory`,
    description: (loc) => `Agricultural officers and local growers in ${loc} share canal water schedules, seed guidance, and procurement updates for the upcoming cycle.`,
    category: 'Agriculture',
    duration: '05:09',
    durationSeconds: 309,
    tags: (loc) => [loc, 'Agriculture', 'Irrigation', 'Farmers'],
    hoursAgo: 72,
  },
  {
    title: (loc) => `${loc} Community Spotlight: Youth Sports & Cultural Festival Highlights`,
    description: (loc) => `Highlights from local tournaments, school events, and evening cultural gatherings bringing neighborhoods together across ${loc}.`,
    category: 'Culture',
    duration: '04:46',
    durationSeconds: 286,
    tags: (loc) => [loc, 'Culture', 'Community', 'Sports'],
    hoursAgo: 98,
  },
  {
    title: (loc) => `${loc} Real Estate & Housing Update: New Residential Corridors`,
    description: (loc, state) => `An overview of emerging neighborhoods, connectivity projects, and buyer trends shaping the housing market in ${loc}, ${state}.`,
    category: 'Realestate',
    duration: '06:12',
    durationSeconds: 372,
    tags: (loc) => [loc, 'Real Estate', 'Housing', 'Urban Growth'],
    hoursAgo: 124,
  },
];

interface ShortTemplate {
  title: (loc: string) => string;
  musicTitle: string;
  tags: (loc: string) => string[];
}

const SHORT_TEMPLATES: ShortTemplate[] = [
  {
    title: (loc) => `60-Second Morning Headlines from ${loc}`,
    musicTitle: 'Newsroom Pulse Beat',
    tags: (loc) => [loc, 'Shorts', 'Headlines', 'Breaking'],
  },
  {
    title: (loc) => `${loc} Traffic & Commute Snapshot`,
    musicTitle: 'City Morning Flow',
    tags: (loc) => [loc, 'Shorts', 'Traffic', 'Commute'],
  },
  {
    title: (loc) => `Quick Weather Check in ${loc} Today`,
    musicTitle: 'Skyline Ambient',
    tags: (loc) => [loc, 'Shorts', 'Weather', 'Forecast'],
  },
  {
    title: (loc) => `Inside the Busy ${loc} Market This Morning`,
    musicTitle: 'Local Rhythm Instrumental',
    tags: (loc) => [loc, 'Shorts', 'Market', 'Local'],
  },
  {
    title: (loc) => `Evening Skyline View Over ${loc}`,
    musicTitle: 'Twilight Horizon',
    tags: (loc) => [loc, 'Shorts', 'Skyline', 'CityLife'],
  },
  {
    title: (loc) => `5 Civic Projects Underway in ${loc}`,
    musicTitle: 'Modern Civic Groove',
    tags: (loc) => [loc, 'Shorts', 'Development', 'Civic'],
  },
  {
    title: (loc) => `Street Voices: Residents React in ${loc}`,
    musicTitle: 'Documentary Bed',
    tags: (loc) => [loc, 'Shorts', 'Voices', 'Community'],
  },
  {
    title: (loc) => `Weekend Events Guide for ${loc}`,
    musicTitle: 'Upbeat Feature Theme',
    tags: (loc) => [loc, 'Shorts', 'Events', 'Weekend'],
  },
];

function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

function formatViewsLabel(count: number): string {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M views`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K views`;
  return `${count} views`;
}

function formatRelativeHours(hoursAgo: number): string {
  if (hoursAgo < 24) return `${hoursAgo} hours ago`;
  const days = Math.floor(hoursAgo / 24);
  if (days === 1) return '1 day ago';
  return `${days} days ago`;
}

function resolveChannelDisplay(channel: Channel) {
  const name = channel.name?.trim() || 'Local News';
  const loc = name;
  const state = channel.locationInfo?.state || 'India';
  const district = channel.locationInfo?.district || name;
  const city = channel.locationInfo?.city || name;
  const country = channel.locationInfo?.country || 'IN';
  const handle = channel.handle?.trim() || `@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  const avatar = channel.avatar || channel.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
  return { name, loc, state, district, city, country, handle, avatar };
}

export function generateSampleVideosForChannel(channel: Channel, count: number = 6): Video[] {
  if (!channel || !channel.id) return [];
  const seed = hashString(channel.id + ':' + (channel.name || ''));
  const { name, loc, state, district, city, country, handle, avatar } = resolveChannelDisplay(channel);
  const now = Date.now();
  const total = Math.min(count, VIDEO_TEMPLATES.length);
  const results: Video[] = [];

  for (let i = 0; i < total; i++) {
    const tplIdx = (seed + i) % VIDEO_TEMPLATES.length;
    const urlIdx = (seed + i * 3) % SAMPLE_VIDEO_URLS.length;
    const thumbIdx = (seed + i * 5) % SAMPLE_THUMBNAILS.length;
    const tpl = VIDEO_TEMPLATES[tplIdx];
    const viewsCount = 1800 + ((seed + i * 7919) % 48000);
    const likes = Math.max(85, Math.round(viewsCount * 0.065));
    const commentsCount = Math.max(12, Math.round(viewsCount * 0.008));
    const uploadTimestamp = now - (tpl.hoursAgo + i) * 3600 * 1000;

    results.push({
      id: `sample-vid-${channel.id}-${i + 1}`,
      title: tpl.title(loc, state),
      description: tpl.description(loc, state),
      videoUrl: SAMPLE_VIDEO_URLS[urlIdx],
      thumbnailUrl: SAMPLE_THUMBNAILS[thumbIdx],
      thumbnail: SAMPLE_THUMBNAILS[thumbIdx],
      duration: tpl.duration,
      durationSeconds: tpl.durationSeconds,
      views: formatViewsLabel(viewsCount),
      viewsCount,
      uploadedAt: formatRelativeHours(tpl.hoursAgo),
      uploadTimestamp,
      createdAt: uploadTimestamp,
      timestamp: uploadTimestamp,
      channelId: channel.id,
      channelName: name,
      channelHandle: handle,
      channelAvatar: avatar,
      channelSubscribers: channel.subscribers || `${Math.max(1, Math.round((channel.subscribersCount || 5000) / 1000))}K`,
      channelVerified: Boolean(channel.isVerified || channel.verified),
      userName: name,
      userAvatar: avatar,
      likes,
      dislikes: Math.max(2, Math.round(likes * 0.03)),
      category: tpl.category,
      tags: tpl.tags(loc),
      isShort: false,
      commentsCount,
      sharesCount: Math.max(18, Math.round(likes * 0.14)),
      status: tpl.status || 'Published',
      locationInfo: {
        country,
        state,
        district,
        city,
      },
    });
  }

  return results;
}

export function generateSampleShortsForChannel(channel: Channel, count: number = 6): ShortVideo[] {
  if (!channel || !channel.id) return [];
  const seed = hashString('shorts:' + channel.id + ':' + (channel.name || ''));
  const { name, loc, handle, avatar } = resolveChannelDisplay(channel);
  const total = Math.min(count, SHORT_TEMPLATES.length);
  const results: ShortVideo[] = [];

  for (let i = 0; i < total; i++) {
    const tplIdx = (seed + i) % SHORT_TEMPLATES.length;
    const urlIdx = (seed + i * 2) % SAMPLE_VIDEO_URLS.length;
    const thumbIdx = (seed + i * 3) % SHORT_THUMBNAILS.length;
    const tpl = SHORT_TEMPLATES[tplIdx];
    const likes = 420 + ((seed + i * 3571) % 9400);

    results.push({
      id: `sample-short-${channel.id}-${i + 1}`,
      title: tpl.title(loc),
      videoUrl: SAMPLE_VIDEO_URLS[urlIdx],
      thumbnailUrl: SHORT_THUMBNAILS[thumbIdx],
      channelId: channel.id,
      channelName: name,
      channelHandle: handle,
      channelAvatar: avatar,
      channelSubscribers: channel.subscribers || `${Math.max(1, Math.round((channel.subscribersCount || 5000) / 1000))}K`,
      channelVerified: Boolean(channel.isVerified || channel.verified),
      userName: name,
      userAvatar: avatar,
      likes,
      dislikes: Math.max(4, Math.round(likes * 0.02)),
      commentsCount: Math.max(16, Math.round(likes * 0.055)),
      sharesCount: Math.max(24, Math.round(likes * 0.12)),
      musicTitle: tpl.musicTitle,
      musicAuthor: `${name} Audio Desk`,
      tags: tpl.tags(loc),
    });
  }

  return results;
}

export function mergeChannelVideosWithSamples(
  realVideos: Video[],
  channel: Channel | null | undefined,
  minCount: number = 6
): Video[] {
  if (!channel || !channel.id) return realVideos;
  if (realVideos.length >= minCount) return realVideos;
  const needed = minCount - realVideos.length;
  const existingIds = new Set(realVideos.map((v) => v.id));
  const samples = generateSampleVideosForChannel(channel, minCount).filter(
    (v) => !existingIds.has(v.id)
  );
  return [...realVideos, ...samples.slice(0, needed)];
}

export function mergeChannelShortsWithSamples(
  realShorts: ShortVideo[],
  channel: Channel | null | undefined,
  minCount: number = 6
): ShortVideo[] {
  if (!channel || !channel.id) return realShorts;
  if (realShorts.length >= minCount) return realShorts;
  const needed = minCount - realShorts.length;
  const existingIds = new Set(realShorts.map((s) => s.id));
  const samples = generateSampleShortsForChannel(channel, minCount).filter(
    (s) => !existingIds.has(s.id)
  );
  return [...realShorts, ...samples.slice(0, needed)];
}
