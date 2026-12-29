import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Settings, User, Bell, Play, Shield, Save, CheckCircle, ChevronRight, MonitorPlay, 
  Trash2, Smartphone, KeyRound, Volume2, Globe, Subtitles, Download, 
  CreditCard, Sparkles, Sliders, History, Eye, EyeOff, Check, AlertTriangle, HardDrive,
  Zap, Radio, Gauge, Search, Languages, Type, DollarSign, MapPin, X, Layout, Clock,
  Mail, Edit3, Copy, ShieldCheck, AtSign, Upload, Plus, Film, Image as ImageIcon,
  FileVideo, CheckCircle2, Pause, RotateCcw, VolumeX, FastForward, ExternalLink, Tv,
  Target, Tag, Pencil, Lock, Crown, Timer, Megaphone, Layers, WifiOff, Video as VideoIcon,
  Sun, Moon, ShieldAlert, Laptop, QrCode, FileText, Share2, RefreshCw, LogOut, Database,
  Activity, Info, Calendar, Send, Grid, Battery, BatteryCharging, BatteryLow, BatteryMedium, BatteryWarning, Cpu, Newspaper,
  Music, Palette, Maximize2, Minimize2, FolderOpen, Landmark
} from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import { getLocationsForCountry } from '../data/locations';
import { SUBTITLE_LANGUAGES } from '../data/languages';
import { Video, Channel, VidexAd, MAX_SUBSCRIBED_CHANNELS, DEFAULT_AVATAR } from '../types';
import { CHANNEL_100_BANNERS } from '../data/channelBanners';
import { getStoredVidexAds, getAdFrequencyStatus, resetAdCooldown, saveStoredVidexAds, AD_TARGET_CATEGORIES, resetToAiVideoAds } from '../data/ads';
import { MonetizationPage } from './MonetizationPage';
import { PreferredLocationsMap } from './PreferredLocationsMap';
import { GmailSymbol } from './JoinWithGmailModal';
import { AndroidDownloadModal } from './AndroidDownloadModal';
import { MobilePhoneLogo } from './Header';
import { getStoredGlobalSettings, SETTINGS_STORAGE_KEY } from './admin/AdminSettingsTab';
import { useLocations } from "../hooks/useLocations";
import { SearchableCityDropdown } from './SearchableCityDropdown';
import { isRemovedChannel } from '../App';
import { formatCount } from '../utils/dateUtils';
import { deduplicateChannelsList } from '../utils/formatUtils';
import { BellRing, BellOff, ChevronDown, LayoutGrid, List, SlidersHorizontal, Users, Power } from 'lucide-react';
import { compressImage } from '../utils/imageUtils';
import { INDIA_LOCATIONS } from '../data/indiaLocations';
import { saveChannelToFirestore } from '../services/firebaseService';
import {
  getBrowserNotificationPermission,
  requestNotificationPermission,
  isHighVelocityNotificationEnabled,
  setHighVelocityNotificationEnabled,
  simulateHighVelocityNotification,
} from '../utils/highVelocityNotifications';

interface SettingsPageProps {
  isDarkMode?: boolean;
  toggleDarkMode?: () => void;
  tickerSpeed?: number;
  onTickerSpeedChange?: (speed: number) => void;
  isAutoRefreshEnabled?: boolean;
  onAutoRefreshChange?: (enabled: boolean) => void;
  autoRefreshCountdownSecs?: number;
  preferredLocations?: string[];
  onPreferredLocationsChange?: (locations: string[]) => void;
  currentUser?: any;
  currentUserRole?: string;
  initialTab?: string;
  videos?: Video[];
  channels?: Channel[];
  activeCountry?: string;
  selectedState?: string;
  selectedCity?: string;
  onSelectVideo?: (video: Video) => void;
  onCountryChange?: (countryCode: string) => void;
  onStateChange?: (state: string) => void;
  onCityChange?: (city: string) => void;
  onOpenLocationPopup?: (location?: string) => void;
  autoPlay?: boolean;
  onAutoPlayChange?: (enabled: boolean) => void;
  onNavigate?: (section: string) => void;
  onOpenJoinChannel?: (channel: Channel) => void;
  onToggleSubscribe?: (channelId: string) => void;
  onSelectChannel?: (channelId: string) => void;
  onUpdateChannel?: (channelId: string, updated: Partial<Channel>) => void;
  onUnsubscribeAll?: () => void;
  onResetChannels?: () => void;
  isOfflineMode?: boolean;
  onOfflineModeChange?: (enabled: boolean) => void;
  offlineStorageLimit?: number;
  onOfflineStorageLimitChange?: (limit: number) => void;
  globalFont?: string;
  setGlobalFont?: (font: string) => void;
  onSignOut?: () => void;
  onPublishVideo?: (newVideo: Partial<Video>) => void;
  onOpenUpload?: (type?: 'video' | 'short', targetChannelId?: string) => void;
}

const COLOR_BLOCKS = [
  { name: 'Dark Navy Blue', hex: '#0B192C' },
  { name: 'Classic Red', hex: '#b40016' },
  { name: 'Royal Blue', hex: '#1e3a8a' },
  { name: 'Emerald', hex: '#065f46' },
  { name: 'Amber Gold', hex: '#d97706' },
  { name: 'Purple Night', hex: '#581c87' },
  { name: 'Slate Dark', hex: '#1e293b' },
  { name: 'Crimson Glow', hex: '#991b1b' },
  { name: 'Teal Depth', hex: '#115e59' },
  { name: 'Charcoal', hex: '#0f172a' },
  { name: 'Magenta Strike', hex: '#831843' },
  { name: 'Pure White', hex: '#ffffff' },
];

const FONT_OPTIONS = [
  { name: 'Poppins', label: 'Poppins (Modern Sans)' },
  { name: 'Playfair Display', label: 'Playfair (Editorial Serif)' },
  { name: 'Ramaraja', label: 'Ramaraja (Telugu & Classic)' },
  { name: 'Inter', label: 'Inter (Clean UI)' },
];

export const SettingsPage: React.FC<SettingsPageProps> = ({ 
  isDarkMode, 
  toggleDarkMode,
  tickerSpeed: propsTickerSpeed,
  onTickerSpeedChange,
  isAutoRefreshEnabled = false,
  onAutoRefreshChange,
  autoRefreshCountdownSecs,
  preferredLocations = [],
  onPreferredLocationsChange,
  currentUser,
  currentUserRole = "user",
  initialTab = 'account',
  videos = [],
  channels = [],
  activeCountry,
  selectedState: propsSelectedState,
  selectedCity: propsSelectedCity,
  onSelectVideo,
  onCountryChange,
  onStateChange,
  onCityChange,
  onOpenLocationPopup,
  autoPlay: propsAutoPlay,
  onAutoPlayChange,
  onNavigate,
  onOpenJoinChannel,
  onToggleSubscribe,
  onSelectChannel,
  onUpdateChannel,
  onUnsubscribeAll,
  onResetChannels,
  isOfflineMode = false,
  onOfflineModeChange,
  globalFont,
  setGlobalFont,
  onSignOut,
  onPublishVideo,
  onOpenUpload,
}) => {
  const { locations } = useLocations();

  // Channels Page States
  const [channelsSearchQuery, setChannelsSearchQuery] = useState('');
  const [inactiveBannerIds, setInactiveBannerIds] = useState<Set<number>>(new Set());
  const [showInactiveThemes, setShowInactiveThemes] = useState(false);
  const [channelsActiveFilter, setChannelsActiveFilter] = useState<'all' | 'subscribed' | 'unsubscribed' | 'joined'>('all');
  const [channelsSortBy, setChannelsSortBy] = useState<'name' | 'subscribers' | 'videos'>('name');
  
  const [channelsSelectedState, setChannelsSelectedState] = useState<string>('all');
  const [channelsDraftState, setChannelsDraftState] = useState<string>('all');
  const [channelsSelectedDistrict, setChannelsSelectedDistrict] = useState<string>('all');
  const [channelsDraftDistrict, setChannelsDraftDistrict] = useState<string>('all');
  const [channelsSelectedCity, setChannelsSelectedCity] = useState<string>('all');
  const [channelsDraftCity, setChannelsDraftCity] = useState<string>('all');
  const [channelsViewMode, setChannelsViewMode] = useState<'grid' | 'list'>('grid');
  const [channelsToastMessage, setChannelsToastMessage] = useState<string | null>(null);
  
  const [channelsActiveBellId, setChannelsActiveBellId] = useState<string | null>(null);

  const handleSetChannelPref = (channelId: string, pref: 'all' | 'personalized' | 'none') => {
    if (onUpdateChannel) {
      onUpdateChannel(channelId, { notificationPreference: pref });
    }
    setChannelsActiveBellId(null);
  };

  const channelsSortedLocations = React.useMemo(() => {
    return [...locations].sort((a, b) => a.state.localeCompare(b.state, undefined, { sensitivity: 'base' }));
  }, [locations]);

  const allAvailableChannels = React.useMemo(() => {
    const valid = channels.filter((c) => !isRemovedChannel(c) && c.id !== 'ch-home');
    return deduplicateChannelsList(valid).sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }, [channels]);

  const currentStateObj = channelsSortedLocations.find((s) => s.state === channelsDraftState);
  const channelsCurrentDistricts = React.useMemo(() => {
    return currentStateObj
      ? [...currentStateObj.districts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
      : [];
  }, [currentStateObj]);

  const channelsCurrentCities = React.useMemo(() => {
    const citySet = new Set<string>();
    if (currentStateObj) {
      if (channelsDraftDistrict !== 'all') {
        const dist = currentStateObj.districts.find(
          (d) => d.name.toLowerCase() === channelsDraftDistrict.toLowerCase()
        );
        if (dist?.cities && dist.cities.length > 0) {
          dist.cities.forEach((c) => citySet.add(c));
        } else if (dist) {
          citySet.add(dist.name);
        }
      } else {
        currentStateObj.districts.forEach((d) => {
          if (d.cities && d.cities.length > 0) {
            d.cities.forEach((c) => citySet.add(c));
          } else {
            citySet.add(d.name);
          }
        });
      }
    } else {
      channelsSortedLocations.forEach((st) => {
        st.districts.forEach((d) => {
          if (d.cities && d.cities.length > 0) {
            d.cities.forEach((c) => citySet.add(c));
          } else {
            citySet.add(d.name);
          }
        });
      });
    }
    return Array.from(citySet).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' })
    );
  }, [currentStateObj, channelsDraftDistrict, channelsSortedLocations]);

  const channelsStateCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const loc of channelsSortedLocations) {
      const stateLower = loc.state.toLowerCase();
      const channelMatches = allAvailableChannels.filter((channel) => {
        if (channel.locationInfo?.state) {
          return channel.locationInfo.state.toLowerCase() === stateLower;
        }
        return (
          channel.description?.toLowerCase().includes(stateLower) ||
          channel.name?.toLowerCase().includes(stateLower)
        );
      }).length;
      counts[loc.state] = channelMatches > 0 ? channelMatches : loc.districts?.length || 0;
    }
    return counts;
  }, [channelsSortedLocations, allAvailableChannels]);

  const handleChannelsStateChange = (stateName: string) => {
    setChannelsDraftState(stateName);
    setChannelsDraftDistrict('all');
    setChannelsDraftCity('all');
  };

  const handleChannelsDistrictChange = (districtName: string) => {
    setChannelsDraftDistrict(districtName);
    setChannelsDraftCity('all');
  };

  const handleChannelsCityChange = (cityName: string) => {
    setChannelsDraftCity(cityName);
    if (cityName !== 'all' && channelsDraftDistrict === 'all') {
      const statesToSearch = currentStateObj ? [currentStateObj] : channelsSortedLocations;
      for (const st of statesToSearch) {
        const parentDist = st.districts.find(
          (d) =>
            d.cities?.some((c) => c.toLowerCase() === cityName.toLowerCase()) ||
            d.name.toLowerCase() === cityName.toLowerCase()
        );
        if (parentDist) {
          if (!currentStateObj) {
            setChannelsDraftState(st.state);
          }
          setChannelsDraftDistrict(parentDist.name);
          break;
        }
      }
    }
  };

  const handleApplyChannelLocation = () => {
    setChannelsSelectedState(channelsDraftState);
    setChannelsSelectedDistrict(channelsDraftDistrict);
    setChannelsSelectedCity(channelsDraftCity);
    setChannelsToastMessage(
      channelsDraftState === 'all' && channelsDraftCity === 'all'
        ? 'Showing all regional channels'
        : `Applied location: ${channelsDraftCity !== 'all' ? `${channelsDraftCity}, ` : ''}${channelsDraftDistrict !== 'all' ? `${channelsDraftDistrict}, ` : ''}${channelsDraftState !== 'all' ? channelsDraftState : ''}`.replace(/,\s*$/, '')
    );
    setTimeout(() => setChannelsToastMessage(null), 3500);
  };

  const handleResetChannelLocation = () => {
    setChannelsDraftState('all');
    setChannelsDraftDistrict('all');
    setChannelsDraftCity('all');
    setChannelsSelectedState('all');
    setChannelsSelectedDistrict('all');
    setChannelsSelectedCity('all');
  };

  const isLocationFilterChanged =
    channelsDraftState !== channelsSelectedState ||
    channelsDraftDistrict !== channelsSelectedDistrict ||
    channelsDraftCity !== channelsSelectedCity;

  const joinedCount = allAvailableChannels.filter((c) => c.isJoined).length;
  const subscribedCount = allAvailableChannels.filter((c) => c.isSubscribed).length;

  const filteredChannelsList = React.useMemo(() => {
    return allAvailableChannels.filter((channel) => {
      // 1. State match
      const matchesState =
        channelsSelectedState === 'all' ||
        (channel.locationInfo?.state
          ? channel.locationInfo.state.toLowerCase() === channelsSelectedState.toLowerCase()
          : (channel.description && channel.description.toLowerCase().includes(channelsSelectedState.toLowerCase())));
      // 2. District match
      const matchesDistrict =
        channelsSelectedDistrict === 'all' ||
        (channel.locationInfo?.district
          ? channel.locationInfo.district.toLowerCase() === channelsSelectedDistrict.toLowerCase()
          : ((channel.description && channel.description.toLowerCase().includes(channelsSelectedDistrict.toLowerCase())) ||
             (channel.name && channel.name.toLowerCase().includes(channelsSelectedDistrict.toLowerCase()))));

      const matchesCity =
        channelsSelectedCity === 'all' ||
        (channel.locationInfo?.city
          ? channel.locationInfo.city.toLowerCase() === channelsSelectedCity.toLowerCase()
          : ((channel.name && channel.name.toLowerCase() === channelsSelectedCity.toLowerCase()) ||
             (channel.handle && channel.handle.toLowerCase().includes(channelsSelectedCity.toLowerCase().replace(/[^a-zA-Z0-9]/g, '')))));
      
      if (!matchesState || !matchesDistrict || !matchesCity) return false;

      // 3. Search query
      const matchesSearch =
        channelsSearchQuery.trim() === '' ||
        (channel.name && channel.name.toLowerCase().includes(channelsSearchQuery.toLowerCase())) ||
        (channel.handle && channel.handle.toLowerCase().includes(channelsSearchQuery.toLowerCase())) ||
        (channel.description && channel.description.toLowerCase().includes(channelsSearchQuery.toLowerCase())) ||
        (channel.locationInfo?.city && channel.locationInfo.city.toLowerCase().includes(channelsSearchQuery.toLowerCase())) ||
        (channel.locationInfo?.district && channel.locationInfo.district.toLowerCase().includes(channelsSearchQuery.toLowerCase())) ||
        (channel.locationInfo?.state && channel.locationInfo.state.toLowerCase().includes(channelsSearchQuery.toLowerCase())) ||
        (channel.locationInfo?.country && channel.locationInfo.country.toLowerCase().includes(channelsSearchQuery.toLowerCase()));
      
      if (!matchesSearch) return false;

      if (channelsActiveFilter === 'joined') return channel.isJoined;
      if (channelsActiveFilter === 'subscribed') return channel.isSubscribed;
      if (channelsActiveFilter === 'unsubscribed') return !channel.isJoined && !channel.isSubscribed;

      return true;
    }).sort((a, b) => {
      if (channelsSortBy === 'subscribers') {
        const countA = typeof a.subscribersCount === 'number' ? a.subscribersCount : (parseInt(String(a.subscribers || 0), 10) || 0);
        const countB = typeof b.subscribersCount === 'number' ? b.subscribersCount : (parseInt(String(b.subscribers || 0), 10) || 0);
        return countB - countA;
      }
      if (channelsSortBy === 'videos') {
        return (b.videosCount || 0) - (a.videosCount || 0);
      }
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [allAvailableChannels, channelsSelectedState, channelsSelectedDistrict, channelsSelectedCity, channelsSearchQuery, channelsActiveFilter, channelsSortBy]);

  const [joinSelectState, setJoinSelectState] = useState('all');
  const [joinSelectDistrict, setJoinSelectDistrict] = useState('all');
  const [joinSelectChannelId, setJoinSelectChannelId] = useState('');
  const [newLocationInput, setNewLocationInput] = useState('');

  const sortedLocations = React.useMemo(() => {
    return [...locations].sort((a, b) => a.state.localeCompare(b.state, undefined, { sensitivity: 'base' }));
  }, [locations]);

  const joinStateObj = sortedLocations.find((s) => s.state === joinSelectState);
  
  const joinCurrentDistricts = React.useMemo(() => {
    return joinStateObj
      ? [...joinStateObj.districts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
      : [];
  }, [joinStateObj]);

  const joinFilteredChannels = React.useMemo(() => {
    if (!channels) return [];
    return channels.filter((c) => {
      if (c.id === 'ch-home' || c.channelType === 'home') return false;
      const matchesState =
        joinSelectState === 'all' ||
        (c.locationInfo?.state
          ? c.locationInfo.state.toLowerCase() === joinSelectState.toLowerCase()
          : c.description?.toLowerCase().includes(joinSelectState.toLowerCase()));

      const matchesDistrict =
        joinSelectDistrict === 'all' ||
        (c.locationInfo?.district
          ? c.locationInfo.district.toLowerCase() === joinSelectDistrict.toLowerCase()
          : c.description?.toLowerCase().includes(joinSelectDistrict.toLowerCase()) ||
            c.name.toLowerCase().includes(joinSelectDistrict.toLowerCase()));

      return matchesState && matchesDistrict;
    }).sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }, [channels, joinSelectState, joinSelectDistrict]);

  const [videxAds, setVidexAds] = useState<VidexAd[]>(getStoredVidexAds());
  const [previewAd, setPreviewAd] = useState<VidexAd | null>(null);
  const [previewTimeLeft, setPreviewTimeLeft] = useState<number>(0);

  // Sponsored Ad Settings State
  const [sponsoredAdsEnabled, setSponsoredAdsEnabled] = useState<boolean>(() => {
    return typeof window !== 'undefined' ? localStorage.getItem('videx_sponsored_ads_enabled') !== 'false' : true;
  });
  const [sponsoredAdCategory, setSponsoredAdCategory] = useState<string>('all');
  const [sponsoredAdRotationSecs, setSponsoredAdRotationSecs] = useState<number>(12);
  const [sponsoredPlacements, setSponsoredPlacements] = useState({
    sidebar: true,
    overlay: true,
    miniWatch: true,
  });

  // Sample Image Postings Gallery State
  const [sampleImageLightboxUrl, setSampleImageLightboxUrl] = useState<string | null>(null);
  const [sampleImagesCategory, setSampleImagesCategory] = useState<string>('all');

  const SAMPLE_IMAGE_POSTINGS = [
    {
      id: 'img-post-01',
      title: 'Apex Cloud & Autonomous AI Cluster',
      category: 'Sponsored Ad Banner',
      aspectRatio: '16:9',
      dimensions: '1920 x 1080',
      url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
      type: 'Sponsored Ad',
      description: 'High-impact enterprise sponsor banner card displayed on right-side bar and watch pages.',
    },
    {
      id: 'img-post-02',
      title: 'Neon Cyber Data Grid Theme',
      category: 'Channel Banner',
      aspectRatio: '16:9',
      dimensions: '1920 x 1080',
      url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
      type: 'Channel Banner',
      description: 'Verified district station background artwork for 1-minute serial rotation queue.',
    },
    {
      id: 'img-post-03',
      title: 'Skyline Waterfront Penthouse Towers',
      category: 'Real Estate Ad',
      aspectRatio: '4:3',
      dimensions: '1600 x 1200',
      url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&auto=format&fit=crop&q=80',
      type: 'Sponsored Ad',
      description: 'Luxury architectural real estate promotion featured in sponsored ad slots.',
    },
    {
      id: 'img-post-04',
      title: 'Aura Cleantech Solar Microgrid',
      category: 'Breaking News Photo',
      aspectRatio: '16:9',
      dimensions: '1920 x 1080',
      url: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=1200&auto=format&fit=crop&q=80',
      type: 'Editorial News',
      description: 'High-resolution photo posting attached to emergency energy breaking news bulletin.',
    },
    {
      id: 'img-post-05',
      title: 'City Smart Mobility Transit Grid',
      category: 'Short Story Image',
      aspectRatio: '9:16',
      dimensions: '1080 x 1920',
      url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80',
      type: 'Short Story',
      description: 'Vertical story image posting for mobile news feed and full-screen story player.',
    },
    {
      id: 'img-post-06',
      title: 'Quantum AI Research Processor',
      category: 'Feature Spotlight',
      aspectRatio: '1:1',
      dimensions: '1080 x 1080',
      url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80',
      type: 'Tech Feature',
      description: 'Square high-contrast technology feature card for channel updates and posts.',
    },
  ];


  
  const handleAddLocation = () => {
    if (newLocationInput.trim() && onPreferredLocationsChange && !preferredLocations.includes(newLocationInput.trim())) {
      onPreferredLocationsChange([...preferredLocations, newLocationInput.trim()]);
      setNewLocationInput('');
    }
  };
  
  const handleRemoveLocation = (locToRemove: string) => {
    if (onPreferredLocationsChange) {
      onPreferredLocationsChange(preferredLocations.filter(loc => loc !== locToRemove));
    }
  };

  const [proSubSection, setProSubSection] = useState<'all' | 'billing' | 'ads' | 'banners' | 'sample-images'>(() => {
    if (initialTab === 'channel-banners' || initialTab === 'settings-channel-banners' || initialTab === 'add-banners' || initialTab === 'banners' || initialTab === 'settings-banners' || initialTab === 'manage-banners') return 'banners';
    if (initialTab === 'ads-manager' || initialTab === 'ads' || initialTab === 'settings-ads-manager') return 'ads';
    return 'all';
  });

  const resolveTab = (tab?: string) => {
    if (!tab) return 'account';
    if (tab === 'settings-channels') return 'channels';
    if (tab === 'appearance' || tab === 'display' || tab === 'theme' || tab === 'font' || tab === 'font-scale') return 'account';
    if (tab === 'ads-manager' || tab === 'ads' || tab === 'settings-ads-manager') {
      setProSubSection('ads');
      return 'billing';
    }
    if (tab === 'channel-banners' || tab === 'settings-channel-banners' || tab === 'settings-banners' || tab === 'manage-banners' || tab === 'settings-manage-banners' || tab === 'add-banners' || tab === 'banners') {
      setProSubSection('banners');
      return 'billing';
    }
    if (tab === 'payouts' || tab === 'banking' || tab === 'creator-payouts') return 'payouts';
    return tab;
  };

  const [activeTab, setActiveTab] = useState(() => resolveTab(initialTab));
  const [saved, setSaved] = useState(false);

  // 16:9 Video Creation Screen Frame & Controls State
  const studioVideoRef = useRef<HTMLVideoElement>(null);
  const studioStageRef = useRef<HTMLDivElement>(null);
  const [studioScreenMode, setStudioScreenMode] = useState<'screen1-full' | 'split-35-65'>('screen1-full');
  const [studioBgColor, setStudioBgColor] = useState<string>('#0B192C');
  const [studioScreen1Url, setStudioScreen1Url] = useState<string>('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
  const [studioScreen2Url, setStudioScreen2Url] = useState<string>('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4');
  const [studioScreen1Type, setStudioScreen1Type] = useState<'video' | 'image'>('video');
  const [studioScreen2Type, setStudioScreen2Type] = useState<'video' | 'image'>('video');
  const [studioChannelTitle, setStudioChannelTitle] = useState<string>('VIDEX NEWS 24/7');
  const [studioLocation, setStudioLocation] = useState<string>('Amaravati & Hyderabad');
  const [studioClockTime, setStudioClockTime] = useState<string>('06:24 AM');
  const [studioIsPlaying, setStudioIsPlaying] = useState<boolean>(true);
  const [studioCurrentTime, setStudioCurrentTime] = useState<number>(0);
  const [studioDuration, setStudioDuration] = useState<number>(165); // 02:45
  const [studioVolume, setStudioVolume] = useState<number>(0.85);
  const [studioIsMuted, setStudioIsMuted] = useState<boolean>(true);
  const [studioIsFullscreen, setStudioIsFullscreen] = useState<boolean>(false);
  const [studioSelectedFont, setStudioSelectedFont] = useState<string>('Poppins');
  const [studioBgMusicEnabled, setStudioBgMusicEnabled] = useState<boolean>(true);
  const [studioBgMusicVolume, setStudioBgMusicVolume] = useState<number>(65);
  const [studioAudioName, setStudioAudioName] = useState<string>('Broadcast News Cinematic Beat.mp3');
  const [studioProjectTitle, setStudioProjectTitle] = useState<string>('Live Broadcast Production #1');
  const [studioChannelId, setStudioChannelId] = useState<string>(channels[0]?.id || 'ch-home');
  const [studioSuccessToast, setStudioSuccessToast] = useState<string | null>(null);

  const formatStudioPlaybackTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const toggleStudioPlay = () => {
    if (!studioVideoRef.current) return;
    if (studioVideoRef.current.paused) {
      studioVideoRef.current.play().then(() => setStudioIsPlaying(true)).catch(() => {});
    } else {
      studioVideoRef.current.pause();
      setStudioIsPlaying(false);
    }
  };

  const toggleStudioMute = () => {
    if (!studioVideoRef.current) return;
    const next = !studioIsMuted;
    studioVideoRef.current.muted = next;
    setStudioIsMuted(next);
  };

  const handleStudioSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!studioVideoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetTime = pos * (studioDuration || 165);
    studioVideoRef.current.currentTime = targetTime;
    setStudioCurrentTime(targetTime);
  };

  const skipStudioTime = (delta: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!studioVideoRef.current) return;
    const target = Math.max(0, Math.min(studioDuration || 165, studioVideoRef.current.currentTime + delta));
    studioVideoRef.current.currentTime = target;
    setStudioCurrentTime(target);
  };

  const handleStudioVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setStudioVolume(val);
    if (studioVideoRef.current) {
      studioVideoRef.current.volume = val;
      studioVideoRef.current.muted = val === 0;
      setStudioIsMuted(val === 0);
    }
  };

  const toggleStudioFullscreen = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!studioStageRef.current) return;
    if (!document.fullscreenElement) {
      studioStageRef.current.requestFullscreen().then(() => setStudioIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setStudioIsFullscreen(false)).catch(() => {});
    }
  };

  const handleStudioUploadFile = (type: 'video' | 'audio', screenIndex?: 1 | 2) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = type === 'video' ? 'video/*,image/*' : 'audio/*';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video');

      if (type === 'video') {
        if (screenIndex === 1) {
          setStudioScreen1Url(url);
          setStudioScreen1Type(isVideo ? 'video' : 'image');
        } else if (screenIndex === 2) {
          setStudioScreen2Url(url);
          setStudioScreen2Type(isVideo ? 'video' : 'image');
          setStudioScreenMode('split-35-65');
        }
      } else {
        setStudioAudioName(file.name);
        setStudioBgMusicEnabled(true);
      }
      setStudioSuccessToast(`✓ Uploaded ${file.name}`);
      setTimeout(() => setStudioSuccessToast(null), 3000);
    };
    input.click();
  };

  const handleStudioPublishVideo = () => {
    const chosenChan = channels.find(c => c.id === studioChannelId) || channels[0];
    const newVideoItem: Partial<Video> = {
      id: `v_studio_${Date.now()}`,
      title: studioProjectTitle,
      description: `Studio Production broadcast on ${studioChannelTitle}. Features 16:9 dark blue composition, real-time news graphics, and verified local updates.`,
      videoUrl: studioScreen1Url,
      thumbnailUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80',
      channelName: chosenChan?.name || studioChannelTitle,
      channelId: chosenChan?.id || 'chan-1',
      channelAvatar: chosenChan?.avatar || 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop',
      channelVerified: true,
      views: '1.2K',
      viewsCount: 1200,
      duration: '02:45',
      durationSeconds: 165,
      uploadedAt: new Date().toISOString(),
      category: 'Breaking News',
    };

    if (onPublishVideo) {
      onPublishVideo(newVideoItem);
    }
    setStudioSuccessToast('🚀 Project successfully saved and published to channel!');
    setTimeout(() => setStudioSuccessToast(null), 3500);
  };

  useEffect(() => {
    if (initialTab) {
      setActiveTab(resolveTab(initialTab));
    }
  }, [initialTab]);

  useEffect(() => {
    const handleTabNavigate = (e: any) => {
      if (e?.detail) {
        setActiveTab(resolveTab(e.detail));
      }
    };
    window.addEventListener('videx_navigate_settings_tab', handleTabNavigate);
    return () => window.removeEventListener('videx_navigate_settings_tab', handleTabNavigate);
  }, []);

  const [localJoinedChannelId, setLocalJoinedChannelId] = useState<string | null>(() => {
    return typeof window !== 'undefined' ? localStorage.getItem('videx_joined_channel_id') : null;
  });

  useEffect(() => {
    const handleSync = () => {
      setLocalJoinedChannelId(localStorage.getItem('videx_joined_channel_id'));
    };
    window.addEventListener('storage', handleSync);
    window.addEventListener('videx_joined_channel_saved', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('videx_joined_channel_saved', handleSync);
    };
  }, []);

  const activeJoinedChannel = React.useMemo(() => {
    if (localJoinedChannelId) {
      const found = channels?.find((c) => c.id === localJoinedChannelId && !isRemovedChannel(c));
      if (found) return found;
    }
    return channels?.find((c) => (c.isJoined || c.channelType === 'home') && !isRemovedChannel(c)) || null;
  }, [channels, localJoinedChannelId]);

  const [channelSaveSuccess, setChannelSaveSuccess] = useState(false);
  const handleSaveJoinedChannel = () => {
    if (activeJoinedChannel) {
      localStorage.setItem('videx_joined_channel_id', activeJoinedChannel.id);
      window.dispatchEvent(new CustomEvent('videx_joined_channel_saved', { detail: { channelId: activeJoinedChannel.id } }));
      setChannelSaveSuccess(true);
      setTimeout(() => setChannelSaveSuccess(false), 2500);
    }
  };

  const handleJoinChannel = (channel: Channel) => {
    if (onOpenJoinChannel) {
      onOpenJoinChannel(channel);
    } else if (onUpdateChannel) {
      channels?.forEach(c => {
        if (c.id !== channel.id && c.isJoined) {
          onUpdateChannel(c.id, { isJoined: false, channelType: 'standard', isOwner: false });
        }
      });
      onUpdateChannel(channel.id, {
        isJoined: true,
        channelType: 'home',
        isOwner: true,
        isSubscribed: true,
        joinedEmail: userEmail || 'gvksign@gmail.com',
        joinedUserName: userName || 'Channel Member',
      });
    }
    localStorage.setItem('videx_joined_channel_id', channel.id);
    window.dispatchEvent(new CustomEvent('videx_joined_channel_saved', { detail: { channelId: channel.id } }));
    setLocalJoinedChannelId(channel.id);
    setChannelsToastMessage(`👑 Successfully joined ${channel.name}!`);
    setTimeout(() => setChannelsToastMessage(null), 3500);
  };

  const handleLeaveCurrentJoinedChannel = (targetChannel?: Channel) => {
    const ch = targetChannel || activeJoinedChannel;
    if (ch) {
      if (onOpenJoinChannel && ch.isJoined) {
        onOpenJoinChannel(ch);
      } else if (onUpdateChannel) {
        onUpdateChannel(ch.id, { isJoined: false, channelType: 'standard', isOwner: false });
      }
      localStorage.removeItem('videx_joined_channel_id');
      setLocalJoinedChannelId(null);
      window.dispatchEvent(new CustomEvent('videx_joined_channel_saved', { detail: { channelId: null } }));
      setChannelsToastMessage(`Left ${ch.name} membership.`);
      setTimeout(() => setChannelsToastMessage(null), 3000);
    }
  };

  // 100 Channel Banners & 1-Minute Auto-Rotation Preferences in User Settings
  const ROTATION_1M_SECONDS = 60; // 1 minute = 60 seconds
  const [channelBannerAutoRotate, setChannelBannerAutoRotate] = useState<boolean>(() => {
    const savedVal = typeof window !== 'undefined' ? localStorage.getItem('videx_channel_autorotate') : null;
    return savedVal !== null ? savedVal === 'true' : true;
  });
  const [currentBannerIdx, setCurrentBannerIdx] = useState<number>(() => {
    const savedIdx = typeof window !== 'undefined' ? localStorage.getItem('videx_channel_banner_idx') : null;
    if (savedIdx) return parseInt(savedIdx, 10) || 0;
    // Deterministic slot for "resume from where it started"
    const slot = Math.floor(Date.now() / 60000);
    return slot % CHANNEL_100_BANNERS.length;
  });
  const [bannerRotationCountdown, setBannerRotationCountdown] = useState<number>(() => {
    const nowSec = Math.floor(Date.now() / 1000);
    return ROTATION_1M_SECONDS - (nowSec % ROTATION_1M_SECONDS);
  });

  const handleToggleAutoRotate = () => {
    const nextVal = !channelBannerAutoRotate;
    setChannelBannerAutoRotate(nextVal);
    localStorage.setItem('videx_channel_autorotate', String(nextVal));
    localStorage.setItem('videx_channel_autorotate_10m', String(nextVal));
  };

  const handleSelectBannerIndex = (idx: number) => {
    setCurrentBannerIdx(idx);
    localStorage.setItem('videx_channel_banner_idx', String(idx));
    if (activeJoinedChannel && onUpdateChannel && CHANNEL_100_BANNERS[idx]) {
      onUpdateChannel(activeJoinedChannel.id, { bannerUrl: CHANNEL_100_BANNERS[idx].url });
    }
  };

  const getNextActiveBannerIdx = (currentIdx: number) => {
    let nextIdx = (currentIdx + 1) % CHANNEL_100_BANNERS.length;
    let attempts = 0;
    while (inactiveBannerIds.has(CHANNEL_100_BANNERS[nextIdx].id) && attempts < CHANNEL_100_BANNERS.length) {
      nextIdx = (nextIdx + 1) % CHANNEL_100_BANNERS.length;
      attempts++;
    }
    return nextIdx;
  };

  const handleRotateNowInSettings = () => {
    const nextIdx = getNextActiveBannerIdx(currentBannerIdx);
    handleSelectBannerIndex(nextIdx);
    setBannerRotationCountdown(ROTATION_1M_SECONDS);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('videx-channel-banner-rotate-1m', {
          detail: { banner: CHANNEL_100_BANNERS[nextIdx], index: nextIdx }
        })
      );
    }
  };

  const toggleBannerActivation = (id: number) => {
    setInactiveBannerIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        // Don't deactivate the currently active banner
        if (CHANNEL_100_BANNERS[currentBannerIdx].id === id) return prev;
        next.add(id);
      }
      return next;
    });
  };

  // Manage / Add Banners Channel Selection & Queue States in User Settings
  const [manageBannerChannelId, setManageBannerChannelId] = useState<string>(() => {
    return activeJoinedChannel?.id || channels?.[0]?.id || 'ch-district-westgodavari';
  });

  useEffect(() => {
    if (activeJoinedChannel && !manageBannerChannelId) {
      setManageBannerChannelId(activeJoinedChannel.id);
    }
  }, [activeJoinedChannel]);

  const targetBannerChannel = React.useMemo(() => {
    return channels?.find((c) => c.id === manageBannerChannelId) || activeJoinedChannel || channels?.[0] || null;
  }, [channels, manageBannerChannelId, activeJoinedChannel]);

  const defaultStarterBanners = React.useMemo(() => {
    const base = targetBannerChannel?.bannerUrl || CHANNEL_100_BANNERS[0].url;
    return Array.from(new Set([base, ...CHANNEL_100_BANNERS.slice(0, 9).map((b) => b.url)]));
  }, [targetBannerChannel]);

  const [settingsActivatedBanners, setSettingsActivatedBanners] = useState<string[]>(() => {
    const chId = activeJoinedChannel?.id || 'ch-district-westgodavari';
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`videx_activated_banners_${chId}`);
      if (saved) {
        try {
          const list: string[] = JSON.parse(saved);
          if (Array.isArray(list) && list.length > 0) return list;
        } catch {}
      }
    }
    return CHANNEL_100_BANNERS.slice(0, 10).map((b) => b.url);
  });

  useEffect(() => {
    if (!manageBannerChannelId) return;
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`videx_activated_banners_${manageBannerChannelId}`);
      if (saved) {
        try {
          const list: string[] = JSON.parse(saved);
          if (Array.isArray(list) && list.length > 0) {
            setSettingsActivatedBanners(list);
            return;
          }
        } catch {}
      }
    }
    setSettingsActivatedBanners(defaultStarterBanners);
  }, [manageBannerChannelId, defaultStarterBanners]);

  // Admin control state governing whether user settings allows managing & adding banners
  const [isAdminBannerControlEnabled, setIsAdminBannerControlEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const global = getStoredGlobalSettings();
        return global.userSettingsBannerManagementEnabled ?? true;
      } catch {}
    }
    return true;
  });

  useEffect(() => {
    const handleGlobalSettingsUpdate = (e: any) => {
      if (e?.detail) {
        setIsAdminBannerControlEnabled(e.detail.userSettingsBannerManagementEnabled ?? true);
      } else {
        const global = getStoredGlobalSettings();
        setIsAdminBannerControlEnabled(global.userSettingsBannerManagementEnabled ?? true);
      }
    };
    window.addEventListener('videx_global_settings_changed', handleGlobalSettingsUpdate);
    return () => {
      window.removeEventListener('videx_global_settings_changed', handleGlobalSettingsUpdate);
    };
  }, []);

  const handleToggleAdminBannerAccess = (enabled: boolean) => {
    setIsAdminBannerControlEnabled(enabled);
    if (typeof window !== 'undefined') {
      try {
        const global = getStoredGlobalSettings();
        const updated = {
          ...global,
          userSettingsBannerManagementEnabled: enabled,
          lastUpdatedAt: new Date().toISOString(),
        };
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent('videx_global_settings_changed', { detail: updated }));
        setChannelsToastMessage(
          enabled
            ? '✓ Admin Control: User Settings Channel Banner Management is now ENABLED.'
            : '⚠️ Admin Control: User Settings Channel Banner Management is now RESTRICTED.'
        );
        setTimeout(() => setChannelsToastMessage(null), 3000);
      } catch (e) {
        console.error('Error toggling admin banner control:', e);
      }
    }
  };

  const [bannerCustomUrlInput, setBannerCustomUrlInput] = useState<string>('');
  const [bannerSearchText, setBannerSearchText] = useState<string>('');
  const [bannerCategoryFilter, setBannerCategoryFilter] = useState<string>('All');
  const [settingsBannerFitMode, setSettingsBannerFitMode] = useState<'cover' | 'contain' | 'fill'>(() => {
    if (typeof window !== 'undefined') {
      const chId = activeJoinedChannel?.id || 'ch-district-westgodavari';
      const saved = localStorage.getItem(`videx_channel_banner_fit_${chId}`);
      if (saved === 'cover' || saved === 'contain' || saved === 'fill') return saved;
    }
    return 'cover';
  });
  const [settingsBannerHeightMode, setSettingsBannerHeightMode] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const chId = activeJoinedChannel?.id || 'ch-district-westgodavari';
      const saved = localStorage.getItem(`videx_channel_banner_height_${chId}`);
      if (saved) return saved;
    }
    return 'standard';
  });
  const [settingsBannerOpacity, setSettingsBannerOpacity] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const chId = activeJoinedChannel?.id || 'ch-district-westgodavari';
      const saved = localStorage.getItem(`videx_channel_banner_opacity_${chId}`);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed <= 100) return parsed;
      }
    }
    return 100;
  });
  const [settingsPreviewMode, setSettingsPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const handleToggleActivateBannerUrl = (url: string) => {
    if (!isAdminBannerControlEnabled && !isAdmin) {
      setChannelsToastMessage('⚠️ Channel banner rotation queue is currently locked by Station Administration.');
      setTimeout(() => setChannelsToastMessage(null), 3000);
      return;
    }
    let nextList: string[];
    if (settingsActivatedBanners.includes(url)) {
      if (settingsActivatedBanners.length <= 1) {
        setChannelsToastMessage('⚠️ At least 1 banner must remain activated for the rotation.');
        setTimeout(() => setChannelsToastMessage(null), 3000);
        return;
      }
      nextList = settingsActivatedBanners.filter((u) => u !== url);
      setChannelsToastMessage('Banner deactivated from rotation queue.');
    } else {
      if (settingsActivatedBanners.length >= 50) {
        setChannelsToastMessage('⚠️ Maximum 50 banners can be activated at one time.');
        setTimeout(() => setChannelsToastMessage(null), 3000);
        return;
      }
      nextList = [...settingsActivatedBanners, url];
      setChannelsToastMessage(`✓ Banner activated! (${nextList.length}/50 in 1-min rotation queue)`);
    }
    setSettingsActivatedBanners(nextList);
    if (typeof window !== 'undefined' && manageBannerChannelId) {
      localStorage.setItem(`videx_activated_banners_${manageBannerChannelId}`, JSON.stringify(nextList));
      localStorage.removeItem(`videx_channel_banner_manual_${manageBannerChannelId}`);
      window.dispatchEvent(new CustomEvent('videx-channel-banner-changed', {
        detail: { channelId: manageBannerChannelId, bannerUrl: nextList[0] }
      }));
    }
    setTimeout(() => setChannelsToastMessage(null), 3000);
  };

  const handleSelectLiveBannerUrl = (url: string) => {
    if (!isAdminBannerControlEnabled && !isAdmin) {
      setChannelsToastMessage('⚠️ Setting custom live banner is currently locked by Station Administration.');
      setTimeout(() => setChannelsToastMessage(null), 3000);
      return;
    }
    const nextList = [url, ...settingsActivatedBanners.filter((u) => u !== url)].slice(0, 50);
    setSettingsActivatedBanners(nextList);
    if (typeof window !== 'undefined' && manageBannerChannelId) {
      localStorage.setItem(`videx_activated_banners_${manageBannerChannelId}`, JSON.stringify(nextList));
      localStorage.setItem(`videx_channel_banner_${manageBannerChannelId}`, url);
      localStorage.removeItem(`videx_channel_banner_manual_${manageBannerChannelId}`);
      window.dispatchEvent(new CustomEvent('videx-channel-banner-changed', {
        detail: { channelId: manageBannerChannelId, bannerUrl: url }
      }));
    }
    if (onUpdateChannel && manageBannerChannelId) {
      onUpdateChannel(manageBannerChannelId, { bannerUrl: url });
    }
    setChannelsToastMessage('✓ Banner set as live & placed at top of 1-minute rotation queue!');
    setTimeout(() => setChannelsToastMessage(null), 3000);
  };

  const handleAddCustomBannerUrl = () => {
    if (!isAdminBannerControlEnabled && !isAdmin) {
      setChannelsToastMessage('⚠️ Adding custom banners is currently locked by Station Administration.');
      setTimeout(() => setChannelsToastMessage(null), 3000);
      return;
    }
    const url = bannerCustomUrlInput.trim();
    if (!url) return;
    handleSelectLiveBannerUrl(url);
    setBannerCustomUrlInput('');
  };

  const handleSettingsBannerFitChange = (mode: 'cover' | 'contain' | 'fill') => {
    setSettingsBannerFitMode(mode);
    if (typeof window !== 'undefined' && manageBannerChannelId) {
      localStorage.setItem(`videx_channel_banner_fit_${manageBannerChannelId}`, mode);
    }
  };

  const handleSettingsBannerHeightChange = (mode: string) => {
    setSettingsBannerHeightMode(mode);
    if (typeof window !== 'undefined' && manageBannerChannelId) {
      localStorage.setItem(`videx_channel_banner_height_${manageBannerChannelId}`, mode);
    }
  };

  const handleSettingsBannerOpacityChange = (val: number) => {
    setSettingsBannerOpacity(val);
    if (typeof window !== 'undefined' && manageBannerChannelId) {
      localStorage.setItem(`videx_channel_banner_opacity_${manageBannerChannelId}`, String(val));
    }
  };

  const handleResetSettingsBannersToDefault = () => {
    const defaultList = defaultStarterBanners;
    setSettingsActivatedBanners(defaultList);
    setSettingsBannerOpacity(100);
    setSettingsBannerFitMode('cover');
    setSettingsBannerHeightMode('standard');
    if (typeof window !== 'undefined' && manageBannerChannelId) {
      localStorage.setItem(`videx_activated_banners_${manageBannerChannelId}`, JSON.stringify(defaultList));
      localStorage.removeItem(`videx_channel_banner_${manageBannerChannelId}`);
      localStorage.removeItem(`videx_channel_banner_manual_${manageBannerChannelId}`);
      localStorage.removeItem(`videx_channel_banner_opacity_${manageBannerChannelId}`);
      localStorage.setItem(`videx_channel_banner_fit_${manageBannerChannelId}`, 'cover');
      localStorage.setItem(`videx_channel_banner_height_${manageBannerChannelId}`, 'standard');
      window.dispatchEvent(new CustomEvent('videx-channel-banner-changed', {
        detail: { channelId: manageBannerChannelId, bannerUrl: defaultList[0] }
      }));
    }
    if (onUpdateChannel && manageBannerChannelId && defaultList[0]) {
      onUpdateChannel(manageBannerChannelId, { bannerUrl: defaultList[0] });
    }
    setChannelsToastMessage('✓ Reset banner styles and rotation queue to 10 curated HD themes.');
    setTimeout(() => setChannelsToastMessage(null), 3000);
  };

  const handleChannelBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdminBannerControlEnabled && !isAdmin) {
      setChannelsToastMessage('⚠️ Channel banner uploading is currently locked by Station Administration.');
      setTimeout(() => setChannelsToastMessage(null), 3000);
      return;
    }
    const file = e.target.files?.[0];
    if (!file || !targetBannerChannel) return;

    try {
      setChannelsToastMessage('Processing and optimizing new image...');
      const compressedUrl = await compressImage(file, 1920, 1080, 0.85);
      if (!compressedUrl) {
        setChannelsToastMessage('⚠️ Could not process image file.');
        setTimeout(() => setChannelsToastMessage(null), 3000);
        return;
      }

      handleSelectLiveBannerUrl(compressedUrl);
      setChannelsToastMessage(`✓ Banner uploaded & activated for ${targetBannerChannel.name}!`);
      setTimeout(() => setChannelsToastMessage(null), 3500);
    } catch (err) {
      console.error('Failed to upload banner image', err);
      setChannelsToastMessage('⚠️ Failed to upload image. Please try another.');
      setTimeout(() => setChannelsToastMessage(null), 3500);
    } finally {
      e.target.value = '';
    }
  };

  // 1-Minute Auto-Rotation timer in settings
  useEffect(() => {
    if (!channelBannerAutoRotate) return;

    const syncRotation = () => {
      const activeBanners = CHANNEL_100_BANNERS.filter(b => !inactiveBannerIds.has(b.id));
      if (activeBanners.length === 0) return;

      const totalMinutes = Math.floor(Date.now() / 60000);
      const targetBanner = activeBanners[totalMinutes % activeBanners.length];
      const targetIdx = CHANNEL_100_BANNERS.findIndex(b => b.id === targetBanner.id);

      if (targetIdx !== -1 && targetIdx !== currentBannerIdx) {
        handleSelectBannerIndex(targetIdx);
        // Dispatch event for other tabs
        window.dispatchEvent(
          new CustomEvent('videx-channel-banner-rotate-1m', {
            detail: { banner: CHANNEL_100_BANNERS[targetIdx], index: targetIdx }
          })
        );
      }
      
      // Update countdown to top of next minute
      const nowSec = Math.floor(Date.now() / 1000);
      setBannerRotationCountdown(60 - (nowSec % 60));
    };

    const timer = setInterval(syncRotation, 1000);
    return () => clearInterval(timer);
  }, [channelBannerAutoRotate, currentBannerIdx, activeJoinedChannel, onUpdateChannel, inactiveBannerIds]);

  // Videx Ads Upload Modal State
  const [isAdUploadModalOpen, setIsAdUploadModalOpen] = useState(false);
  const [adModalMode, setAdModalMode] = useState<'form' | 'preview'>('form');
  const [modalPreviewPlaying, setModalPreviewPlaying] = useState(true);
  const [modalPreviewMuted, setModalPreviewMuted] = useState(true);
  const [modalPreviewTimeLeft, setModalPreviewTimeLeft] = useState(15);
  const [modalPreviewDevice, setModalPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const [adUploadId, setAdUploadId] = useState<string | null>(null);
  const [adUploadTitle, setAdUploadTitle] = useState('');
  const [adUploadAdvertiser, setAdUploadAdvertiser] = useState('');
  const [adUploadCategory, setAdUploadCategory] = useState('Real Estate & Luxury');
  const [adUploadMediaUrl, setAdUploadMediaUrl] = useState('');
  
  const [adUploadAspectRatio, setAdUploadAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [adUploadDuration, setAdUploadDuration] = useState<10 | 15 | 20>(15);
  const [adUploadTargetUrl, setAdUploadTargetUrl] = useState('https://videx.news');
  const [adUploadCtaText, setAdUploadCtaText] = useState('Visit Site');
  const [adUploadBadge, setAdUploadBadge] = useState('EXCLUSIVE');
  const [adUploadDiscountCode, setAdUploadDiscountCode] = useState('');
  const [adUploadDescription, setAdUploadDescription] = useState('');
  const [adUploadFilePreview, setAdUploadFilePreview] = useState<string | null>(null);
  const [adUploadFileName, setAdUploadFileName] = useState<string>('');
  const [adUploadError, setAdUploadError] = useState<string>('');

  // Handle modal preview countdown simulation
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isAdUploadModalOpen && adModalMode === 'preview' && modalPreviewPlaying) {
      timer = setInterval(() => {
        setModalPreviewTimeLeft((prev) => {
          if (prev <= 1) {
            return adUploadDuration; // loop preview
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isAdUploadModalOpen, adModalMode, modalPreviewPlaying, adUploadDuration]);

  const handleAdFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith('video/') || file.name.endsWith('.mp4') || file.name.endsWith('.webm') || file.name.endsWith('.mov');
      if (!isVideo) {
        setAdUploadError('Only video ads are supported. Please select a video file.');
        return;
      }
      setAdUploadError('');
      setAdUploadFileName(file.name);
      
      const objectUrl = URL.createObjectURL(file);
      setAdUploadFilePreview(objectUrl);
      setAdUploadMediaUrl(objectUrl);

      if (!adUploadTitle) {
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        setAdUploadTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
      }
    }
  };

  const handleSaveUploadedAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adUploadTitle.trim()) {
      setAdUploadError('Please enter an ad campaign title.');
      return;
    }
    const finalMedia = (adUploadMediaUrl.trim() || adUploadFilePreview || '').trim();
    if (!finalMedia) {
      setAdUploadError('Please select a media file or provide a valid media URL.');
      return;
    }

    const adData: VidexAd = {
      id: adUploadId || `custom-ad-${Date.now()}`,
      title: adUploadTitle.trim(),
      advertiser: adUploadAdvertiser.trim() || 'Featured Advertiser',
      category: adUploadCategory,
      mediaUrl: finalMedia,
      type: 'video', // Force video only
      aspectRatio: adUploadAspectRatio,
      duration: adUploadDuration,
      targetUrl: adUploadTargetUrl.trim() || 'https://videx.news',
      isActive: true,
      badge: adUploadBadge.trim() || 'SPONSORED',
      ctaText: adUploadCtaText.trim() || 'Learn More',
      discountCode: adUploadDiscountCode.trim() || undefined,
      description: adUploadDescription.trim() || undefined,
      rating: 4.9,
    };

    let updated;
    if (adUploadId) {
      updated = videxAds.map(a => a.id === adUploadId ? { ...adData, addedAt: a.addedAt } : a);
    } else {
      updated = [adData, ...videxAds];
    }
    
    setVidexAds(updated);
    saveStoredVidexAds(updated);
    setIsAdUploadModalOpen(false);

    // Reset form
    setAdUploadTitle('');
    setAdUploadAdvertiser('');
    setAdUploadMediaUrl('');
    setAdUploadFilePreview(null);
    setAdUploadFileName('');
    setAdUploadDescription('');
    setAdUploadDiscountCode('');
    setAdUploadError('');

    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleDeleteAd = (adId: string) => {
    const updated = videxAds.filter((a) => a.id !== adId);
    setVidexAds(updated);
    saveStoredVidexAds(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Form states for rich interactivity
  const [userCountry, setUserCountry] = useState(() => activeCountry || localStorage.getItem('videxUserCountry') || 'IN');
  const [internalFeedState, setInternalFeedState] = useState<string>(() => localStorage.getItem('videx_user_selected_state') || 'all');
  const [internalFeedCity, setInternalFeedCity] = useState<string>(() => localStorage.getItem('videx_user_selected_city') || 'all');

  useEffect(() => {
    if (activeCountry && activeCountry !== userCountry) {
      setUserCountry(activeCountry);
    }
  }, [activeCountry]);

  useEffect(() => {
    if (propsSelectedState !== undefined) {
      setInternalFeedState(propsSelectedState);
    }
  }, [propsSelectedState]);

  useEffect(() => {
    if (propsSelectedCity !== undefined) {
      setInternalFeedCity(propsSelectedCity);
    }
  }, [propsSelectedCity]);

  const feedSelectedState = propsSelectedState !== undefined ? propsSelectedState : internalFeedState;
  const feedSelectedCity = propsSelectedCity !== undefined ? propsSelectedCity : internalFeedCity;

  const feedAvailableStates = useMemo(() => {
    try {
      const countryLocations = getLocationsForCountry(userCountry || 'IN');
      return (countryLocations || []).map((s) => s.state).filter(Boolean).sort((a, b) => a.localeCompare(b));
    } catch {
      return [];
    }
  }, [userCountry]);

  const feedAvailableCities = useMemo(() => {
    try {
      const countryLocations = getLocationsForCountry(userCountry || 'IN');
      if (!countryLocations || countryLocations.length === 0) return [];

      const citiesSet = new Set<string>();
      if (feedSelectedState && feedSelectedState !== 'all') {
        const stateObj = countryLocations.find(
          (s) => s.state.toLowerCase() === feedSelectedState.toLowerCase()
        );
        if (stateObj) {
          (stateObj.districts || []).forEach((d) => {
            if (Array.isArray(d.cities) && d.cities.length > 0) {
              d.cities.forEach((c) => {
                if (c && typeof c === 'string' && c.trim()) citiesSet.add(c.trim());
              });
            } else if (d.name && typeof d.name === 'string') {
              citiesSet.add(d.name.trim());
            }
          });
          return Array.from(citiesSet).sort((a, b) => a.localeCompare(b));
        }
      }

      countryLocations.forEach((s) => {
        (s.districts || []).forEach((d) => {
          if (Array.isArray(d.cities) && d.cities.length > 0) {
            d.cities.forEach((c) => {
              if (c && typeof c === 'string' && c.trim()) citiesSet.add(c.trim());
            });
          } else if (d.name && typeof d.name === 'string') {
            citiesSet.add(d.name.trim());
          }
        });
      });
      return Array.from(citiesSet).sort((a, b) => a.localeCompare(b));
    } catch {
      return [];
    }
  }, [userCountry, feedSelectedState]);

  const handleFeedCountryChange = (newCountry: string) => {
    setUserCountry(newCountry);
    setInternalFeedState('all');
    setInternalFeedCity('all');
    if (onCountryChange) {
      onCountryChange(newCountry);
    } else {
      localStorage.setItem('videxUserCountry', newCountry);
      localStorage.setItem('videx_user_selected_state', 'all');
      localStorage.setItem('videx_user_selected_city', 'all');
      window.dispatchEvent(new Event('countryChange'));
    }
  };

  const handleFeedStateChange = (newState: string) => {
    setInternalFeedState(newState);
    setInternalFeedCity('all');
    if (onStateChange) {
      onStateChange(newState);
    } else {
      localStorage.setItem('videx_user_selected_state', newState);
      localStorage.setItem('videx_user_selected_city', 'all');
    }
  };

  const handleFeedCityChange = (newCity: string) => {
    setInternalFeedCity(newCity);
    if (onCityChange) {
      onCityChange(newCity);
    } else {
      localStorage.setItem('videx_user_selected_city', newCity);
    }
  };

  const handleFeedLocationReset = () => {
    setDraftLocState('all');
    setDraftLocCity('all');
    setIsLocDraftDirty(true);
    handleFeedStateChange('all');
  };

  // Draft state for Channel Location Settings (Country, State, City) with explicit Save button
  const [draftLocCountry, setDraftLocCountry] = useState<string>(
    () => activeJoinedChannel?.locationInfo?.country || activeCountry || localStorage.getItem('videxUserCountry') || 'IN'
  );
  const [draftLocState, setDraftLocState] = useState<string>(
    () => activeJoinedChannel?.locationInfo?.state || propsSelectedState || localStorage.getItem('videx_user_selected_state') || 'all'
  );
  const [draftLocCity, setDraftLocCity] = useState<string>(
    () => activeJoinedChannel?.locationInfo?.city || propsSelectedCity || localStorage.getItem('videx_user_selected_city') || 'all'
  );
  const [isLocDraftDirty, setIsLocDraftDirty] = useState<boolean>(false);
  const [locSaveFeedback, setLocSaveFeedback] = useState<'idle' | 'saved'>('idle');

  useEffect(() => {
    if (isLocDraftDirty) return;
    if (activeJoinedChannel?.locationInfo) {
      if (activeJoinedChannel.locationInfo.country) setDraftLocCountry(activeJoinedChannel.locationInfo.country);
      if (activeJoinedChannel.locationInfo.state) setDraftLocState(activeJoinedChannel.locationInfo.state);
      if (activeJoinedChannel.locationInfo.city) setDraftLocCity(activeJoinedChannel.locationInfo.city);
    } else {
      if (activeCountry) setDraftLocCountry(activeCountry);
      if (propsSelectedState !== undefined) setDraftLocState(propsSelectedState);
      if (propsSelectedCity !== undefined) setDraftLocCity(propsSelectedCity);
    }
  }, [activeJoinedChannel?.id, activeJoinedChannel?.locationInfo?.country, activeJoinedChannel?.locationInfo?.state, activeJoinedChannel?.locationInfo?.city, activeCountry, propsSelectedState, propsSelectedCity, isLocDraftDirty]);

  const draftAvailableStates = useMemo(() => {
    try {
      const countryLocations = getLocationsForCountry(draftLocCountry || 'IN');
      const names = (countryLocations || []).map((s) => s.state).filter(Boolean).sort((a, b) => a.localeCompare(b));
      if (draftLocState && draftLocState !== 'all' && !names.some((n) => n.toLowerCase() === draftLocState.toLowerCase())) {
        return [draftLocState, ...names];
      }
      return names;
    } catch {
      return [];
    }
  }, [draftLocCountry, draftLocState]);

  const draftAvailableCities = useMemo(() => {
    try {
      const countryLocations = getLocationsForCountry(draftLocCountry || 'IN');
      if (!countryLocations || countryLocations.length === 0) return [];
      const citiesSet = new Set<string>();
      const sourceStates =
        draftLocState && draftLocState !== 'all'
          ? countryLocations.filter((s) => s.state.toLowerCase() === draftLocState.toLowerCase())
          : countryLocations;
      (sourceStates.length > 0 ? sourceStates : countryLocations).forEach((s) => {
        (s.districts || []).forEach((d) => {
          if (Array.isArray(d.cities) && d.cities.length > 0) {
            d.cities.forEach((c) => {
              if (c && typeof c === 'string' && c.trim()) citiesSet.add(c.trim());
            });
          } else if (d.name && typeof d.name === 'string') {
            citiesSet.add(d.name.trim());
          }
        });
      });
      if (draftLocCity && draftLocCity !== 'all') citiesSet.add(draftLocCity);
      return Array.from(citiesSet).sort((a, b) => a.localeCompare(b));
    } catch {
      return [];
    }
  }, [draftLocCountry, draftLocState, draftLocCity]);

  const handleSaveChannelLocationSettings = () => {
    const cleanCountry = (draftLocCountry || 'IN').trim();
    const cleanState = draftLocState && draftLocState !== 'all' ? draftLocState.trim() : '';
    const cleanCity = draftLocCity && draftLocCity !== 'all' ? draftLocCity.trim() : '';
    const targetId = activeJoinedChannel?.id || 'ch-home';

    // 1. Update active channel's locationInfo
    const updatedLocation = {
      ...(activeJoinedChannel?.locationInfo || {}),
      country: cleanCountry,
      state: cleanState || activeJoinedChannel?.locationInfo?.state || '',
      city: cleanCity || activeJoinedChannel?.locationInfo?.city || '',
    };

    if (onUpdateChannel && activeJoinedChannel) {
      onUpdateChannel(activeJoinedChannel.id, { locationInfo: updatedLocation });
    }

    try {
      const rawCh = localStorage.getItem('videx_all_channels');
      if (rawCh) {
        const parsed = JSON.parse(rawCh);
        const updatedAll = parsed.map((c: any) =>
          c.id === targetId ? { ...c, locationInfo: updatedLocation } : c
        );
        localStorage.setItem('videx_all_channels', JSON.stringify(updatedAll));
      }
    } catch {}

    // 2. Automatically sync user location from channel setting
    setUserCountry(cleanCountry);
    setInternalFeedState(draftLocState || 'all');
    setInternalFeedCity(draftLocCity || 'all');

    localStorage.setItem('videxUserCountry', cleanCountry);
    localStorage.setItem('videx_user_selected_state', draftLocState || 'all');
    localStorage.setItem('videx_user_selected_city', draftLocCity || 'all');
    if (cleanState) localStorage.setItem('videx_user_state', cleanState);
    if (cleanCity) localStorage.setItem('videx_user_city', cleanCity);

    window.dispatchEvent(new Event('countryChange'));
    window.dispatchEvent(
      new CustomEvent('videx_channel_location_updated', {
        detail: {
          channelId: targetId,
          country: cleanCountry,
          state: draftLocState || 'all',
          city: draftLocCity || 'all',
        },
      })
    );

    const summary = [cleanCity, cleanState, cleanCountry].filter(Boolean).join(', ');
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: `✓ Channel location saved (${summary}) & user location updated automatically.`,
      })
    );

    setIsLocDraftDirty(false);
    setLocSaveFeedback('saved');
    setTimeout(() => setLocSaveFeedback('idle'), 3000);
  };
  const [fontSizeScale, setFontSizeScale] = useState<number>(() => Number(localStorage.getItem('videx_settings_font_scale') || '1.0'));
  const [globalFontSize, setGlobalFontSize] = useState<string>(() => localStorage.getItem('videx_global_font_size') || '100%');
  const [fontScalePercent, setFontScalePercent] = useState<number>(() => {
    try {
      const savedStr = localStorage.getItem('videx_global_font_size');
      if (savedStr) {
        const parsed = parseInt(savedStr.replace('%', ''), 10);
        if (!isNaN(parsed) && parsed >= 80 && parsed <= 150) return parsed;
      }
      const scaleStr = localStorage.getItem('videx_settings_font_scale');
      if (scaleStr) {
        const num = parseFloat(scaleStr);
        if (!isNaN(num)) {
          const pct = Math.round(num * 100);
          if (pct >= 80 && pct <= 150) return pct;
        }
      }
    } catch {}
    return 100;
  });

  const handleGlobalFontScaleChange = (newPercent: number) => {
    const clamped = Math.max(80, Math.min(150, newPercent));
    setFontScalePercent(clamped);
    const decimal = clamped / 100;
    const basePx = Math.round(16 * decimal * 10) / 10;

    // 1. Update CSS variables on document.documentElement
    document.documentElement.style.setProperty('--global-font-scale', `${decimal}`);
    document.documentElement.style.setProperty('--global-font-size-scale', `${clamped}%`);
    document.documentElement.style.setProperty('--root-font-size', `${basePx}px`);

    // 2. Update document root font-size accordingly
    document.documentElement.style.fontSize = `${basePx}px`;

    // 3. Persist to localStorage and dispatch event
    localStorage.setItem('videx_global_font_size', `${clamped}%`);
    localStorage.setItem('videx_settings_font_scale', `${decimal}`);
    window.dispatchEvent(new CustomEvent('videx_font_scale_changed', { detail: { percent: clamped, decimal } }));
  };

  const renderGlobalFontSizeScaleCard = () => (
    <div className="p-4 sm:p-5 bg-zinc-50 dark:bg-zinc-950/50 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 space-y-4 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-zinc-200/60 dark:border-zinc-800/60">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-red-600/10 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center font-bold">
            <Sliders className="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">Global Font-Size Scale</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Dynamically adjust root typography scale (80% to 150%) across all pages</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <span className="px-3 py-1 bg-red-100 dark:bg-red-950/80 border border-red-200 dark:border-red-900/60 rounded-xl font-mono font-black text-xs text-red-600 dark:text-red-400">
            {fontScalePercent}% ({Math.round(16 * fontScalePercent / 10) / 10}px)
          </span>
          <button
            type="button"
            onClick={() => handleGlobalFontScaleChange(100)}
            className="px-2.5 py-1 text-xs font-semibold rounded-xl bg-zinc-200/80 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
            title="Reset to default 100%"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Slider Control */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between text-xs font-bold text-zinc-500 dark:text-zinc-400">
          <span>80% (Compact)</span>
          <span className="text-zinc-400">100% (Standard)</span>
          <span>150% (Large)</span>
        </div>
        <input
          type="range"
          min="80"
          max="150"
          step="5"
          value={fontScalePercent}
          onChange={(e) => handleGlobalFontScaleChange(Number(e.target.value))}
          className="w-full h-2.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600"
          aria-label="Global Font Size Scale Slider"
        />
        <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
          <span>12.8px</span>
          <span>16.0px root</span>
          <span>24.0px</span>
        </div>
      </div>

      {/* Preset Scale Buttons */}
      <div className="flex items-center gap-1.5 flex-wrap pt-1">
        {[
          { label: '80%', val: 80, desc: 'Compact' },
          { label: '90%', val: 90, desc: 'Small' },
          { label: '100%', val: 100, desc: 'Default' },
          { label: '115%', val: 115, desc: 'Medium' },
          { label: '130%', val: 130, desc: 'Large' },
          { label: '150%', val: 150, desc: 'Maximum' },
        ].map((p) => (
          <button
            key={p.val}
            type="button"
            onClick={() => handleGlobalFontScaleChange(p.val)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              fontScalePercent === p.val
                ? 'bg-red-600 text-white border-red-500 shadow-sm'
                : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            {p.label} <span className="opacity-70 font-normal">({p.desc})</span>
          </button>
        ))}
      </div>

      {/* Live Typography Preview Box */}
      <div className="p-3.5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
          <span>Live Typography Preview</span>
          <span>Root: {Math.round(16 * fontScalePercent / 10) / 10}px • CSS Var: --global-font-scale: {fontScalePercent / 100}</span>
        </div>
        <p className="text-base font-bold text-zinc-900 dark:text-white leading-snug">
          Videx News: Breaking Real-Time Media & Broadcast Network
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-normal">
          This sample text adjusts in real-time according to the selected global root font-size scale and CSS variables.
        </p>
      </div>
    </div>
  );
  const [tickerSpeedState, setTickerSpeedState] = useState<number>(() => {
    if (propsTickerSpeed) return propsTickerSpeed;
    const saved = localStorage.getItem('videx_ticker_speed');
    if (saved) {
      if (saved === 'slow') return 20;
      if (saved === 'normal') return 18;
      if (saved === 'fast') return 15;
      const num = parseInt(saved, 10);
      if (!isNaN(num) && num >= 15 && num <= 20) return num;
    }
    return 15;
  });

  const activeTickerSpeed = propsTickerSpeed || tickerSpeedState;

  const handleTickerSpeedSelect = (newSpeed: number) => {
    setTickerSpeedState(newSpeed);
    localStorage.setItem('videx_ticker_speed', newSpeed.toString());
    if (onTickerSpeedChange) {
      onTickerSpeedChange(newSpeed);
    }
  };

  const [lowerThirdsEnabled, setLowerThirdsEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const global = getStoredGlobalSettings();
        return global.lowerThirdAnimationsEnabled ?? true;
      } catch {}
    }
    return true;
  });

  const handleToggleLowerThirds = (enabled: boolean) => {
    setLowerThirdsEnabled(enabled);
    if (typeof window !== 'undefined') {
      try {
        const global = getStoredGlobalSettings();
        const updated = {
          ...global,
          lowerThirdAnimationsEnabled: enabled,
          lastUpdatedAt: new Date().toISOString(),
        };
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent('videx_global_settings_changed', { detail: updated }));
      } catch (e) {
        console.error('Error saving lower third setting:', e);
      }
    }
  };

  const [autoPlayLocalState, setAutoPlayLocalState] = useState(() => {
    const saved = localStorage.getItem('videx_autoplay');
    return saved !== null ? saved === 'true' : true;
  });

  const activeAutoPlay = propsAutoPlay !== undefined ? propsAutoPlay : autoPlayLocalState;

  const handleAutoPlayToggle = (enabled: boolean) => {
    setAutoPlayLocalState(enabled);
    localStorage.setItem('videx_autoplay', String(enabled));
    if (onAutoPlayChange) {
      onAutoPlayChange(enabled);
    }
  };

  const [autoplayNext, setAutoplayNext] = useState(true);
  const [ambientMode, setAmbientMode] = useState(true);
  const [videoQuality, setVideoQuality] = useState('auto');
  const [showDurationOverlay, setShowDurationOverlay] = useState(() => {
    const saved = localStorage.getItem('videx_show_duration_overlay');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [captionLanguage, setCaptionLanguage] = useState(() => {
    return localStorage.getItem('videx_caption_language') || 'en';
  });
  const [captionSearch, setCaptionSearch] = useState('');
  const [captionCategory, setCaptionCategory] = useState<'all' | 'popular' | 'asia' | 'europe' | 'me_africa'>('all');
  const [captionSize, setCaptionSize] = useState('medium');
  const [captionTextColor, setCaptionTextColor] = useState('white');
  const [captionBgOpacity, setCaptionBgOpacity] = useState('80');
  const [autoAiCaptions, setAutoAiCaptions] = useState(true);
  const [dualCaptions, setDualCaptions] = useState(false);
  const [downloadQuality, setDownloadQuality] = useState('1080p');
  const [downloadWifiOnly, setDownloadWifiOnly] = useState(true);
  const [autoUpdateNews, setAutoUpdateNews] = useState(true);
  const [pauseHistory, setPauseHistory] = useState(false);
  const [personalizedAds, setPersonalizedAds] = useState(false);
  const [volumeNormalization, setVolumeNormalization] = useState(true);
  const [speedDefault, setSpeedDefault] = useState('1x');
  const [showAndroidModal, setShowAndroidModal] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  // Delete Account OTP States & Logic
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteOtpStep, setDeleteOtpStep] = useState<'confirm' | 'otp_sent' | 'verifying' | 'success'>('confirm');
  const [generatedOtp, setGeneratedOtp] = useState<string>('');
  const [inputOtp, setInputOtp] = useState<string>('');
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(null);
  const [otpCooldown, setOtpCooldown] = useState<number>(0);
  const [deleteOtpError, setDeleteOtpError] = useState<string | null>(null);
  const [isDeletingAccount, setIsDeletingAccount] = useState<boolean>(false);
  const [otpCopied, setOtpCopied] = useState<boolean>(false);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setInterval(() => {
      setOtpCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCooldown]);

  const handleOpenDeleteModal = () => {
    setShowDeleteModal(true);
    setDeleteOtpStep('confirm');
    setInputOtp('');
    setDeleteOtpError(null);
    setOtpCopied(false);
  };

  const handleSendDeleteOtp = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpExpiresAt(Date.now() + 5 * 60 * 1000); // 5 minutes validity
    setOtpCooldown(60); // 60s cooldown
    setInputOtp('');
    setDeleteOtpError(null);
    setDeleteOtpStep('otp_sent');
    setOtpCopied(false);
  };

  const handleVerifyOtpAndDeleteAccount = async () => {
    setDeleteOtpError(null);
    if (!inputOtp || inputOtp.trim().length !== 6) {
      setDeleteOtpError('Please enter the 6-digit OTP code sent to your email.');
      return;
    }
    if (otpExpiresAt && Date.now() > otpExpiresAt) {
      setDeleteOtpError('The OTP code has expired. Please request a new one.');
      return;
    }
    if (inputOtp.trim() !== generatedOtp) {
      setDeleteOtpError('Invalid OTP code. Please enter the correct 6-digit code.');
      return;
    }

    setIsDeletingAccount(true);
    setDeleteOtpStep('verifying');

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // 1. Clear user data from local storage
      localStorage.removeItem('videx_user_name');
      localStorage.removeItem('videx_channel_name');
      localStorage.removeItem('videx_user_email');
      localStorage.removeItem('videx_user_gmail');
      localStorage.removeItem('videx_user_handle');
      localStorage.removeItem('videx_user_avatar');
      localStorage.removeItem('videx_user_bio');
      localStorage.removeItem('videx_joined_channel_id');
      localStorage.removeItem('videx_user_custom_channel');
      localStorage.removeItem('videx_active_channel');
      localStorage.removeItem('videx_user_subscriptions');
      localStorage.removeItem('videx_user_playlists');
      localStorage.removeItem('videx_user_history');
      localStorage.removeItem('google_access_token');
      localStorage.removeItem('google_user_profile');

      setDeleteOtpStep('success');

      setTimeout(() => {
        setShowDeleteModal(false);
        if (onSignOut) {
          onSignOut();
        } else {
          window.location.reload();
        }
      }, 2000);
    } catch (err) {
      setIsDeletingAccount(false);
      setDeleteOtpStep('otp_sent');
      setDeleteOtpError('Failed to delete account. Please try again.');
    }
  };


  // User Profile & Account Identity (User Name and Channel Name both separate)
  const [userName, setUserName] = useState<string>(() => {
    const saved = localStorage.getItem('videx_user_name');
    if (saved && saved.trim() && saved !== 'West Godavari' && saved !== 'Tadepalligudem') return saved;
    if (currentUser && !currentUser.isAnonymous && currentUser.displayName) return currentUser.displayName;
    const email = currentUser?.email || localStorage.getItem('videx_user_email');
    if (email) return email.split('@')[0];
    return saved && saved.trim() ? saved : '';
  });

  const [channelName, setChannelName] = useState<string>(() => {
    const saved = localStorage.getItem('videx_channel_name');
    if (saved && saved.trim() && saved.trim().toLowerCase() !== 'west godavari') return saved;
    const joinedId = typeof window !== 'undefined' ? localStorage.getItem('videx_joined_channel_id') : null;
    const found = channels?.find((c) => c.id === joinedId || c.isJoined || c.channelType === 'home');
    if (found?.name && found.name.toLowerCase() !== 'west godavari') return found.name;
    return 'Tadepalligudem';
  });

  const [userEmail, setUserEmail] = useState<string>(() => {
    const saved = localStorage.getItem('videx_user_email') || localStorage.getItem('videx_user_gmail');
    if (saved && saved.trim()) return saved;
    if (currentUser && !currentUser.isAnonymous && currentUser.email) return currentUser.email;
    return 'gvksign@gmail.com';
  });

  const [userHandle, setUserHandle] = useState<string>(() => {
    const saved = localStorage.getItem('videx_user_handle');
    if (saved && saved.trim()) return saved;
    const initialEmail = currentUser && !currentUser.isAnonymous && currentUser.email 
      ? currentUser.email 
      : (localStorage.getItem('videx_user_email') || 'gvksign@gmail.com');
    return `@${initialEmail.split('@')[0]}`;
  });

  const [userBio, setUserBio] = useState<string>(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('videx_user_bio') : null;
    if (raw && (raw.includes('Journalist & Tech News Enthusiast') || raw.includes('Delivering breaking tech & global updates'))) {
      try {
        localStorage.removeItem('videx_user_bio');
      } catch {}
      return '';
    }
    return raw || '';
  });

  const [userAvatar, setUserAvatar] = useState<string>(() => {
    return localStorage.getItem('videx_user_avatar') || currentUser?.photoURL || DEFAULT_AVATAR;
  });

  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);
  const [profileErrorMsg, setProfileErrorMsg] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // User Selected State & District Regional Channel (District as Channel for Member Uploads)
  const [selectedState, setSelectedState] = useState<string>(() => {
    return localStorage.getItem('videx_user_state') || 'Andhra Pradesh';
  });
  const [selectedDistrict, setSelectedDistrict] = useState<string>(() => {
    return localStorage.getItem('videx_user_district') || 'West Godavari';
  });
  const [selectedDistrictChannel, setSelectedDistrictChannel] = useState<Channel | null>(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('videx_user_selected_district_channel') : null;
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    return null;
  });
  const [districtChannelToast, setDistrictChannelToast] = useState<string | null>(null);

  // Available districts for chosen state from INDIA_LOCATIONS
  const currentStateLocation = INDIA_LOCATIONS.find(
    (s) => s.state.toLowerCase() === selectedState.toLowerCase()
  ) || INDIA_LOCATIONS.find((s) => s.state === 'Andhra Pradesh') || INDIA_LOCATIONS[0];

  const availableDistricts = currentStateLocation?.districts?.map((d) => d.name) || [];

  // Helper to find or generate the Channel object for a state & district
  const getChannelForDistrict = (stateName: string, districtName: string): Channel => {
    const normDist = districtName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const found = channels.find((c) => {
      const cDist = (c.locationInfo?.district || c.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return cDist.includes(normDist) || normDist.includes(cDist) || c.id === `ch-district-${normDist}`;
    });
    if (found) return found;

    return {
      id: `ch-district-${normDist}`,
      name: `${districtName}`,
      handle: `@${normDist}news`,
      avatar: `https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=150&auto=format&fit=crop&q=80`,
      bannerUrl: `https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1600&auto=format&fit=crop&q=80`,
      subscribers: '15.2K',
      subscribersCount: 15200,
      videosCount: 28,
      description: `Official regional news and community broadcasting channel for ${districtName}, ${stateName}. Real-time public affairs, breaking news dispatches, and citizen journalism desk.`,
      isVerified: true,
      isSubscribed: true,
      isJoined: true,
      joinedDate: 'Jan 2024',
      channelType: 'standard',
      locationInfo: {
        country: 'IN',
        state: stateName,
        district: districtName,
        city: districtName,
      },
    };
  };

  const handleSelectDistrictAsChannel = async (stateToSet = selectedState, distToSet = selectedDistrict) => {
    const chan = getChannelForDistrict(stateToSet, distToSet);
    setSelectedState(stateToSet);
    setSelectedDistrict(distToSet);
    setSelectedDistrictChannel(chan);

    // Save to localStorage
    localStorage.setItem('videx_user_state', stateToSet);
    localStorage.setItem('videx_user_district', distToSet);
    localStorage.setItem('videx_user_selected_district_channel', JSON.stringify(chan));
    localStorage.setItem('videx_joined_channel_id', chan.id);
    localStorage.setItem('videx_working_channel_id', chan.id);

    // Update channels state if onUpdateChannel is available
    if (onUpdateChannel) {
      onUpdateChannel(chan.id, {
        isJoined: true,
        isSubscribed: true,
        locationInfo: { country: 'IN', state: stateToSet, district: distToSet }
      });
    }

    // Save to Firestore
    try {
      saveChannelToFirestore(chan);
      import("../lib/firebase").then(async ({ auth, db }) => {
        if (db && auth?.currentUser) {
          const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
          await setDoc(doc(db, 'users', auth.currentUser.uid), {
            state: stateToSet,
            district: distToSet,
            selectedDistrictChannelId: chan.id,
            selectedDistrictChannelName: chan.name,
            updatedAt: serverTimestamp(),
          }, { merge: true });
        }
      }).catch(() => {});
    } catch (err) {
      console.warn('Sync notice:', err);
    }

    // Dispatch global sync events
    window.dispatchEvent(new CustomEvent('videx_selected_district_channel_updated', {
      detail: { channel: chan, state: stateToSet, district: distToSet }
    }));
    window.dispatchEvent(new CustomEvent('videx_show_toast', {
      detail: `✓ ${chan.name} selected as your active channel! Ready for member uploads.`
    }));

    setDistrictChannelToast(`✓ Set ${chan.name} as active channel for uploads!`);
    setTimeout(() => setDistrictChannelToast(null), 3500);
  };

  const handleUploadToDistrictChannel = (chan: Channel) => {
    localStorage.setItem('videx_working_channel_id', chan.id);
    window.dispatchEvent(new CustomEvent('videx_open_upload_modal', { detail: { channelId: chan.id } }));
    if (onOpenUpload) {
      onOpenUpload('video', chan.id);
    }
  };

  // Sync channelName with active joined channel
  useEffect(() => {
    if (activeJoinedChannel?.name) {
      const saved = localStorage.getItem('videx_channel_name');
      if (saved && saved.trim()) {
        setChannelName(saved);
      } else {
        setChannelName(activeJoinedChannel.name);
      }
    }
  }, [activeJoinedChannel?.id, activeJoinedChannel?.name]);

  // Sync with currentUser if authenticated & clean legacy bio if present
  useEffect(() => {
    try {
      const rawBio = localStorage.getItem('videx_user_bio');
      if (rawBio && (rawBio.includes('Journalist & Tech News Enthusiast') || rawBio.includes('Delivering breaking tech & global updates'))) {
        localStorage.removeItem('videx_user_bio');
        setUserBio('');
      }
    } catch {}

    if (currentUser && !currentUser.isAnonymous) {
      if (currentUser.displayName && !localStorage.getItem('videx_user_name')) {
        setUserName(currentUser.displayName);
      }
      if (currentUser.email && !localStorage.getItem('videx_user_email')) {
        setUserEmail(currentUser.email);
        if (!localStorage.getItem('videx_user_handle')) {
          setUserHandle(`@${currentUser.email.split('@')[0]}`);
        }
      }
      if (currentUser.photoURL && !localStorage.getItem('videx_user_avatar')) {
        setUserAvatar(currentUser.photoURL);
      }

      // If user bio in Firestore contains the text, clear it
      if (currentUser.uid) {
        import("../lib/firebase").then(async ({ db }) => {
          if (!db) return;
          try {
            const { doc, getDoc, updateDoc } = await import("firebase/firestore");
            const userDocRef = doc(db, 'users', currentUser.uid);
            const snap = await getDoc(userDocRef);
            if (snap.exists()) {
              const data = snap.data();
              if (data?.bio && (data.bio.includes('Journalist & Tech News Enthusiast') || data.bio.includes('Delivering breaking tech & global updates'))) {
                await updateDoc(userDocRef, { bio: '' });
                setUserBio('');
                localStorage.removeItem('videx_user_bio');
              }
            }
          } catch (e) {
            console.warn("Firestore bio cleanup notice:", e);
          }
        }).catch(() => {});
      }
    }
  }, [currentUser]);

  const handleCopyEmail = () => {
    if (userEmail) {
      navigator.clipboard.writeText(userEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleSaveProfile = async () => {
    setProfileErrorMsg(null);
    const trimmedUserName = userName.trim();
    const trimmedChannelName = channelName.trim() || 'Tadepalligudem';
    const trimmedEmail = userEmail.trim().toLowerCase();

    if (!trimmedUserName) {
      setProfileErrorMsg('Please enter a valid name.');
      return;
    }
    if (!trimmedEmail) {
      setProfileErrorMsg('Please enter a valid email address.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setProfileErrorMsg('Please enter a valid email address format (e.g. name@example.com).');
      return;
    }

    setIsSavingProfile(true);
    try {
      localStorage.setItem('videx_user_name', trimmedUserName);
      localStorage.setItem('videx_channel_name', trimmedChannelName);
      localStorage.setItem('videx_user_email', trimmedEmail);
      localStorage.setItem('videx_user_gmail', trimmedEmail);
      localStorage.setItem('videx_user_handle', userHandle.trim() || `@${trimmedEmail.split('@')[0]}`);
      localStorage.setItem('videx_user_bio', userBio.trim());
      localStorage.setItem('videx_user_avatar', userAvatar);

      // Target channel for channel name update
      const targetChannelId = activeJoinedChannel?.id || localStorage.getItem('videx_joined_channel_id') || 'ch-home';
      if (onUpdateChannel) {
        onUpdateChannel(targetChannelId, {
          name: trimmedChannelName,
          handle: userHandle.trim() || undefined,
          joinedUserName: trimmedUserName,
          joinedEmail: trimmedEmail,
        });
      }

      // Persist to videx_channels in localStorage
      try {
        const rawCh = localStorage.getItem('videx_channels');
        if (rawCh) {
          const parsedCh: Channel[] = JSON.parse(rawCh);
          const updatedCh = parsedCh.map((c) => {
            if (c.id === targetChannelId || c.isJoined || c.channelType === 'home') {
              return {
                ...c,
                name: trimmedChannelName,
                handle: userHandle.trim() || c.handle,
                joinedUserName: trimmedUserName,
                joinedEmail: trimmedEmail,
              };
            }
            return c;
          });
          localStorage.setItem('videx_channels', JSON.stringify(updatedCh));
        }
      } catch (e) {}

      // Async sync to Firestore if user is authenticated
      if (currentUser && !currentUser.isAnonymous && currentUser.uid) {
        try {
          const { db } = await import("../lib/firebase");
          if (db) {
            const { doc, setDoc } = await import("firebase/firestore");
            await setDoc(doc(db, 'users', currentUser.uid), {
              displayName: trimmedUserName,
              channelName: trimmedChannelName,
              email: trimmedEmail,
              handle: userHandle.trim() || `@${trimmedEmail.split('@')[0]}`,
              bio: userBio.trim(),
              photoURL: userAvatar,
              updatedAt: Date.now()
            }, { merge: true });
          }
        } catch (dbErr) {
          console.warn("Firestore user sync warning:", dbErr);
        }
      }

      window.dispatchEvent(new CustomEvent('videx_user_profile_updated', {
        detail: {
          name: trimmedUserName,
          channelName: trimmedChannelName,
          email: trimmedEmail,
          handle: userHandle,
          bio: userBio,
          avatar: userAvatar,
        }
      }));

      window.dispatchEvent(new CustomEvent('videx_channel_name_updated', {
        detail: {
          channelId: targetChannelId,
          name: trimmedChannelName,
        }
      }));

      setProfileSuccessMsg('✓ Profile details updated successfully!');
      setTimeout(() => setProfileSuccessMsg(null), 3500);
      setEditProfileOpen(false);
    } catch (e: any) {
      setProfileErrorMsg(e?.message || 'Failed to update account details.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // --- Enhanced Account Settings Options State & Handlers ---
  // Password Management
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showNewPassText, setShowNewPassText] = useState(false);
  const [passwordToast, setPasswordToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Two-Factor Authentication (2FA)
  const [is2FAEnabled, setIs2FAEnabled] = useState<boolean>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('videx_2fa_enabled') : null;
    return saved !== null ? saved === 'true' : true;
  });
  const [twoFactorMethod, setTwoFactorMethod] = useState<string>(() => {
    return (typeof window !== 'undefined' && localStorage.getItem('videx_2fa_method')) || 'authenticator';
  });
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);
  const recoveryCodes = [
    'VX89-2041-9982', 'A74B-9122-4410', 'KJ99-8812-3341', 'NM12-0091-8842',
    'PW44-1290-7711', 'ZX33-8821-0099', 'LK77-4419-5520', 'TR88-3310-6629'
  ];

  // Active Sessions
  const [activeSessionsList, setActiveSessionsList] = useState([
    { id: 's1', device: 'Windows 11 PC (Chrome 122)', location: 'Vijayawada, Andhra Pradesh', ip: '103.159.214.88', lastActive: 'Active now (This Device)', isCurrent: true },
    { id: 's2', device: 'Google Pixel 8 (Videx Android App)', location: 'West Godavari, AP', ip: '157.48.112.45', lastActive: '14 mins ago', isCurrent: false },
    { id: 's3', device: 'Apple iPad Pro 11" (Safari)', location: 'Hyderabad, Telangana', ip: '49.205.101.32', lastActive: '2 days ago', isCurrent: false },
  ]);
  const [sessionToast, setSessionToast] = useState<string | null>(null);

  // Privacy & Content Visibility
  const [privateSubscriptions, setPrivateSubscriptions] = useState<boolean>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('videx_privacy_subscriptions') : null;
    return saved !== null ? saved === 'true' : true;
  });
  const [privatePlaylists, setPrivatePlaylists] = useState<boolean>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('videx_privacy_playlists') : null;
    return saved !== null ? saved === 'true' : false;
  });
  const [searchEngineIndexing, setSearchEngineIndexing] = useState<boolean>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('videx_search_indexing') : null;
    return saved !== null ? saved === 'true' : true;
  });
  const [showLivePresence, setShowLivePresence] = useState<boolean>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('videx_live_presence') : null;
    return saved !== null ? saved === 'true' : true;
  });

  // Account Email & Alerts
  const [emailBreakingAlerts, setEmailBreakingAlerts] = useState<boolean>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('videx_email_breaking') : null;
    return saved !== null ? saved === 'true' : true;
  });
  const [emailComments, setEmailComments] = useState<boolean>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('videx_email_comments') : null;
    return saved !== null ? saved === 'true' : true;
  });
  const [emailWeeklyDigest, setEmailWeeklyDigest] = useState<boolean>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('videx_email_digest') : null;
    return saved !== null ? saved === 'true' : false;
  });

  // Connected Social Links
  const [socialYoutube, setSocialYoutube] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('videx_social_youtube')) || 'https://youtube.com/@tadepalligudemnews');
  const [socialTwitter, setSocialTwitter] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('videx_social_twitter')) || '@TadepalligudemLive');
  const [socialWhatsapp, setSocialWhatsapp] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('videx_social_whatsapp')) || 'https://whatsapp.com/channel/0029Va9Videx');
  const [socialTelegram, setSocialTelegram] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('videx_social_telegram')) || 'https://t.me/videxnews');
  const [socialSavedToast, setSocialSavedToast] = useState(false);

  // Data Export & Purge
  const [isExportingData, setIsExportingData] = useState(false);
  const [accountActionToast, setAccountActionToast] = useState<string | null>(null);

  const handleUpdatePassword = () => {
    if (!newPass || newPass.length < 6) {
      setPasswordToast({ type: 'error', msg: 'New password must be at least 6 characters long.' });
      setTimeout(() => setPasswordToast(null), 3500);
      return;
    }
    if (newPass !== confirmPass) {
      setPasswordToast({ type: 'error', msg: 'New password and confirmation do not match.' });
      setTimeout(() => setPasswordToast(null), 3500);
      return;
    }
    setIsUpdatingPassword(true);
    setTimeout(() => {
      setIsUpdatingPassword(false);
      localStorage.setItem('videx_custom_password_set', 'true');
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setShowPasswordSection(false);
      setPasswordToast({ type: 'success', msg: '✓ Account password changed successfully!' });
      setTimeout(() => setPasswordToast(null), 4000);
    }, 700);
  };

  const handleToggle2FA = () => {
    const nextVal = !is2FAEnabled;
    setIs2FAEnabled(nextVal);
    localStorage.setItem('videx_2fa_enabled', String(nextVal));
    setAccountActionToast(nextVal ? '✓ Two-Factor Authentication (2FA) enabled.' : '⚠️ Two-Factor Authentication disabled.');
    setTimeout(() => setAccountActionToast(null), 3500);
  };

  const handleSelect2FAMethod = (method: string) => {
    setTwoFactorMethod(method);
    localStorage.setItem('videx_2fa_method', method);
    setAccountActionToast(`✓ 2FA method updated to ${method === 'authenticator' ? 'Authenticator App' : method === 'sms' ? 'SMS Phone OTP' : 'Email Code'}`);
    setTimeout(() => setAccountActionToast(null), 3500);
  };

  const handleTerminateOtherSessions = () => {
    setActiveSessionsList(prev => prev.filter(s => s.isCurrent));
    setSessionToast('✓ All other device sessions were successfully signed out.');
    setTimeout(() => setSessionToast(null), 4000);
  };

  const handleSaveSocialLinks = () => {
    localStorage.setItem('videx_social_youtube', socialYoutube);
    localStorage.setItem('videx_social_twitter', socialTwitter);
    localStorage.setItem('videx_social_whatsapp', socialWhatsapp);
    localStorage.setItem('videx_social_telegram', socialTelegram);
    setSocialSavedToast(true);
    setTimeout(() => setSocialSavedToast(false), 3500);
  };

  const handleTogglePrivacySetting = (key: 'subs' | 'playlists' | 'indexing' | 'presence') => {
    if (key === 'subs') {
      const next = !privateSubscriptions;
      setPrivateSubscriptions(next);
      localStorage.setItem('videx_privacy_subscriptions', String(next));
    } else if (key === 'playlists') {
      const next = !privatePlaylists;
      setPrivatePlaylists(next);
      localStorage.setItem('videx_privacy_playlists', String(next));
    } else if (key === 'indexing') {
      const next = !searchEngineIndexing;
      setSearchEngineIndexing(next);
      localStorage.setItem('videx_search_indexing', String(next));
    } else if (key === 'presence') {
      const next = !showLivePresence;
      setShowLivePresence(next);
      localStorage.setItem('videx_live_presence', String(next));
    }
  };

  const handleToggleAccountEmailSetting = (key: 'breaking' | 'comments' | 'digest') => {
    if (key === 'breaking') {
      const next = !emailBreakingAlerts;
      setEmailBreakingAlerts(next);
      localStorage.setItem('videx_email_breaking', String(next));
    } else if (key === 'comments') {
      const next = !emailComments;
      setEmailComments(next);
      localStorage.setItem('videx_email_comments', String(next));
    } else if (key === 'digest') {
      const next = !emailWeeklyDigest;
      setEmailWeeklyDigest(next);
      localStorage.setItem('videx_email_digest', String(next));
    }
  };

  const handleExportAccountData = () => {
    setIsExportingData(true);
    setTimeout(() => {
      try {
        const exportData = {
          exportDate: new Date().toISOString(),
          version: '2.4.0',
          user: {
            name: userName,
            channelName: channelName,
            email: userEmail,
            handle: userHandle,
            bio: userBio,
            role: currentUserRole || 'member',
          },
          preferences: {
            theme: isDarkMode ? 'dark' : 'light',
            language: captionLanguage,
            privacy: {
              privateSubscriptions,
              privatePlaylists,
              searchEngineIndexing,
              showLivePresence,
            },
            emailAlerts: {
              breakingNews: emailBreakingAlerts,
              comments: emailComments,
              weeklyDigest: emailWeeklyDigest,
            },
            twoFactorEnabled: is2FAEnabled,
          },
          socialLinks: {
            youtube: socialYoutube,
            twitter: socialTwitter,
            whatsapp: socialWhatsapp,
            telegram: socialTelegram,
          }
        };

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `videx_account_export_${userHandle.replace('@', '')}_${Date.now()}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();

        setAccountActionToast('✓ Account data archive downloaded successfully!');
        setTimeout(() => setAccountActionToast(null), 4000);
      } catch (err) {
        setAccountActionToast('❌ Failed to export data.');
        setTimeout(() => setAccountActionToast(null), 4000);
      } finally {
        setIsExportingData(false);
      }
    }, 600);
  };

  const handleClearHistoryCache = () => {
    try {
      localStorage.removeItem('videx_watch_history');
      localStorage.removeItem('videx_search_history');
      localStorage.removeItem('videx_recent_searches');
      setAccountActionToast('✓ Local watch & search history cache purged.');
      setTimeout(() => setAccountActionToast(null), 3500);
    } catch {
      setAccountActionToast('❌ Unable to purge cache.');
      setTimeout(() => setAccountActionToast(null), 3000);
    }
  };

  // Notification toggles state
  const [notifications, setNotifications] = useState({
    breakingNews: true,
    subscriptions: true,
    recommended: true,
    channelActivity: false,
    replies: true,
    mentions: true,
    emailSummary: true,
  });

  const handleToggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const [browserNotifPerm, setBrowserNotifPerm] = useState<NotificationPermission>(() => getBrowserNotificationPermission());
  const [highVelocityAlertsEnabled, setHighVelocityAlertsEnabled] = useState<boolean>(() => isHighVelocityNotificationEnabled());
  const [testAlertMsg, setTestAlertMsg] = useState<string>('');

  const handleSave = () => {
    localStorage.setItem('videxUserCountry', userCountry);
    localStorage.setItem('videx_ticker_speed', activeTickerSpeed.toString());
    localStorage.setItem('videx_caption_language', captionLanguage);
    localStorage.setItem('videx_user_name', userName.trim());
    localStorage.setItem('videx_channel_name', channelName.trim());
    localStorage.setItem('videx_user_email', userEmail.trim());
    localStorage.setItem('videx_user_handle', userHandle.trim());
    localStorage.setItem('videx_user_bio', userBio.trim());
    localStorage.setItem('videx_user_avatar', userAvatar);
    localStorage.setItem('videx_notifications', JSON.stringify(notifications));
    localStorage.setItem('videx_preferred_locations', JSON.stringify(preferredLocations));
    localStorage.setItem('videx_auto_refresh_enabled', isAutoRefreshEnabled ? 'true' : 'false');
    localStorage.setItem('videx_offline_mode', isOfflineMode ? 'true' : 'false');
    localStorage.setItem('videx_dark_mode', isDarkMode ? 'true' : 'false');

    if (onTickerSpeedChange) {
      onTickerSpeedChange(activeTickerSpeed);
    }
    if (onAutoRefreshChange) {
      onAutoRefreshChange(isAutoRefreshEnabled);
    }
    if (onPreferredLocationsChange) {
      onPreferredLocationsChange(preferredLocations);
    }
    if (onOfflineModeChange) {
      onOfflineModeChange(isOfflineMode);
    }

    const targetChannelId = activeJoinedChannel?.id || localStorage.getItem('videx_joined_channel_id') || 'ch-home';
    if (onUpdateChannel && channelName.trim()) {
      onUpdateChannel(targetChannelId, {
        name: channelName.trim(),
        handle: userHandle.trim() || undefined,
        joinedUserName: userName.trim(),
        joinedEmail: userEmail.trim(),
      });
    }

    window.dispatchEvent(new CustomEvent('videx_user_profile_updated', {
      detail: {
        name: userName.trim(),
        channelName: channelName.trim(),
        email: userEmail.trim(),
        handle: userHandle.trim(),
        bio: userBio.trim(),
        avatar: userAvatar,
      }
    }));

    window.dispatchEvent(new CustomEvent('videx_channel_name_updated', {
      detail: {
        channelId: targetChannelId,
        name: channelName.trim(),
      }
    }));

    window.dispatchEvent(new CustomEvent('videx_settings_saved', {
      detail: { success: true }
    }));

    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  // Re-ordered with reduced button space & cleaner labels matching request
  const isAdmin = currentUserRole === 'chief_admin' || currentUserRole === 'admin';
  const tabs = [
    { id: 'account', label: 'Account', icon: User, desc: 'Profile, security & active devices' },
    { id: 'billing', label: 'Billing & Ads', icon: DollarSign, desc: 'Sponsored Ads, Add Banners & payment methods' },
    { id: 'notifications', label: 'Notifications', icon: Bell, desc: 'Breaking news alerts & digests' },
    { id: 'playback', label: 'Playback & Performance', icon: Play, desc: 'Resolution, autoplay & audio' },
    { id: 'captions', label: 'Subtitles & Captions', icon: Subtitles, desc: 'Language & formatting' },
    { id: 'monetization', label: 'User Monetization', icon: DollarSign, desc: 'Creator earnings, payouts & tax' },
    { id: 'payouts', label: 'Payouts & Banking', icon: Landmark, desc: 'Bank accounts, payout thresholds & transfers' },
  ];


  useEffect(() => {
    let timer: any;
    if (previewAd && previewTimeLeft > 0) {
      timer = setInterval(() => {
        setPreviewTimeLeft(prev => {
          if (prev <= 1) {
            setPreviewAd(null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [previewAd, previewTimeLeft]);

  return (
    <div className="w-full max-w-full mx-0 px-1 sm:px-3 lg:px-4 py-4 sm:py-6 animate-in fade-in duration-300 flex flex-col lg:flex-row gap-5 lg:gap-6">
      
      {/* Sidebar Navigation - Optimized to allow main content to move left and expand */}
      <div className="w-full lg:w-72 shrink-0">
        <div className="sticky top-20">
          <div className="flex items-center gap-3.5 mb-5 px-1">
            <div className="w-11 h-11 bg-red-600 dark:bg-red-500 text-white rounded-2xl flex items-center justify-center shadow-md shadow-red-600/20">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight leading-tight">Settings</h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">Preferences & Tools</p>
            </div>
          </div>

          <nav className="flex flex-col gap-1.5 bg-zinc-50/70 dark:bg-zinc-900/40 p-2 rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                id={`settings-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`group flex items-center justify-between px-3.5 py-2.5 sm:px-4 sm:py-3 min-h-[44px] rounded-xl transition-all duration-150 font-medium text-[15px] sm:text-[16px] ${
                  activeTab === tab.id
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md font-bold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/80 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {tab.icon && <tab.icon className={`w-5 h-5 shrink-0 transition-colors ${activeTab === tab.id ? 'text-red-500 dark:text-red-600' : 'text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200'}`} />}
                  <span className="truncate">{tab.label}</span>
                </div>
                <ChevronRight className={`w-4.5 h-4.5 shrink-0 transition-transform ${activeTab === tab.id ? 'text-zinc-400 dark:text-zinc-500 translate-x-0' : 'opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'}`} />
              </button>
            ))}
          </nav>
          
          <div className="mt-4 px-2">
            <button
               onClick={() => setShowAndroidModal(true)}
               id="btn-settings-android-download"
               className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 dark:text-emerald-300 rounded-xl transition-all font-bold text-sm border border-emerald-500/30 dark:border-emerald-500/40"
            >
               <MobilePhoneLogo className="w-5 h-5 text-[#3DDC84]" />
               Download Android App
            </button>
          </div>

          {/* Compact Storage Meter card */}
          <div className="mt-4 p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-2">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <HardDrive className="w-3.5 h-3.5 text-red-500" />
                <span>Offline Storage</span>
              </div>
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">2.4 / 10 GB</span>
            </div>
            <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden mb-1.5">
              <div className="h-full bg-gradient-to-r from-red-500 to-rose-600 rounded-full w-[24%]"></div>
            </div>
            <p className="text-xs text-zinc-400">8 offline news videos cached</p>
          </div>
        </div>
      </div>

      {/* Main Content Container moved left with full width utilization */}
      <div className="flex-1 min-w-0 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 sm:p-6 lg:p-7 min-h-[580px] shadow-xs relative flex flex-col pb-24" >

        {/* TAB 1: Account */}
        {activeTab === 'account' && (
          <div className="animate-in fade-in duration-200 space-y-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">Account Settings</h2>
              <p className="text-sm sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">Manage your user profile name, email address, connected Google credentials, and district regional channel.</p>
            </div>

            {/* Profile Success / Error Feedback Alert */}
            {profileSuccessMsg && (
              <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center gap-2.5 text-sm font-semibold text-emerald-800 dark:text-emerald-200 animate-in fade-in">
                <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{profileSuccessMsg}</span>
              </div>
            )}
            {profileErrorMsg && (
              <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-2.5 text-sm font-semibold text-red-800 dark:text-red-200 animate-in fade-in">
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                <span>{profileErrorMsg}</span>
              </div>
            )}

            {/* Profile banner card - Displays User Profile Details */}
            <div className="p-4 sm:p-6 bg-zinc-50 dark:bg-zinc-950/50 rounded-2xl border border-zinc-200/70 dark:border-zinc-800 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 shadow-xs">
              <div className="relative group shrink-0">
                <img
                  src={userAvatar}
                  alt={userName}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-white dark:border-zinc-800 shadow-md"
                  referrerPolicy="no-referrer"
                />
                <button 
                  onClick={() => setEditProfileOpen(true)}
                  className="absolute inset-0 bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-bold text-white cursor-pointer"
                  title="Change avatar image"
                >
                  Change Photo
                </button>
              </div>

              <div className="flex-1 text-center sm:text-left min-w-0 w-full">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-2">
                    {/* User Name Display */}
                    <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/70 rounded-xl">
                        <User className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />

                        <span className="text-sm sm:text-base font-black text-zinc-900 dark:text-white">
                          {userName || 'No Name Set'}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 text-xs font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full border border-blue-200 dark:border-blue-800 inline-flex items-center">
                        <CheckCircle className="w-3 h-3 text-blue-600" />
                      </span>
                      {currentUserRole && currentUserRole !== 'chief_admin' && currentUserRole !== 'admin' && (
                        <span className="px-2 py-0.5 text-xs font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 rounded-full border border-amber-200 dark:border-amber-800">
                          {currentUserRole === 'Çhannel Admin' || currentUserRole === 'channel_admin' || currentUserRole === 'Channel Admin' ? 'Çhannel Admin' : currentUserRole === 'city_reporter' ? 'City Reporter' : 'Member'}
                        </span>
                      )}
                    </div>

                    {/* User Email & Handles */}
                    <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/80 rounded-xl shadow-xs">
                        <Mail className="w-4 h-4 text-red-500 shrink-0" />
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">{userEmail || 'No email added'}</span>
                        <button 
                          onClick={handleCopyEmail}
                          title="Copy email address"
                          className="ml-1 p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded transition-colors"
                        >
                          {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                        {userHandle}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Profile Editor */}
            {editProfileOpen && (
              <div className="p-4 sm:p-5 bg-gradient-to-br from-blue-50/70 via-indigo-50/40 to-blue-50/60 dark:from-blue-950/30 dark:via-zinc-900 dark:to-indigo-950/20 border-2 border-blue-200/80 dark:border-blue-900/60 rounded-2xl space-y-4 animate-in fade-in duration-200 shadow-sm">
                <div className="flex items-center justify-between border-b border-blue-200/60 dark:border-blue-900/40 pb-3 flex-wrap gap-2">
                  <div>
                    <h4 className="font-bold text-base text-blue-950 dark:text-blue-200 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-blue-600" /> Edit Profile
                    </h4>
                    <p className="text-xs text-blue-700/80 dark:text-blue-300/80 mt-0.5">
                      Configure your personal display name, email, handle, and avatar in Account Settings.
                    </p>
                  </div>
                  {currentUser && !currentUser.isAnonymous && currentUser.email && (
                    <button
                      type="button"
                      onClick={() => {
                        if (currentUser.displayName) setUserName(currentUser.displayName);
                        if (currentUser.email) setUserEmail(currentUser.email);
                        if (currentUser.email) setUserHandle(`@${currentUser.email.split('@')[0]}`);
                        if (currentUser.photoURL) setUserAvatar(currentUser.photoURL);
                      }}
                      className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/80 dark:bg-zinc-800 text-blue-700 dark:text-blue-300 hover:bg-white border border-blue-200 dark:border-zinc-700 transition-colors cursor-pointer"
                      title="Auto-fill with currently signed-in Google account"
                    >
                      Fill from Google
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Field 1: User Name (Personal Identity) */}
                  <div className="p-3 bg-white dark:bg-zinc-900/90 rounded-xl border border-blue-200/70 dark:border-blue-900/40 shadow-xs">
                    <label className="block text-xs font-bold text-blue-950 dark:text-blue-300 mb-1 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-blue-600" />
                      User Name (Display Name) <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      placeholder="e.g., Alex Johnson"
                      value={userName} 
                      onChange={(e) => setUserName(e.target.value)} 
                      className="w-full px-3.5 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-xs"
                    />
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">Your personal name shown on comments, reporter bylines, and user profile.</p>
                  </div>

                  {/* Field 2: User Email */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-red-500" />
                      User Email Address <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="email" 
                      placeholder="e.g., gvksign@gmail.com"
                      value={userEmail} 
                      onChange={(e) => setUserEmail(e.target.value)} 
                      className="w-full px-3.5 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-xs"
                    />
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Primary email for account security, notifications & Google sign-in.</p>
                  </div>

                  {/* Field 4: Handle */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5 flex items-center gap-1.5">
                      <AtSign className="w-3.5 h-3.5 text-zinc-500" />
                      Profile Handle
                    </label>
                    <input 
                      type="text" 
                      placeholder="e.g., @alexjohnson"
                      value={userHandle} 
                      onChange={(e) => setUserHandle(e.target.value)} 
                      className="w-full px-3.5 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-xs"
                    />
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Public handle identifier (e.g., @alexjohnson or @user).</p>
                  </div>

                  {/* Field 5: Profile Avatar Upload */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5">Upload Profile Photo / Avatar</label>
                    <div className="flex items-center gap-3 p-1.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl shadow-xs">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-700">
                        <img src={userAvatar} alt="Avatar Preview" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 flex items-center justify-between pr-1">
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium truncate mr-2">PNG, JPG, WebP</span>
                        <label className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-xs">
                          <span>Browse</span>
                          <input 
                            type="file" 
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (uploadEvent) => {
                                  const res = uploadEvent.target?.result as string;
                                  if (res) {
                                    setUserAvatar(res);
                                    localStorage.setItem('videx_user_avatar', res);
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Save and Cancel buttons */}
                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-blue-200/60 dark:border-blue-900/40">
                  <button
                    type="button"
                    onClick={() => setEditProfileOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isSavingProfile}
                    onClick={handleSaveProfile}
                    className="px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm rounded-xl shadow-md shadow-blue-500/20 active:scale-95 transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSavingProfile ? 'Saving Details...' : 'Save Profile Details'}</span>
                  </button>
                </div>
              </div>
            )}



            {/* Notification Toast for Account Actions */}
            {accountActionToast && (
              <div className="p-3 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 rounded-xl flex items-center gap-2.5 text-xs font-bold shadow-lg animate-in fade-in slide-in-from-top-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
                <span>{accountActionToast}</span>
              </div>
            )}

            {/* Channel Location Settings (User location updates automatically from channel) */}
            <div
              id="settings-profile-location-section"
              className="p-4 sm:p-5 bg-zinc-50 dark:bg-zinc-800/40 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200/70 dark:border-zinc-700/60 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                        Channel Location Settings
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                        Auto-Sets User Location
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Set your channel&apos;s Country, State, and City. User location updates automatically to match.
                    </p>
                  </div>
                </div>
                {(draftLocState !== 'all' || draftLocCity !== 'all') && (
                  <button
                    type="button"
                    id="btn-settings-reset-location"
                    onClick={handleFeedLocationReset}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-zinc-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 border border-red-200 dark:border-red-900/50 transition-colors cursor-pointer self-start sm:self-auto"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Filter</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
                <div>
                  <label htmlFor="settings-profile-country-dropdown" className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Country
                  </label>
                  <select
                    id="settings-profile-country-dropdown"
                    value={draftLocCountry}
                    onChange={(e) => {
                      setDraftLocCountry(e.target.value);
                      setDraftLocState('all');
                      setDraftLocCity('all');
                      setIsLocDraftDirty(true);
                      setLocSaveFeedback('idle');
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer"
                  >
                    {COUNTRIES.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.name} ({country.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="settings-profile-state-dropdown" className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    State / Region
                  </label>
                  <select
                    id="settings-profile-state-dropdown"
                    value={draftLocState}
                    onChange={(e) => {
                      setDraftLocState(e.target.value);
                      setDraftLocCity('all');
                      setIsLocDraftDirty(true);
                      setLocSaveFeedback('idle');
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer"
                  >
                    <option value="all">All States</option>
                    {draftAvailableStates.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="settings-profile-city-dropdown" className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    City / Town
                  </label>
                  <SearchableCityDropdown
                    id="settings-profile-city-dropdown"
                    value={draftLocCity}
                    onChange={(nextCity) => {
                      setDraftLocCity(nextCity);
                      setIsLocDraftDirty(true);
                      setLocSaveFeedback('idle');
                    }}
                    cities={draftAvailableCities}
                    allLabel="All Cities"
                    placeholder="Search city or town..."
                    variant="default"
                    className="w-full"
                  />
                </div>

                <button
                  type="button"
                  id="btn-settings-save-channel-location"
                  onClick={handleSaveChannelLocationSettings}
                  className={`inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition-all shadow-sm cursor-pointer active:scale-95 whitespace-nowrap ${
                    locSaveFeedback === 'saved'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : isLocDraftDirty
                      ? 'bg-red-600 hover:bg-red-700 ring-2 ring-red-500/30'
                      : 'bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200'
                  }`}
                >
                  {locSaveFeedback === 'saved' ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Saved!</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* SECTION 1: Account Identity, Google Sync & Status Summary */}
            <div className="p-4 sm:p-5 bg-zinc-50 dark:bg-zinc-800/40 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200/70 dark:border-zinc-700/60 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                      Account Status & Google Sync
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        Active & Verified
                      </span>
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Signed in as <span className="font-semibold text-zinc-700 dark:text-zinc-300">{userEmail}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setAccountActionToast('✓ Account credentials and cloud sync refreshed.');
                      setTimeout(() => setAccountActionToast(null), 3000);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 transition-colors shadow-2xs cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Re-sync</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditProfileOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-2xs cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <div className="p-2.5 bg-white dark:bg-zinc-900/80 rounded-xl border border-zinc-200/70 dark:border-zinc-800 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-0.5">Account ID</span>
                  <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">VIDEX-AP-89201</span>
                </div>
                <div className="p-2.5 bg-white dark:bg-zinc-900/80 rounded-xl border border-zinc-200/70 dark:border-zinc-800 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-0.5">Identity Tier</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">Broadcast Lead</span>
                </div>
                <div className="p-2.5 bg-white dark:bg-zinc-900/80 rounded-xl border border-zinc-200/70 dark:border-zinc-800 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-0.5">Member Since</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">March 2024</span>
                </div>
                <div className="p-2.5 bg-white dark:bg-zinc-900/80 rounded-xl border border-zinc-200/70 dark:border-zinc-800 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-0.5">Cloud Storage</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">Unlimited Studio</span>
                </div>
              </div>
            </div>

            {/* SUB SECTION: State & District Channel Selection (District as Channel for Member Uploads) */}
            <div className="p-4 sm:p-6 bg-gradient-to-br from-red-50/60 via-zinc-50 to-blue-50/50 dark:from-zinc-900/90 dark:via-zinc-900/60 dark:to-blue-950/20 rounded-2xl border-2 border-red-200/80 dark:border-red-900/50 space-y-4 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-red-200/60 dark:border-red-900/40 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/70 text-red-600 dark:text-red-400 flex items-center justify-center font-bold">
                    <Tv className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 flex-wrap">
                      <span>Regional District Channel & Broadcast Desk</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-300 border border-red-200 dark:border-red-800">
                        District as Channel
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                        Member Uploads
                      </span>
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                      Choose your State and District. Selecting your district designates it as your active channel, allowing all members to upload videos, field reports, and local breaking stories directly into the channel.
                    </p>
                  </div>
                </div>

                {districtChannelToast && (
                  <div className="p-2 px-3 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5 animate-in fade-in">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{districtChannelToast}</span>
                  </div>
                )}
              </div>

              {/* State and District Dropdowns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. State Selector */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-red-600" />
                    <span>1. Choose State</span>
                    <span className="text-[11px] text-zinc-400 font-normal">({INDIA_LOCATIONS.length} States & UTs)</span>
                  </label>
                  <div className="relative">
                    <select
                      value={selectedState}
                      onChange={(e) => {
                        const newState = e.target.value;
                        setSelectedState(newState);
                        const stateLoc = INDIA_LOCATIONS.find((s) => s.state === newState);
                        const firstDist = stateLoc?.districts?.[0]?.name || 'District';
                        setSelectedDistrict(firstDist);
                      }}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500 cursor-pointer shadow-2xs"
                    >
                      {INDIA_LOCATIONS.map((loc) => (
                        <option key={loc.state} value={loc.state}>
                          {loc.state} ({loc.districts.length} Districts)
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Select your reporting state across Indian regional networks.
                  </p>
                </div>

                {/* 2. District Selector */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                    <Landmark className="w-3.5 h-3.5 text-indigo-600" />
                    <span>2. Choose District</span>
                    <span className="text-[11px] text-zinc-400 font-normal">({availableDistricts.length} available)</span>
                  </label>
                  <div className="relative">
                    <select
                      value={selectedDistrict}
                      onChange={(e) => {
                        setSelectedDistrict(e.target.value);
                      }}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500 cursor-pointer shadow-2xs"
                    >
                      {availableDistricts.map((dName) => (
                        <option key={dName} value={dName}>
                          {dName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Your chosen district will serve as your designated broadcast channel.
                  </p>
                </div>
              </div>



              {/* Preview Card of Selected District Channel */}
              {(() => {
                const targetChan = getChannelForDistrict(selectedState, selectedDistrict);
                const isCurrentActive =
                  (selectedDistrictChannel?.id === targetChan.id) ||
                  (localStorage.getItem('videx_user_district') === selectedDistrict && localStorage.getItem('videx_user_state') === selectedState);

                return (
                  <div className="p-4 sm:p-5 bg-white dark:bg-zinc-900 border-2 border-red-500/30 rounded-2xl shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={targetChan.avatar}
                          alt={targetChan.name}
                          className="w-14 h-14 rounded-2xl object-cover border-2 border-red-500/40 shadow-xs shrink-0"
                        />
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-black text-base text-zinc-900 dark:text-white leading-tight">
                              {targetChan.name}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              {targetChan.handle}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 flex-wrap">
                            <span className="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400">
                              <MapPin className="w-3.5 h-3.5" />
                              {selectedDistrict}, {selectedState}
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1" title="Subscribers" aria-label="Subscribers">
                              <Users className="w-3.5 h-3.5 shrink-0" />
                              <span>{targetChan.subscribers || '15K'}</span>
                            </span>
                            <span>•</span>
                            <span>{targetChan.videosCount || 0} videos published</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        {isCurrentActive ? (
                          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold shadow-2xs">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>Active Upload Channel</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSelectDistrictAsChannel(selectedState, selectedDistrict)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all active:scale-95 cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                            <span>Select District as My Channel</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Member Upload & Navigation Action Strip */}
                    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <p className="text-zinc-600 dark:text-zinc-400 font-medium">
                        All members can select this channel to publish videos, dispatches, and reports directly to <strong>{selectedDistrict}</strong> viewers.
                      </p>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectDistrictAsChannel(selectedState, selectedDistrict);
                            handleUploadToDistrictChannel(targetChan);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer active:scale-95"
                          title="Open upload modal to publish content directly into this channel"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Content to Channel</span>
                        </button>

                        {onSelectChannel && (
                          <button
                            type="button"
                            onClick={() => onSelectChannel(targetChan.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold rounded-xl transition-all cursor-pointer"
                            title="Visit the district channel page and see its video feeds"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
                            <span>View Channel</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* SECTION 2: Security, Password & Two-Factor Authentication */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-blue-600" />
                  Login & Security Credentials
                </h3>
                <span className="text-xs text-zinc-400 font-medium">Security Score: 100%</span>
              </div>

              {/* Password Management Card */}
              <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl space-y-3 shadow-2xs">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center shrink-0">
                      <KeyRound className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-white">Account Password</h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {localStorage.getItem('videx_custom_password_set') === 'true' 
                          ? 'Custom password active (Last updated recently)' 
                          : 'Linked with Google OAuth login (Password optional)'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPasswordSection(!showPasswordSection)}
                    className="px-3 py-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 rounded-xl border border-blue-200 dark:border-blue-900 transition-colors cursor-pointer"
                  >
                    {showPasswordSection ? 'Close' : 'Change Password'}
                  </button>
                </div>

                {passwordToast && (
                  <div className={`p-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    passwordToast.type === 'success' 
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-200 border border-red-200 dark:border-red-800'
                  }`}>
                    {passwordToast.type === 'success' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                    <span>{passwordToast.msg}</span>
                  </div>
                )}

                {showPasswordSection && (
                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 space-y-3 animate-in fade-in duration-150">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">Current Password</label>
                        <input
                          type="password"
                          value={currentPass}
                          onChange={(e) => setCurrentPass(e.target.value)}
                          placeholder="Current password"
                          className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center justify-between">
                          <span>New Password</span>
                          <button
                            type="button"
                            onClick={() => setShowNewPassText(!showNewPassText)}
                            className="text-[10px] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                          >
                            {showNewPassText ? 'Hide' : 'Show'}
                          </button>
                        </label>
                        <input
                          type={showNewPassText ? 'text' : 'password'}
                          value={newPass}
                          onChange={(e) => setNewPass(e.target.value)}
                          placeholder="Min 6 characters"
                          className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">Confirm New Password</label>
                        <input
                          type="password"
                          value={confirmPass}
                          onChange={(e) => setConfirmPass(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowPasswordSection(false)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isUpdatingPassword}
                        onClick={handleUpdatePassword}
                        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                      >
                        {isUpdatingPassword ? 'Updating...' : 'Save New Password'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Two-Factor Authentication (2FA) Card */}
              <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl space-y-3 shadow-2xs">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-zinc-900 dark:text-white">Two-Factor Authentication (2FA)</h4>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          is2FAEnabled 
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' 
                            : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                        }`}>
                          {is2FAEnabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Add an extra layer of security to prevent unauthorized access to your broadcast channels and payouts.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggle2FA}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      is2FAEnabled ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-700'
                    }`}
                    role="switch"
                    aria-checked={is2FAEnabled}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        is2FAEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {is2FAEnabled && (
                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-zinc-600 dark:text-zinc-400">Primary Method:</span>
                      <button
                        type="button"
                        onClick={() => handleSelect2FAMethod('authenticator')}
                        className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                          twoFactorMethod === 'authenticator'
                            ? 'bg-blue-600 text-white font-bold'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200'
                        }`}
                      >
                        Authenticator App
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelect2FAMethod('sms')}
                        className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                          twoFactorMethod === 'sms'
                            ? 'bg-blue-600 text-white font-bold'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200'
                        }`}
                      >
                        SMS Phone OTP
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelect2FAMethod('email')}
                        className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                          twoFactorMethod === 'email'
                            ? 'bg-blue-600 text-white font-bold'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200'
                        }`}
                      >
                        Email Code
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowRecoveryModal(true)}
                      className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>View Recovery Codes</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* SECTION 3: Active Sessions & Connected Devices */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-blue-600" />
                  Active Sessions & Connected Devices
                </h3>
                {activeSessionsList.length > 1 && (
                  <button
                    type="button"
                    onClick={handleTerminateOtherSessions}
                    className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out Other Devices</span>
                  </button>
                )}
              </div>

              {sessionToast && (
                <div className="p-2.5 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{sessionToast}</span>
                </div>
              )}

              <div className="space-y-2">
                {activeSessionsList.map((session) => (
                  <div
                    key={session.id}
                    className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        session.isCurrent 
                          ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400' 
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                      }`}>
                        {session.device.includes('PC') ? <Laptop className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">{session.device}</h5>
                          {session.isCurrent && (
                            <span className="px-2 py-0.2 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                              Current Device
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {session.location} • <span className="font-mono">{session.ip}</span> • {session.lastActive}
                        </p>
                      </div>
                    </div>

                    {!session.isCurrent && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSessionsList(prev => prev.filter(s => s.id !== session.id));
                          setSessionToast(`✓ Session for ${session.device} terminated.`);
                          setTimeout(() => setSessionToast(null), 3500);
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold text-zinc-600 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 bg-zinc-100 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                      >
                        Sign Out
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* SECTION 4: Privacy & Visibility Controls */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-blue-600" />
                Privacy & Visibility Controls
              </h3>

              <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl divide-y divide-zinc-100 dark:divide-zinc-800/80 shadow-2xs">
                {/* Setting 1: Keep Subscriptions Private */}
                <div className="py-2.5 first:pt-0 flex items-center justify-between gap-3">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">Keep Subscriptions Private</h5>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Don't show your subscribed district channels on your public channel profile.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTogglePrivacySetting('subs')}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                      privateSubscriptions ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-700'
                    }`}
                  >
                    <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                      privateSubscriptions ? 'translate-x-4' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {/* Setting 2: Keep Playlists Private */}
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">Keep Created Playlists Private by Default</h5>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Newly created custom news playlists will default to private unless toggled public.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTogglePrivacySetting('playlists')}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                      privatePlaylists ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-700'
                    }`}
                  >
                    <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                      privatePlaylists ? 'translate-x-4' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {/* Setting 3: Search Engine Indexing */}
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">Allow Search Engine Indexing</h5>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Allow Google, Bing, and external search engines to discover and index your public channel.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTogglePrivacySetting('indexing')}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                      searchEngineIndexing ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-700'
                    }`}
                  >
                    <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                      searchEngineIndexing ? 'translate-x-4' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {/* Setting 4: Live Activity Presence */}
                <div className="py-2.5 last:pb-0 flex items-center justify-between gap-3">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">Live Activity & Broadcast Presence</h5>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Show a green live indicator when you are actively watching streams or publishing news.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTogglePrivacySetting('presence')}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                      showLivePresence ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-700'
                    }`}
                  >
                    <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                      showLivePresence ? 'translate-x-4' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              </div>
            </div>

            {/* SECTION 5: Account Email & Communication Alerts */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-blue-600" />
                Account Email & Notification Alerts
              </h3>

              <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl divide-y divide-zinc-100 dark:divide-zinc-800/80 shadow-2xs">
                {/* Breaking News Alert */}
                <div className="py-2.5 first:pt-0 flex items-center justify-between gap-3">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">Emergency Breaking News Alerts</h5>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Receive immediate email dispatches when critical state emergency bulletins break.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleAccountEmailSetting('breaking')}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                      emailBreakingAlerts ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-700'
                    }`}
                  >
                    <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                      emailBreakingAlerts ? 'translate-x-4' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {/* Comment & Interaction Alert */}
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">Channel Comments & Viewer Activity</h5>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Get notified when viewers leave comments or reply on your videos.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleAccountEmailSetting('comments')}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                      emailComments ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-700'
                    }`}
                  >
                    <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                      emailComments ? 'translate-x-4' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {/* Weekly Digest */}
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">Weekly Digest & Analytics Summary</h5>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">A weekly Sunday recap of your channel viewership, top videos, and follower growth.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleAccountEmailSetting('digest')}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                      emailWeeklyDigest ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-700'
                    }`}
                  >
                    <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                      emailWeeklyDigest ? 'translate-x-4' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {/* Security Alert (Required) */}
                <div className="py-2.5 last:pb-0 flex items-center justify-between gap-3">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">Critical Security & Sign-in Alerts</h5>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Alerts for new device sign-ins, password changes, and payout updates.</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                    Always On
                  </span>
                </div>
              </div>
            </div>

            {/* SECTION 6: Connected Social Links & Cross-Broadcast Channels */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Share2 className="w-4 h-4 text-blue-600" />
                  Broadcast Social Links & Cross-Platform Channels
                </h3>
                {socialSavedToast && (
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-in fade-in">
                    ✓ Social links saved!
                  </span>
                )}
              </div>

              <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl space-y-3 shadow-2xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">YouTube Channel URL</label>
                    <input
                      type="text"
                      value={socialYoutube}
                      onChange={(e) => setSocialYoutube(e.target.value)}
                      placeholder="https://youtube.com/@channel"
                      className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">Twitter / X Handle</label>
                    <input
                      type="text"
                      value={socialTwitter}
                      onChange={(e) => setSocialTwitter(e.target.value)}
                      placeholder="@ChannelHandle"
                      className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">WhatsApp Community Link</label>
                    <input
                      type="text"
                      value={socialWhatsapp}
                      onChange={(e) => setSocialWhatsapp(e.target.value)}
                      placeholder="https://whatsapp.com/channel/..."
                      className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">Telegram News Channel</label>
                    <input
                      type="text"
                      value={socialTelegram}
                      onChange={(e) => setSocialTelegram(e.target.value)}
                      placeholder="https://t.me/channel"
                      className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleSaveSocialLinks}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Broadcast Links</span>
                  </button>
                </div>
              </div>
            </div>

            {/* SECTION 7: Data Management & History Purge */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Database className="w-4 h-4 text-blue-600" />
                Data Archive & Privacy Cache
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl flex flex-col justify-between gap-3 shadow-2xs">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                      <Download className="w-4 h-4 text-blue-600" />
                      Download Account Data Archive
                    </h5>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Export your profile, channel details, custom playlists, watch history, and broadcast preferences in JSON format.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isExportingData}
                    onClick={handleExportAccountData}
                    className="self-start px-3.5 py-1.5 text-xs font-bold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-xl border border-zinc-200 dark:border-zinc-700 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isExportingData ? 'Generating Archive...' : 'Download JSON Archive'}</span>
                  </button>
                </div>

                <div className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl flex flex-col justify-between gap-3 shadow-2xs">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                      <History className="w-4 h-4 text-amber-600" />
                      Clear Local Watch & Search Cache
                    </h5>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Purge all locally stored search query tokens, playback timestamps, and temporary cache on this browser.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearHistoryCache}
                    className="self-start px-3.5 py-1.5 text-xs font-bold bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/40 text-amber-700 dark:text-amber-300 rounded-xl border border-amber-200 dark:border-amber-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear Local Cache</span>
                  </button>
                </div>
              </div>
            </div>

            {/* SECTION 8: Danger Zone */}
            <div className="p-4 bg-red-50/40 dark:bg-red-950/20 border border-red-200/70 dark:border-red-900/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-sm text-red-700 dark:text-red-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Delete Account & Channel Identity
                </h4>
                <p className="text-xs text-red-600/80 dark:text-red-400/80 mt-0.5">
                  Permanently purge your broadcast videos, custom playlists, subscriptions, and credentials with OTP security verification.
                </p>
              </div>
              <button 
                onClick={handleOpenDeleteModal}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs shrink-0 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Account</span>
              </button>
            </div>
          </div>
        )}

        {/* 2FA Recovery Codes Modal */}
        {showRecoveryModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 max-w-md w-full rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-zinc-900 dark:text-white">2FA Backup Recovery Codes</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Keep these codes in a safe place</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRecoveryModal(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                If you lose access to your authenticator app or phone, you can use any of these one-time recovery codes to log into your account.
              </p>

              <div className="grid grid-cols-2 gap-2 p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200/80 dark:border-zinc-700/60 font-mono text-xs font-bold text-zinc-800 dark:text-zinc-200">
                {recoveryCodes.map((code, idx) => (
                  <div key={idx} className="p-1.5 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200/50 dark:border-zinc-800 text-center">
                    {code}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(recoveryCodes.join('\n'));
                    setCopiedCodes(true);
                    setTimeout(() => setCopiedCodes(false), 3000);
                  }}
                  className="flex-1 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedCodes ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedCodes ? 'Copied Codes!' : 'Copy All'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const text = `VIDEX NEWS 2FA BACKUP CODES\nGenerated: ${new Date().toISOString()}\nAccount: ${userEmail}\n\n${recoveryCodes.join('\n')}`;
                    const blob = new Blob([text], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `videx_2fa_backup_codes_${Date.now()}.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .TXT</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: User Monetization */}
        {activeTab === 'monetization' && (
          <div className="animate-in fade-in duration-200 space-y-4">
            <div className="border-b border-zinc-200/80 dark:border-zinc-800/80 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                    User Settings
                  </span>
                  <ChevronRight className="w-3 h-3 text-zinc-400" />
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    Monetization
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
                  <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  User Monetization & Creator Revenue
                </h2>
                <p className="text-sm sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Manage your channel earnings, payment methods, bank deposits, and financial analytics directly in User Settings.
                </p>
              </div>

              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('Eligibility')}
                  className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shrink-0 border border-zinc-200 dark:border-zinc-700"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Program Rules & Policies</span>
                  <ExternalLink className="w-3 h-3 text-zinc-400" />
                </button>
              )}
            </div>
            
            <div className="w-full min-w-0">
              <MonetizationPage
                videos={videos}
                channels={channels}
                activeCountry={activeCountry}
                onSelectVideo={onSelectVideo}
                onCountryChange={onCountryChange}
                onNavigateToTab={onNavigate}
              />
            </div>
          </div>
        )}

        {/* TAB: Payouts & Banking */}
        {activeTab === 'payouts' && (
          <div className="animate-in fade-in duration-200 space-y-4">
            <div className="border-b border-zinc-200/80 dark:border-zinc-800/80 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                    User Settings
                  </span>
                  <ChevronRight className="w-3 h-3 text-zinc-400" />
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    Payouts & Banking
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
                  <Landmark className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  Payouts, Banking & Tax Destination
                </h2>
                <p className="text-sm sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Set up your payout accounts, review minimum payout thresholds, and request instant bank transfers.
                </p>
              </div>
            </div>
            
            <div className="w-full min-w-0">
              <MonetizationPage
                videos={videos}
                channels={channels}
                activeCountry={activeCountry}
                onSelectVideo={onSelectVideo}
                onCountryChange={onCountryChange}
                onNavigateToTab={onNavigate}
                initialTab="payouts"
              />
            </div>
          </div>
        )}

        {/* TAB 2: Notifications */}
        {activeTab === 'notifications' && (
          <div className="animate-in fade-in duration-200 space-y-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">Notifications</h2>
              <p className="text-sm sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">Specify which channel events trigger push notifications and sound alerts.</p>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {[
                { key: 'breakingNews', title: 'Breaking News Urgent Flashes', desc: 'Critical global alerts delivered immediately' },
                { key: 'subscriptions', title: 'Joined Channel Uploads', desc: 'Alerts when your joined channels post new content' },
                { key: 'recommended', title: 'Curated Recommendations', desc: 'Weekly suggested topics based on your reading list' },
                { key: 'channelActivity', title: 'Studio Comments & Interactions', desc: 'Viewer comments on your authored news reports' },
                { key: 'replies', title: 'Replies to My Comments', desc: 'Direct responses to your discussion entries' },
                { key: 'emailSummary', title: 'Daily Email Digest', desc: 'Morning 5-minute newsletter breakdown' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-3.5 sm:p-4">
                  <div className="pr-4">
                    <div className="font-semibold text-sm sm:text-sm text-zinc-900 dark:text-white">{item.title}</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{item.desc}</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input 
                      type="checkbox" 
                      checked={notifications[item.key as keyof typeof notifications]} 
                      onChange={() => handleToggleNotification(item.key as keyof typeof notifications)}
                      className="sr-only peer" 
                    />
                    <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-zinc-600 peer-checked:bg-red-600"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: Playback & Performance */}
        {activeTab === 'playback' && (
          <div className="animate-in fade-in duration-200 space-y-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">Playback & Performance</h2>
              <p className="text-sm sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">Configure stream resolution, auto-advance behaviors, and audio balancing.</p>
            </div>

            {/* Resolution Buttons - Compact layout */}
            <div className="p-4 bg-zinc-50 dark:bg-zinc-950/50 rounded-2xl border border-zinc-200/70 dark:border-zinc-800 space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-red-600" /> Default Streaming Resolution
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'auto', title: 'Auto (Recommended)', desc: 'Adjusts dynamically' },
                  { id: '1080p', title: 'High Definition (1080p)', desc: 'Crisp visual fidelity' },
                  { id: 'saver', title: 'Data Saver (480p)', desc: 'Conserves bandwidth' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setVideoQuality(opt.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${videoQuality === opt.id ? 'border-red-600 bg-white dark:bg-zinc-900 shadow-xs' : 'border-zinc-200/70 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 hover:border-zinc-300'}`}
                  >
                    <div className="font-semibold text-sm text-zinc-900 dark:text-white">{opt.title}</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Global Typography Scaling Control */}
            {renderGlobalFontSizeScaleCard()}

            {/* Compact playback toggles */}
            <div className="space-y-2">
                            <div className="p-3.5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-blue-500" /> Auto-Refresh Feeds
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Automatically sync latest news & feeds every 15 minutes.</p>
                  {isAutoRefreshEnabled && (
                    <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs font-bold animate-in fade-in duration-200">
                      <Clock className="w-3.5 h-3.5 text-blue-500 animate-pulse shrink-0" />
                      <span>
                        Next Refresh in {
                          autoRefreshCountdownSecs !== undefined && autoRefreshCountdownSecs > 0
                            ? autoRefreshCountdownSecs < 60
                              ? `${autoRefreshCountdownSecs}s`
                              : `${Math.ceil(autoRefreshCountdownSecs / 60)} minute${Math.ceil(autoRefreshCountdownSecs / 60) === 1 ? '' : 's'} (${Math.floor(autoRefreshCountdownSecs / 60)}m ${autoRefreshCountdownSecs % 60 < 10 ? '0' : ''}${autoRefreshCountdownSecs % 60}s)`
                            : '15 minutes'
                        }
                      </span>
                    </div>
                  )}
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input 
                    type="checkbox" 
                    checked={isAutoRefreshEnabled} 
                    onChange={(e) => onAutoRefreshChange?.(e.target.checked)} 
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-zinc-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>
              <div className="p-3.5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between" id="setting-autoplay-container">
                <div>
                  <h4 className="font-semibold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 text-blue-500" /> Auto-play
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Controls whether videos start playing automatically after selecting them or when finishing a video in a sequence.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input 
                    type="checkbox" 
                    checked={activeAutoPlay} 
                    onChange={(e) => handleAutoPlayToggle(e.target.checked)} 
                    className="sr-only peer" 
                    id="toggle-autoplay-setting"
                  />
                  <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-zinc-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="p-3.5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between" id="setting-show-duration-container">
                <div>
                  <h4 className="font-semibold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-500" /> Show Video Duration Overlay
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Show or hide the video duration badge on thumbnail cards in the VideoGrid.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input 
                    type="checkbox" 
                    checked={showDurationOverlay} 
                    onChange={(e) => {
                      const next = e.target.checked;
                      setShowDurationOverlay(next);
                      localStorage.setItem('videx_show_duration_overlay', String(next));
                      window.dispatchEvent(new CustomEvent('videx_show_duration_toggle', { detail: next }));
                    }} 
                    className="sr-only peer" 
                    id="toggle-show-duration-setting"
                  />
                  <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-zinc-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="p-3.5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-red-500" /> Stable Volume (Normalization)
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Equalizes loud and soft news broadcasts automatically.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input type="checkbox" checked={volumeNormalization} onChange={() => setVolumeNormalization(!volumeNormalization)} className="sr-only peer" />
                  <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-zinc-600 peer-checked:bg-red-600"></div>
                </label>
              </div>

              <div className="p-3.5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-red-500" /> Lower Third Broadcast Animations
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Show animated name bars, reporter names, locations, and story descriptions on video player.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input 
                    type="checkbox" 
                    checked={lowerThirdsEnabled} 
                    onChange={(e) => handleToggleLowerThirds(e.target.checked)} 
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-zinc-600 peer-checked:bg-red-600"></div>
                </label>
              </div>

              <div className="p-3.5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-zinc-900 dark:text-white">Default Video Playback Speed</h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Standard playback rate preference for player videos.</p>
                </div>
                <select 
                  value={speedDefault} 
                  onChange={(e) => setSpeedDefault(e.target.value)}
                  className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-sm font-semibold text-zinc-800 dark:text-zinc-200 outline-none"
                  id="select-default-video-speed"
                >
                  <option value="0.75x">0.75x</option>
                  <option value="1x">1.0x (Normal)</option>
                  <option value="1.25x">1.25x</option>
                  <option value="1.5x">1.5x</option>
                  <option value="2x">2.0x</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* TAB: Subtitles & Captions */}
        {activeTab === 'captions' && (
          <div className="animate-in fade-in duration-200 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">Subtitles & Captions</h2>
                <p className="text-sm sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Configure transcript styling, accessibility sizing, and language selection across 50+ global languages.
                </p>
              </div>
              <span className="text-sm font-bold px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/80 self-start sm:self-auto flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5" /> 50+ Languages Supported
              </span>
            </div>

            {/* Live Interactive Transcript Preview Banner */}
            {(() => {
              const currentLangObj = SUBTITLE_LANGUAGES.find(l => l.code === captionLanguage) || SUBTITLE_LANGUAGES[0];
              return (
                <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[110px] shadow-inner">
                  <div className="absolute top-2 left-3 flex items-center gap-1.5 text-xs uppercase font-mono tracking-widest text-zinc-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                    Live Subtitle Preview ({currentLangObj.nativeName})
                  </div>
                  <div 
                    className={`px-3.5 py-1.5 bg-black/85 text-white rounded-lg font-medium shadow-md transition-all ${
                      captionSize === 'small' ? 'text-sm' : captionSize === 'large' ? 'text-base' : 'text-sm'
                    }`}
                  >
                    "{currentLangObj.sampleCaption}"
                  </div>
                </div>
              );
            })()}

            {/* 50 Language Dropdown & Quick Search */}
            <div className="p-4 bg-zinc-50 dark:bg-zinc-950/50 rounded-2xl border border-zinc-200/70 dark:border-zinc-800 space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="block text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Languages className="w-4 h-4 text-blue-600" /> Default Subtitle Language (50+ Available)
                </label>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Selected: <strong className="text-blue-600 dark:text-blue-400">{SUBTITLE_LANGUAGES.find(l => l.code === captionLanguage)?.name || 'English'}</strong>
                </span>
              </div>

              {/* Language Search Input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="text"
                  placeholder="Filter 50+ languages by name or native script (e.g. Hindi, Spanish, Telugu, French)..."
                  value={captionSearch}
                  onChange={(e) => setCaptionSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                />
              </div>

              {/* Full 50 Language Select Box */}
              <select 
                value={captionLanguage} 
                onChange={(e) => {
                  setCaptionLanguage(e.target.value);
                  localStorage.setItem('videx_caption_language', e.target.value);
                }}
                className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-semibold outline-none cursor-pointer text-zinc-900 dark:text-white"
              >
                {SUBTITLE_LANGUAGES
                  .filter(l => 
                    !captionSearch || 
                    l.name.toLowerCase().includes(captionSearch.toLowerCase()) || 
                    l.nativeName.toLowerCase().includes(captionSearch.toLowerCase()) ||
                    l.code.toLowerCase().includes(captionSearch.toLowerCase())
                  )
                  .map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name} — {lang.nativeName} ({lang.region || 'Global'})
                    </option>
                  ))}
              </select>

              {/* Quick Select Popular Languages Pills */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">Quick Pick:</span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { code: 'en', label: 'English' },
                    { code: 'hi', label: 'हिन्दी (Hindi)' },
                    { code: 'te', label: 'తెలుగు (Telugu)' },
                    { code: 'ta', label: 'தமிழ் (Tamil)' },
                    { code: 'bn', label: 'বাংলা (Bengali)' },
                    { code: 'es', label: 'Español' },
                    { code: 'fr', label: 'Français' },
                    { code: 'de', label: 'Deutsch' },
                    { code: 'ja', label: '日本語' },
                    { code: 'ar', label: 'العربية' },
                  ].map(quick => (
                    <button
                      key={quick.code}
                      type="button"
                      onClick={() => {
                        setCaptionLanguage(quick.code);
                        localStorage.setItem('videx_caption_language', quick.code);
                      }}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all ${
                        captionLanguage === quick.code
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:border-zinc-300'
                      }`}
                    >
                      {quick.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Font Size & Presentation Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950/50 rounded-xl border border-zinc-200/70 dark:border-zinc-800 space-y-2">
                <label className="block text-sm font-semibold text-zinc-900 dark:text-white">Font Size</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {['small', 'medium', 'large'].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setCaptionSize(sz)}
                      className={`py-1.5 capitalize rounded-lg text-sm font-semibold border transition-all ${captionSize === sz ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-transparent shadow-xs' : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'}`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950/50 rounded-xl border border-zinc-200/70 dark:border-zinc-800 space-y-2">
                <label className="block text-sm font-semibold text-zinc-900 dark:text-white">Auto-generate AI Transcripts</label>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">Translate spoken news dialogue on the fly</span>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input type="checkbox" checked={autoAiCaptions} onChange={() => setAutoAiCaptions(!autoAiCaptions)} className="sr-only peer" />
                    <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-zinc-600 peer-checked:bg-red-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Note: Manage / Add Channel Banners has been moved into Pro Version (Billing & Pro Version) */}

        {activeTab === 'channels' && (
    <div className="animate-in fade-in duration-200 space-y-5">
      <div className="space-y-6">
        
        {/* 1. Official Joined Channel Hub & Comprehensive Settings */}
        <div className="bg-gradient-to-br from-white via-zinc-50/50 to-amber-50/30 dark:from-zinc-900 dark:via-zinc-900/90 dark:to-amber-950/20 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-5 sm:p-7 shadow-sm space-y-6">
          
          {/* Header row with Notice */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200/80 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-500/10 dark:bg-amber-400/10 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/20 shrink-0">
                <span className="text-xl">★</span>
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
                    My Home Channel
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 text-xs font-black border border-amber-300 dark:border-amber-800/80">
                    1 Channel Limit
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-medium mt-0.5">
                  You can set only 1 station as your Home Channel at a time. All channel page settings, banners, notifications, and options are managed here in User Settings.
                </p>
              </div>
            </div>

            {/* Quick Actions if joined */}
            {activeJoinedChannel && (
              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 flex-wrap">
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('channel-settings')}
                    className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Open Full Settings</span>
                  </button>
                )}
                <button
                  onClick={handleSaveJoinedChannel}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shadow-xs active:scale-95 cursor-pointer ${
                    channelSaveSuccess
                      ? 'bg-emerald-600 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white shadow-red-600/20'
                  }`}
                  id="btn-settings-save-joined-channel"
                >
                  {channelSaveSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  <span>{channelSaveSuccess ? 'Applied! ✓' : 'Apply'}</span>
                </button>
                {onSelectChannel && (
                  <button
                    onClick={() => onSelectChannel(activeJoinedChannel.id)}
                    className="px-3 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                    title="Open channel page"
                  >
                    <Eye className="w-4 h-4 text-zinc-500" />
                    <span>Visit</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Active Joined Channel Profile Card */}
          {activeJoinedChannel ? (
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="relative shrink-0">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-linear-to-br from-blue-700 to-indigo-900 text-white font-black text-xl flex items-center justify-center border-2 border-amber-500/50 shadow-xs">
                    {activeJoinedChannel.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs">
                    <span className="text-xs">★</span>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-black text-zinc-900 dark:text-white truncate">
                      {activeJoinedChannel.name}
                    </h3>
                    {activeJoinedChannel.isVerified && (
                      <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 text-xs font-black uppercase tracking-wider">
                      My Home Channel
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                    {activeJoinedChannel.handle || `@${activeJoinedChannel.name.toLowerCase().replace(/\s+/g, '')}`}
                    {activeJoinedChannel.locationInfo?.city && (
                      <span> • {activeJoinedChannel.locationInfo.city}, {activeJoinedChannel.locationInfo.state}</span>
                    )}
                  </p>
                  <div className="flex items-center gap-3 text-xs font-semibold text-zinc-600 dark:text-zinc-300 mt-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1" title="Subscribers" aria-label="Subscribers">
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <span>{formatCount(activeJoinedChannel.subscribersCount || activeJoinedChannel.subscribers || 0)}</span>
                    </span>
                    <span>•</span>
                    <span>{activeJoinedChannel.videosCount || 0} videos</span>
                    <span>•</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">1/1 Channel Membership Active</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
                <button
                  onClick={() => handleLeaveCurrentJoinedChannel()}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 border border-red-200 dark:border-red-900/60 transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Leave this channel to join another"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Leave Channel</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50/60 dark:bg-amber-950/30 border border-dashed border-amber-300 dark:border-amber-800/80 rounded-2xl p-6 text-center">
              <div className="text-2xl mb-2 opacity-80">★</div>
              <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                No Channel Joined Yet
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mt-1">
                You can join any 1 channel below. Once you click "Join", your channel will appear here with an instant Apply button.
              </p>
            </div>
          )}
        </div>

        {/* 2. Control Toolbar: Search, Location Filter, Tabs, Sort & View Mode */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            
            {/* Search & State/Region Location Filter */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 min-w-0">
              {/* Search Bar */}
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={channelsSearchQuery}
                  onChange={(e) => setChannelsSearchQuery(e.target.value)}
                  placeholder="Search channels by name, description, or city..."
                  className="w-full pl-10 pr-9 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm font-medium text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500 transition-all placeholder:text-zinc-400"
                />
                {channelsSearchQuery && (
                  <button
                    onClick={() => setChannelsSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* State / Region Select */}
              <div className="relative shrink-0 w-full sm:w-52 md:w-56">
                <MapPin className="w-4 h-4 text-red-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="target-channel-state-select"
                  value={channelsDraftState}
                  onChange={(e) => handleChannelsStateChange(e.target.value)}
                  className="w-full pl-9.5 pr-8 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500 cursor-pointer transition-all shadow-2xs appearance-none"
                  aria-label="Filter by State or Region"
                >
                  <option value="all">🗺️ All States ({channelsSortedLocations.length})</option>
                  {channelsSortedLocations.map((loc) => {
                    const count = channelsStateCounts[loc.state] ?? loc.districts?.length ?? 0;
                    return (
                      <option key={loc.state} value={loc.state}>
                        {loc.state} ({count})
                      </option>
                    );
                  })}
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400 text-xs">
                  ▼
                </div>
              </div>

              {/* District Select (Active when state is selected or all) */}
              {channelsCurrentDistricts.length > 0 && (
                <div className="relative shrink-0 w-full sm:w-48 md:w-52 animate-in fade-in zoom-in-95 duration-150">
                  <select
                    id="target-channel-district-select"
                    value={channelsDraftDistrict}
                    onChange={(e) => handleChannelsDistrictChange(e.target.value)}
                    className="w-full pl-4 pr-8 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500 cursor-pointer transition-all shadow-2xs appearance-none"
                    aria-label="Filter by District"
                  >
                    <option value="all">🏙️ All Districts ({channelsCurrentDistricts.length})</option>
                    {channelsCurrentDistricts.map((dist) => (
                      <option key={dist.name} value={dist.name}>
                        {dist.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400 text-xs">
                    ▼
                  </div>
                </div>
              )}

              {/* Searchable City Quick-Filter Dropdown */}
              {channelsCurrentCities.length > 0 && (
                <div className="shrink-0 w-full sm:w-52 md:w-56">
                  <SearchableCityDropdown
                    id="target-channel-city-select"
                    value={channelsDraftCity}
                    onChange={handleChannelsCityChange}
                    cities={channelsCurrentCities}
                    allLabel={`All Cities (${channelsCurrentCities.length})`}
                    optionSuffix=" Channel"
                    placeholder="Quick-search city or area..."
                    ariaLabel="Quick-filter by City"
                    variant="default"
                    align="left"
                  />
                </div>
              )}

              {/* Apply Button to fix selected State and District */}
              <button
                type="button"
                id="btn-apply-channel-location"
                onClick={handleApplyChannelLocation}
                className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all shrink-0 cursor-pointer shadow-xs ${
                  isLocationFilterChanged
                    ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-600/30 ring-2 ring-red-500/50 scale-[1.02] animate-pulse'
                    : 'bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-100 dark:text-zinc-900'
                }`}
                title="Apply and fix selected State and District"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isLocationFilterChanged ? 'Apply' : 'Applied'}</span>
              </button>
            </div>

            {/* Filter Tabs & View Switcher */}
            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 flex-wrap">
              {/* Filter Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-950 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 overflow-x-auto no-scrollbar shrink-0">
                <button
                  onClick={() => setChannelsActiveFilter('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                    channelsActiveFilter === 'all'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  All ({allAvailableChannels.length})
                </button>
                
                <button
                  onClick={() => setChannelsActiveFilter('joined')}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    channelsActiveFilter === 'joined'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  <span>Joined ({joinedCount}/1 Max)</span>
                </button>

                <button
                  onClick={() => setChannelsActiveFilter('subscribed')}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    channelsActiveFilter === 'subscribed'
                      ? 'bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  <Check className="w-3 h-3 text-emerald-500" />
                  <span>Subscribed ({subscribedCount})</span>
                </button>
              </div>

              {/* View Switcher */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                  <button
                    onClick={() => setChannelsViewMode('grid')}
                    className={`p-1.5 rounded-xl transition-all ${
                      channelsViewMode === 'grid'
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                        : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                    title="Grid View"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setChannelsViewMode('list')}
                    className={`p-1.5 rounded-xl transition-all ${
                      channelsViewMode === 'list'
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                        : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                    title="List View"
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>

                {/* Leave All action */}
                {subscribedCount > 0 && onUnsubscribeAll && (
                  <button
                    onClick={onUnsubscribeAll}
                    className="px-3 py-2 rounded-2xl bg-zinc-100 hover:bg-red-50 dark:bg-zinc-800 dark:hover:bg-red-950/40 text-zinc-700 hover:text-red-600 dark:text-zinc-300 dark:hover:text-red-400 font-bold text-sm border border-zinc-200 dark:border-zinc-700 transition-all flex items-center gap-1.5"
                    title="Leave all channels"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Leave All</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Pending / Unapplied Selection Banner */}
          {isLocationFilterChanged && (
            <div className="flex items-center justify-between gap-3 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50/90 dark:bg-red-950/40 px-3.5 py-2 rounded-2xl border border-red-200/80 dark:border-red-900/60 animate-in fade-in duration-150">
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span className="truncate">
                  Selected:{' '}
                  <strong>
                    {channelsDraftCity !== 'all' ? `${channelsDraftCity}, ` : ''}
                    {channelsDraftDistrict !== 'all' ? `${channelsDraftDistrict}, ` : ''}
                    {channelsDraftState !== 'all' ? channelsDraftState : 'All States'}
                  </strong>{' '}
                  — click <strong>Apply</strong> to fix location and load channels.
                </span>
              </div>
              <button
                type="button"
                onClick={handleApplyChannelLocation}
                className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shrink-0 transition-colors cursor-pointer shadow-xs"
              >
                Apply Now
              </button>
            </div>
          )}

          {/* Active Filter Indicators & Reset Option if State, District, or City is chosen */}
          {(channelsSelectedState !== 'all' || channelsSelectedDistrict !== 'all' || channelsSelectedCity !== 'all') && (
            <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-semibold text-zinc-400 mr-1">Active Location:</span>
                {channelsSelectedState !== 'all' && (
                  <span className="px-2.5 py-0.5 bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-xs font-bold rounded-lg flex items-center gap-1">
                    <span>{channelsSelectedState}</span>
                    <button
                      onClick={() => {
                        setChannelsDraftState('all');
                        setChannelsSelectedState('all');
                        setChannelsDraftDistrict('all');
                        setChannelsSelectedDistrict('all');
                        setChannelsDraftCity('all');
                        setChannelsSelectedCity('all');
                      }}
                      className="hover:text-red-600 dark:hover:text-red-400 ml-0.5 cursor-pointer"
                      title="Clear state filter"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {channelsSelectedDistrict !== 'all' && (
                  <span className="px-2.5 py-0.5 bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold rounded-lg flex items-center gap-1">
                    <span>{channelsSelectedDistrict}</span>
                    <button
                      onClick={() => {
                        setChannelsDraftDistrict('all');
                        setChannelsSelectedDistrict('all');
                        setChannelsDraftCity('all');
                        setChannelsSelectedCity('all');
                      }}
                      className="hover:text-red-600 dark:hover:text-red-400 ml-0.5 cursor-pointer"
                      title="Clear district filter"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {channelsSelectedCity !== 'all' && (
                  <span className="px-2.5 py-0.5 bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-lg flex items-center gap-1">
                    <span>{channelsSelectedCity}</span>
                    <button
                      onClick={() => {
                        setChannelsDraftCity('all');
                        setChannelsSelectedCity('all');
                      }}
                      className="hover:text-blue-600 dark:hover:text-blue-400 ml-0.5 cursor-pointer"
                      title="Clear city filter"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
              </div>

              <button
                onClick={handleResetChannelLocation}
                className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Reset Location</span>
              </button>
            </div>
          )}
        </div>

        {/* 4. Channels Presentation Section (Grid or List) */}
        {filteredChannelsList.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-12 text-center space-y-4 shadow-xs">
            <div className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
              <Tv className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">No channels found</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
                {channelsSelectedState !== 'all' || channelsSelectedDistrict !== 'all'
                  ? `No channels found matching the filter for ${channelsSelectedDistrict !== 'all' ? `${channelsSelectedDistrict}, ` : ''}${channelsSelectedState}.`
                  : 'No channels match your active search and criteria.'}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <button
                onClick={() => {
                  setChannelsSearchQuery('');
                  setChannelsActiveFilter('all');
                  handleResetChannelLocation();
                }}
                className="px-5 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold text-sm rounded-2xl shadow-xs transition-all active:scale-95 border border-zinc-200 dark:border-zinc-700"
              >
                Clear Filters
              </button>
            </div>
          </div>
        ) : channelsViewMode === 'grid' ? (
          /* Grid Presentation */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredChannelsList.map((channel) => {
              const isSubscribed = Boolean(channel.isSubscribed);
              const isJoined = Boolean(channel.isJoined);
              const notifPref = channel.notificationPreference || 'personalized';

              return (
                <div
                  key={channel.id}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-xs hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex flex-col group"
                >
                  {/* Card Body */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    {/* Channel Profile Info */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 w-full">
                        {/* Name */}
                        <div 
                          onClick={() => {
                            onSelectChannel?.(channel.id);
                            
                          }}
                          className="font-black text-lg tracking-tight hover:underline cursor-pointer flex items-center gap-1.5 truncate"
                          style={{ color: '#00008B' }}
                        >
                          <div className="flex items-baseline gap-1 truncate">
                            <span className="truncate">{channel.name}</span>
                            {channel.locationInfo?.state && (
                              <span className="text-xs sm:text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                                {channel.locationInfo.state}
                              </span>
                            )}
                          </div>
                          {channel.isVerified && (
                            <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                          )}
                        </div>
                        
                        {/* Actions on Right */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isJoined ? (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSaveJoinedChannel();
                                }}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 border shrink-0 cursor-pointer shadow-xs ${
                                  channelSaveSuccess
                                    ? 'bg-emerald-600 text-white border-emerald-700'
                                    : 'bg-amber-500 hover:bg-amber-600 text-white dark:bg-amber-500 dark:text-zinc-950 border-amber-600 dark:border-amber-400'
                                }`}
                                title={channelSaveSuccess ? "Applied! ✓" : "Apply this channel"}
                              >
                                {channelSaveSuccess ? <Check className="w-3 h-3" /> : <Save className="w-3 h-3" />}
                                <span>{channelSaveSuccess ? 'Applied' : 'Apply'}</span>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleLeaveCurrentJoinedChannel(channel);
                                }}
                                className="px-2 py-1 rounded-lg text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 border border-red-200 dark:border-red-900/60 transition-colors shrink-0 cursor-pointer"
                                title="Leave this channel"
                              >
                                Leave
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleJoinChannel(channel);
                              }}
                              className="px-3 py-1 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-xs transition-all flex items-center gap-1 shrink-0 cursor-pointer active:scale-95"
                              title={`Join ${channel.name} channel`}
                            >
                              <span>Join</span>
                            </button>
                          )}
                          <button
                            onClick={() => {
                              onSelectChannel?.(channel.id);
                            }}
                            className="px-2 py-1 rounded-lg text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 shrink-0 cursor-pointer"
                            title="Visit Channel"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Visit</span>
                          </button>
                        </div>
                      </div>

                      {/* Status Badges */}
                      {(isJoined || isSubscribed) && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {isJoined && (
                            <span className="px-2 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-extrabold flex items-center gap-1">
                              <Crown className="w-3 h-3 text-amber-500 fill-amber-500" />
                              <span>Member</span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* Stats Pills */}
                      <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                        <span className="px-2.5 py-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 font-bold text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1 overflow-hidden" title="Subscribers" aria-label="Subscribers">
                          <Users className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
                          <span>
                              {formatCount(channel.subscribersCount || channel.subscribers || 0)}
                          </span>
                        </span>
                        <span className="px-2.5 py-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1">
                          <Film className="w-3 h-3 text-zinc-400" />
                          <span>{channel.videosCount || 0} videos</span>
                        </span>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* List Presentation */
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden shadow-xs">
            {filteredChannelsList.map((channel) => {
              const isSubscribed = Boolean(channel.isSubscribed);
              const isJoined = Boolean(channel.isJoined);
              const notifPref = channel.notificationPreference || 'personalized';

              return (
                <div
                  key={channel.id}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors group"
                >
                  {/* Left: Identity */}
                  <div 
                    onClick={() => {
                      onSelectChannel?.(channel.id);
                      
                    }}
                    className="flex items-start sm:items-center gap-3.5 cursor-pointer flex-1 min-w-0"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 w-full">
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                          <h4 className="font-extrabold text-base tracking-tight truncate hover:underline flex items-baseline gap-1" style={{ color: '#00008B' }}>
                            <span>{channel.name}</span>
                            {channel.locationInfo?.state && (
                              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 no-underline">
                                {channel.locationInfo.state}
                              </span>
                            )}
                          </h4>
                          {channel.isVerified && (
                            <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                          )}
                          {isJoined && (
                            <span className="px-2 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-bold">
                              Member
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isJoined ? (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSaveJoinedChannel();
                                }}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 border shrink-0 cursor-pointer shadow-xs ${
                                  channelSaveSuccess
                                    ? 'bg-emerald-600 text-white border-emerald-700'
                                    : 'bg-amber-500 hover:bg-amber-600 text-white dark:bg-amber-500 dark:text-zinc-950 border-amber-600 dark:border-amber-400'
                                }`}
                                title={channelSaveSuccess ? "Applied! ✓" : "Apply this channel"}
                              >
                                {channelSaveSuccess ? <Check className="w-3 h-3" /> : <Save className="w-3 h-3" />}
                                <span>{channelSaveSuccess ? 'Applied' : 'Apply'}</span>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleLeaveCurrentJoinedChannel(channel);
                                }}
                                className="px-2 py-1 rounded-lg text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 border border-red-200 dark:border-red-900/60 transition-colors shrink-0 cursor-pointer"
                                title="Leave this channel"
                              >
                                Leave
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleJoinChannel(channel);
                              }}
                              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-xs transition-all flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95"
                              title={`Join ${channel.name} channel`}
                            >
                              <span>Join</span>
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectChannel?.(channel.id);
                            }}
                            className="px-2 py-1 rounded-lg text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 shrink-0 cursor-pointer"
                            title="Visit Channel"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Visit</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 font-medium truncate">
                        <span className="inline-flex items-center gap-1" title="Subscribers" aria-label="Subscribers">
                          <Users className="w-3.5 h-3.5 shrink-0" />
                          <span>{formatCount(channel.subscribersCount || channel.subscribers || 0)}</span>
                        </span>
                        <span>•</span>
                        <span>{channel.videosCount || 0} videos</span>
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

        {/* Floating Toast Notification */}
        {channelsToastMessage && (
          <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 bg-zinc-900 text-white rounded-2xl shadow-2xl border border-zinc-700 flex items-center gap-2.5 animate-in slide-in-from-bottom-5 duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-sm font-semibold">{channelsToastMessage}</span>
          </div>
        )}
      </div>
    </div>
        )}

        {/* TAB 8: Billing & Ads */}
        {activeTab === 'billing' && (
          <div className="animate-in fade-in duration-200 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
                  <span>Billing & Ads</span>
                </h2>
                <p className="text-sm sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">Manage Sponsored Ad campaigns, channel banners, and payment methods.</p>
              </div>
              <span className="text-sm font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 self-start sm:self-auto">
                Currency: ₹ INR (India)
              </span>
            </div>

            {/* Sub-Navigation Tabs */}
            <div className="flex items-center gap-1.5 p-1.5 bg-zinc-100 dark:bg-zinc-850 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setProSubSection("all")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  proSubSection === "all"
                    ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs font-black"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>All Sections</span>
              </button>
              <button
                type="button"
                onClick={() => setProSubSection("billing")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  proSubSection === "billing"
                    ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs font-black"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
                <span>Payment Methods</span>
              </button>
              <button
                type="button"
                onClick={() => setProSubSection("ads")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  proSubSection === "ads"
                    ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs font-black"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                <Megaphone className="w-3.5 h-3.5 text-amber-500" />
                <span>Sponsored Ads</span>
              </button>
              <button
                type="button"
                onClick={() => setProSubSection("banners")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  proSubSection === "banners"
                    ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs font-black"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
                <span>Add Banners</span>
              </button>
              <button
                type="button"
                onClick={() => setProSubSection("sample-images")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  proSubSection === "sample-images"
                    ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs font-black"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 text-blue-500" />
                <span>Sample Image Postings</span>
              </button>
            </div>

            {/* Payment Methods Section */}
            {(proSubSection === "all" || proSubSection === "billing") && (
              <div className="space-y-4">

            {/* Payment methods */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">Payment Methods (India)</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950/50 rounded-xl border border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-7 bg-emerald-700 text-white rounded-md flex items-center justify-center font-extrabold text-xs tracking-tight">
                      UPI
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-zinc-900 dark:text-white">{(userEmail || 'gvksign@gmail.com').split('@')[0]}@okaxis</div>
                      <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Primary UPI AutoPay</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded">
                    Active
                  </span>
                </div>

                <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950/50 rounded-xl border border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-7 bg-blue-900 text-white rounded-md flex items-center justify-center font-bold text-xs">
                      RuPay
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-zinc-900 dark:text-white">RuPay Platinum •••• 8821</div>
                      <div className="text-xs text-zinc-500">Expires 11/29</div>
                    </div>
                  </div>
                  <button className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">Edit</button>
                </div>
              </div>
            </div>

              </div>
            )}

            {/* Simplified Sponsored Ad Settings Section */}
            {(proSubSection === "all" || proSubSection === "ads") && (
              <div className="pt-6 border-t border-zinc-200/80 dark:border-zinc-800 space-y-5" id="proversion-sponsored-ad-settings">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <Megaphone className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <span>Sponsored Ad Settings</span>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500 text-black uppercase">
                          Simplified Controls
                        </span>
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Configure sponsor banner rules, category preferences, and placement visibility across the app.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      resetAdCooldown();
                      localStorage.setItem('videx_sponsored_ads_enabled', 'true');
                      setSponsoredAdsEnabled(true);
                      window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: '✓ Sponsored ads reset and re-enabled across player & sidebar' }));
                    }}
                    className="px-3.5 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold rounded-xl transition-all border border-zinc-200 dark:border-zinc-700 flex items-center gap-1.5 cursor-pointer shadow-2xs self-start sm:self-auto"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
                    <span>Reset Sponsor Ads</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Master Toggle Card */}
                  <div className="p-4 bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                          Display Sponsored Ads
                        </h4>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          Show verified broadcast sponsor cards on sidebar and video player overlays.
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={sponsoredAdsEnabled}
                          onChange={(e) => {
                            const next = e.target.checked;
                            setSponsoredAdsEnabled(next);
                            localStorage.setItem('videx_sponsored_ads_enabled', String(next));
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-amber-500"></div>
                      </label>
                    </div>

                    {/* Target Category */}
                    <div className="pt-2 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-600 dark:text-zinc-400">Target Sponsor Category:</span>
                      <select
                        value={sponsoredAdCategory}
                        onChange={(e) => setSponsoredAdCategory(e.target.value)}
                        className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg font-bold text-zinc-900 dark:text-white outline-none cursor-pointer"
                      >
                        <option value="all">🌟 All Categories</option>
                        <option value="Real Estate & Luxury">🏢 Real Estate & Luxury</option>
                        <option value="SaaS & Cloud Software">☁️ SaaS & Cloud Software</option>
                        <option value="Solar Energy & Cleantech">☀️ Solar & Cleantech</option>
                        <option value="AI & Machine Learning">🤖 AI & Tech</option>
                      </select>
                    </div>
                  </div>

                  {/* Auto-Rotation & Placement Rules */}
                  <div className="p-4 bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
                        <Timer className="w-4 h-4 text-amber-500" />
                        Sponsor Rotation Timer:
                      </span>
                      <div className="flex items-center gap-1">
                        {[10, 15, 30].map((secs) => (
                          <button
                            key={secs}
                            type="button"
                            onClick={() => setSponsoredAdRotationSecs(secs)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              sponsoredAdRotationSecs === secs
                                ? 'bg-amber-500 text-zinc-950 shadow-xs'
                                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400'
                            }`}
                          >
                            {secs}s
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-zinc-100 dark:border-zinc-900 space-y-1.5">
                      <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 block">Active Placements:</span>
                      <div className="flex items-center gap-3 text-xs flex-wrap">
                        <label className="flex items-center gap-1.5 cursor-pointer font-bold text-zinc-800 dark:text-zinc-200">
                          <input
                            type="checkbox"
                            checked={sponsoredPlacements.sidebar}
                            onChange={(e) => setSponsoredPlacements({ ...sponsoredPlacements, sidebar: e.target.checked })}
                            className="rounded text-amber-500 focus:ring-amber-500"
                          />
                          <span>Top-Right Sidebar</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer font-bold text-zinc-800 dark:text-zinc-200">
                          <input
                            type="checkbox"
                            checked={sponsoredPlacements.overlay}
                            onChange={(e) => setSponsoredPlacements({ ...sponsoredPlacements, overlay: e.target.checked })}
                            className="rounded text-amber-500 focus:ring-amber-500"
                          />
                          <span>Player Overlay</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer font-bold text-zinc-800 dark:text-zinc-200">
                          <input
                            type="checkbox"
                            checked={sponsoredPlacements.miniWatch}
                            onChange={(e) => setSponsoredPlacements({ ...sponsoredPlacements, miniWatch: e.target.checked })}
                            className="rounded text-amber-500 focus:ring-amber-500"
                          />
                          <span>PiP Mini Player</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Sample Image Postings Gallery Section */}
            {(proSubSection === "all" || proSubSection === "sample-images") && (
              <div className="pt-6 border-t border-zinc-200/80 dark:border-zinc-800 space-y-5" id="settings-sample-image-postings">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <span>Sample Image Postings Gallery</span>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-500 text-white uppercase">
                          Visual Showcase
                        </span>
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Interactive sample image postings across sponsor banners, channel backgrounds, breaking news photos & vertical story cards.
                      </p>
                    </div>
                  </div>

                  {/* Category Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar self-start sm:self-auto flex-wrap">
                    {['all', 'Sponsored Ad', 'Channel Banner', 'Editorial News', 'Short Story'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSampleImagesCategory(cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                          sampleImagesCategory === cat
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        {cat === 'all' ? 'All Sample Images' : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sample Image Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {SAMPLE_IMAGE_POSTINGS.filter(img => sampleImagesCategory === 'all' || img.type === sampleImagesCategory).map((post) => (
                    <div
                      key={post.id}
                      className="bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-blue-500/50 transition-all flex flex-col justify-between group"
                    >
                      <div className="relative aspect-video w-full bg-zinc-900 overflow-hidden cursor-pointer" onClick={() => setSampleImageLightboxUrl(post.url)}>
                        <img
                          src={post.url}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90 group-hover:opacity-100 transition-opacity" />
                        
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-blue-600 text-white shadow-xs">
                            {post.category}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-black/70 text-zinc-200 backdrop-blur-xs border border-white/10">
                            {post.aspectRatio}
                          </span>
                        </div>

                        <div className="absolute bottom-2.5 left-2.5 right-2.5">
                          <h4 className="font-bold text-sm text-white drop-shadow-md truncate group-hover:text-blue-300 transition-colors">
                            {post.title}
                          </h4>
                          <p className="text-[11px] text-zinc-300 drop-shadow-sm truncate mt-0.5">
                            {post.description}
                          </p>
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="p-3 bg-zinc-50 dark:bg-zinc-900/80 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-[11px] text-zinc-500 font-semibold">{post.dimensions}</span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(post.url);
                              window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: '✓ Sample image link copied to clipboard!' }));
                            }}
                            className="p-1.5 rounded-lg bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
                            title="Copy image link"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectLiveBannerUrl(post.url)}
                            className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] transition-colors cursor-pointer shadow-2xs"
                            title="Use as Live Channel Banner"
                          >
                            Set Banner
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add Banners */}
            {(proSubSection === "all" || proSubSection === "banners") && (
              <div className="pt-6 border-t border-zinc-200/80 dark:border-zinc-800 space-y-6 w-full max-w-full min-w-0" id="proversion-add-banners">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">Add Banners & Themes</h3>
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">Configure channel artwork, upload custom graphics, and govern 1-minute rotating district themes</p>
                    </div>
                  </div>
                </div>

                <div className="w-full max-w-full min-w-0">
                  <div className="space-y-6 animate-in fade-in duration-200 w-full max-w-full min-w-0">
            {/* 1. Header & Channel Selector Banner */}
            <div className="bg-gradient-to-r from-blue-600/10 via-amber-500/10 to-indigo-600/10 dark:from-blue-950/40 dark:via-amber-950/30 dark:to-indigo-950/40 border border-blue-200/80 dark:border-blue-900/50 rounded-3xl p-4 sm:p-6 lg:p-7 shadow-xs w-full max-w-full min-w-0">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap mb-1">
                    <div className="p-2 rounded-xl bg-blue-600 text-white shadow-xs">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
                      Manage / Add Channel Banners
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      1-Min Rotation Active
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      {settingsActivatedBanners.length}/50 Activated
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                      Admin Governed
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
                    Configure your channel header background artwork, upload custom graphics, activate banners for the 1-minute serial rotation queue, and customize sizing across all screens.
                  </p>
                </div>

                {/* Channel Selector & View Public Page */}
                <div className="flex items-center gap-2.5 flex-wrap bg-white/80 dark:bg-zinc-900/90 p-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
                  <div className="flex items-center gap-2 px-2">
                    <Tv className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300">Target Channel:</span>
                  </div>
                  <select
                    value={manageBannerChannelId}
                    onChange={(e) => setManageBannerChannelId(e.target.value)}
                    className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-900 dark:text-white outline-none cursor-pointer max-w-[220px]"
                  >
                    {channels?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.id === activeJoinedChannel?.id ? '★ (Home)' : ''}
                      </option>
                    ))}
                  </select>

                  {targetBannerChannel && onSelectChannel && (
                    <button
                      type="button"
                      onClick={() => onSelectChannel(targetBannerChannel.id)}
                      className="px-3 py-1.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-90 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      title="Navigate to public channel page"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View Page</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Admin Master Control Bar for Administrators */}
            {isAdmin && (
              <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-blue-950 via-zinc-900 to-indigo-950 border border-blue-800/60 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="p-2.5 rounded-2xl bg-blue-600/30 text-blue-400 border border-blue-500/40 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-black uppercase tracking-wider text-blue-300">
                        Station Admin Master Control
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          isAdminBannerControlEnabled
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-red-500/20 text-red-300 border border-red-500/40'
                        }`}
                      >
                        {isAdminBannerControlEnabled ? 'USER ACCESS: ENABLED' : 'USER ACCESS: RESTRICTED'}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 mt-0.5">
                      Toggle whether creators and users can customize banners in User Settings, or manage promotional banners in the Admin Console.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 self-end md:self-auto shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleToggleAdminBannerAccess(!isAdminBannerControlEnabled)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-md ${
                      isAdminBannerControlEnabled
                        ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                    }`}
                  >
                    <span>{isAdminBannerControlEnabled ? 'Restrict User Access' : 'Enable User Access'}</span>
                  </button>

                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('admin-console')}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <span>Admin Banner Console</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Non-Admin Restriction Notice (When Restricted by Admin) */}
            {!isAdminBannerControlEnabled && !isAdmin && (
              <div className="p-5 sm:p-6 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 flex items-start gap-4">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-black text-sm">
                    Channel Banner Customization Governed by Platform Administration
                  </h4>
                  <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    Custom channel banner uploading and queue modifications are currently governed centrally by station administration. Verified 1-minute rotating district themes continue to broadcast automatically on your channel page.
                  </p>
                </div>
              </div>
            )}

            {/* 2. Top Action Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 w-full min-w-0">
              {/* Card 1: Upload & Add Custom Banners */}
              <div className="bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-5 space-y-4 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Upload className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Add New Banner Artwork</h3>
                    </div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Max 5MB • 16:9</span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-3">
                    Upload image from device or paste an online image link to set as live & add to rotation queue.
                  </p>

                  {/* Add via URL Input */}
                  <div className="flex items-center gap-2 mb-3">
                    <input
                      type="url"
                      placeholder="Paste image link (https://...)"
                      value={bannerCustomUrlInput}
                      onChange={(e) => setBannerCustomUrlInput(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomBannerUrl}
                      disabled={!bannerCustomUrlInput.trim()}
                      className="px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shrink-0"
                    >
                      Add & Set
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between gap-2">
                  <label className="flex-1 py-2 px-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs">
                    <Upload className="w-4 h-4" />
                    <span>Upload Image from Device</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleChannelBannerUpload} />
                  </label>
                  <button
                    type="button"
                    onClick={handleResetSettingsBannersToDefault}
                    className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    title="Reset to 10 default curated themes"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Card 2: 1-Minute Auto-Rotation & Timer Engine */}
              <div className="bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-5 space-y-4 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Timer className={`w-4 h-4 ${channelBannerAutoRotate ? 'text-amber-500 animate-pulse' : 'text-zinc-400'}`} />
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-white">1-Minute Serial Rotation</h3>
                    </div>
                    {channelBannerAutoRotate && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        Next: {Math.floor(bannerRotationCountdown / 60).toString().padStart(2, '0')}:{(bannerRotationCountdown % 60).toString().padStart(2, '0')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-3">
                    Each activated banner displays for 1 minute on the wall-clock minute slot (e.g. 2:32 PM, 2:33 PM). It always resumes where it started and loops continuously.
                  </p>
                </div>

                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRotateNowInSettings}
                      className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
                      title="Instantly rotate to next banner in serial queue"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-blue-500" />
                      <span>Rotate Next Now</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-zinc-500">
                      {channelBannerAutoRotate ? 'Active' : 'Paused'}
                    </span>
                    <button
                      onClick={handleToggleAutoRotate}
                      className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                        channelBannerAutoRotate ? 'bg-amber-500' : 'bg-zinc-300 dark:bg-zinc-700'
                      }`}
                      role="switch"
                      aria-checked={channelBannerAutoRotate}
                      title="Toggle 1-minute banner auto-rotation"
                    >
                      <span
                        className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform shadow-xs ${
                          channelBannerAutoRotate ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Card 3: Display Fit, Height & Opacity Styles */}
              <div className="bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-5 space-y-3.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Display Sizing & Styles</h3>
                  </div>
                </div>

                {/* Fit Mode */}
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-500 font-medium">Fit Mode:</span>
                  <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
                    {(['cover', 'contain', 'fill'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => handleSettingsBannerFitChange(mode)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold capitalize transition-all cursor-pointer ${
                          settingsBannerFitMode === mode
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Height Mode */}
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-500 font-medium">Height Size:</span>
                  <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-x-auto no-scrollbar">
                    {[
                      { id: 'compact', label: 'Compact' },
                      { id: 'standard', label: 'Standard' },
                      { id: 'fit-screen', label: 'Fit Screen' },
                      { id: 'cinematic', label: 'Cinematic' },
                      { id: 'tall', label: 'Tall' },
                      { id: 'fullscreen', label: 'Full' },
                    ].map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => handleSettingsBannerHeightChange(h.id)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold capitalize transition-all cursor-pointer ${
                          settingsBannerHeightMode === h.id
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Opacity Slider */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-zinc-500 font-medium">Opacity: {settingsBannerOpacity}%</span>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={settingsBannerOpacity}
                    onChange={(e) => handleSettingsBannerOpacityChange(parseInt(e.target.value, 10))}
                    className="w-32 accent-blue-600 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* 3. Live Interactive Banner Preview */}
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl overflow-hidden shadow-xs">
              <div className="p-4 sm:px-6 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Live Channel Banner Preview
                  </span>
                  <span className="text-xs text-zinc-400">•</span>
                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                    {targetBannerChannel?.name || 'Channel Banner'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-zinc-200/70 dark:bg-zinc-800 p-0.5 rounded-xl border border-zinc-300/60 dark:border-zinc-700">
                    <button
                      type="button"
                      onClick={() => setSettingsPreviewMode('desktop')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        settingsPreviewMode === 'desktop'
                          ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-2xs'
                          : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettingsPreviewMode('tablet')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        settingsPreviewMode === 'tablet'
                          ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-2xs'
                          : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      Tablet
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettingsPreviewMode('mobile')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        settingsPreviewMode === 'mobile'
                          ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-2xs'
                          : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      Mobile
                    </button>
                  </div>
                </div>
              </div>

              {/* Banner Visual Canvas */}
              <div className="p-3 sm:p-6 flex justify-center bg-zinc-100 dark:bg-zinc-900/40 w-full overflow-hidden">
                <div
                  className={`relative overflow-hidden rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-zinc-950 transition-all duration-300 shadow-sm w-full max-w-full ${
                    settingsPreviewMode === 'mobile'
                      ? 'max-w-[360px] h-36 sm:h-40'
                      : settingsPreviewMode === 'tablet'
                      ? 'max-w-[720px] h-48 sm:h-52'
                      : settingsBannerHeightMode === 'compact'
                      ? 'h-36 sm:h-44 md:h-48'
                      : settingsBannerHeightMode === 'cinematic'
                      ? 'h-52 sm:h-64 md:h-80'
                      : settingsBannerHeightMode === 'tall'
                      ? 'h-60 sm:h-72 md:h-96'
                      : settingsBannerHeightMode === 'fullscreen'
                      ? 'h-72 sm:h-96 md:h-[480px]'
                      : settingsBannerHeightMode === 'fit-screen'
                      ? 'aspect-[16/9] sm:aspect-[21/9] max-h-[55vh]'
                      : 'h-44 sm:h-56 md:h-64 lg:h-72'
                  }`}
                >
                  <img
                    src={CHANNEL_100_BANNERS[currentBannerIdx]?.url || settingsActivatedBanners[0] || CHANNEL_100_BANNERS[0].url}
                    alt="Current Channel Banner"
                    style={{ opacity: settingsBannerOpacity / 100 }}
                    className={`w-full h-full object-${settingsBannerFitMode} transition-all duration-300 select-none`}
                    referrerPolicy="no-referrer"
                  />

                  {/* Channel Overlay Simulation */}
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-between text-white select-none">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-white/80 bg-blue-600 flex items-center justify-center font-bold text-sm sm:text-base text-white shadow-md">
                        {(targetBannerChannel?.name || 'V').charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-sm sm:text-base flex items-center gap-1.5 drop-shadow-sm">
                          <span>{targetBannerChannel?.name || 'Channel'}</span>
                          <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                        </div>
                        <div className="text-xs text-white/80">
                          <span className="inline-flex items-center gap-1" title="Subscribers" aria-label="Subscribers">
                            <Users className="w-3 h-3 shrink-0" />
                            <span>{targetBannerChannel?.subscribers || '100K'}</span>
                          </span> • 1-Min Rotation
                        </div>
                      </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-black/60 text-amber-300 border border-amber-400/30">
                        {Math.floor(bannerRotationCountdown / 60).toString().padStart(2, '0')}:{(bannerRotationCountdown % 60).toString().padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Activated Banners Rotation Queue Section */}
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl p-4 sm:p-6 lg:p-7 space-y-4 shadow-xs w-full max-w-full min-w-0 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span>Active 1-Minute Rotation Queue ({settingsActivatedBanners.length} Banners)</span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    These banners play in strict serial sequence for 1 minute each, resuming from the current minute slot.
                  </p>
                </div>
              </div>

              {/* Horizontal Scroll Queue Cards */}
              <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar pb-2 pt-1 w-full max-w-full">
                {settingsActivatedBanners.map((url, idx) => {
                  const now = Date.now();
                  const currentSlot = Math.floor(now / 60000) % settingsActivatedBanners.length;
                  const isLive = idx === currentSlot;
                  const offsetMinutes = (idx - currentSlot + settingsActivatedBanners.length) % settingsActivatedBanners.length;
                  const scheduledDate = new Date(now + offsetMinutes * 60000);
                  const scheduledTimeStr = scheduledDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });

                  return (
                    <div
                      key={`${url}-${idx}`}
                      className={`relative flex-shrink-0 w-36 sm:w-44 rounded-xl overflow-hidden border-2 transition-all duration-300 group ${
                        isLive
                          ? 'border-blue-600 ring-4 ring-blue-500/20 shadow-lg shadow-blue-500/10'
                          : 'border-zinc-200 dark:border-zinc-800 opacity-80 hover:opacity-100 hover:border-amber-400'
                      }`}
                    >
                      <div className="h-20 sm:h-24 w-full relative bg-zinc-950">
                        <img src={url} alt={`Queue #${idx + 1}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-between p-2">
                          <div className="flex items-center justify-between">
                            <span className="bg-black/70 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md">
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleToggleActivateBannerUrl(url)}
                              className="w-5 h-5 rounded-full bg-red-600/80 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer transition-colors"
                              title="Remove banner from rotation queue"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-[10px] font-bold text-white drop-shadow-md">
                            {isLive ? `Live Now (${scheduledTimeStr})` : `In ${offsetMinutes}m (${scheduledTimeStr})`}
                          </span>
                        </div>
                      </div>

                      <div className="p-1.5 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => handleSelectLiveBannerUrl(url)}
                          className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Set as Live
                        </button>
                        <span className="text-[10px] text-zinc-500 font-semibold">{scheduledTimeStr}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. 100 Curated HD Themes Directory & Activation Cards */}
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl p-4 sm:p-6 lg:p-7 space-y-5 shadow-xs w-full max-w-full min-w-0 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <Grid className="w-5 h-5 text-amber-500" />
                    <span>Curated 100 HD Themes Directory</span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Browse the 100 studio backgrounds. Click <strong>Activate</strong> to add to the 1-minute rotation queue, or <strong>Set Live</strong>.
                  </p>
                </div>

                {/* Search */}
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by title or category..."
                    value={bannerSearchText}
                    onChange={(e) => setBannerSearchText(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                  {bannerSearchText && (
                    <button
                      type="button"
                      onClick={() => setBannerSearchText('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs font-semibold w-full max-w-full">
                {['All', 'Tech & Cyber', 'Space & Cosmos', 'Nature & Earth', 'Urban & Architecture', 'Abstract & Gradient', 'Gaming & Neon', 'Newsroom & Studio', 'Minimalist & Dark'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setBannerCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                      bannerCategoryFilter === cat
                        ? 'bg-amber-500 text-zinc-950 font-bold shadow-xs'
                        : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Banners Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5 sm:gap-4 pt-2 w-full min-w-0">
                {CHANNEL_100_BANNERS.filter((b) => {
                  const matchCat = bannerCategoryFilter === 'All' || b.category === bannerCategoryFilter;
                  const q = bannerSearchText.toLowerCase().trim();
                  const matchQuery =
                    !q ||
                    b.title.toLowerCase().includes(q) ||
                    b.category.toLowerCase().includes(q) ||
                    b.id.toString() === q.replace('#', '');
                  return matchCat && matchQuery;
                }).map((b) => {
                  const isActivated = settingsActivatedBanners.includes(b.url);
                  const isLive = CHANNEL_100_BANNERS[currentBannerIdx]?.id === b.id || settingsActivatedBanners[0] === b.url;

                  return (
                    <div
                      key={b.id}
                      className={`group relative rounded-2xl overflow-hidden border-2 transition-all hover:scale-[1.01] shadow-xs flex flex-col bg-zinc-950 ${
                        isActivated
                          ? 'border-emerald-500 shadow-emerald-500/10'
                          : 'border-zinc-200 dark:border-zinc-800/80 hover:border-amber-400'
                      }`}
                    >
                      <div className="relative h-28 w-full overflow-hidden">
                        <img
                          src={b.url}
                          alt={b.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/70 backdrop-blur-xs text-amber-300 border border-white/10">
                          #{b.id} {b.category}
                        </span>

                        <div className="absolute top-2 right-2">
                          {isActivated && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white flex items-center gap-1 shadow-md">
                              <CheckCircle2 className="w-3 h-3" />
                              Activated (1m)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-3 bg-zinc-900 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white truncate group-hover:text-amber-400 transition-colors">
                          {b.title}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleActivateBannerUrl(b.url)}
                            className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              isActivated
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700'
                            }`}
                          >
                            {isActivated ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectLiveBannerUrl(b.url)}
                            className="px-2 py-1 bg-white/10 hover:bg-white text-white hover:text-zinc-950 rounded-lg text-xs font-bold transition-all cursor-pointer"
                          >
                            Set Live
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
                </div>
              </div>
            )}
          </div>
        )}




        {/* Global Floating Save Bottom Bar - Sleek & Compact */}
        <div className="absolute -bottom-4 left-0 right-0 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-800/80 p-3.5 sm:px-6 flex items-center justify-between rounded-2xl shadow-lg z-10">
          <div>
            {saved ? (
              <span className="text-[14.4px] font-bold text-green-600 dark:text-green-400 flex items-center gap-1.5 animate-in slide-in-from-bottom-1 duration-150">
                <CheckCircle className="w-4 h-4" /> Changes saved successfully!
              </span>
            ) : (
              <span className="text-[13.2px] text-zinc-400 font-medium">Unsaved changes will apply on save</span>
            )}
          </div>
          <button 
            onClick={handleSave}
            className="px-4.5 py-1.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-[14.4px] rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-100 active:scale-95 transition-all shadow-xs flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </div>

      </div>

      {/* Email OTP Security Verification Account Deletion Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 max-w-md w-full rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-red-100 dark:bg-red-950/70 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 rounded-2xl flex items-center justify-center shadow-xs">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white leading-tight">
                    {deleteOtpStep === 'confirm' && 'Delete Account Request'}
                    {deleteOtpStep === 'otp_sent' && 'Verify Email OTP Code'}
                    {deleteOtpStep === 'verifying' && 'Deleting Account...'}
                    {deleteOtpStep === 'success' && 'Account Deleted'}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Security Verification & Identity Check
                  </p>
                </div>
              </div>
              {deleteOtpStep !== 'verifying' && deleteOtpStep !== 'success' && (
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* STEP 1: Confirm & Send OTP */}
            {deleteOtpStep === 'confirm' && (
              <div className="space-y-4 pt-1">
                <div className="p-3.5 bg-red-50/70 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/40 rounded-2xl text-xs text-red-800 dark:text-red-300 leading-relaxed space-y-1.5">
                  <p className="font-bold flex items-center gap-1.5 text-red-900 dark:text-red-200">
                    <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" /> Permanent Data Destruction
                  </p>
                  <p>
                    Deleting your account will permanently wipe your broadcast channel, published videos, custom playlists, subscriptions, and profile preferences. This action cannot be reversed.
                  </p>
                </div>

                <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 rounded-2xl">
                  <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-blue-500" />
                    Target Verification Email
                  </div>
                  <div className="text-sm font-bold text-zinc-900 dark:text-white flex items-center justify-between">
                    <span className="truncate">{userEmail || currentUser?.email || 'gvksign@gmail.com'}</span>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300/40">
                      Verified
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-2">
                    A 6-digit One-Time Passcode (OTP) will be dispatched to this email to authenticate your request.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowDeleteModal(false)}
                    className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 font-bold text-xs text-zinc-700 dark:text-zinc-300 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSendDeleteOtp}
                    className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md shadow-red-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Send OTP to Email</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Enter & Verify OTP */}
            {deleteOtpStep === 'otp_sent' && (
              <div className="space-y-4 pt-1">
                {/* Simulated Email Delivery Banner */}
                <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-900/60 rounded-2xl shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <div>
                        <p className="text-[11px] font-bold text-blue-950 dark:text-blue-200">
                          Email Dispatched to {userEmail || currentUser?.email || 'your email'}
                        </p>
                        <p className="text-[11px] text-blue-700 dark:text-blue-300">
                          Security OTP Code: <span className="font-mono font-black text-sm tracking-widest text-blue-900 dark:text-white bg-white/80 dark:bg-zinc-800 px-2 py-0.5 rounded border border-blue-300 dark:border-blue-700">{generatedOtp}</span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setInputOtp(generatedOtp);
                        setOtpCopied(true);
                        setTimeout(() => setOtpCopied(false), 2000);
                      }}
                      className="text-[11px] font-bold px-2 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors shrink-0 shadow-xs cursor-pointer flex items-center gap-1"
                      title="Auto-fill OTP"
                    >
                      {otpCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{otpCopied ? 'Filled' : 'Auto Fill'}</span>
                    </button>
                  </div>
                </div>

                {/* OTP Input Form */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
                    <span>Enter 6-Digit Email OTP</span>
                    <span className="text-[11px] font-normal text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-500" />
                      Valid for 5 mins
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={6}
                      value={inputOtp}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setInputOtp(val);
                        if (deleteOtpError) setDeleteOtpError(null);
                      }}
                      placeholder="• • • • • •"
                      className="w-full text-center text-2xl font-mono font-black tracking-[0.4em] py-3 bg-zinc-50 dark:bg-zinc-800/90 border-2 border-zinc-300 dark:border-zinc-700 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 rounded-2xl text-zinc-900 dark:text-white outline-none transition-all shadow-inner"
                      autoFocus
                    />
                  </div>
                </div>

                {/* Error Banner */}
                {deleteOtpError && (
                  <div className="p-2.5 bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold rounded-xl flex items-center gap-2 animate-in shake duration-200">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{deleteOtpError}</span>
                  </div>
                )}

                {/* Resend OTP Row */}
                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 px-1">
                  <span>Didn't receive code?</span>
                  <button
                    type="button"
                    disabled={otpCooldown > 0}
                    onClick={handleSendDeleteOtp}
                    className="font-bold text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    <span>Resend Code</span>
                    {otpCooldown > 0 && <span>({otpCooldown}s)</span>}
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteOtpStep('confirm');
                      setDeleteOtpError(null);
                    }}
                    className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 font-bold text-xs text-zinc-700 dark:text-zinc-300 rounded-xl transition-colors cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={inputOtp.length !== 6}
                    onClick={handleVerifyOtpAndDeleteAccount}
                    className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-md shadow-red-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Verify & Delete</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Verifying */}
            {deleteOtpStep === 'verifying' && (
              <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-12 h-12 border-3 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="font-bold text-sm text-zinc-900 dark:text-white">Verifying Code & Wiping Account...</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Purging studio videos, playlists, history, and credentials...
                </p>
              </div>
            )}

            {/* STEP 4: Success */}
            {deleteOtpStep === 'success' && (
              <div className="py-6 flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="font-bold text-base text-zinc-900 dark:text-white">Account Successfully Deleted</h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs">
                  All your channel data has been removed. You are now being signed out.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Upload & Ad Preview Modal */}
      {isAdUploadModalOpen && (
        <div className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-md flex items-center justify-center p-2 sm:p-5 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-4xl xl:max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header with Mode Switcher */}
            <div className="px-5 sm:px-6 py-3.5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-50/70 dark:bg-zinc-900/70 gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
                  {adModalMode === 'preview' ? <Tv className="w-4.5 h-4.5" /> : <Upload className="w-4.5 h-4.5" />}
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    {adModalMode === 'preview' ? 'Player Ad Preview Mode' : (adUploadId ? 'Edit Advertisement' : 'Upload Advertisement')}
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300">
                      {adModalMode === 'preview' ? 'Live Simulation' : 'Campaign Setup'}
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {adModalMode === 'preview' 
                      ? 'Experience how viewers will see and interact with this ad before publishing' 
                      : 'Configure media, advertiser branding, call-to-action, and schedule'}
                  </p>
                </div>
              </div>

              {/* Mode Toggle Tabs */}
              <div className="flex items-center gap-2">
                <div className="bg-zinc-200/80 dark:bg-zinc-800 p-1 rounded-xl flex items-center text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setAdModalMode('form')}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      adModalMode === 'form'
                        ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalPreviewTimeLeft(adUploadDuration);
                      setModalPreviewPlaying(true);
                      setAdModalMode('preview');
                    }}
                    className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                      adModalMode === 'preview'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Ad Preview</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsAdUploadModalOpen(false);
                    setAdUploadError('');
                    setAdModalMode('form');
                  }}
                  className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* PREVIEW MODE CONTENT */}
            {adModalMode === 'preview' ? (
              <div className="p-4 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1 bg-zinc-950/20">
                {/* Simulation Control Toolbar */}
                <div className="flex items-center justify-between gap-3 bg-zinc-100 dark:bg-zinc-800/80 p-2.5 rounded-2xl text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setModalPreviewPlaying(!modalPreviewPlaying)}
                      className="px-2.5 py-1.5 bg-white dark:bg-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-600 rounded-lg text-zinc-800 dark:text-zinc-200 shadow-2xs flex items-center gap-1.5 cursor-pointer"
                    >
                      {modalPreviewPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                      <span>{modalPreviewPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setModalPreviewTimeLeft(adUploadDuration);
                        setModalPreviewPlaying(true);
                      }}
                      className="px-2.5 py-1.5 bg-white dark:bg-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-600 rounded-lg text-zinc-800 dark:text-zinc-200 shadow-2xs flex items-center gap-1.5 cursor-pointer"
                      title="Restart Ad playback simulation"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restart</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setModalPreviewMuted(!modalPreviewMuted)}
                      className="p-1.5 bg-white dark:bg-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-600 rounded-lg text-zinc-800 dark:text-zinc-200 shadow-2xs cursor-pointer"
                      title={modalPreviewMuted ? 'Unmute Audio' : 'Mute Audio'}
                    >
                      {modalPreviewMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {/* Device Format Switcher */}
                  <div className="flex items-center gap-1 bg-zinc-200/60 dark:bg-zinc-900/60 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setModalPreviewDevice('desktop')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        modalPreviewDevice === 'desktop'
                          ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-2xs'
                          : 'text-zinc-500'
                      }`}
                    >
                      16:9 Cinema Player
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalPreviewDevice('mobile')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        modalPreviewDevice === 'mobile'
                          ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-2xs'
                          : 'text-zinc-500'
                      }`}
                    >
                      9:16 Ratio
                    </button>
                  </div>
                </div>

                {/* Simulated Video Player Stage */}
                <div className={`mx-auto transition-all ${modalPreviewDevice === 'mobile' ? 'max-w-md' : 'w-full'}`}>
                  <div className={`relative ${modalPreviewDevice === 'mobile' ? 'aspect-[9/16]' : 'aspect-video'} w-full bg-black rounded-2xl overflow-hidden shadow-2xl border border-zinc-700/60 group select-none`}>
                    {/* Media layer */}
                    {(adUploadMediaUrl.trim() || adUploadFilePreview) ? (
                      <video
                        src={adUploadMediaUrl.trim() || adUploadFilePreview || ''}
                        autoPlay={modalPreviewPlaying}
                        muted={modalPreviewMuted}
                        loop
                        playsInline
                        className={`w-full h-full ${adUploadAspectRatio === '9:16' ? 'object-contain' : 'object-cover'}`}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-zinc-400 p-6 text-center">
                        <ImageIcon className="w-10 h-10 mb-2 opacity-50" />
                        <p className="text-sm font-semibold">No media selected yet</p>
                        <p className="text-xs text-zinc-500 mt-1">Switch to the "Edit" tab to select a Video file</p>
                      </div>
                    )}

                    {/* Top Left Videx Ads Badge */}
                    <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-lg text-white font-bold text-xs flex items-center gap-1.5 border border-white/10 shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                      <span>{adUploadCategory || 'Real Estate'}</span>
                    </div>

                    {/* Top Right Countdown Timer Badge */}
                    <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-full text-white font-black text-xs flex items-center gap-1.5 border border-amber-500/40 shadow-xl">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
                      <span className="text-amber-300">Ad · {modalPreviewTimeLeft}s</span>
                    </div>

                    {/* Simulated Player Overlay: Advertiser Details Box */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3 pointer-events-none">
                      <div className="bg-black/85 backdrop-blur-md p-3 sm:p-4 rounded-xl border border-white/15 text-white max-w-md shadow-2xl pointer-events-auto">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          {adUploadBadge && (
                            <span className="px-2 py-0.5 bg-blue-600 text-white font-black text-xs rounded-md tracking-wider uppercase shadow-xs">
                              {adUploadBadge}
                            </span>
                          )}
                          <span className="text-xs text-amber-400 font-bold flex items-center gap-1">
                            ★ 4.9 Rating
                          </span>
                          {adUploadDiscountCode && (
                            <span className="px-2 py-0.5 bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 font-mono text-xs rounded-md font-bold">
                              Code: {adUploadDiscountCode}
                            </span>
                          )}
                        </div>

                        <h4 className="font-extrabold text-sm sm:text-base leading-tight mb-0.5 text-white line-clamp-1">
                          {adUploadTitle || 'Sobha Luxury Golf Villas'}
                        </h4>
                        <p className="text-xs text-zinc-300 mb-2.5 line-clamp-1">
                          Sponsored by <span className="font-semibold text-white">{adUploadAdvertiser || 'Featured Brand'}</span>
                        </p>

                        {adUploadDescription && (
                          <p className="text-xs text-zinc-400 mb-2 line-clamp-2">
                            {adUploadDescription}
                          </p>
                        )}

                        <div className="flex items-center gap-2">
                          <a
                            href={adUploadTargetUrl || 'https://videx.news'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-lg transition-all shadow-md flex items-center justify-center gap-1.5 text-center shrink-0 active:scale-95"
                          >
                            <span>{adUploadCtaText || 'Visit Site'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>

                      {/* Interactive Simulated Skip Button */}
                      <div className="pointer-events-auto shrink-0">
                        {modalPreviewTimeLeft <= adUploadDuration - 5 ? (
                          <button
                            type="button"
                            id="btn-settings-skip-ads"
                            onClick={() => {
                              setModalPreviewTimeLeft(0);
                            }}
                            className="px-3 py-1.5 bg-black/80 hover:bg-black text-white text-xs font-bold rounded-lg border border-white/20 transition-all flex items-center gap-1 cursor-pointer shadow-lg active:scale-95"
                            title="Skip Ads"
                          >
                            <span>Skip Ads</span>
                            <FastForward className="w-3 h-3" />
                          </button>
                        ) : (
                          <div className="px-3 py-1.5 bg-black/70 text-zinc-400 text-xs font-bold rounded-lg border border-white/10 backdrop-blur-md">
                            Skip in {modalPreviewTimeLeft - (adUploadDuration - 5)}s
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preview Verification Confirmation Box */}
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl flex items-center justify-between gap-3 text-xs text-emerald-800 dark:text-emerald-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Ad verified: Format, countdown timers, branding badges, and CTA action link are ready.</span>
                  </div>
                </div>

                {/* Action Buttons in Preview Mode */}
                <div className="pt-2 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setAdModalMode('form')}
                    className="px-4 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Back to Edit Settings</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveUploadedAd}
                    className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Publish Advertisement</span>
                  </button>
                </div>
              </div>
            ) : (
              /* FORM MODE CONTENT */
              <form onSubmit={handleSaveUploadedAd} className="p-5 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
                {adUploadError && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80 rounded-2xl flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-red-300">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{adUploadError}</span>
                  </div>
                )}

                {/* Upload Drop Zone / File Picker */}
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Ad Media File (Video) *
                  </label>
                  <div className="relative border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-2xl p-4 bg-zinc-50/60 dark:bg-zinc-950/40 transition-colors text-center group cursor-pointer">
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleAdFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    {adUploadFilePreview ? (
                      <div className="space-y-2">
                        <div className="relative aspect-video w-full max-h-48 bg-black rounded-xl overflow-hidden mx-auto shadow-inner">
                          <video src={adUploadFilePreview} autoPlay muted loop playsInline className="w-full h-full object-cover" />
                          <div className="absolute top-2 right-2 px-2 py-0.5 bg-black/70 backdrop-blur-md rounded-md text-white font-bold text-xs uppercase">
                            video
                          </div>
                        </div>
                        <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span className="truncate max-w-xs">{adUploadFileName || 'Media attached successfully'}</span>
                        </div>
                        <p className="text-xs text-zinc-400">Click or drop another file to replace</p>
                      </div>
                    ) : (
                      <div className="py-4 space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                          <Upload className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                            Click to browse or drag & drop ad media
                          </div>
                          <p className="text-xs text-zinc-400 mt-0.5">
                            Supports Video (MP4, WebM, MOV)
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Or Provide Media URL */}
                                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Or Direct Media URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://commondatastorage.googleapis.com/... or https://images.unsplash.com/..."
                    value={adUploadMediaUrl.startsWith('blob:') ? '' : adUploadMediaUrl}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAdUploadMediaUrl(val);
                      if (val) {
                        setAdUploadFilePreview(val);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:text-zinc-400"
                  />
                </div>

                {/* Title and Advertiser */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                      Ad Title / Campaign Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sobha Luxury Golf Villas"
                      value={adUploadTitle}
                      onChange={(e) => setAdUploadTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                      Advertiser Brand Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sobha Developers"
                      value={adUploadAdvertiser}
                      onChange={(e) => setAdUploadAdvertiser(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Category, Format, Duration */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Target className="w-3.5 h-3.5 text-blue-500" />
                        <span>Ad Category *</span>
                      </span>
                      <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">Targeted</span>
                    </label>
                    <select
                      value={adUploadCategory}
                      onChange={(e) => setAdUploadCategory(e.target.value)}
                      className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <optgroup label="Core & Regional">
                        <option value="Tech">Tech & Software (AI, Gadgets, Coding)</option>
                        <option value="Local Business">Local Business & Services (City, Regional)</option>
                        <option value="Events">Events & Entertainment (Summits, Live, Sports)</option>
                      </optgroup>
                      <optgroup label="Properties & Finance">
                        <option value="Real Estate & Luxury">Real Estate & Luxury (Villas, Penthouses)</option>
                        <option value="FinTech & Banking">FinTech & Banking (Crypto, Stocks, Wealth)</option>
                        <option value="Automotive & EV">Automotive & EV (Electric Cars, Mobility)</option>
                      </optgroup>
                      <optgroup label="Creative & Digital">
                        <option value="Design & AI">Design & Creative AI (AI Video, UI/UX, 3D)</option>
                        <option value="SaaS & Productivity">SaaS & Productivity (Cloud, CRM, Teams)</option>
                        <option value="Education & Courses">Education & Courses (EdTech, Degrees)</option>
                      </optgroup>
                      <optgroup label="Lifestyle & Commerce">
                        <option value="Travel & Stays">Travel & Hospitality (Resorts, Airlines)</option>
                        <option value="Food & Dining">Food & Dining (Restaurants, Gourmet)</option>
                        <option value="Healthcare & Wellness">Healthcare & Wellness (Hospitals, Fitness)</option>
                        <option value="Fashion & Sports">Fashion & Sports (Apparel, Luxury)</option>
                        <option value="E-Commerce">E-Commerce & Retail (Shopping Deals)</option>
                      </optgroup>
                    </select>
                  </div>


                  


                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                      Ad Duration
                    </label>
                    <select
                      value={adUploadDuration}
                      onChange={(e) => setAdUploadDuration(Number(e.target.value) as any)}
                      className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={10}>10 Seconds (Standard)</option>
                      <option value={15}>15 Seconds (Featured)</option>
                      <option value={20}>20 Seconds (Cinema Showcase)</option>
                    </select>
                  </div>
                </div>

                {/* Dynamic Targeted Ad Serving Guide Card */}
                {(() => {
                  const currentCategoryDef = AD_TARGET_CATEGORIES.find(
                    (cat) => cat.id.toLowerCase() === adUploadCategory.toLowerCase() || cat.name.toLowerCase() === adUploadCategory.toLowerCase()
                  ) || AD_TARGET_CATEGORIES[0];
                  return (
                    <div className="p-3.5 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900 dark:text-blue-300">
                          <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          <span>Targeted Ad Serving Rule:</span>
                          <span className="px-2 py-0.5 rounded-md bg-blue-200/60 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 text-xs font-black">
                            {currentCategoryDef.name}
                          </span>
                        </div>
                        <span className="text-xs uppercase font-mono font-bold text-blue-600 dark:text-blue-400 bg-white dark:bg-zinc-900 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                          {currentCategoryDef.group}
                        </span>
                      </div>
                      <p className="text-xs text-blue-800/90 dark:text-blue-300/90 leading-relaxed">
                        {currentCategoryDef.targetAudience}
                      </p>
                      <div className="flex items-center gap-1 flex-wrap pt-0.5">
                        <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Contextual Keywords:</span>
                        {currentCategoryDef.keywords.slice(0, 6).map((kw, ki) => (
                          <span
                            key={ki}
                            className="px-1.5 py-0.5 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 rounded text-xs font-mono border border-blue-100 dark:border-blue-900/50"
                          >
                            {kw.replace(/^#/, '')}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Target URL and CTA text */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                      Landing Page / Target URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://example.com/offer"
                      value={adUploadTargetUrl}
                      onChange={(e) => setAdUploadTargetUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                      Call-to-Action (CTA) Text
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Visit Site, Book Tour, Explore"
                      value={adUploadCtaText}
                      onChange={(e) => setAdUploadCtaText(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Badge and Discount Code */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                      Badge Label
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. EXCLUSIVE, 50% OFF, LUXURY"
                      value={adUploadBadge}
                      onChange={(e) => setAdUploadBadge(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                      Promo / Discount Code (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. VIDEX2026"
                      value={adUploadDiscountCode}
                      onChange={(e) => setAdUploadDiscountCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Ad Description (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Key selling points or pro>al details displayed on the player overlay..."
                    value={adUploadDescription}
                    onChange={(e) => setAdUploadDescription(e.target.value)}
                    className="w-full px-3.5 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex items-center justify-between gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setModalPreviewTimeLeft(adUploadDuration);
                      setModalPreviewPlaying(true);
                      setAdModalMode('preview');
                    }}
                    className="px-4 py-2.5 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Preview</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAdUploadModalOpen(false);
                        setAdUploadError('');
                      }}
                      className="px-4 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload & Publish Ad</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}


      {/* Preview Ad Overlay */}
      {previewAd && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black pointer-events-auto">
          <video src={previewAd.mediaUrl} autoPlay muted playsInline className="w-full h-full object-cover" />
          {/* Top-right countdown */}
          <div className="absolute top-4 right-4 bg-black/70 text-white px-3 py-1.5 rounded-full text-sm font-bold backdrop-blur-md flex items-center gap-2 border border-white/20">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Ad · {previewTimeLeft}s
          </div>
          {/* Bottom-left advertiser info */}
          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between pointer-events-none">
            <div className="bg-black/80 backdrop-blur-md px-5 py-4 rounded-xl border border-white/10 pointer-events-auto max-w-sm">
               <h3 className="text-white font-extrabold text-lg mb-1 truncate">{previewAd.title}</h3>
               <p className="text-zinc-300 text-sm font-medium mb-3 truncate">Sponsored by {previewAd.advertiser}</p>
               <a href={previewAd.targetUrl} target="_blank" rel="noopener noreferrer" className="inline-block px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-lg transition-colors w-full text-center">Visit Site</a>
            </div>
            
            <button 
              onClick={() => { setPreviewAd(null); setPreviewTimeLeft(0); }}
              className="pointer-events-auto px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-sm font-bold rounded-lg transition-colors border border-white/30"
            >
              Skip Preview
            </button>
          </div>
        </div>
      )}
      {/* Lightbox Modal for Sample Image Postings */}
      {sampleImageLightboxUrl && (
        <div 
          className="fixed inset-0 z-[110] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setSampleImageLightboxUrl(null)}
        >
          <div 
            className="relative max-w-5xl max-h-[90vh] w-full bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col items-center justify-center p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSampleImageLightboxUrl(null)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 transition-colors cursor-pointer"
              title="Close image preview"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={sampleImageLightboxUrl}
              alt="Sample Image Posting High Res Preview"
              className="max-w-full max-h-[80vh] object-contain rounded-2xl"
              referrerPolicy="no-referrer"
            />
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(sampleImageLightboxUrl);
                  window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: '✓ Sample image URL copied to clipboard' }));
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <Copy className="w-4 h-4" />
                <span>Copy Image Link</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSelectLiveBannerUrl(sampleImageLightboxUrl);
                  setSampleImageLightboxUrl(null);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Set as Channel Banner</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Android Mobile App Download Modal */}
      <AndroidDownloadModal
        isOpen={showAndroidModal}
        onClose={() => setShowAndroidModal(false)}
        userEmail={userEmail || currentUser?.email || 'gvksign@gmail.com'}
      />
    </div>
  );
};
