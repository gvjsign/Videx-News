import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import {
  MapPin,
  X,
  Search,
  Radio,
  Tv,
  Users,
  CheckCircle2,
  Check,
  ChevronRight,
  Sparkles,
  CloudSun,
  Wind,
  Droplets,
  Share2,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Play,
  RotateCcw,
  Compass,
  Building2,
  Navigation,
  Layers,
  Award,
  Globe,
  SlidersHorizontal,
} from 'lucide-react';
import { Channel, Video } from '../types';
import { INDIA_LOCATIONS, StateLocation } from '../data/indiaLocations';
import { COUNTRIES } from '../data/countries';
import { formatVideoDate, formatCount } from '../utils/dateUtils';

export interface LocationDetail {
  city?: string;
  district: string;
  state: string;
  country?: string;
  pincode?: string;
}

interface LocationPopupModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialLocation?: string | LocationDetail | null;
  channels?: Channel[];
  videos?: Video[];
  preferredLocations?: string[];
  onPreferredLocationsChange?: (locations: string[]) => void;
  onTogglePreferredLocation?: (locationName: string) => void;
  onSelectVideo?: (video: Video) => void;
  onSelectChannel?: (channelId: string) => void;
  onSetBrowsingLocation?: (locationName: string) => void;
  onSelectLocation?: (locationName: string) => void;
  activeCountry?: string;
}

export const LocationPopupModal: React.FC<LocationPopupModalProps> = ({
  isOpen,
  onClose,
  initialLocation,
  channels = [],
  videos = [],
  preferredLocations = [],
  onTogglePreferredLocation,
  onSelectVideo,
  onSelectChannel,
  onSetBrowsingLocation,
  activeCountry = 'IN',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('Andhra Pradesh');
  const [activeTab, setActiveTab] = useState<'hub' | 'browse'>('hub');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Parse initial location into state/district
  const [currentLocation, setCurrentLocation] = useState<LocationDetail>(() => {
    if (!initialLocation) {
      return {
        district: 'West Godavari',
        city: 'Bhimavaram',
        state: 'Andhra Pradesh',
        country: 'India',
        pincode: '534201',
      };
    }
    if (typeof initialLocation === 'string') {
      // e.g. "Bhimavaram, West Godavari" or "Vijayawada"
      const parts = initialLocation.split(',').map(s => s.trim());
      if (parts.length >= 2) {
        return {
          city: parts[0],
          district: parts[1],
          state: parts[2] || 'Andhra Pradesh',
          country: 'India',
        };
      }
      return {
        district: parts[0],
        state: 'Andhra Pradesh',
        country: 'India',
      };
    }
    return {
      district: initialLocation.district || 'West Godavari',
      city: initialLocation.city || 'Bhimavaram',
      state: initialLocation.state || 'Andhra Pradesh',
      country: initialLocation.country || 'India',
      pincode: initialLocation.pincode,
    };
  });

  // When initialLocation prop changes while opened
  useEffect(() => {
    if (initialLocation) {
      if (typeof initialLocation === 'string') {
        const parts = initialLocation.split(',').map(s => s.trim());
        if (parts.length >= 2) {
          setCurrentLocation({
            city: parts[0],
            district: parts[1],
            state: parts[2] || 'Andhra Pradesh',
            country: 'India',
          });
          setSelectedState(parts[2] || 'Andhra Pradesh');
        } else {
          setCurrentLocation({
            district: parts[0],
            state: 'Andhra Pradesh',
            country: 'India',
          });
        }
      } else {
        setCurrentLocation({
          district: initialLocation.district || 'West Godavari',
          city: initialLocation.city || 'Bhimavaram',
          state: initialLocation.state || 'Andhra Pradesh',
          country: initialLocation.country || 'India',
          pincode: initialLocation.pincode,
        });
        if (initialLocation.state) {
          setSelectedState(initialLocation.state);
        }
      }
    }
  }, [initialLocation]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Keyboard escape listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Find official matching district channel
  const districtChannel = useMemo(() => {
    const distName = currentLocation.district.toLowerCase();
    const cityName = (currentLocation.city || '').toLowerCase();

    return channels.find(c => {
      const cName = (c.name || '').toLowerCase();
      const cDistrict = (c.locationInfo?.district || '').toLowerCase();
      const cCity = (c.locationInfo?.city || '').toLowerCase();

      return (
        cDistrict === distName ||
        cName.includes(distName) ||
        (cityName && (cCity === cityName || cName.includes(cityName)))
      );
    });
  }, [channels, currentLocation]);

  // Telecasts & Videos for current location
  const localVideos = useMemo(() => {
    const distName = currentLocation.district.toLowerCase();
    const cityName = (currentLocation.city || '').toLowerCase();
    const stateName = currentLocation.state.toLowerCase();

    return videos.filter(v => {
      const vTitle = (v.title || '').toLowerCase();
      const vDesc = (v.description || '').toLowerCase();
      const vChan = (v.channelName || '').toLowerCase();
      const vTags = (v.tags || []).map(t => t.toLowerCase());

      const matchesDistrict = vTitle.includes(distName) || vDesc.includes(distName) || vChan.includes(distName) || vTags.some(t => t.includes(distName));
      const matchesCity = cityName && (vTitle.includes(cityName) || vDesc.includes(cityName) || vChan.includes(cityName));
      const matchesChannel = districtChannel && v.channelId === districtChannel.id;

      return matchesDistrict || matchesCity || matchesChannel;
    }).slice(0, 6);
  }, [videos, currentLocation, districtChannel]);

  // Is location pinned in user's preferred list
  const isPinned = useMemo(() => {
    const locKey = currentLocation.district;
    return preferredLocations.some(
      p => p.toLowerCase().includes(locKey.toLowerCase()) || locKey.toLowerCase().includes(p.toLowerCase())
    );
  }, [preferredLocations, currentLocation]);

  // All searchable states & districts from India Locations sorted in alphabetical order (A-Z)
  const allStates = useMemo(() => {
    return [...INDIA_LOCATIONS]
      .map(st => ({
        ...st,
        districts: [...st.districts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
      }))
      .sort((a, b) => a.state.localeCompare(b.state, undefined, { sensitivity: 'base' }));
  }, []);

  const filteredDistricts = useMemo(() => {
    if (!searchQuery.trim()) {
      const stateObj = allStates.find(s => s.state.toLowerCase() === selectedState.toLowerCase()) || allStates[0];
      return stateObj ? [...stateObj.districts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })) : [];
    }

    const q = searchQuery.toLowerCase();
    const results: Array<{ name: string; state: string; cities: string[] }> = [];

    allStates.forEach(st => {
      st.districts.forEach(d => {
        if (
          d.name.toLowerCase().includes(q) ||
          st.state.toLowerCase().includes(q) ||
          d.cities.some(c => c.toLowerCase().includes(q))
        ) {
          results.push({
            name: d.name,
            state: st.state,
            cities: d.cities,
          });
        }
      });
    });

    return results.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }, [searchQuery, selectedState, allStates]);

  // Top popular Indian hubs for quick switching
  const popularHubs = [
    { name: 'Hyderabad', state: 'Telangana', city: 'Hyderabad' },
    { name: 'Bengaluru Urban', state: 'Karnataka', city: 'Bengaluru' },
    { name: 'Chennai', state: 'Tamil Nadu', city: 'Chennai' },
    { name: 'Mumbai', state: 'Maharashtra', city: 'Mumbai' },
    { name: 'New Delhi', state: 'Delhi', city: 'Delhi' },
  ];

  const handleSelectNewLocation = (district: string, state: string, city?: string) => {
    setCurrentLocation({
      district,
      state,
      city: city || district,
      country: 'India',
    });
    setSelectedState(state);
    setActiveTab('hub');
    showToast(`📍 Switched viewing location to ${district}, ${state}`);
  };

  const handleSetBrowsingLocation = () => {
    if (onSetBrowsingLocation) {
      onSetBrowsingLocation(currentLocation.district);
    }
    showToast(`✓ Filtered main feed for ${currentLocation.district} bulletins`);
    setTimeout(() => onClose(), 800);
  };

  const handleTogglePin = () => {
    if (onTogglePreferredLocation) {
      onTogglePreferredLocation(currentLocation.district);
      showToast(isPinned ? `Removed ${currentLocation.district} from Preferred Locations` : `📌 Pinned ${currentLocation.district} to Preferred Locations`);
    }
  };

  const handleShareLocation = () => {
    const shareUrl = `${window.location.origin}/#location=${encodeURIComponent(currentLocation.district)}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      showToast(`Link for ${currentLocation.district} copied to clipboard!`);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', stiffness: 450, damping: 28 }}
          className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Toast feedback */}
          {toastMsg && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-zinc-900/90 dark:bg-white/90 text-white dark:text-zinc-900 text-xs font-bold rounded-2xl shadow-xl backdrop-blur-md flex items-center gap-2 border border-zinc-700/50 animate-in fade-in slide-in-from-top-2 duration-150">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{toastMsg}</span>
            </div>
          )}

          {/* Modal Top Banner with Location Theme */}
          <div className="relative p-5 sm:p-6 bg-gradient-to-br from-red-600 via-rose-600 to-amber-600 text-white shrink-0">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white/90 hover:text-white transition-all cursor-pointer backdrop-blur-xs active:scale-90"
              title="Close popup"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full bg-black/20 text-white/90 text-xs font-bold">
                    {currentLocation.state}, India
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2">
                  <MapPin className="w-6 h-6 text-amber-300 shrink-0" />
                  <span>{currentLocation.district}</span>
                  {currentLocation.city && currentLocation.city !== currentLocation.district && (
                    <span className="text-white/80 text-lg sm:text-xl font-normal">({currentLocation.city})</span>
                  )}
                </h2>

                <p className="text-xs text-white/85 max-w-md">
                  Regional coverage center for local bulletins, civic announcements, emergency telemetry, and community events.
                </p>
              </div>

              {/* Weather & Live Sensor Snapshot */}
              <div className="p-3 rounded-2xl bg-black/25 backdrop-blur-md border border-white/20 text-xs self-start sm:self-auto min-w-[140px] shadow-sm">
                <div className="flex items-center justify-between gap-2 text-amber-200 font-bold text-xs mb-1">
                  <span className="flex items-center gap-1">
                    <CloudSun className="w-3.5 h-3.5" />
                    Live Weather
                  </span>
                  <span>29°C</span>
                </div>
                <div className="text-xs text-white/80 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1 text-white/60">
                      <Droplets className="w-2.5 h-2.5" /> Humidity:
                    </span>
                    <span className="font-semibold">64%</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1 text-white/60">
                      <Wind className="w-2.5 h-2.5" /> AQI:
                    </span>
                    <span className="font-semibold text-emerald-300">42 Good</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action Navigation Tabs inside Popup */}
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/20">
              <button
                type="button"
                onClick={() => setActiveTab('hub')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'hub'
                    ? 'bg-white text-zinc-900 shadow-md scale-100'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <Tv className="w-3.5 h-3.5 text-red-600" />
                <span>Station & Telecasts</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('browse')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'browse'
                    ? 'bg-white text-zinc-900 shadow-md scale-100'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-amber-500" />
                <span>Switch Location (700+ Districts)</span>
              </button>
            </div>
          </div>

          {/* Modal Body (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {activeTab === 'hub' ? (
              <>
                {/* Action Toolbar */}
                <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={handleSetBrowsingLocation}
                      className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Set as Active Feed Location</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleTogglePin}
                      className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                        isPinned
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200'
                      }`}
                    >
                      {isPinned ? (
                        <>
                          <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Pinned in Preferences</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-3.5 h-3.5 text-zinc-500" />
                          <span>Pin to Preferences</span>
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleShareLocation}
                    className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-zinc-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    title="Copy direct share link for this location"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share Location</span>
                  </button>
                </div>

                {/* Official District Broadcast Station Card */}
                {districtChannel ? (
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                    <div className="flex items-center gap-3.5">
                      <div className="relative shrink-0">
                        <div className="w-13 h-13 rounded-2xl bg-red-600 text-white flex items-center justify-center font-black text-xl shadow-inner select-none">
                          {districtChannel.name.charAt(0)}
                        </div>
                        {districtChannel.isVerified && (
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center border-2 border-white dark:border-zinc-900 shadow-sm">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-extrabold text-base text-zinc-900 dark:text-white truncate">
                            {districtChannel.name}
                          </h4>
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold">
                            Official Station
                          </span>
                        </div>
                        <div className="text-zinc-500 text-xs font-mono">{districtChannel.handle}</div>
                        <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                          <span className="inline-flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300" title="Subscribers" aria-label="Subscribers">
                            <Users className="w-3.5 h-3.5 shrink-0" />
                            <span>{districtChannel.subscribers || '120K'}</span>
                          </span>
                          <span>•</span>
                          <span>{districtChannel.videosCount || 24} Telecasts</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      {onSelectChannel && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectChannel(districtChannel.id);
                            onClose();
                          }}
                          className="px-4 py-2 bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                        >
                          <Tv className="w-3.5 h-3.5 text-red-500" />
                          <span>Open Station Page</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700/60 text-xs text-zinc-600 dark:text-zinc-400 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Tv className="w-4 h-4 text-amber-500" />
                      <span>Provisional district newsfeed active for <strong>{currentLocation.district}</strong></span>
                    </div>
                    <span className="font-bold text-red-600 dark:text-red-400">Hub Active</span>
                  </div>
                )}

                {/* Local News Telecasts & Bulletins */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                      <Radio className="w-4 h-4 text-red-500 animate-pulse" />
                      <span>Latest Bulletins from {currentLocation.district}</span>
                    </h3>
                    <span className="text-xs font-medium text-zinc-500">
                      {localVideos.length} report{localVideos.length === 1 ? '' : 's'} available
                    </span>
                  </div>

                  {localVideos.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {localVideos.map(vid => (
                        <div
                          key={vid.id}
                          onClick={() => {
                            if (onSelectVideo) {
                              onSelectVideo(vid);
                              onClose();
                            }
                          }}
                          className="p-2.5 rounded-2xl bg-white dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 hover:border-red-500/50 hover:shadow-md transition-all cursor-pointer group flex gap-3"
                        >
                          <div className="relative w-28 aspect-video rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-700 shrink-0">
                            <img
                              src={getVideoThumbnail(vid.thumbnailUrl || vid.thumbnail)}
                              onError={handleThumbnailError}
                              alt={vid.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors flex items-center justify-center">
                              <Play className="w-4 h-4 text-white drop-shadow-md opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all" />
                            </div>
                            <span className="absolute bottom-1 right-1 px-1 py-0.2 bg-black/80 text-xs text-white font-bold rounded">
                              {vid.duration}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                            <h5 className="font-bold text-xs text-zinc-900 dark:text-white line-clamp-2 leading-snug group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                              {vid.title}
                            </h5>
                            <div className="text-xs text-zinc-500 flex items-center justify-between gap-1 mt-1">
                              <span className="truncate">{vid.channelName}</span>
                              <span className="shrink-0 font-bold">• {formatVideoDate(vid.uploadTimestamp)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800">
                      <Radio className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
                      <div className="font-bold text-xs text-zinc-700 dark:text-zinc-300">
                        Broadcasting queue syncing for {currentLocation.district}
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        New community dispatches and field reporter bulletins will stream here live.
                      </p>
                    </div>
                  )}
                </div>

                {/* Popular Regional Hubs Quick-Switch Bar */}
                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                    Quick-Jump Neighboring Stations
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {popularHubs.slice(0, 7).map(hub => {
                      const isActive = hub.name.toLowerCase() === currentLocation.district.toLowerCase();
                      return (
                        <button
                          key={hub.name}
                          type="button"
                          onClick={() => handleSelectNewLocation(hub.name, hub.state, hub.city)}
                          className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isActive
                              ? 'bg-red-600 text-white font-bold shadow-xs'
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                          }`}
                        >
                          📍 {hub.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              /* TAB: BROWSE ALL 700+ DISTRICTS */
              <div className="space-y-4">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search any district, city, or state in India..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-8 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white font-medium outline-none focus:ring-2 focus:ring-red-500/30 shadow-xs placeholder-zinc-400"
                    autoFocus
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {!searchQuery && (
                  /* State Selection Pills */
                  <div>
                    <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Select State / UT
                    </div>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                      {allStates.map(st => {
                        const isStActive = st.state === selectedState;
                        return (
                          <button
                            key={st.state}
                            type="button"
                            onClick={() => setSelectedState(st.state)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                              isStActive
                                ? 'bg-red-600 text-white shadow-xs'
                                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200'
                            }`}
                          >
                            {st.state} ({st.districts.length})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* District Grid */}
                <div>
                  <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                    {searchQuery ? `Search Results (${filteredDistricts.length})` : `${selectedState} Districts (${filteredDistricts.length})`}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[280px] overflow-y-auto pr-1">
                    {filteredDistricts.map((d: any) => {
                      const distState = d.state || selectedState;
                      const isDistActive = d.name.toLowerCase() === currentLocation.district.toLowerCase();

                      return (
                        <button
                          key={`${distState}-${d.name}`}
                          type="button"
                          onClick={() => handleSelectNewLocation(d.name, distState, d.cities?.[0])}
                          className={`p-2.5 rounded-xl text-left transition-all border cursor-pointer ${
                            isDistActive
                              ? 'bg-red-50 dark:bg-red-950/50 border-red-500/50 text-red-700 dark:text-red-300 shadow-xs'
                              : 'bg-white dark:bg-zinc-800/80 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500'
                          }`}
                        >
                          <div className="font-bold text-xs text-zinc-900 dark:text-white flex items-center justify-between">
                            <span className="truncate">{d.name}</span>
                            {isDistActive && <Check className="w-3.5 h-3.5 text-red-600 shrink-0" />}
                          </div>
                          <div className="text-xs text-zinc-500 truncate mt-0.5">
                            {d.cities && d.cities.length > 0 ? d.cities.slice(0, 2).join(', ') : distState}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="p-3.5 sm:p-4 bg-zinc-50 dark:bg-zinc-950/80 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 shrink-0">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-red-500" />
              <span>Current Hub: <strong className="text-zinc-900 dark:text-white">{currentLocation.district}</strong> ({currentLocation.state})</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold rounded-xl transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
