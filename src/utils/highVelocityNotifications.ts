import { Video, Channel, NotificationItem } from '../types';
import { formatViewCount } from './formatUtils';

export type TrendMetricOption = 'all' | 'high_velocity' | 'emerging' | 'all_time_high';

export interface VelocityInfo {
  viewsPerHour: number;
  velocityCategory: 'Emerging' | 'High Velocity' | 'All-Time High' | 'Standard';
  isHighVelocity: boolean;
  hoursElapsed: number;
}

const STORAGE_NOTIFIED_IDS = 'videx_notified_high_velocity_ids';
const STORAGE_PREFERENCE = 'videx_high_velocity_notifications_enabled';

/**
 * Parses approximate hours elapsed from uploadedAt string or timestamp
 */
export function getHoursElapsed(video: Video): number {
  if (video.uploadTimestamp && video.uploadTimestamp > 0) {
    const diffMs = Date.now() - video.uploadTimestamp;
    return Math.max(0.5, diffMs / (1000 * 60 * 60));
  }
  if (typeof video.createdAt === 'number' && video.createdAt > 0) {
    const diffMs = Date.now() - video.createdAt;
    return Math.max(0.5, diffMs / (1000 * 60 * 60));
  }
  if (video.uploadedAt) {
    const str = video.uploadedAt.toLowerCase();
    const hoursMatch = str.match(/(\d+)\s*(?:hour|hr)/);
    if (hoursMatch) return Math.max(0.5, parseInt(hoursMatch[1], 10));
    const minsMatch = str.match(/(\d+)\s*(?:min|minute)/);
    if (minsMatch) return Math.max(0.2, parseInt(minsMatch[1], 10) / 60);
    const daysMatch = str.match(/(\d+)\s*day/);
    if (daysMatch) return parseInt(daysMatch[1], 10) * 24;
    const weeksMatch = str.match(/(\d+)\s*week/);
    if (weeksMatch) return parseInt(weeksMatch[1], 10) * 24 * 7;
  }
  return 12; // default fallback 12 hours
}

/**
 * Calculates story viewership velocity and categorizes trend status
 */
export function calculateStoryVelocity(video: Video): VelocityInfo {
  const hours = getHoursElapsed(video);
  const views = Number(video.viewsCount || 0);
  const viewsPerHour = Math.round(views / hours);

  const isUrgent = video.status === 'LIVE' || video.status === 'live';
  const hasHighViews = views >= 45000;
  const isHighVelocity = viewsPerHour >= 1200 || (hasHighViews && hours <= 72) || isUrgent;

  let velocityCategory: VelocityInfo['velocityCategory'] = 'Standard';

  if (views >= 100000) {
    velocityCategory = 'All-Time High';
  } else if (isHighVelocity) {
    velocityCategory = 'High Velocity';
  } else if (hours <= 36 && viewsPerHour >= 350) {
    velocityCategory = 'Emerging';
  }

  return {
    viewsPerHour,
    velocityCategory,
    isHighVelocity,
    hoursElapsed: Math.round(hours * 10) / 10,
  };
}

/**
 * Check if browser Notification API is available
 */
export function isBrowserNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/**
 * Get current browser notification permission
 */
export function getBrowserNotificationPermission(): NotificationPermission {
  if (!isBrowserNotificationSupported()) {
    return 'denied';
  }
  try {
    return Notification.permission;
  } catch {
    return 'denied';
  }
}

/**
 * Check if the user enabled High Velocity notifications in app settings
 */
export function isHighVelocityNotificationEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = localStorage.getItem(STORAGE_PREFERENCE);
  return saved === null ? true : saved === 'true';
}

/**
 * Toggle user preference in localStorage
 */
export function setHighVelocityNotificationEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_PREFERENCE, enabled ? 'true' : 'false');
}

/**
 * Request notification permission from browser
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isBrowserNotificationSupported()) {
    return 'denied';
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setHighVelocityNotificationEnabled(true);
    }
    return permission;
  } catch (error) {
    console.warn('[High Velocity Notifications] Permission request failed:', error);
    return 'denied';
  }
}

/**
 * Read already notified video IDs from localStorage
 */
export function getNotifiedVideoIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(STORAGE_NOTIFIED_IDS);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

/**
 * Save notified video ID
 */
export function markVideoAsNotified(videoId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const ids = getNotifiedVideoIds();
    ids.add(videoId);
    // Keep max 200 IDs to avoid unbounded storage growth
    const arr = Array.from(ids).slice(-200);
    localStorage.setItem(STORAGE_NOTIFIED_IDS, JSON.stringify(arr));
  } catch (e) {
    console.warn('[High Velocity Notifications] Failed to save notified ID:', e);
  }
}

/**
 * Clear notified IDs (useful for reset/testing)
 */
export function resetNotifiedVideoIds(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_NOTIFIED_IDS);
}

/**
 * Fire native browser notification for a High Velocity story
 */
export function sendBrowserHighVelocityNotification(
  video: Video,
  channel: Channel,
  onOpenVideo?: (videoId: string) => void
): boolean {
  if (!isBrowserNotificationSupported() || Notification.permission !== 'granted') {
    return false;
  }

  const { viewsPerHour } = calculateStoryVelocity(video);
  const formattedViews = formatViewCount(video.viewsCount, { withSuffix: true });
  const title = `⚡ High Velocity Alert | ${channel.name}`;
  const body = `"${video.title}" reached High Velocity with ${formattedViews} (${viewsPerHour.toLocaleString()} views/hr)!`;

  try {
    const notification = new Notification(title, {
      body,
      icon: channel.avatar || video.thumbnailUrl || '/videx-logo.png',
      badge: video.thumbnailUrl || '/videx-logo.png',
      tag: `high-velocity-${video.id}`,
      data: {
        videoId: video.id,
        channelId: channel.id,
        url: window.location.href,
      },
      requireInteraction: false,
    });

    notification.onclick = () => {
      window.focus();
      if (onOpenVideo) {
        onOpenVideo(video.id);
      }
      window.dispatchEvent(
        new CustomEvent('videx_open_high_velocity_video', { detail: { videoId: video.id } })
      );
      notification.close();
    };

    // Dispatch toast event as supplementary visual feedback
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: `⚡ High Velocity Alert: ${channel.name} story is surging!`,
      })
    );

    return true;
  } catch (err) {
    console.warn('[High Velocity Notifications] Failed to create Notification instance:', err);
    return false;
  }
}

/**
 * Inspect subscribed channels and alert on any stories that reach High Velocity status.
 * Returns newly generated NotificationItems for the in-app notification center.
 */
export function checkAndNotifySubscribedHighVelocity(
  videos: Video[],
  channels: Channel[],
  onOpenVideo?: (videoId: string) => void
): NotificationItem[] {
  if (!isHighVelocityNotificationEnabled()) {
    return [];
  }

  const subscribedChannelMap = new Map<string, Channel>();
  for (const c of channels) {
    if (c.isSubscribed) {
      subscribedChannelMap.set(c.id, c);
    }
  }

  if (subscribedChannelMap.size === 0) {
    return [];
  }

  const notifiedIds = getNotifiedVideoIds();
  const newNotificationItems: NotificationItem[] = [];

  for (const video of videos) {
    // Must be from a subscribed channel
    const channel = subscribedChannelMap.get(video.channelId);
    if (!channel) continue;

    // Check if already notified
    if (notifiedIds.has(video.id)) continue;

    // Check if reaches High Velocity
    const velocityInfo = calculateStoryVelocity(video);
    if (velocityInfo.isHighVelocity) {
      markVideoAsNotified(video.id);

      // Trigger Browser Notification if permission granted
      if (isBrowserNotificationSupported() && Notification.permission === 'granted') {
        sendBrowserHighVelocityNotification(video, channel, onOpenVideo);
      }

      // Create in-app NotificationItem
      const formattedViews = formatViewCount(video.viewsCount, { withSuffix: true });
      newNotificationItems.push({
        id: `high-velocity-${video.id}-${Date.now()}`,
        title: `⚡ High Velocity: ${video.title} (${formattedViews})`,
        channelName: channel.name,
        avatar: channel.avatar || '',
        timeAgo: 'Just now',
        thumbnailUrl: video.thumbnailUrl || '',
        videoId: video.id,
        isUnread: true,
      });
    }
  }

  return newNotificationItems;
}

/**
 * Trigger a sample High Velocity alert for testing and verifying browser Notification delivery
 */
export async function simulateHighVelocityNotification(
  channels: Channel[],
  videos: Video[],
  onOpenVideo?: (videoId: string) => void
): Promise<{ success: boolean; message: string; granted: boolean }> {
  if (!isBrowserNotificationSupported()) {
    return {
      success: false,
      message: 'Browser Notification API is not supported in this environment.',
      granted: false,
    };
  }

  let permission = Notification.permission;
  if (permission !== 'granted') {
    permission = await requestNotificationPermission();
  }

  if (permission !== 'granted') {
    return {
      success: false,
      message: 'Notification permission was denied. Please allow notifications in browser settings to receive alerts.',
      granted: false,
    };
  }

  // Find a subscribed channel or use first channel
  const subscribedChannel = channels.find((c) => c.isSubscribed) || channels[0];
  if (!subscribedChannel) {
    return {
      success: false,
      message: 'No channel available to send notification.',
      granted: true,
    };
  }

  // Find a video from this channel or top video
  const targetVideo =
    videos.find((v) => v.channelId === subscribedChannel.id) ||
    videos[0] || {
      id: `sample-high-velocity-${Date.now()}`,
      title: 'Breaking: High Velocity Story Reaches Record Viewership Surge',
      description: 'Live broadcast story surging across digital feeds.',
      viewsCount: 68500,
      views: '68.5K views',
      channelId: subscribedChannel.id,
      channelName: subscribedChannel.name,
      channelAvatar: subscribedChannel.avatar,
      channelHandle: subscribedChannel.handle,
      channelSubscribers: subscribedChannel.subscribers,
      channelVerified: subscribedChannel.isVerified,
      thumbnailUrl: subscribedChannel.bannerUrl,
      videoUrl: '',
      duration: '4:15',
      durationSeconds: 255,
      uploadedAt: '1 hour ago',
      uploadTimestamp: Date.now() - 3600 * 1000,
      likes: 4200,
      dislikes: 12,
      commentsCount: 380,
      category: 'Breaking News',
      tags: ['High Velocity', 'Surge', 'Breaking'],
    };

  const sent = sendBrowserHighVelocityNotification(targetVideo, subscribedChannel, onOpenVideo);

  return {
    success: sent,
    message: sent
      ? `⚡ Browser notification dispatched for "${targetVideo.title}" from ${subscribedChannel.name}!`
      : 'Failed to dispatch browser notification.',
    granted: true,
  };
}
