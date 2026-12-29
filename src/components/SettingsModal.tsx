import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  User,
  Sliders,
  Tv,
  Save,
  Check,
  RotateCcw,
  Sun,
  Moon,
  Bell,
  Play,
  Volume2,
  HardDrive,
  Globe,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Camera,
  Trash2,
  Share2,
  AlertCircle,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { Channel, DEFAULT_AVATAR } from '../types';
import { INDIA_LOCATIONS } from '../data/indiaLocations';
import { COUNTRIES } from '../data/countries';
import { getLocationsForCountry } from '../data/locations';

export type SettingsModalTab = 'profile' | 'user-settings' | 'channels';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: SettingsModalTab;
  currentUser?: any;
  currentUserRole?: string;
  channels?: Channel[];
  onUpdateChannel?: (channelId: string, updated: Partial<Channel>) => void;
  onSelectChannel?: (channelId: string) => void;
  isDarkMode?: boolean;
  toggleDarkMode?: () => void;
  isOfflineMode?: boolean;
  onOfflineModeChange?: (val: boolean) => void;
  isAutoRefreshEnabled?: boolean;
  onAutoRefreshChange?: (val: boolean) => void;
  autoPlay?: boolean;
  onAutoPlayChange?: (val: boolean) => void;
  tickerSpeed?: number;
  onTickerSpeedChange?: (speed: number) => void;
  onNavigate?: (sec: string) => void;
  activeCountry?: string;
  onCountryChange?: (countryCode: string) => void;
  onStateChange?: (state: string) => void;
  onCityChange?: (city: string) => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
];

const PRESET_BANNERS = [
  'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'profile',
  currentUser,
  currentUserRole = 'user',
  channels = [],
  onUpdateChannel,
  onSelectChannel,
  isDarkMode = false,
  toggleDarkMode,
  isOfflineMode = false,
  onOfflineModeChange,
  isAutoRefreshEnabled = true,
  onAutoRefreshChange,
  autoPlay = true,
  onAutoPlayChange,
  tickerSpeed = 15,
  onTickerSpeedChange,
  onNavigate,
  activeCountry,
  onCountryChange,
  onStateChange,
  onCityChange,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsModalTab>(initialTab);

  // Sync tab when initialTab prop updates
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  // Handle Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // ==========================================
  // 1. USER PROFILE STATE
  // ==========================================
  const [userName, setUserName] = useState(() => localStorage.getItem('videx_user_name') || currentUser?.displayName || 'Citizen Reporter');
  const [userHandle, setUserHandle] = useState(() => localStorage.getItem('videx_user_handle') || '@reporter');
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('videx_user_email') || currentUser?.email || 'reporter@videxnews.local');
  const [userBio, setUserBio] = useState(() => localStorage.getItem('videx_user_bio') || 'Field Reporter & Community News Contributor');
  const [userAvatar, setUserAvatar] = useState(() => localStorage.getItem('videx_user_avatar') || currentUser?.photoURL || DEFAULT_AVATAR);
  const [userCountry, setUserCountry] = useState(() => localStorage.getItem('videxUserCountry') || 'IN');
  const [userState, setUserState] = useState(() => localStorage.getItem('videx_user_state') || 'Andhra Pradesh');
  const [userDistrict, setUserDistrict] = useState(() => localStorage.getItem('videx_user_district') || 'West Godavari');
  const [userCity, setUserCity] = useState(() => localStorage.getItem('videx_user_city') || 'Tadepalligudem');
  const [profileSaveFeedback, setProfileSaveFeedback] = useState<'idle' | 'saved' | 'error'>('idle');

  // ==========================================
  // 2. USER SETTINGS STATE
  // ==========================================
  const [localAutoPlay, setLocalAutoPlay] = useState<boolean>(() => {
    const saved = localStorage.getItem('videx_autoplay');
    return saved !== null ? saved === 'true' : autoPlay;
  });
  const [localAutoRefresh, setLocalAutoRefresh] = useState<boolean>(() => {
    const saved = localStorage.getItem('videx_auto_refresh_enabled');
    return saved !== null ? saved === 'true' : isAutoRefreshEnabled;
  });
  const [localOfflineMode, setLocalOfflineMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('videx_offline_mode');
    return saved !== null ? saved === 'true' : isOfflineMode;
  });
  const [localTickerSpeed, setLocalTickerSpeed] = useState<number>(tickerSpeed);
  const [captionLanguage, setCaptionLanguage] = useState(() => localStorage.getItem('videx_caption_language') || 'English');
  const [streamQuality, setStreamQuality] = useState(() => localStorage.getItem('videx_stream_quality') || '1080p');
  const [playbackSpeed, setPlaybackSpeed] = useState(() => localStorage.getItem('videx_playback_speed') || '1.0x');
  const [breakingNewsAlerts, setBreakingNewsAlerts] = useState<boolean>(() => localStorage.getItem('videx_breaking_alerts') !== 'false');
  const [audioChimes, setAudioChimes] = useState<boolean>(() => localStorage.getItem('videx_audio_chimes') === 'true');
  const [userSettingsSaveFeedback, setUserSettingsSaveFeedback] = useState<'idle' | 'saved' | 'error'>('idle');

  // ==========================================
  // 3. CHANNEL SETTINGS STATE
  // ==========================================
  const activeJoinedChannel = useMemo(() => {
    const joinedId = typeof window !== 'undefined' ? localStorage.getItem('videx_joined_channel_id') : null;
    if (joinedId) {
      const found = channels.find((c) => c.id === joinedId);
      if (found) return found;
    }
    return (
      channels.find((c) => c.isJoined || c.channelType === 'home' || c.isOwner) ||
      channels.find((c) => c.id === 'ch-district-westgodavari') ||
      channels[0]
    );
  }, [channels]);

  const targetChannelId = activeJoinedChannel?.id || 'ch-home';

  const [channelName, setChannelName] = useState(() => localStorage.getItem('videx_channel_name') || activeJoinedChannel?.name || 'West Godavari');
  const [channelHandle, setChannelHandle] = useState(() => activeJoinedChannel?.handle || `@${(channelName || 'channel').toLowerCase().replace(/\s+/g, '')}`);
  const [channelDesc, setChannelDesc] = useState(() => activeJoinedChannel?.description || 'Ground field journalism and live community updates from Videx News.');
  const [channelAvatar, setChannelAvatar] = useState(() => activeJoinedChannel?.avatar || activeJoinedChannel?.avatarUrl || userAvatar);
  const [channelBanner, setChannelBanner] = useState(() => activeJoinedChannel?.bannerUrl || PRESET_BANNERS[0]);
  const [channelCountry, setChannelCountry] = useState(() => activeJoinedChannel?.locationInfo?.country || activeCountry || localStorage.getItem('videxUserCountry') || 'IN');
  const [channelState, setChannelState] = useState(() => activeJoinedChannel?.locationInfo?.state || 'Andhra Pradesh');
  const [channelDistrict, setChannelDistrict] = useState(() => activeJoinedChannel?.locationInfo?.district || 'West Godavari');
  const [channelCity, setChannelCity] = useState(() => activeJoinedChannel?.locationInfo?.city || 'Tadepalligudem');
  const [channelNotificationPref, setChannelNotificationPref] = useState<'all' | 'personalized' | 'none'>(
    activeJoinedChannel?.notificationPreference || 'all'
  );
  // Social links
  const [channelYoutube, setChannelYoutube] = useState(() => activeJoinedChannel?.socialLinks?.youtube || '');
  const [channelTwitter, setChannelTwitter] = useState(() => activeJoinedChannel?.socialLinks?.twitter || '');
  const [channelWhatsapp, setChannelWhatsapp] = useState(() => activeJoinedChannel?.socialLinks?.whatsapp || '');
  const [channelTelegram, setChannelTelegram] = useState(() => activeJoinedChannel?.socialLinks?.telegram || '');
  const [channelSaveFeedback, setChannelSaveFeedback] = useState<'idle' | 'saved' | 'error'>('idle');
  const [channelLocationSaveFeedback, setChannelLocationSaveFeedback] = useState<'idle' | 'saved' | 'error'>('idle');
  const [isChannelLocationDirty, setIsChannelLocationDirty] = useState<boolean>(false);
  const [channelErrorMessage, setChannelErrorMessage] = useState<string | null>(null);
  const [isChannelDirty, setIsChannelDirty] = useState<boolean>(false);

  // Sync channel fields when active channel changes
  useEffect(() => {
    if (activeJoinedChannel) {
      const savedName = localStorage.getItem('videx_channel_name') || activeJoinedChannel.name;
      const nextCountry = activeJoinedChannel.locationInfo?.country || activeCountry || localStorage.getItem('videxUserCountry') || 'IN';
      const nextState = activeJoinedChannel.locationInfo?.state || 'Andhra Pradesh';
      const nextDistrict = activeJoinedChannel.locationInfo?.district || 'West Godavari';
      const nextCity = activeJoinedChannel.locationInfo?.city || 'Tadepalligudem';

      setChannelName(savedName);
      setChannelHandle(activeJoinedChannel.handle || `@${savedName.toLowerCase().replace(/\s+/g, '')}`);
      setChannelDesc(activeJoinedChannel.description || 'Ground field journalism and live community updates from Videx News.');
      setChannelAvatar(activeJoinedChannel.avatar || activeJoinedChannel.avatarUrl || userAvatar);
      setChannelBanner(activeJoinedChannel.bannerUrl || PRESET_BANNERS[0]);
      setChannelCountry(nextCountry);
      setChannelState(nextState);
      setChannelDistrict(nextDistrict);
      setChannelCity(nextCity);
      // Automatically mirror user location from the active channel
      setUserCountry(nextCountry);
      setUserState(nextState);
      setUserDistrict(nextDistrict);
      setUserCity(nextCity);
      setChannelNotificationPref(activeJoinedChannel.notificationPreference || 'all');
      setChannelYoutube(activeJoinedChannel.socialLinks?.youtube || '');
      setChannelTwitter(activeJoinedChannel.socialLinks?.twitter || '');
      setChannelWhatsapp(activeJoinedChannel.socialLinks?.whatsapp || '');
      setChannelTelegram(activeJoinedChannel.socialLinks?.telegram || '');
      setIsChannelDirty(false);
      setIsChannelLocationDirty(false);
      setChannelLocationSaveFeedback('idle');
      setChannelErrorMessage(null);
    }
  }, [activeJoinedChannel?.id, isOpen, activeCountry]);

  // Available states and districts for the selected channel country
  const channelCountryLocations = useMemo(() => {
    try {
      return getLocationsForCountry(channelCountry || 'IN');
    } catch {
      return INDIA_LOCATIONS;
    }
  }, [channelCountry]);

  const channelStateOptions = useMemo(() => {
    const names = channelCountryLocations.map((s) => s.state).filter(Boolean);
    if (channelState && !names.some((n) => n.toLowerCase() === channelState.toLowerCase())) {
      return [channelState, ...names];
    }
    return names;
  }, [channelCountryLocations, channelState]);

  const channelDistrictOptions = useMemo(() => {
    const found = channelCountryLocations.find((s) => s.state.toLowerCase() === channelState.toLowerCase());
    const names = found ? found.districts.map((d) => d.name) : ['All Districts'];
    if (channelDistrict && !names.some((n) => n.toLowerCase() === channelDistrict.toLowerCase())) {
      return [channelDistrict, ...names];
    }
    return names;
  }, [channelCountryLocations, channelState, channelDistrict]);

  const channelCountryLabel = useMemo(() => {
    return COUNTRIES.find((c) => c.code === (channelCountry || 'IN'))?.name || channelCountry || 'India';
  }, [channelCountry]);

  // Helper to automatically sync user location from channel settings
  const syncUserLocationFromChannel = (country: string, state: string, district: string, city: string) => {
    const cleanCountry = (country || 'IN').trim();
    const cleanState = (state || '').trim();
    const cleanDistrict = (district || '').trim();
    const cleanCity = (city || '').trim();

    setUserCountry(cleanCountry);
    setUserState(cleanState);
    setUserDistrict(cleanDistrict);
    setUserCity(cleanCity);

    localStorage.setItem('videxUserCountry', cleanCountry);
    if (cleanState) {
      localStorage.setItem('videx_user_state', cleanState);
      localStorage.setItem('videx_user_selected_state', cleanState);
    }
    if (cleanDistrict) localStorage.setItem('videx_user_district', cleanDistrict);
    if (cleanCity) {
      localStorage.setItem('videx_user_city', cleanCity);
      localStorage.setItem('videx_user_selected_city', cleanCity);
    }

    if (onCountryChange) onCountryChange(cleanCountry);
    if (onStateChange && cleanState) onStateChange(cleanState);
    if (onCityChange && cleanCity) onCityChange(cleanCity);

    window.dispatchEvent(new Event('countryChange'));
    window.dispatchEvent(
      new CustomEvent('videx_channel_location_updated', {
        detail: {
          channelId: targetChannelId,
          country: cleanCountry,
          state: cleanState || 'all',
          district: cleanDistrict,
          city: cleanCity || 'all',
        },
      })
    );
  };

  // ==========================================
  // SAVE HANDLERS
  // ==========================================

  // 1. Save User Profile
  const handleSaveProfile = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmedName = userName.trim();
    if (!trimmedName) return;

    try {
      localStorage.setItem('videx_user_name', trimmedName);
      localStorage.setItem('videx_user_handle', userHandle.trim());
      localStorage.setItem('videx_user_email', userEmail.trim());
      localStorage.setItem('videx_user_bio', userBio.trim());
      localStorage.setItem('videx_user_avatar', userAvatar);
      // User location stays automatically synced with channel location settings
      localStorage.setItem('videxUserCountry', channelCountry || userCountry || 'IN');
      localStorage.setItem('videx_user_state', channelState || userState);
      localStorage.setItem('videx_user_district', channelDistrict || userDistrict);
      localStorage.setItem('videx_user_city', (channelCity || userCity).trim());

      window.dispatchEvent(
        new CustomEvent('videx_user_profile_updated', {
          detail: {
            name: trimmedName,
            handle: userHandle.trim(),
            email: userEmail.trim(),
            bio: userBio.trim(),
            avatar: userAvatar,
            country: channelCountry || userCountry || 'IN',
            state: channelState || userState,
            district: channelDistrict || userDistrict,
            city: (channelCity || userCity).trim(),
          },
        })
      );

      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: `✓ User profile updated for ${trimmedName}.`,
        })
      );

      setProfileSaveFeedback('saved');
      setTimeout(() => setProfileSaveFeedback('idle'), 3000);
    } catch {
      setProfileSaveFeedback('error');
    }
  };

  // 2. Save User Settings
  const handleSaveUserSettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      localStorage.setItem('videx_autoplay', localAutoPlay ? 'true' : 'false');
      localStorage.setItem('videx_auto_refresh_enabled', localAutoRefresh ? 'true' : 'false');
      localStorage.setItem('videx_offline_mode', localOfflineMode ? 'true' : 'false');
      localStorage.setItem('videx_ticker_speed', localTickerSpeed.toString());
      localStorage.setItem('videx_caption_language', captionLanguage);
      localStorage.setItem('videx_stream_quality', streamQuality);
      localStorage.setItem('videx_playback_speed', playbackSpeed);
      localStorage.setItem('videx_breaking_alerts', breakingNewsAlerts ? 'true' : 'false');
      localStorage.setItem('videx_audio_chimes', audioChimes ? 'true' : 'false');

      if (onAutoPlayChange) onAutoPlayChange(localAutoPlay);
      if (onAutoRefreshChange) onAutoRefreshChange(localAutoRefresh);
      if (onOfflineModeChange) onOfflineModeChange(localOfflineMode);
      if (onTickerSpeedChange) onTickerSpeedChange(localTickerSpeed);

      window.dispatchEvent(new CustomEvent('videx_settings_saved', { detail: { success: true } }));
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: '✓ User preferences saved successfully.',
        })
      );

      setUserSettingsSaveFeedback('saved');
      setTimeout(() => setUserSettingsSaveFeedback('idle'), 3000);
    } catch {
      setUserSettingsSaveFeedback('error');
    }
  };

  // 3. Save Channel Settings (FIX FOR THE SAVE BUTTON AFTER CHANNEL SETTINGS)
  const handleSaveChannelSettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmedName = channelName.trim();
    if (!trimmedName) {
      setChannelErrorMessage('Channel name cannot be empty.');
      setChannelSaveFeedback('error');
      return;
    }

    const rawHandle = channelHandle.trim().replace(/^@+/, '').replace(/\s+/g, '').toLowerCase();
    const normalizedHandle = rawHandle
      ? `@${rawHandle}`
      : `@${trimmedName.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

    const updates: Partial<Channel> = {
      name: trimmedName,
      handle: normalizedHandle,
      description: channelDesc.trim(),
      avatar: channelAvatar.trim(),
      avatarUrl: channelAvatar.trim(),
      bannerUrl: channelBanner.trim(),
      notificationPreference: channelNotificationPref,
      locationInfo: {
        country: channelCountry || 'IN',
        state: channelState.trim(),
        district: channelDistrict.trim(),
        city: channelCity.trim(),
      },
      socialLinks: {
        ...(activeJoinedChannel?.socialLinks || {}),
        youtube: channelYoutube.trim(),
        twitter: channelTwitter.trim(),
        whatsapp: channelWhatsapp.trim(),
        telegram: channelTelegram.trim(),
      },
    };

    try {
      if (onUpdateChannel && activeJoinedChannel) {
        onUpdateChannel(activeJoinedChannel.id, updates);
      }

      localStorage.setItem('videx_channel_name', trimmedName);
      syncUserLocationFromChannel(channelCountry, channelState, channelDistrict, channelCity);

      try {
        const rawCh = localStorage.getItem('videx_all_channels');
        if (rawCh) {
          const parsed = JSON.parse(rawCh);
          const updatedAll = parsed.map((c: any) => (c.id === targetChannelId ? { ...c, ...updates } : c));
          localStorage.setItem('videx_all_channels', JSON.stringify(updatedAll));
        }
      } catch {}

      window.dispatchEvent(
        new CustomEvent('videx_channel_name_updated', {
          detail: { channelId: targetChannelId, name: trimmedName, handle: normalizedHandle },
        })
      );
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: `✓ Channel settings saved for ${trimmedName}.`,
        })
      );

      setChannelHandle(normalizedHandle);
      setIsChannelDirty(false);
      setIsChannelLocationDirty(false);
      setChannelErrorMessage(null);
      setChannelSaveFeedback('saved');
      setTimeout(() => setChannelSaveFeedback('idle'), 3000);
    } catch {
      setChannelErrorMessage('Failed to save channel settings. Please try again.');
      setChannelSaveFeedback('error');
    }
  };

  // Dedicated Save handler right next to Channel Country, State, District & City
  const handleSaveChannelLocation = () => {
    const locationUpdate = {
      country: (channelCountry || 'IN').trim(),
      state: channelState.trim(),
      district: channelDistrict.trim(),
      city: channelCity.trim(),
    };

    try {
      if (onUpdateChannel && activeJoinedChannel) {
        onUpdateChannel(activeJoinedChannel.id, {
          locationInfo: {
            ...(activeJoinedChannel.locationInfo || {}),
            ...locationUpdate,
          },
        });
      }

      syncUserLocationFromChannel(
        locationUpdate.country,
        locationUpdate.state,
        locationUpdate.district,
        locationUpdate.city
      );

      try {
        const rawCh = localStorage.getItem('videx_all_channels');
        if (rawCh) {
          const parsed = JSON.parse(rawCh);
          const updatedAll = parsed.map((c: any) =>
            c.id === targetChannelId
              ? { ...c, locationInfo: { ...(c.locationInfo || {}), ...locationUpdate } }
              : c
          );
          localStorage.setItem('videx_all_channels', JSON.stringify(updatedAll));
        }
      } catch {}

      const locSummary = [locationUpdate.city, locationUpdate.state, locationUpdate.country]
        .filter(Boolean)
        .join(', ');
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: `✓ Channel location saved (${locSummary}) & user location synced automatically.`,
        })
      );

      setIsChannelLocationDirty(false);
      setChannelLocationSaveFeedback('saved');
      setTimeout(() => setChannelLocationSaveFeedback('idle'), 3000);
    } catch {
      setChannelLocationSaveFeedback('error');
      setTimeout(() => setChannelLocationSaveFeedback('idle'), 3000);
    }
  };

  const handleResetChannel = () => {
    if (activeJoinedChannel) {
      setChannelName(activeJoinedChannel.name || '');
      setChannelHandle(activeJoinedChannel.handle || '');
      setChannelDesc(activeJoinedChannel.description || '');
      setChannelAvatar(activeJoinedChannel.avatar || activeJoinedChannel.avatarUrl || userAvatar);
      setChannelBanner(activeJoinedChannel.bannerUrl || PRESET_BANNERS[0]);
      setChannelCountry(activeJoinedChannel.locationInfo?.country || activeCountry || 'IN');
      setChannelState(activeJoinedChannel.locationInfo?.state || 'Andhra Pradesh');
      setChannelDistrict(activeJoinedChannel.locationInfo?.district || 'West Godavari');
      setChannelCity(activeJoinedChannel.locationInfo?.city || '');
      setChannelNotificationPref(activeJoinedChannel.notificationPreference || 'all');
      setChannelYoutube(activeJoinedChannel.socialLinks?.youtube || '');
      setChannelTwitter(activeJoinedChannel.socialLinks?.twitter || '');
      setChannelWhatsapp(activeJoinedChannel.socialLinks?.whatsapp || '');
      setChannelTelegram(activeJoinedChannel.socialLinks?.telegram || '');
      setIsChannelDirty(false);
      setIsChannelLocationDirty(false);
      setChannelLocationSaveFeedback('idle');
      setChannelErrorMessage(null);
      setChannelSaveFeedback('idle');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Settings and Preferences"
      id="videx-settings-modal-overlay"
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden text-zinc-900 dark:text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-md shadow-red-600/20">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white tracking-tight">
                Settings &amp; Controls
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                User Profile, App Preferences &amp; Channel Station
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onNavigate && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('Settings');
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                title="Open full page view"
              >
                <span>Full Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              id="btn-settings-modal-close"
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Close settings popup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Top 3-Pillar Tab Navigation */}
        <div className="flex items-center gap-2 px-5 sm:px-6 pt-3 pb-2 border-b border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0 overflow-x-auto no-scrollbar">
          <button
            type="button"
            id="tab-modal-profile"
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'profile'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <User className="w-4 h-4" />
            <span>User Profile</span>
          </button>

          <button
            type="button"
            id="tab-modal-user-settings"
            onClick={() => setActiveTab('user-settings')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'user-settings'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>User Settings</span>
          </button>

          <button
            type="button"
            id="tab-modal-channels"
            onClick={() => setActiveTab('channels')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'channels'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Tv className="w-4 h-4" />
            <span>Channel Settings</span>
            {isChannelDirty && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
            )}
          </button>
        </div>

        {/* Modal Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 custom-scrollbar">
          {/* ========================================================= */}
          {/* TAB 1: USER PROFILE */}
          {/* ========================================================= */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-6 animate-in fade-in duration-150">
              {/* Profile Card Banner */}
              <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 shadow-xs">
                <div className="relative shrink-0 group">
                  <img
                    src={userAvatar}
                    alt={userName}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-white dark:border-zinc-800 shadow-md"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs border-2 border-white dark:border-zinc-900">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="flex-1 min-w-0 text-center sm:text-left space-y-1">
                  <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                    <h3 className="text-lg font-black text-zinc-900 dark:text-white truncate">
                      {userName || 'Citizen Reporter'}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/80">
                      {currentUserRole === 'chief_admin' ? 'Chief Admin' : currentUserRole === 'admin' ? 'Admin' : 'Citizen Member'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {userHandle} • {userEmail}
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-1 italic pt-0.5">
                    &ldquo;{userBio}&rdquo;
                  </p>
                </div>
              </div>

              {/* Avatar Selector Gallery */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Select Profile Avatar
                </label>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {PRESET_AVATARS.map((url, idx) => {
                    const isSelected = userAvatar === url;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setUserAvatar(url)}
                        className={`relative w-12 h-12 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-red-600 ring-2 ring-red-500/30 scale-105'
                            : 'border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        <img src={url} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                        {isSelected && (
                          <div className="absolute inset-0 bg-red-600/20 flex items-center justify-center">
                            <Check className="w-4 h-4 text-white drop-shadow" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form Input Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Full Display Name
                  </label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    User Handle
                  </label>
                  <input
                    type="text"
                    value={userHandle}
                    onChange={(e) => setUserHandle(e.target.value)}
                    placeholder="@handle"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Reporter Bio &amp; Credentials
                  </label>
                  <textarea
                    rows={2}
                    value={userBio}
                    onChange={(e) => setUserBio(e.target.value)}
                    placeholder="Describe your journalistic beat, city, or interests..."
                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                  />
                </div>
              </div>

              {/* Automatic Location (Synced from Channel Settings) */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    <MapPin className="w-4 h-4 text-red-600" />
                    <span>Automatic Location (From Channel)</span>
                  </div>
                  <button
                    type="button"
                    id="btn-modal-edit-location-in-channel"
                    onClick={() => setActiveTab('channels')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-white dark:bg-zinc-800 text-red-600 dark:text-red-400 border border-zinc-200 dark:border-zinc-700 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                  >
                    <Tv className="w-3.5 h-3.5" />
                    <span>Edit in Channel Settings</span>
                  </button>
                </div>

                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Your location is set automatically from your active channel&apos;s Country, State, and City settings.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="px-3 py-2 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70">
                    <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Country</span>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">{channelCountryLabel}</span>
                  </div>
                  <div className="px-3 py-2 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70">
                    <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">State / Province</span>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">{channelState || 'Not set'}</span>
                  </div>
                  <div className="px-3 py-2 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70">
                    <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">City / Town</span>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">{channelCity || channelDistrict || 'Not set'}</span>
                  </div>
                </div>
              </div>

              {/* Save Button for User Profile */}
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Profile updates reflect across your channel, comments and video dispatches.
                </span>
                <button
                  type="submit"
                  id="btn-modal-save-profile"
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all shadow-md flex items-center gap-2 cursor-pointer active:scale-95 ${
                    profileSaveFeedback === 'saved'
                      ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                      : 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
                  }`}
                >
                  {profileSaveFeedback === 'saved' ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  <span>{profileSaveFeedback === 'saved' ? 'Profile Saved! ✓' : 'Save Profile'}</span>
                </button>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* TAB 2: USER SETTINGS */}
          {/* ========================================================= */}
          {activeTab === 'user-settings' && (
            <form onSubmit={handleSaveUserSettings} className="space-y-6 animate-in fade-in duration-150">
              {/* 1. Appearance / Theme */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Theme &amp; Appearance</h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Switch between Light Mode and Dark Mode interface themes.
                  </p>
                </div>

                <div className="flex items-center bg-zinc-200/80 dark:bg-zinc-800 p-1 rounded-xl border border-zinc-300 dark:border-zinc-700 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (isDarkMode && toggleDarkMode) toggleDarkMode();
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      !isDarkMode
                        ? 'bg-white text-zinc-900 shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isDarkMode && toggleDarkMode) toggleDarkMode();
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isDarkMode
                        ? 'bg-zinc-900 text-white shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5 text-blue-400" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              {/* 2. Video Playback & Autoplay */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Autoplay Next Video</h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Automatically start playing the next relevant news report when a broadcast finishes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLocalAutoPlay(!localAutoPlay)}
                    className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                      localAutoPlay ? 'bg-red-600' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        localAutoPlay ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Live News Feed Auto-Refresh</h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Periodically pull fresh field dispatches without manually reloading.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLocalAutoRefresh(!localAutoRefresh)}
                    className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                      localAutoRefresh ? 'bg-red-600' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        localAutoRefresh ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Default Stream Quality</label>
                    <select
                      value={streamQuality}
                      onChange={(e) => setStreamQuality(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold focus:outline-none"
                    >
                      <option value="1080p">1080p Full HD (Recommended)</option>
                      <option value="720p">720p HD</option>
                      <option value="480p">480p SD</option>
                      <option value="auto">Auto Adaptive</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Default Playback Speed</label>
                    <select
                      value={playbackSpeed}
                      onChange={(e) => setPlaybackSpeed(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold focus:outline-none"
                    >
                      <option value="0.75x">0.75x</option>
                      <option value="1.0x">1.0x Normal</option>
                      <option value="1.25x">1.25x Faster</option>
                      <option value="1.5x">1.5x Speed</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 3. Notifications & Breaking Alerts */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Breaking News Alerts</h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Show real-time alert badges when major community emergencies or flash news occurs.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBreakingNewsAlerts(!breakingNewsAlerts)}
                    className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                      breakingNewsAlerts ? 'bg-red-600' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        breakingNewsAlerts ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Alert Audio Chime</h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Play broadcast sound effect when high-urgency notifications are dispatched.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAudioChimes(!audioChimes)}
                    className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                      audioChimes ? 'bg-red-600' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        audioChimes ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* 4. Language & Data Saver */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Subtitle &amp; Caption Language</label>
                  <select
                    value={captionLanguage}
                    onChange={(e) => setCaptionLanguage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold focus:outline-none"
                  >
                    <option value="English">English</option>
                    <option value="Telugu">Telugu (తెలుగు)</option>
                    <option value="Hindi">Hindi (हिंदी)</option>
                    <option value="Tamil">Tamil (தமிழ்)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Ticker Scroll Speed</label>
                  <select
                    value={localTickerSpeed}
                    onChange={(e) => setLocalTickerSpeed(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold focus:outline-none"
                  >
                    <option value={20}>Relaxed (20s)</option>
                    <option value={15}>Normal Broadcast (15s)</option>
                    <option value={12}>Fast (12s)</option>
                  </select>
                </div>
              </div>

              {/* Save Button for User Settings */}
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Settings are stored locally in your browser and synced across tabs.
                </span>
                <button
                  type="submit"
                  id="btn-modal-save-user-settings"
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all shadow-md flex items-center gap-2 cursor-pointer active:scale-95 ${
                    userSettingsSaveFeedback === 'saved'
                      ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                      : 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
                  }`}
                >
                  {userSettingsSaveFeedback === 'saved' ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  <span>{userSettingsSaveFeedback === 'saved' ? 'Settings Saved! ✓' : 'Save User Settings'}</span>
                </button>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* TAB 3: CHANNEL SETTINGS (WITH FIXED SAVE BUTTON AFTER FIELDS) */}
          {/* ========================================================= */}
          {activeTab === 'channels' && (
            <form onSubmit={handleSaveChannelSettings} className="space-y-6 animate-in fade-in duration-150">
              {/* Home Channel Membership Badge Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-linear-to-br from-amber-500/10 via-zinc-50 to-amber-500/5 dark:from-amber-950/30 dark:via-zinc-950 dark:to-zinc-900 border border-amber-500/30 dark:border-amber-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white font-black text-lg flex items-center justify-center shrink-0 shadow-md shadow-amber-500/20">
                    ★
                  </div>
                  <div className="min-w-0 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                      <h4 className="text-base sm:text-lg font-black text-zinc-900 dark:text-white truncate">
                        {channelName || activeJoinedChannel?.name || 'Home Station'}
                      </h4>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-black">
                        Primary Station
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {channelHandle} • {channelDistrict}, {channelState}
                    </p>
                  </div>
                </div>

                {onSelectChannel && activeJoinedChannel && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectChannel(activeJoinedChannel.id);
                    }}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Visit Station</span>
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                  </button>
                )}
              </div>

              {channelErrorMessage && (
                <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-xl text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{channelErrorMessage}</span>
                </div>
              )}

              {/* Station Banner Preview & Custom Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Station Banner Backdrop
                  </label>
                  <span className="text-[11px] text-zinc-400">1600 × 400 recommended</span>
                </div>

                <div className="relative h-28 sm:h-36 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900 shadow-inner">
                  <img src={channelBanner} alt="Channel Banner" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-3.5">
                    <p className="text-white font-black text-sm drop-shadow">{channelName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
                  {PRESET_BANNERS.map((bannerUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setChannelBanner(bannerUrl);
                        setIsChannelDirty(true);
                      }}
                      className={`relative w-20 h-10 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        channelBanner === bannerUrl ? 'border-red-600 scale-105' : 'border-zinc-200 dark:border-zinc-700'
                      }`}
                    >
                      <img src={bannerUrl} alt={`Preset ${idx}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Core Channel Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Station / Channel Name
                  </label>
                  <input
                    type="text"
                    value={channelName}
                    onChange={(e) => {
                      setChannelName(e.target.value);
                      setIsChannelDirty(true);
                    }}
                    placeholder="e.g. West Godavari News"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 font-semibold"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Channel Handle
                  </label>
                  <input
                    type="text"
                    value={channelHandle}
                    onChange={(e) => {
                      setChannelHandle(e.target.value);
                      setIsChannelDirty(true);
                    }}
                    placeholder="@channelhandle"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Channel Description &amp; Editorial Focus
                  </label>
                  <textarea
                    rows={2}
                    value={channelDesc}
                    onChange={(e) => {
                      setChannelDesc(e.target.value);
                      setIsChannelDirty(true);
                    }}
                    placeholder="Provide station mission, ground reporters, and editorial guidelines..."
                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                  />
                </div>
              </div>

              {/* Channel Location Settings (Country, State, District, City + Save Button) */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                      <MapPin className="w-4 h-4 text-red-600" />
                      <span>Channel Location (Auto-Sets User Location)</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Saving Country, State, and City here automatically updates your user location.
                    </p>
                  </div>

                  <button
                    type="button"
                    id="btn-modal-save-channel-location"
                    onClick={handleSaveChannelLocation}
                    className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0 ${
                      channelLocationSaveFeedback === 'saved'
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : isChannelLocationDirty
                        ? 'bg-red-600 hover:bg-red-700 ring-2 ring-red-500/30'
                        : 'bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200'
                    }`}
                  >
                    {channelLocationSaveFeedback === 'saved' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Saved!</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Country</label>
                    <select
                      id="modal-channel-country-select"
                      value={channelCountry}
                      onChange={(e) => {
                        const nextCountry = e.target.value;
                        setChannelCountry(nextCountry);
                        setIsChannelDirty(true);
                        setIsChannelLocationDirty(true);
                        const locs = getLocationsForCountry(nextCountry);
                        if (locs && locs[0]) {
                          setChannelState(locs[0].state);
                          setChannelDistrict(locs[0].districts[0]?.name || '');
                          setChannelCity(locs[0].districts[0]?.cities?.[0] || locs[0].districts[0]?.name || '');
                        }
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/40"
                    >
                      {COUNTRIES.map((country) => (
                        <option key={country.code} value={country.code}>
                          {country.name} ({country.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">State</label>
                    <select
                      id="modal-channel-state-select"
                      value={channelState}
                      onChange={(e) => {
                        const nextState = e.target.value;
                        setChannelState(nextState);
                        setIsChannelDirty(true);
                        setIsChannelLocationDirty(true);
                        const stateObj = channelCountryLocations.find(
                          (s) => s.state.toLowerCase() === nextState.toLowerCase()
                        );
                        if (stateObj && stateObj.districts[0]) {
                          setChannelDistrict(stateObj.districts[0].name);
                          setChannelCity(stateObj.districts[0].cities?.[0] || stateObj.districts[0].name);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/40"
                    >
                      {channelStateOptions.map((stName) => (
                        <option key={stName} value={stName}>
                          {stName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">District Station</label>
                    <select
                      id="modal-channel-district-select"
                      value={channelDistrict}
                      onChange={(e) => {
                        setChannelDistrict(e.target.value);
                        setIsChannelDirty(true);
                        setIsChannelLocationDirty(true);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/40"
                    >
                      {channelDistrictOptions.map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">City / Town</label>
                    <input
                      id="modal-channel-city-input"
                      type="text"
                      value={channelCity}
                      onChange={(e) => {
                        setChannelCity(e.target.value);
                        setIsChannelDirty(true);
                        setIsChannelLocationDirty(true);
                      }}
                      placeholder="e.g. Tadepalligudem"
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/40"
                    />
                  </div>
                </div>
              </div>

              {/* Social & Contact Links */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                  <Share2 className="w-4 h-4 text-red-600" />
                  <span>Broadcast Social &amp; Verification Links</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={channelYoutube}
                    onChange={(e) => {
                      setChannelYoutube(e.target.value);
                      setIsChannelDirty(true);
                    }}
                    placeholder="YouTube Channel URL"
                    className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs"
                  />
                  <input
                    type="text"
                    value={channelTwitter}
                    onChange={(e) => {
                      setChannelTwitter(e.target.value);
                      setIsChannelDirty(true);
                    }}
                    placeholder="Twitter / X Profile URL"
                    className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs"
                  />
                  <input
                    type="text"
                    value={channelWhatsapp}
                    onChange={(e) => {
                      setChannelWhatsapp(e.target.value);
                      setIsChannelDirty(true);
                    }}
                    placeholder="WhatsApp News Tip Line"
                    className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs"
                  />
                  <input
                    type="text"
                    value={channelTelegram}
                    onChange={(e) => {
                      setChannelTelegram(e.target.value);
                      setIsChannelDirty(true);
                    }}
                    placeholder="Telegram Dispatch Channel"
                    className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs"
                  />
                </div>
              </div>

              {/* ========================================================= */}
              {/* PRIMARY ACTION BAR AFTER CHANNEL SETTINGS (REQUEST FIX)  */}
              {/* ========================================================= */}
              <div
                id="channel-settings-save-action-bar"
                className="pt-5 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 bg-zinc-50/90 dark:bg-zinc-950/80 p-4 sm:p-5 rounded-2xl border border-zinc-200/90 dark:border-zinc-800 shadow-sm"
              >
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="w-9 h-9 rounded-xl bg-red-600/10 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 border border-red-200/60 dark:border-red-900/60">
                    <Save className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h5 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                      Channel Settings
                    </h5>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {isChannelDirty
                        ? 'Unsaved changes ready to be saved.'
                        : channelSaveFeedback === 'saved'
                        ? 'All station settings applied successfully!'
                        : 'Save to update channel title, coverage & branding.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  {isChannelDirty && (
                    <button
                      type="button"
                      id="btn-modal-channel-reset"
                      onClick={handleResetChannel}
                      className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )}

                  <button
                    type="submit"
                    id="btn-modal-save-channel-bottom"
                    className={`w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-95 whitespace-nowrap ${
                      channelSaveFeedback === 'saved'
                        ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                        : 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
                    }`}
                  >
                    {channelSaveFeedback === 'saved' ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Channel Saved! ✓</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save Channel Settings</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
