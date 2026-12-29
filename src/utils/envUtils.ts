/**
 * Environment detection utility for Google AI Studio vs. Published Mode
 */

export const isAIStudioActive = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Explicit query parameter override for testing or manual preview
    if (
      urlParams.get('publish') === 'true' ||
      urlParams.get('published') === 'true' ||
      urlParams.get('mode') === 'publish' ||
      urlParams.get('mode') === 'user'
    ) {
      return false;
    }
    if (urlParams.get('admin') === 'true' || urlParams.get('mode') === 'admin') {
      return true;
    }

    const host = (window.location.hostname || '').toLowerCase();

    // 1. Shared / Published Cloud Run preview container (e.g., ais-pre-...)
    // This is the public/published version for viewers
    if (host.startsWith('ais-pre-')) {
      return false;
    }

    // 2. Any published website with custom domain name (e.g., videxnews.com, mynews.in)
    // Runs in Published / User Mode always
    const isDevHost =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.startsWith('ais-dev-') ||
      host.includes('webcontainer');

    if (!isDevHost) {
      // It's a custom domain or external production deployment
      return false;
    }

    // 3. Inside Google AI Studio development container or editor
    return true;
  } catch (err) {
    console.error('Error detecting environment:', err);
    return false;
  }
};

/**
 * Returns true if the app is running in published mode (e.g. on a custom domain,
 * shared deployment, or user mode).
 */
export const isPublishMode = (): boolean => {
  return !isAIStudioActive();
};

export const getEnvironmentInfo = () => {
  const isAiStudio = isAIStudioActive();
  const isPublish = !isAiStudio;
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  return {
    isAiStudio,
    isPublishMode: isPublish,
    isCustomDomain: isPublish,
    hostname: host,
    label: isAiStudio ? 'Admin Dev Mode' : 'Published Mode',
    defaultRole: isAiStudio ? 'chief_admin' : 'user',
  };
};

