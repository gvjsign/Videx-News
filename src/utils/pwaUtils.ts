
export const CACHE_NAME = 'videx-videos-v1';

export const cacheVideo = async (url: string, videoId: string) => {
  try {
    const cache = await caches.open(CACHE_NAME);
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch video');
    await cache.put(videoId, response);
    
    // Track cache time
    const cacheTimes = JSON.parse(localStorage.getItem('videx_offline_cache_times') || '{}');
    cacheTimes[videoId] = Date.now();
    localStorage.setItem('videx_offline_cache_times', JSON.stringify(cacheTimes));
    
    return true;
  } catch (error) {
    console.error('Error caching video:', error);
    return false;
  }
};

export const isVideoCached = async (videoId: string) => {
  const cache = await caches.open(CACHE_NAME);
  const response = await cache.match(videoId);
  return !!response;
};

export const getCachedVideoIds = async () => {
  const cache = await caches.open(CACHE_NAME);
  const keys = await cache.keys();
  return keys.map(key => key.url.split('/').pop() || '').filter(Boolean);
};

export const getCachedVideoSize = async (videoId: string): Promise<number> => {
  const cache = await caches.open(CACHE_NAME);
  const response = await cache.match(videoId);
  if (!response) return 0;
  const blob = await response.blob();
  return blob.size;
};

export const removeCachedVideo = async (videoId: string) => {
  const cache = await caches.open(CACHE_NAME);
  const removed = await cache.delete(videoId);
  
  if (removed) {
    const cacheTimes = JSON.parse(localStorage.getItem('videx_offline_cache_times') || '{}');
    delete cacheTimes[videoId];
    localStorage.setItem('videx_offline_cache_times', JSON.stringify(cacheTimes));
  }
  return removed;
};

export const enforceOfflineStorageLimit = async (maxLimitMB: number) => {
  const maxLimitBytes = maxLimitMB * 1024 * 1024;
  const cachedIds = await getCachedVideoIds();
  
  const cacheTimes = JSON.parse(localStorage.getItem('videx_offline_cache_times') || '{}');
  
  const videosWithMeta = await Promise.all(
    cachedIds.map(async (id) => ({
      id,
      size: await getCachedVideoSize(id),
      cachedAt: cacheTimes[id] || 0
    }))
  );
  
  let currentTotalSize = videosWithMeta.reduce((sum, v) => sum + v.size, 0);
  
  if (currentTotalSize <= maxLimitBytes) return;
  
  // Sort by oldest first
  const sortedVideos = videosWithMeta.sort((a, b) => a.cachedAt - b.cachedAt);
  
  for (const video of sortedVideos) {
    if (currentTotalSize <= maxLimitBytes) break;
    await removeCachedVideo(video.id);
    currentTotalSize -= video.size;
  }
};
