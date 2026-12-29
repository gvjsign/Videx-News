import JSZip from 'jszip';
import { Video } from '../types';

export interface ArchiveProgress {
  percent: number;
  currentTitle?: string;
  phase: 'preparing' | 'fetching' | 'compressing' | 'downloading' | 'done' | 'error';
  completedCount: number;
  totalCount: number;
}

/**
 * Sanitize a string for safe filesystem filename
 */
function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 50);
}

/**
 * Download a URL as Blob with graceful timeout and fallback
 */
async function fetchMediaBlob(url: string, timeoutMs = 8000): Promise<Blob | null> {
  if (!url) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const response = await fetch(url, {
      signal: controller.signal,
      mode: 'cors',
    });
    clearTimeout(timer);

    if (response.ok) {
      return await response.blob();
    }
  } catch (e) {
    // Graceful fallback for cross-origin restricted media assets
  }
  return null;
}

/**
 * Filter published videos from a video list.
 * Considers videos marked as 'Published', or videos without draft status.
 */
export function getPublishedVideos(videos: Video[]): Video[] {
  if (!Array.isArray(videos)) return [];
  return videos.filter((v) => {
    if (!v) return false;
    const status = (v as any).status;
    if (status) {
      return status.toLowerCase() === 'published' || status.toLowerCase() === 'active';
    }
    // Default published if no status field
    return true;
  });
}

/**
 * Archive user's published videos into a single compressed ZIP file.
 */
export async function downloadAllVideosAsZip(
  videos: Video[],
  options?: {
    channelName?: string;
    onProgress?: (progress: ArchiveProgress) => void;
  }
): Promise<boolean> {
  const publishedVideos = getPublishedVideos(videos);

  if (publishedVideos.length === 0) {
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: '⚠️ No published videos found to archive.',
      })
    );
    return false;
  }

  const { onProgress, channelName = 'My Channel' } = options || {};
  const zip = new JSZip();

  const now = new Date();
  const dateStamp = now.toISOString().slice(0, 10);
  const timeStamp = now.toTimeString().slice(0, 8).replace(/:/g, '-');
  const zipFilename = `videx-my-videos-${sanitizeFilename(channelName)}-${dateStamp}.zip`;

  try {
    onProgress?.({
      percent: 5,
      phase: 'preparing',
      completedCount: 0,
      totalCount: publishedVideos.length,
    });

    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: `📦 Archiving ${publishedVideos.length} published video${publishedVideos.length === 1 ? '' : 's'} into ZIP...`,
      })
    );

    // Create folders inside ZIP
    const videosFolder = zip.folder('videos');
    const thumbnailsFolder = zip.folder('thumbnails');
    const metadataFolder = zip.folder('metadata');

    let processedCount = 0;

    for (let i = 0; i < publishedVideos.length; i++) {
      const v = publishedVideos[i];
      const safeTitle = sanitizeFilename(v.title || `video_${i + 1}`);
      const indexPrefix = String(i + 1).padStart(2, '0');
      const baseFilename = `${indexPrefix}_${safeTitle}_${v.id}`;

      onProgress?.({
        percent: 10 + Math.round((i / publishedVideos.length) * 60),
        currentTitle: v.title,
        phase: 'fetching',
        completedCount: i,
        totalCount: publishedVideos.length,
      });

      // 1. Fetch & Store Video Media Asset
      let videoFetched = false;
      if (v.videoUrl) {
        const videoBlob = await fetchMediaBlob(v.videoUrl);
        if (videoBlob && videosFolder) {
          // Detect extension from type or URL
          const ext = v.videoUrl.endsWith('.webm') ? 'webm' : 'mp4';
          videosFolder.file(`${baseFilename}.${ext}`, videoBlob);
          videoFetched = true;
        }
      }

      // If video couldn't be fetched as a direct binary (e.g. CORS), provide a streaming descriptor and direct URL launcher
      if (!videoFetched && videosFolder) {
        const streamShortcut = `[InternetShortcut]\nURL=${v.videoUrl || ''}\n`;
        videosFolder.file(`${baseFilename}_stream_link.url`, streamShortcut);

        const m3uContent = `#EXTM3U\n#EXTINF:-1,${v.title}\n${v.videoUrl || ''}\n`;
        videosFolder.file(`${baseFilename}.m3u`, m3uContent);
      }

      // 2. Fetch & Store Thumbnail
      const thumbUrl = v.thumbnailUrl || v.thumbnail;
      if (thumbUrl && thumbnailsFolder) {
        const thumbBlob = await fetchMediaBlob(thumbUrl);
        if (thumbBlob) {
          thumbnailsFolder.file(`${baseFilename}_thumb.jpg`, thumbBlob);
        }
      }

      // 3. Store Individual Metadata
      if (metadataFolder) {
        const videoMetadata = {
          id: v.id,
          title: v.title,
          description: v.description || '',
          category: v.category || 'News',
          duration: v.duration || '0:00',
          durationSeconds: v.durationSeconds || 0,
          views: v.views || '0 views',
          likes: v.likes || 0,
          uploadedAt: v.uploadedAt || new Date().toISOString(),
          channelName: v.channelName || channelName,
          channelHandle: v.channelHandle || '',
          videoUrl: v.videoUrl || '',
          thumbnailUrl: thumbUrl || '',
          archivedAt: now.toISOString(),
          isDirectMediaBundled: videoFetched,
        };
        metadataFolder.file(
          `${baseFilename}_metadata.json`,
          JSON.stringify(videoMetadata, null, 2)
        );
      }

      processedCount++;
    }

    // 4. Create Root Archive Manifest
    const manifest = {
      archiveTitle: `Videx News - Published Videos Archive`,
      channelName,
      generatedAt: now.toISOString(),
      totalVideos: publishedVideos.length,
      videos: publishedVideos.map((v, idx) => ({
        index: idx + 1,
        id: v.id,
        title: v.title,
        category: v.category || 'News',
        duration: v.duration || '0:00',
        uploadedAt: v.uploadedAt,
        views: v.views,
        videoUrl: v.videoUrl,
      })),
    };
    zip.file('archive_manifest.json', JSON.stringify(manifest, null, 2));

    // 5. Create Human-Readable README.txt
    const readmeLines = [
      `============================================================`,
      `VIDEX NEWS - PUBLISHED VIDEOS ARCHIVE`,
      `Channel: ${channelName}`,
      `Export Date: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`,
      `Total Published Videos: ${publishedVideos.length}`,
      `============================================================`,
      ``,
      `ARCHIVE CONTENTS:`,
      `1. /videos/      - Direct MP4/WebM media files and streaming descriptors`,
      `2. /thumbnails/  - High-resolution video thumbnail graphics`,
      `3. /metadata/    - Structured JSON metadata files for each broadcast`,
      `4. archive_manifest.json - Complete machine-readable catalog`,
      ``,
      `PUBLISHED VIDEOS CATALOG:`,
      ...publishedVideos.map(
        (v, idx) =>
          `[${String(idx + 1).padStart(2, '0')}] ${v.title}\n     Category: ${v.category || 'News'} | Duration: ${v.duration || 'N/A'} | ID: ${v.id}\n     Stream: ${v.videoUrl || 'N/A'}\n`
      ),
      `============================================================`,
      `Generated by Videx News (Geddada Associates Broadcast Platform)`,
      `https://videxnews.org`,
      `============================================================`,
    ];
    zip.file('README.txt', readmeLines.join('\n'));

    // 6. Generate Compressed ZIP Blob
    onProgress?.({
      percent: 80,
      phase: 'compressing',
      completedCount: processedCount,
      totalCount: publishedVideos.length,
    });

    const zipBlob = await zip.generateAsync(
      {
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      },
      (metadata) => {
        onProgress?.({
          percent: 80 + Math.round(metadata.percent * 0.18),
          phase: 'compressing',
          completedCount: processedCount,
          totalCount: publishedVideos.length,
        });
      }
    );

    // 7. Trigger Browser Download
    onProgress?.({
      percent: 99,
      phase: 'downloading',
      completedCount: processedCount,
      totalCount: publishedVideos.length,
    });

    const downloadUrl = URL.createObjectURL(zipBlob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = zipFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(downloadUrl);

    onProgress?.({
      percent: 100,
      phase: 'done',
      completedCount: processedCount,
      totalCount: publishedVideos.length,
    });

    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: `✅ Downloaded archive "${zipFilename}" (${(zipBlob.size / 1024 / 1024).toFixed(1)} MB)!`,
      })
    );

    return true;
  } catch (error) {
    console.error('Failed to create videos zip archive:', error);
    onProgress?.({
      percent: 100,
      phase: 'error',
      completedCount: 0,
      totalCount: publishedVideos.length,
    });
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: '❌ Failed to create video zip archive. Please try again.',
      })
    );
    return false;
  }
}
