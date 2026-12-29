import { Video, ShortVideo, Channel } from '../types';

/**
 * Three Core Video Tiers (Architectural Rule):
 * 1. My Videos: the videos uploaded by me in My Channel
 * 2. Channel Videos: the videos uploaded by all the members of the channel
 * 3. All Videos: Videos uploaded by the users in India
 */

/**
 * Checks whether a channel is "My Channel" (the current user's personal / home / owned channel).
 */
export function isMyChannel(channel?: Channel | null, currentUser?: any): boolean {
  if (!channel) return false;
  return Boolean(
    channel.isOwner ||
    channel.isCreatedByUser ||
    channel.isJoined ||
    channel.id === 'ch-home' ||
    channel.id === 'ch-user' ||
    channel.channelType === 'home' ||
    channel.name === 'Your Channel' ||
    channel.name === 'Alex Johnson' ||
    channel.name === 'gvksign' ||
    (currentUser?.id && channel.id === currentUser.id)
  );
}

/**
 * Checks whether a channelId matches "My Channel".
 */
export function isMyChannelId(channelId?: string | null, myHomeChannelId?: string): boolean {
  if (!channelId) return false;
  if (channelId === 'ch-home' || channelId === 'ch-user' || channelId === 'home') return true;
  if (myHomeChannelId && channelId === myHomeChannelId) return true;
  return false;
}

/**
 * Checks whether a video was uploaded by "me" (the current user/creator).
 */
export function isUploadedByMe(
  video: Video | Partial<Video>,
  currentUser?: any,
  yourVideoIds: string[] = []
): boolean {
  if (!video) return false;
  if (video.isCreatedByUser) return true;
  if (video.id && yourVideoIds.includes(video.id)) return true;
  if (video.id?.startsWith('v-upload-')) return true;
  if (video.id?.startsWith('v-user-')) return true;

  const vAny = video as any;
  if (currentUser) {
    if (vAny.uploadedBy && vAny.uploadedBy === currentUser.id) return true;
    if (vAny.userId && vAny.userId === currentUser.id) return true;
    if (vAny.uploadedByEmail && currentUser.email && vAny.uploadedByEmail === currentUser.email) return true;
  }

  const localName = typeof window !== 'undefined' ? localStorage.getItem('videx_user_name') : null;
  if (localName && (video.userName === localName || video.channelName === localName)) {
    return true;
  }

  if (
    video.userName === 'Alex Johnson' ||
    video.channelName === 'Alex Johnson' ||
    video.userName === 'West Godavari' ||
    video.channelName === 'West Godavari' ||
    video.userName === 'Tadepalligudem' ||
    video.channelName === 'Tadepalligudem' ||
    video.userName === 'gvksign'
  ) {
    return true;
  }

  return false;
}

/**
 * 1. MY VIDEOS: The videos uploaded by me in My Channel.
 */
export function getMyVideos(
  allVideos: Video[],
  myHomeChannelId: string = 'ch-home',
  currentUser?: any,
  yourVideoIds: string[] = []
): Video[] {
  const filtered = allVideos.filter((v) => {
    if (v.channelId === 'ch-home' || v.isCreatedByUser) return true;
    const inMyChannel = isMyChannelId(v.channelId, myHomeChannelId);
    const uploadedByMe = isUploadedByMe(v, currentUser, yourVideoIds);
    return inMyChannel && uploadedByMe;
  });
  return filtered.sort((a, b) => (b.uploadTimestamp || 0) - (a.uploadTimestamp || 0));
}

/**
 * 2. CHANNEL VIDEOS: The videos uploaded by all the members of the channel.
 */
export function getChannelVideos(
  allVideos: Video[],
  channelId: string
): Video[] {
  if (!channelId) return [];
  return allVideos.filter((v) => {
    if (channelId === 'ch-home' || channelId === 'home' || channelId === 'ch-district-westgodavari') {
      return (
        v.channelId === 'ch-home' ||
        v.channelId === 'home' ||
        v.channelId === 'ch-district-westgodavari' ||
        v.channelName?.toLowerCase() === 'west godavari' ||
        v.channelName?.toLowerCase() === 'tadepalligudem'
      );
    }
    return v.channelId === channelId;
  });
}

/**
 * 3. ALL VIDEOS: Videos uploaded by the users in India.
 */
export function getAllVideos(allVideos: Video[]): Video[] {
  return allVideos;
}

/**
 * 1b. MY SHORTS: The shorts uploaded by me in My Channel.
 */
export function getMyShorts(
  allShorts: ShortVideo[],
  myHomeChannelId: string = 'ch-home',
  currentUser?: any
): ShortVideo[] {
  return allShorts.filter((s) => {
    const inMyChannel = isMyChannelId(s.channelId, myHomeChannelId) || s.channelId === 'ch-district-westgodavari';
    const uploadedByMe =
      s.isCreatedByUser ||
      s.id?.startsWith('short-sample-') ||
      s.id?.startsWith('short-upload-') ||
      (currentUser && s.userName === currentUser.displayName) ||
      s.userName === 'Alex Johnson' ||
      s.userName === 'West Godavari' ||
      s.userName === 'Tadepalligudem' ||
      s.userName === 'gvksign' ||
      s.channelName === 'West Godavari' ||
      s.channelName === 'Tadepalligudem' ||
      s.channelName === 'Alex Johnson';
    return inMyChannel || uploadedByMe;
  });
}

/**
 * 2b. CHANNEL SHORTS: The shorts uploaded by all the members of the channel.
 */
export function getChannelShorts(
  allShorts: ShortVideo[],
  channelId: string,
  channel?: Channel | null
): ShortVideo[] {
  if (!channelId && !channel) return [];
  const targetId = (channelId || channel?.id || '').toLowerCase();
  const channelName = (channel?.name || '').toLowerCase();
  const channelHandle = (channel?.handle || '').toLowerCase().replace(/^@/, '');
  const district = (channel?.locationInfo?.district || '').toLowerCase();
  const isHomeOrJoined =
    targetId === 'ch-home' ||
    targetId === 'home' ||
    targetId.includes('westgodavari') ||
    channelName.includes('west godavari') ||
    channelName.includes('tadepalligudem') ||
    Boolean(channel?.isJoined) ||
    Boolean(channel?.isOwner) ||
    channel?.channelType === 'home' ||
    Boolean(channel?.isCreatedByUser);

  const seenIds = new Set<string>();
  const results: ShortVideo[] = [];

  for (const s of allShorts) {
    if (!s || !s.id || seenIds.has(s.id)) continue;

    const sChannelId = (s.channelId || '').toLowerCase();
    const sChannelName = (s.channelName || '').toLowerCase();
    const sChannelHandle = (s.channelHandle || '').toLowerCase().replace(/^@/, '');
    const sDistrict = ((s as any).locationInfo?.district || '').toLowerCase();

    let matches = false;

    // 1. Direct channelId match
    if (sChannelId && (sChannelId === targetId || (channel?.id && sChannelId === channel.id.toLowerCase()))) {
      matches = true;
    }

    // 2. If viewing user's joined / home channel (e.g. West Godavari / ch-home)
    if (!matches && isHomeOrJoined) {
      if (sChannelId === 'ch-home' || sChannelId === 'home' || sChannelId === 'ch-user' || sChannelId === 'ch-district-westgodavari') {
        matches = true;
      } else if (s.isCreatedByUser) {
        matches = true;
      } else if (s.id?.startsWith('short-sample-') || s.id?.startsWith('short-upload-') || s.id?.startsWith('short-wg-')) {
        matches = true;
      } else if (
        s.userName === 'West Godavari' ||
        s.userName === 'Tadepalligudem' ||
        s.userName === 'Alex Johnson' ||
        s.userName === 'gvksign' ||
        sChannelName === 'geddada vijaykumar' ||
        sChannelName === 'alex johnson' ||
        sChannelName === 'your channel' ||
        sChannelName === 'my channel' ||
        sChannelName.includes('west godavari') ||
        sChannelName.includes('tadepalligudem') ||
        sChannelHandle.includes('westgodavari') ||
        sChannelHandle.includes('tadepalligudem')
      ) {
        matches = true;
      }
    }

    // 3. Exact or matching Channel Name / Handle
    if (!matches && channelName && sChannelName) {
      if (sChannelName === channelName || sChannelName.includes(channelName) || channelName.includes(sChannelName)) {
        matches = true;
      }
    }
    if (!matches && channelHandle && sChannelHandle) {
      if (sChannelHandle === channelHandle || sChannelHandle.includes(channelHandle) || channelHandle.includes(sChannelHandle)) {
        matches = true;
      }
    }

    // 4. District name matching
    if (!matches && district) {
      const cleanDist = district.replace(/\s+/g, '');
      if (
        sChannelName.includes(district) ||
        sChannelHandle.includes(cleanDist) ||
        (sDistrict && sDistrict.includes(district))
      ) {
        matches = true;
      }
    }

    // 5. Target ID slug matching (e.g. 'visakhapatnam' in 'ch-district-visakhapatnam')
    if (!matches && targetId) {
      const slug = targetId.replace(/^ch-(district-)?/, '').replace(/[^a-z0-9]/g, '');
      if (slug && (sChannelName.replace(/[^a-z0-9]/g, '').includes(slug) || sChannelHandle.includes(slug) || sChannelId.includes(slug))) {
        matches = true;
      }
    }

    if (matches) {
      seenIds.add(s.id);
      results.push(s);
    }
  }

  return results;
}

/**
 * 3b. ALL SHORTS: Shorts uploaded by the users in India.
 */
export function getAllShorts(allShorts: ShortVideo[]): ShortVideo[] {
  return allShorts;
}
