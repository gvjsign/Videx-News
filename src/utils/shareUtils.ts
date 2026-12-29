/**
 * Web Share API Utility for Videx News
 * Enables sharing video news links and articles with social contacts (WhatsApp, Twitter/X, Facebook, Telegram, SMS, etc.)
 * with automatic fallback to Clipboard copy.
 */

export interface ShareDataPayload {
  title: string;
  text?: string;
  url?: string;
  id?: string;
  category?: string;
}

/**
 * Checks if the Web Share API is available in the current browser/environment.
 */
export function isWebShareSupported(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
}

/**
 * Generates the canonical shareable URL for a video or article.
 */
export function getCanonicalShareUrl(id?: string, customUrl?: string): string {
  if (customUrl && customUrl.startsWith('http')) {
    return customUrl;
  }
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://videxnews.in';
  if (id) {
    return `${origin}/#watch=${encodeURIComponent(id)}`;
  }
  return typeof window !== 'undefined' ? window.location.href : origin;
}

/**
 * Shares a news story, video, or article link using the Web Share API.
 * Falls back gracefully to clipboard copying if Web Share is not supported or rejected.
 */
export async function shareNewsStory(payload: ShareDataPayload): Promise<boolean> {
  const shareUrl = getCanonicalShareUrl(payload.id, payload.url);
  const cleanTitle = (payload.title || 'Videx News').trim();
  const shareText = payload.text || `${cleanTitle} • Videx News Ground Broadcast`;

  // 1. Try Web Share API
  if (isWebShareSupported()) {
    try {
      await navigator.share({
        title: cleanTitle,
        text: shareText,
        url: shareUrl,
      });

      // User successfully selected a contact/app to share
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('videx_show_toast', {
            detail: `🔗 Shared "${cleanTitle}" with contacts!`,
          })
        );
      }
      return true;
    } catch (err: any) {
      // If the user cancelled or closed the native share dialog, don't show an error
      if (err.name === 'AbortError') {
        return false;
      }
      console.warn('Web Share API invocation failed, falling back to clipboard:', err);
    }
  }

  // 2. Fallback: Copy link to clipboard
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('videx_show_toast', {
            detail: '📋 Videx News link copied to clipboard! Share with your social contacts.',
          })
        );
      }
      return true;
    }
  } catch (clipErr) {
    console.error('Clipboard copy fallback failed:', clipErr);
  }

  // 3. Fallback to older execCommand if clipboard fails
  try {
    const textArea = document.createElement('textarea');
    textArea.value = shareUrl;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    if (successful && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: '📋 News link copied to clipboard!',
        })
      );
      return true;
    }
  } catch (execErr) {
    console.error('execCommand fallback failed:', execErr);
  }

  return false;
}
