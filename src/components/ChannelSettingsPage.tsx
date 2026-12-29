import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Tv,
  Save,
  Check,
  Eye,
  Upload,
  MapPin,
  Link2,
  Sliders,
  Shield,
  ArrowLeft,
  RotateCcw,
  Image as ImageIcon,
  Globe,
  Mail,
  Bell,
  MessageSquare,
  Users,
  X,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { Channel } from '../types';
import { CHANNEL_100_BANNERS } from '../data/channelBanners';
import { INDIA_LOCATIONS } from '../data/indiaLocations';
import { COUNTRIES } from '../data/countries';
import { SearchableCityDropdown } from './SearchableCityDropdown';
import { compressImage } from '../utils/imageUtils';
import { formatCount, formatJoinedDate } from '../utils/dateUtils';

interface ChannelEditorialSettings {
  contactEmail: string;
  defaultCategory: string;
  defaultLanguage: string;
  defaultVisibility: 'public' | 'unlisted' | 'subscribers';
  allowComments: boolean;
  holdLinksForReview: boolean;
  showSubscriberCount: boolean;
  autoPublishShorts: boolean;
}

const DEFAULT_EDITORIAL_SETTINGS: ChannelEditorialSettings = {
  contactEmail: '',
  defaultCategory: 'Breaking News',
  defaultLanguage: 'Telugu',
  defaultVisibility: 'public',
  allowComments: true,
  holdLinksForReview: true,
  showSubscriberCount: true,
  autoPublishShorts: true,
};

const CATEGORY_OPTIONS = [
  'Breaking News',
  'Local & Civic',
  'Politics',
  'Business & Economy',
  'Agriculture & Rural',
  'Technology',
  'Sports',
  'Weather & Alerts',
  'Education',
  'Entertainment',
  'Health & Lifestyle',
  'Real Estate',
];

const LANGUAGE_OPTIONS = [
  'Telugu',
  'English',
  'Hindi',
  'Tamil',
  'Kannada',
  'Malayalam',
  'Marathi',
  'Bengali',
  'Gujarati',
  'Odia',
  'Urdu',
];

type SettingsSection = 'identity' | 'location' | 'links' | 'defaults' | 'membership';

interface ChannelSettingsPageProps {
  channel: Channel;
  channels?: Channel[];
  currentUser?: any;
  onUpdateChannel: (channelId: string, updated: Partial<Channel>) => void;
  onSelectChannel?: (channelId: string) => void;
  onNavigate?: (section: string) => void;
  onBack?: () => void;
  onResetChannels?: () => void;
  embedded?: boolean;
}

function loadEditorialSettings(channelId: string, fallbackEmail?: string): ChannelEditorialSettings {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_EDITORIAL_SETTINGS, contactEmail: fallbackEmail || '' };
  }
  try {
    const raw = localStorage.getItem(`videx_channel_settings_${channelId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_EDITORIAL_SETTINGS,
        ...parsed,
        contactEmail: parsed.contactEmail ?? fallbackEmail ?? '',
      };
    }
  } catch {}
  return { ...DEFAULT_EDITORIAL_SETTINGS, contactEmail: fallbackEmail || '' };
}

export const ChannelSettingsPage: React.FC<ChannelSettingsPageProps> = ({
  channel,
  channels = [],
  currentUser,
  onUpdateChannel,
  onSelectChannel,
  onNavigate,
  onBack,
  onResetChannels,
  embedded = false,
}) => {
  const [activeSection, setActiveSection] = useState<SettingsSection>('identity');
  const [isDirty, setIsDirty] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<'idle' | 'saved' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showBannerGallery, setShowBannerGallery] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [bannerLoadError, setBannerLoadError] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Core channel fields
  const [name, setName] = useState(channel.name || '');
  const [handle, setHandle] = useState(channel.handle || '');
  const [description, setDescription] = useState(channel.description || '');
  const [avatar, setAvatar] = useState(channel.avatar || channel.avatarUrl || '');
  const [bannerUrl, setBannerUrl] = useState(channel.bannerUrl || '');
  const [country, setCountry] = useState(channel.locationInfo?.country || 'IN');
  const [stateName, setStateName] = useState(channel.locationInfo?.state || 'Andhra Pradesh');
  const [district, setDistrict] = useState(channel.locationInfo?.district || 'West Godavari');
  const [city, setCity] = useState(channel.locationInfo?.city || channel.name || '');
  const [notificationPref, setNotificationPref] = useState<'all' | 'personalized' | 'none'>(
    channel.notificationPreference || 'all'
  );

  // Social links
  const [youtube, setYoutube] = useState(channel.socialLinks?.youtube || '');
  const [twitter, setTwitter] = useState(channel.socialLinks?.twitter || '');
  const [whatsapp, setWhatsapp] = useState(channel.socialLinks?.whatsapp || '');
  const [telegram, setTelegram] = useState(channel.socialLinks?.telegram || '');
  const [facebook, setFacebook] = useState(channel.socialLinks?.facebook || '');
  const [instagram, setInstagram] = useState(channel.socialLinks?.instagram || '');
  const [linkedin, setLinkedin] = useState(channel.socialLinks?.linkedin || '');

  // Editorial & upload defaults
  const [editorial, setEditorial] = useState<ChannelEditorialSettings>(() =>
    loadEditorialSettings(channel.id, currentUser?.email)
  );

  // Reset form when active channel changes
  useEffect(() => {
    setName(channel.name || '');
    setHandle(channel.handle || '');
    setDescription(channel.description || '');
    setAvatar(channel.avatar || channel.avatarUrl || '');
    setBannerUrl(channel.bannerUrl || '');
    setCountry(channel.locationInfo?.country || 'IN');
    setStateName(channel.locationInfo?.state || 'Andhra Pradesh');
    setDistrict(channel.locationInfo?.district || 'West Godavari');
    setCity(channel.locationInfo?.city || channel.name || '');
    setNotificationPref(channel.notificationPreference || 'all');
    setYoutube(channel.socialLinks?.youtube || '');
    setTwitter(channel.socialLinks?.twitter || '');
    setWhatsapp(channel.socialLinks?.whatsapp || '');
    setTelegram(channel.socialLinks?.telegram || '');
    setFacebook(channel.socialLinks?.facebook || '');
    setInstagram(channel.socialLinks?.instagram || '');
    setLinkedin(channel.socialLinks?.linkedin || '');
    setEditorial(loadEditorialSettings(channel.id, currentUser?.email));
    setAvatarLoadError(false);
    setBannerLoadError(false);
    setIsDirty(false);
    setErrorMessage(null);
  }, [channel.id]);

  // Derived location lists
  const stateOptions = useMemo(
    () => INDIA_LOCATIONS.map((s) => s.state).sort((a, b) => a.localeCompare(b)),
    []
  );

  const selectedStateObj = useMemo(
    () => INDIA_LOCATIONS.find((s) => s.state.toLowerCase() === stateName.toLowerCase()),
    [stateName]
  );

  const districtOptions = useMemo(() => {
    if (!selectedStateObj) return [];
    return selectedStateObj.districts.map((d) => d.name).sort((a, b) => a.localeCompare(b));
  }, [selectedStateObj]);

  const cityOptions = useMemo(() => {
    if (!selectedStateObj) return [];
    if (district) {
      const distObj = selectedStateObj.districts.find(
        (d) => d.name.toLowerCase() === district.toLowerCase()
      );
      if (distObj && distObj.cities.length > 0) {
        return Array.from(new Set(distObj.cities)).sort((a, b) => a.localeCompare(b));
      }
    }
    const allCities = selectedStateObj.districts.flatMap((d) => d.cities);
    return Array.from(new Set(allCities)).sort((a, b) => a.localeCompare(b));
  }, [selectedStateObj, district]);

  const galleryBanners = useMemo(
    () => CHANNEL_100_BANNERS.filter((b) => !b.category.includes('Ads')).slice(0, 12),
    []
  );

  const markDirty = () => {
    setIsDirty(true);
    if (saveFeedback !== 'idle') setSaveFeedback('idle');
    if (errorMessage) setErrorMessage(null);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 400, 400, 0.85);
      if (compressed) {
        setAvatar(compressed);
        setAvatarLoadError(false);
        markDirty();
      }
    } catch {
      setErrorMessage('Could not process avatar image. Please try another file.');
    }
    e.target.value = '';
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 1600, 600, 0.82);
      if (compressed) {
        setBannerUrl(compressed);
        setBannerLoadError(false);
        markDirty();
      }
    } catch {
      setErrorMessage('Could not process banner image. Please try another file.');
    }
    e.target.value = '';
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage('Channel name cannot be empty.');
      setSaveFeedback('error');
      setActiveSection('identity');
      return;
    }

    const rawHandle = handle.trim().replace(/^@+/, '').replace(/\s+/g, '').toLowerCase();
    const normalizedHandle = rawHandle
      ? `@${rawHandle}`
      : `@${trimmedName.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

    const updates: Partial<Channel> = {
      name: trimmedName,
      handle: normalizedHandle,
      description: description.trim(),
      avatar: avatar.trim(),
      avatarUrl: avatar.trim(),
      bannerUrl: bannerUrl.trim(),
      notificationPreference: notificationPref,
      locationInfo: {
        country: country.trim() || 'IN',
        state: stateName.trim(),
        district: district.trim(),
        city: city.trim(),
      },
      socialLinks: {
        ...(channel.socialLinks || {}),
        youtube: youtube.trim(),
        twitter: twitter.trim(),
        whatsapp: whatsapp.trim(),
        telegram: telegram.trim(),
        facebook: facebook.trim(),
        instagram: instagram.trim(),
        linkedin: linkedin.trim(),
      },
    };

    try {
      onUpdateChannel(channel.id, updates);
      localStorage.setItem(`videx_channel_settings_${channel.id}`, JSON.stringify(editorial));
      localStorage.setItem('videx_channel_name', trimmedName);
      if (district.trim()) localStorage.setItem('videx_user_district', district.trim());
      if (stateName.trim()) localStorage.setItem('videx_user_state', stateName.trim());
      if (city.trim()) localStorage.setItem('videx_user_city', city.trim());

      window.dispatchEvent(
        new CustomEvent('videx_channel_name_updated', {
          detail: { channelId: channel.id, name: trimmedName, handle: normalizedHandle },
        })
      );
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: `Channel settings saved for ${trimmedName}.`,
        })
      );

      setHandle(normalizedHandle);
      setIsDirty(false);
      setErrorMessage(null);
      setSaveFeedback('saved');
      setTimeout(() => setSaveFeedback('idle'), 2800);
    } catch {
      setErrorMessage('Failed to save channel settings. Please try again.');
      setSaveFeedback('error');
    }
  };

  const handleReset = () => {
    setName(channel.name || '');
    setHandle(channel.handle || '');
    setDescription(channel.description || '');
    setAvatar(channel.avatar || channel.avatarUrl || '');
    setBannerUrl(channel.bannerUrl || '');
    setCountry(channel.locationInfo?.country || 'IN');
    setStateName(channel.locationInfo?.state || 'Andhra Pradesh');
    setDistrict(channel.locationInfo?.district || 'West Godavari');
    setCity(channel.locationInfo?.city || channel.name || '');
    setNotificationPref(channel.notificationPreference || 'all');
    setYoutube(channel.socialLinks?.youtube || '');
    setTwitter(channel.socialLinks?.twitter || '');
    setWhatsapp(channel.socialLinks?.whatsapp || '');
    setTelegram(channel.socialLinks?.telegram || '');
    setFacebook(channel.socialLinks?.facebook || '');
    setInstagram(channel.socialLinks?.instagram || '');
    setLinkedin(channel.socialLinks?.linkedin || '');
    setEditorial(loadEditorialSettings(channel.id, currentUser?.email));
    setAvatarLoadError(false);
    setBannerLoadError(false);
    setIsDirty(false);
    setErrorMessage(null);
    setSaveFeedback('idle');
  };

  const handleLeaveChannel = () => {
    onUpdateChannel(channel.id, { isJoined: false, channelType: 'standard', isOwner: false });
    setConfirmLeave(false);
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: `Left ${channel.name}. You can join a new home channel anytime.`,
      })
    );
    if (onNavigate) onNavigate('channels');
  };

  const navSections: { id: SettingsSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'identity', label: 'Identity & Branding', icon: Tv },
    { id: 'location', label: 'Location & Coverage', icon: MapPin },
    { id: 'links', label: 'Social & Contact', icon: Link2 },
    { id: 'defaults', label: 'Broadcast Defaults', icon: Sliders },
    { id: 'membership', label: 'Membership', icon: Users },
  ];

  const initials = (name || channel.name || 'CH').slice(0, 2).toUpperCase();
  const formattedHandle = handle ? (handle.startsWith('@') ? handle : `@${handle}`) : `@${initials.toLowerCase()}`;

  return (
    <form
      onSubmit={handleSave}
      className={embedded ? 'w-full space-y-6' : 'w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6'}
    >
      {/* Top Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800">
        <div className="space-y-1 min-w-0">
          {!embedded && (
            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <button
                type="button"
                onClick={() => (onBack ? onBack() : onNavigate?.('channels'))}
                className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <span aria-hidden="true">/</span>
              <span className="truncate">{channel.name}</span>
              <span aria-hidden="true">/</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-medium">Settings</span>
            </div>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
            Channel Settings
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Manage branding, regional coverage, social links, and publishing defaults for {name || channel.name}.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {isDirty && (
            <span className="text-xs font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap">
              Unsaved changes
            </span>
          )}
          {saveFeedback === 'saved' && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
              <Check className="w-3.5 h-3.5" />
              Saved
            </span>
          )}
          {onSelectChannel && (
            <button
              type="button"
              id="btn-channel-settings-view"
              onClick={() => onSelectChannel(channel.id)}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
              <span>View Channel</span>
            </button>
          )}
          {isDirty && (
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          )}
          <button
            type="submit"
            id="btn-channel-settings-save"
            className="px-5 py-2 rounded-lg text-sm font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            {saveFeedback === 'saved' ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{saveFeedback === 'saved' ? 'Saved' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Split Workspace: Section Nav + Form Surface */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Section Navigation */}
        <nav
          aria-label="Channel settings sections"
          className="w-full lg:w-60 shrink-0 flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0 lg:sticky lg:top-20"
        >
          {navSections.map((section) => {
            const Icon = section.icon;
            const active = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                id={`channel-settings-tab-${section.id}`}
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 text-left ${
                  active
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-white font-medium'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{section.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Section Body */}
        <div className="flex-1 min-w-0 w-full space-y-8">
          {/* 1. IDENTITY & BRANDING */}
          {activeSection === 'identity' && (
            <div className="space-y-8">
              {/* Live Channel Preview */}
              <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <div className="relative h-36 sm:h-44 bg-zinc-900 overflow-hidden">
                  {bannerUrl && !bannerLoadError ? (
                    <img
                      src={bannerUrl}
                      alt={`${name || channel.name} banner preview`}
                      referrerPolicy="no-referrer"
                      onError={() => setBannerLoadError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-zinc-800 via-zinc-900 to-zinc-950 flex items-center justify-center text-zinc-400 text-xs font-medium">
                      No banner image set
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <input
                      ref={bannerInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleBannerUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => bannerInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-black/70 hover:bg-black/85 text-white text-xs font-medium inline-flex items-center gap-1.5 backdrop-blur-xs cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Banner</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBannerGallery((prev) => !prev)}
                      className="px-3 py-1.5 rounded-lg bg-white/90 hover:bg-white text-zinc-900 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Gallery</span>
                    </button>
                  </div>
                </div>

                <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="relative -mt-10 sm:-mt-12 shrink-0 self-start">
                    <div className="w-20 h-20 rounded-xl overflow-hidden border-4 border-white dark:border-zinc-900 bg-zinc-800 text-white flex items-center justify-center font-bold text-xl">
                      {avatar && !avatarLoadError ? (
                        <img
                          src={avatar}
                          alt={`${name || channel.name} avatar`}
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarLoadError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{initials}</span>
                      )}
                    </div>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-bold text-zinc-900 dark:text-white truncate">
                      {name || channel.name}
                    </h2>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-2 flex-wrap mt-0.5 tabular-nums">
                      <span>{formattedHandle}</span>
                      {stateName && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{city ? `${city}, ${stateName}` : stateName}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{formatCount(channel.subscribersCount || channel.subscribers || 0)} subscribers</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="self-start sm:self-center px-3.5 py-2 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Change Logo</span>
                  </button>
                </div>

                {showBannerGallery && (
                  <div className="px-5 pb-5 pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Choose a Preset Banner
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowBannerGallery(false)}
                        className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                        aria-label="Close banner gallery"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                      {galleryBanners.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            setBannerUrl(b.url);
                            setBannerLoadError(false);
                            setShowBannerGallery(false);
                            markDirty();
                          }}
                          className={`group relative aspect-[16/7] rounded-lg overflow-hidden border transition-all cursor-pointer ${
                            bannerUrl === b.url
                              ? 'border-red-600 ring-2 ring-red-600/30'
                              : 'border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500'
                          }`}
                          title={b.title}
                        >
                          <img
                            src={b.url}
                            alt={b.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Core Fields */}
              <div className="space-y-6 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="channel-settings-name"
                      className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                    >
                      Channel Name
                    </label>
                    <input
                      id="channel-settings-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        markDirty();
                      }}
                      placeholder="e.g. Tadepalligudem"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="channel-settings-handle"
                      className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                    >
                      Channel Handle
                    </label>
                    <input
                      id="channel-settings-handle"
                      type="text"
                      value={handle}
                      onChange={(e) => {
                        setHandle(e.target.value);
                        markDirty();
                      }}
                      placeholder="@tadepalligudem"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="channel-settings-description"
                      className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                    >
                      About / Description
                    </label>
                    <span className="text-xs text-zinc-400 tabular-nums">
                      {description.length}/500
                    </span>
                  </div>
                  <textarea
                    id="channel-settings-description"
                    rows={4}
                    maxLength={500}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      markDirty();
                    }}
                    placeholder="Describe your channel coverage, local news focus, and broadcast schedule..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500 transition-colors resize-y"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="channel-settings-avatar-url"
                      className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                    >
                      Avatar Image URL
                    </label>
                    <input
                      id="channel-settings-avatar-url"
                      type="url"
                      value={avatar.startsWith('data:') ? '' : avatar}
                      onChange={(e) => {
                        setAvatar(e.target.value);
                        setAvatarLoadError(false);
                        markDirty();
                      }}
                      placeholder={avatar.startsWith('data:') ? 'Uploaded image active' : 'https://...'}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="channel-settings-banner-url"
                      className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                    >
                      Banner Image URL
                    </label>
                    <input
                      id="channel-settings-banner-url"
                      type="url"
                      value={bannerUrl.startsWith('data:') ? '' : bannerUrl}
                      onChange={(e) => {
                        setBannerUrl(e.target.value);
                        setBannerLoadError(false);
                        markDirty();
                      }}
                      placeholder={bannerUrl.startsWith('data:') ? 'Uploaded image active' : 'https://...'}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. LOCATION & COVERAGE */}
          {activeSection === 'location' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                  Location & Regional Coverage
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  Assign the primary state, district, and city or town so local viewers can discover your channel.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="channel-settings-country"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    Country
                  </label>
                  <select
                    id="channel-settings-country"
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      markDirty();
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="channel-settings-state"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    State / Union Territory
                  </label>
                  {country === 'IN' ? (
                    <select
                      id="channel-settings-state"
                      value={stateName}
                      onChange={(e) => {
                        const nextState = e.target.value;
                        setStateName(nextState);
                        const found = INDIA_LOCATIONS.find((s) => s.state === nextState);
                        setDistrict(found?.districts[0]?.name || '');
                        setCity(found?.districts[0]?.cities[0] || '');
                        markDirty();
                      }}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                    >
                      {stateOptions.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="channel-settings-state"
                      type="text"
                      value={stateName}
                      onChange={(e) => {
                        setStateName(e.target.value);
                        markDirty();
                      }}
                      placeholder="State or Province"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="channel-settings-district"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    District
                  </label>
                  {country === 'IN' && districtOptions.length > 0 ? (
                    <select
                      id="channel-settings-district"
                      value={district}
                      onChange={(e) => {
                        const nextDist = e.target.value;
                        setDistrict(nextDist);
                        const distObj = selectedStateObj?.districts.find((d) => d.name === nextDist);
                        if (distObj && distObj.cities.length > 0 && !distObj.cities.includes(city)) {
                          setCity(distObj.cities[0]);
                        }
                        markDirty();
                      }}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                    >
                      {districtOptions.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="channel-settings-district"
                      type="text"
                      value={district}
                      onChange={(e) => {
                        setDistrict(e.target.value);
                        markDirty();
                      }}
                      placeholder="District or County"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="channel-settings-city"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    City / Town
                  </label>
                  {country === 'IN' && cityOptions.length > 0 ? (
                    <SearchableCityDropdown
                      id="channel-settings-city"
                      value={city}
                      onChange={(nextCity) => {
                        setCity(nextCity);
                        markDirty();
                      }}
                      cities={cityOptions}
                      allLabel="Select city or town"
                      placeholder="Search city or town..."
                      ariaLabel="Select channel city or town"
                      className="w-full"
                    />
                  ) : (
                    <input
                      id="channel-settings-city"
                      type="text"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        markDirty();
                      }}
                      placeholder="City or Town"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                    />
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-start gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                <Globe className="w-4 h-4 mt-0.5 shrink-0 text-zinc-400" />
                <p>
                  Current regional listing:{' '}
                  <span className="font-semibold text-zinc-900 dark:text-white">
                    {[city, district, stateName, country].filter(Boolean).join(', ')}
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* 3. SOCIAL & CONTACT LINKS */}
          {activeSection === 'links' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                  Social & Contact Links
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  Connect your newsroom social handles and public tip-line email displayed on your channel profile.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="channel-settings-email"
                  className="flex items-center gap-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100"
                >
                  <Mail className="w-4 h-4 text-zinc-400" />
                  <span>Public Newsroom Email</span>
                </label>
                <input
                  id="channel-settings-email"
                  type="email"
                  value={editorial.contactEmail}
                  onChange={(e) => {
                    setEditorial((prev) => ({ ...prev, contactEmail: e.target.value }));
                    markDirty();
                  }}
                  placeholder="desk@example.com"
                  className="w-full max-w-md px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                {[
                  { id: 'youtube', label: 'YouTube', value: youtube, setter: setYoutube, placeholder: 'https://youtube.com/@tadepalligudemnews' },
                  { id: 'twitter', label: 'X / Twitter', value: twitter, setter: setTwitter, placeholder: 'https://x.com/TadepalligudemLive' },
                  { id: 'whatsapp', label: 'WhatsApp Channel', value: whatsapp, setter: setWhatsapp, placeholder: 'https://whatsapp.com/channel/...' },
                  { id: 'telegram', label: 'Telegram', value: telegram, setter: setTelegram, placeholder: 'https://t.me/...' },
                  { id: 'facebook', label: 'Facebook', value: facebook, setter: setFacebook, placeholder: 'https://facebook.com/...' },
                  { id: 'instagram', label: 'Instagram', value: instagram, setter: setInstagram, placeholder: 'https://instagram.com/...' },
                  { id: 'linkedin', label: 'LinkedIn', value: linkedin, setter: setLinkedin, placeholder: 'https://linkedin.com/company/...' },
                ].map((field) => (
                  <div key={field.id} className="space-y-1.5">
                    <label
                      htmlFor={`channel-settings-social-${field.id}`}
                      className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                    >
                      {field.label}
                    </label>
                    <input
                      id={`channel-settings-social-${field.id}`}
                      type="text"
                      value={field.value}
                      onChange={(e) => {
                        field.setter(e.target.value);
                        markDirty();
                      }}
                      placeholder={field.placeholder}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. BROADCAST DEFAULTS */}
          {activeSection === 'defaults' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                  Broadcast & Upload Defaults
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  Set default metadata, notification rules, and community moderation options for new uploads.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="channel-settings-category"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    Default Category
                  </label>
                  <select
                    id="channel-settings-category"
                    value={editorial.defaultCategory}
                    onChange={(e) => {
                      setEditorial((prev) => ({ ...prev, defaultCategory: e.target.value }));
                      markDirty();
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="channel-settings-language"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    Primary Broadcast Language
                  </label>
                  <select
                    id="channel-settings-language"
                    value={editorial.defaultLanguage}
                    onChange={(e) => {
                      setEditorial((prev) => ({ ...prev, defaultLanguage: e.target.value }));
                      markDirty();
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                  >
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="channel-settings-visibility"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    Default Upload Visibility
                  </label>
                  <select
                    id="channel-settings-visibility"
                    value={editorial.defaultVisibility}
                    onChange={(e) => {
                      setEditorial((prev) => ({
                        ...prev,
                        defaultVisibility: e.target.value as 'public' | 'unlisted' | 'subscribers',
                      }));
                      markDirty();
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                  >
                    <option value="public">Public</option>
                    <option value="unlisted">Unlisted (link only)</option>
                    <option value="subscribers">Subscribers Only</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="channel-settings-notifications"
                    className="flex items-center gap-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    <Bell className="w-4 h-4 text-zinc-400" />
                    <span>Subscriber Alert Preference</span>
                  </label>
                  <select
                    id="channel-settings-notifications"
                    value={notificationPref}
                    onChange={(e) => {
                      setNotificationPref(e.target.value as 'all' | 'personalized' | 'none');
                      markDirty();
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                  >
                    <option value="all">All uploads & breaking bulletins</option>
                    <option value="personalized">Personalized highlights only</option>
                    <option value="none">Muted</option>
                  </select>
                </div>
              </div>

              {/* Community & Moderation Toggles */}
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
                {[
                  {
                    key: 'allowComments' as const,
                    title: 'Allow viewer comments',
                    desc: 'Let signed-in viewers post comments and replies on published videos.',
                    icon: MessageSquare,
                  },
                  {
                    key: 'holdLinksForReview' as const,
                    title: 'Hold comments with links for review',
                    desc: 'Reduce spam by holding external URLs until approved by a moderator.',
                    icon: Shield,
                  },
                  {
                    key: 'showSubscriberCount' as const,
                    title: 'Display public subscriber count',
                    desc: 'Show the total number of subscribers on your channel header and cards.',
                    icon: Users,
                  },
                  {
                    key: 'autoPublishShorts' as const,
                    title: 'Include Shorts in main feed',
                    desc: 'Automatically surface vertical Shorts alongside long-form broadcasts.',
                    icon: Tv,
                  },
                ].map((toggle) => {
                  const Icon = toggle.icon;
                  const checked = editorial[toggle.key];
                  return (
                    <div
                      key={toggle.key}
                      className="py-4 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <Icon className="w-4 h-4 text-zinc-400 mt-1 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-zinc-900 dark:text-white">
                            {toggle.title}
                          </div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {toggle.desc}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        aria-label={toggle.title}
                        onClick={() => {
                          setEditorial((prev) => ({ ...prev, [toggle.key]: !prev[toggle.key] }));
                          markDirty();
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 ${
                          checked ? 'bg-red-600' : 'bg-zinc-300 dark:bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ${
                            checked ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. MEMBERSHIP & CHANNEL SWITCHER */}
          {activeSection === 'membership' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                  Home Channel Membership
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  Overview of your active home station. Each account maintains one primary home channel at a time.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-2 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Subscribers</div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-white tabular-nums mt-1">
                    {formatCount(channel.subscribersCount || channel.subscribers || 0)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Videos</div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-white tabular-nums mt-1">
                    {channel.videosCount || 0}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Directory Total</div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-white tabular-nums mt-1">
                    {channels.length}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Joined</div>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-white mt-2">
                    {channel.joinedDate ? formatJoinedDate(channel.joinedDate) : 'Active'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('channels')}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4 text-zinc-500" />
                    <span>Browse All Channels</span>
                  </button>
                )}
                {onResetChannels && (
                  <button
                    type="button"
                    onClick={() => {
                      onResetChannels();
                      window.dispatchEvent(
                        new CustomEvent('videx_show_toast', { detail: 'Channel directory refreshed.' })
                      );
                    }}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Sync Channel Directory</span>
                  </button>
                )}
              </div>

              <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">
                  Leave Home Channel
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xl">
                  Leaving {channel.name} removes it as your primary home station. Your published videos remain intact and you can rejoin or select another channel anytime.
                </p>
                {!confirmLeave ? (
                  <button
                    type="button"
                    onClick={() => setConfirmLeave(true)}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Leave {channel.name}
                  </button>
                ) : (
                  <div className="flex items-center gap-3 flex-wrap pt-1">
                    <span className="text-sm font-medium text-zinc-900 dark:text-white">
                      Confirm leaving {channel.name}?
                    </span>
                    <button
                      type="button"
                      onClick={handleLeaveChannel}
                      className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Yes, Leave Channel
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmLeave(false)}
                      className="px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
};

export default ChannelSettingsPage;
