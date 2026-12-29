import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, Search, Bell, CheckCircle2, Tv, Users, 
  ExternalLink, Sparkles, Check, Eye, Crown, MapPin, Filter, Layers,
  BellRing, BellOff, ChevronDown, Trash2, LayoutGrid, List, SlidersHorizontal,
  Video, Globe, Award, Sparkle
} from 'lucide-react';
import { Channel, MAX_SUBSCRIBED_CHANNELS } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { generateChannelsForCountry, getLocationsForCountry } from '../data/locations';
import { isRemovedChannel } from '../App';
import { formatCount } from '../utils/dateUtils';
import { deduplicateChannelsList } from '../utils/formatUtils';
import { useLocations } from '../hooks/useLocations';
import { SearchableCityDropdown } from './SearchableCityDropdown';

interface ChannelsPageProps {
  isOpen?: boolean;
  onClose?: () => void;
  channels: Channel[];
  onToggleSubscribe: (channelId: string) => void;
  onSelectChannel: (channelId: string) => void;
  initialFilter?: 'all' | 'subscribed' | 'unsubscribed';
  onUpdateChannel?: (channelId: string, updated: Partial<Channel>) => void;
  onOpenJoinChannel?: (channel: Channel) => void;
  onUnsubscribeAll?: () => void;
  onResetChannels?: () => void;
  onCountryChange?: (country: string) => void;
  onOpenLocationPopup?: (location?: string) => void;
  onNavigate?: (section: string) => void;
  currentUser?: any;
}

const getFlagEmoji = (code: string) => {
  if (!code || code === 'all') return '🌍';
  if (code === 'IN') return '🇮🇳';
  if (code === 'US') return '🇺🇸';
  if (code === 'GB' || code === 'UK') return '🇬🇧';
  if (code === 'CA') return '🇨🇦';
  if (code === 'AU') return '🇦🇺';
  if (code === 'DE') return '🇩🇪';
  if (code === 'FR') return '🇫🇷';
  if (code === 'JP') return '🇯🇵';
  if (code === 'BR') return '🇧🇷';
  if (code === 'RU') return '🇷🇺';
  if (code === 'CN') return '🇨🇳';
  if (code === 'ZA') return '🇿🇦';
  if (code === 'AE') return '🇦🇪';
  if (code === 'SG') return '🇸🇬';
  if (code === 'NZ') return '🇳🇿';
  return '🌐';
};

export const ChannelsPage: React.FC<ChannelsPageProps> = ({
  isOpen,
  onClose,
  channels,
  onToggleSubscribe,
  onSelectChannel,
  initialFilter = 'all',
  onUpdateChannel,
  onOpenJoinChannel,
  onUnsubscribeAll,
  onResetChannels,
  onCountryChange,
  onOpenLocationPopup,
  onNavigate,
  currentUser,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'subscribed' | 'unsubscribed' | 'joined'>(initialFilter || 'all');
  const [sortBy, setSortBy] = useState<'name' | 'subscribers' | 'videos'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  const { locations: activeLocations, countryCode } = useLocations();

  
  const [selectedState, setSelectedState] = useState<string>('all');
  const [draftState, setDraftState] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [draftDistrict, setDraftDistrict] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [draftCity, setDraftCity] = useState<string>('all');
  
  const [activeBellChannelId, setActiveBellChannelId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSetChannelPref = (channelId: string, pref: 'all' | 'personalized' | 'none') => {
    if (onUpdateChannel) {
      onUpdateChannel(channelId, { notificationPreference: pref });
    }
    setActiveBellChannelId(null);
    const msg = 
      pref === 'all' 
        ? '🔔 Notifications set to All' 
        : pref === 'personalized' 
          ? '🔔 Notifications set to Personalized' 
          : '🔕 Notifications turned off';
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const sortedLocations = useMemo(() => {
    return [...activeLocations].sort((a, b) => a.state.localeCompare(b.state, undefined, { sensitivity: 'base' }));
  }, [activeLocations]);

  const allAvailableChannels = useMemo(() => {
    const countrySpecific = generateChannelsForCountry(countryCode);
    const valid = countrySpecific.filter((c) => {
      if (isRemovedChannel(c)) return false;
      if (c.name.toLowerCase().includes('geddada') || c.name.toLowerCase().includes('vijaykumar')) return false;
      return true;
    });
    return deduplicateChannelsList(valid).sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }, [countryCode]);

  const currentStateObj = sortedLocations.find((s) => s.state === draftState);
  const currentDistricts = useMemo(() => {
    return currentStateObj
      ? [...currentStateObj.districts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
      : [];
  }, [currentStateObj]);

  const currentCities = useMemo(() => {
    const citySet = new Set<string>();
    if (currentStateObj) {
      if (draftDistrict !== 'all') {
        const dist = currentStateObj.districts.find(
          (d) => d.name.toLowerCase() === draftDistrict.toLowerCase()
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
      sortedLocations.forEach((st) => {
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
  }, [currentStateObj, draftDistrict, sortedLocations]);

  const stateCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const loc of sortedLocations) {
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
  }, [sortedLocations, allAvailableChannels]);

  const handleStateChange = (stateName: string) => {
    setDraftState(stateName);
    setSelectedState(stateName);
    setDraftDistrict('all');
    setSelectedDistrict('all');
    setDraftCity('all');
    setSelectedCity('all');
  };

  const handleDistrictChange = (districtName: string) => {
    setDraftDistrict(districtName);
    setSelectedDistrict(districtName);
    setDraftCity('all');
    setSelectedCity('all');
  };

  const handleCityChange = (cityName: string) => {
    setDraftCity(cityName);
    setSelectedCity(cityName);
    if (cityName !== 'all' && draftDistrict === 'all') {
      const statesToSearch = currentStateObj ? [currentStateObj] : sortedLocations;
      for (const st of statesToSearch) {
        const parentDist = st.districts.find(
          (d) =>
            d.cities?.some((c) => c.toLowerCase() === cityName.toLowerCase()) ||
            d.name.toLowerCase() === cityName.toLowerCase()
        );
        if (parentDist) {
          if (!currentStateObj) {
            setDraftState(st.state);
            setSelectedState(st.state);
          }
          setDraftDistrict(parentDist.name);
          setSelectedDistrict(parentDist.name);
          break;
        }
      }
    }
  };

  const countryChannels = useMemo(() => {
    return allAvailableChannels;
  }, [allAvailableChannels]);

  const subscribedCount = countryChannels.filter((c) => c.isSubscribed).length;
  const joinedCount = countryChannels.filter((c) => c.isJoined).length;

  const filteredChannels = useMemo(() => {
    return countryChannels.filter((channel) => {
      
      const matchesState =
        selectedState === 'all' ||
        (channel.locationInfo?.state
          ? channel.locationInfo.state.toLowerCase() === selectedState.toLowerCase()
          : channel.description.toLowerCase().includes(selectedState.toLowerCase()));

      
      const matchesDistrict =
        selectedDistrict === 'all' ||
        (channel.locationInfo?.district
          ? channel.locationInfo.district.toLowerCase() === selectedDistrict.toLowerCase()
          : (channel.description.toLowerCase().includes(selectedDistrict.toLowerCase()) ||
             channel.name.toLowerCase().includes(selectedDistrict.toLowerCase())));

      const matchesCity =
        selectedCity === 'all' ||
        (channel.locationInfo?.city
          ? channel.locationInfo.city.toLowerCase() === selectedCity.toLowerCase()
          : (channel.name.toLowerCase() === selectedCity.toLowerCase() ||
             channel.handle.toLowerCase().includes(selectedCity.toLowerCase().replace(/[^a-zA-Z0-9]/g, ''))));

      if (!matchesState || !matchesDistrict || !matchesCity) return false;

      
      const matchesSearch =
        searchQuery.trim() === '' ||
        channel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        channel.handle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        channel.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (channel.locationInfo?.city && channel.locationInfo.city.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (channel.locationInfo?.district && channel.locationInfo.district.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (channel.locationInfo?.state && channel.locationInfo.state.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (channel.locationInfo?.country && channel.locationInfo.country.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      if (activeFilter === 'subscribed') return channel.isSubscribed;
      if (activeFilter === 'unsubscribed') return !channel.isSubscribed;
      if (activeFilter === 'joined') return channel.isJoined;
      return true;
    }).sort((a, b) => {
      if (sortBy === 'subscribers') {
        const countA = typeof a.subscribersCount === 'number' ? a.subscribersCount : (parseInt(String(a.subscribers || 0), 10) || 0);
        const countB = typeof b.subscribersCount === 'number' ? b.subscribersCount : (parseInt(String(b.subscribers || 0), 10) || 0);
        return countB - countA;
      }
      if (sortBy === 'videos') {
        return (b.videosCount || 0) - (a.videosCount || 0);
      }
      return a.name.localeCompare(b.name);
    });
  }, [countryChannels, selectedState, selectedDistrict, selectedCity, searchQuery, activeFilter, sortBy]);

  const clearLocationFilters = () => {
    setSelectedState('all');
    setDraftState('all');
    setSelectedDistrict('all');
    setDraftDistrict('all');
    setSelectedCity('all');
    setDraftCity('all');
  };

  return (
    <div className="min-h-screen bg-zinc-50/50 dark:bg-black/95 text-zinc-900 dark:text-zinc-100 pb-28 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Community Channels Guideline Banner */}
        <div className="bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 rounded-3xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-blue-900 dark:text-blue-200">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
            <div className="text-xs sm:text-sm">
              <span className="font-extrabold">Community Channels:</span>{' '}
              <span className="opacity-90">
                All channels are open community channels. Join any channel community to post videos and share local reports.
                {joinedCount > 0 ? ` You are a member of ${joinedCount} community channel${joinedCount > 1 ? 's' : ''}.` : ''}
              </span>
            </div>
          </div>
          {joinedCount > 0 && (
            <button
              onClick={() => setActiveFilter('joined')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shrink-0 transition-colors shadow-2xs self-start sm:self-center cursor-pointer"
            >
              Joined Communities ({joinedCount})
            </button>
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
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search channels by name, description, or city..."
                  className="w-full pl-10 pr-9 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm font-medium text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500 transition-all placeholder:text-zinc-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* State / Region Select */}
              <div className="relative shrink-0 sm:w-52 md:w-56">
                <MapPin className="w-4 h-4 text-red-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="target-channel-state-select"
                  value={draftState}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full pl-9.5 pr-8 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500 cursor-pointer transition-all shadow-2xs appearance-none"
                  aria-label="Filter by State or Region"
                >
                  <option value="all">🗺️ All States ({sortedLocations.length})</option>
                  {sortedLocations.map((loc) => {
                    const count = stateCounts[loc.state] ?? loc.districts?.length ?? 0;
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
              {currentDistricts.length > 0 && (
                <div className="relative shrink-0 sm:w-48 md:w-52 animate-in fade-in zoom-in-95 duration-150">
                  <select
                    id="target-channel-district-select"
                    value={draftDistrict}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full pl-4 pr-8 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500 cursor-pointer transition-all shadow-2xs appearance-none"
                    aria-label="Filter by District"
                  >
                    <option value="all">🏙️ All Districts ({currentDistricts.length})</option>
                    {currentDistricts.map((dist) => (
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
              {currentCities.length > 0 && (
                <div className="shrink-0 sm:w-52 md:w-56">
                  <SearchableCityDropdown
                    id="target-channel-city-select"
                    value={draftCity}
                    onChange={handleCityChange}
                    cities={currentCities}
                    allLabel={`All Cities (${currentCities.length})`}
                    optionSuffix=" Channel"
                    placeholder="Quick-search city or area..."
                    ariaLabel="Quick-filter by City"
                    variant="default"
                    align="left"
                  />
                </div>
              )}
            </div>

            {/* Filter Tabs & View Switcher */}
            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 flex-wrap">
              {/* Filter Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-950 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 overflow-x-auto no-scrollbar shrink-0">
                <button
                  onClick={() => setActiveFilter('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                    activeFilter === 'all'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  All ({countryChannels.length})
                </button>
                
                <button
                  onClick={() => setActiveFilter('joined')}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeFilter === 'joined'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  <span>Joined ({joinedCount}/1 Max)</span>
                </button>

                <button
                  onClick={() => setActiveFilter('subscribed')}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeFilter === 'subscribed'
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
                {/* Sort Dropdown */}
                <div className="relative shrink-0">
                  <select
                    id="channel-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'name' | 'subscribers' | 'videos')}
                    className="pl-3 pr-8 py-2 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm font-bold text-zinc-800 dark:text-zinc-200 outline-none cursor-pointer hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all appearance-none"
                    aria-label="Sort channels"
                  >
                    <option value="name">Sort by Name</option>
                    <option value="subscribers">Sort by Subscribers</option>
                    <option value="videos">Sort by Videos</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400 text-xs">
                    ▼
                  </div>
                </div>

                <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-xl transition-all ${
                      viewMode === 'grid'
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                        : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                    title="Grid View"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-xl transition-all ${
                      viewMode === 'list'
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

          {/* Active Filter Indicators & Reset Option if State, District, or City is chosen */}
          {(selectedState !== 'all' || selectedDistrict !== 'all' || selectedCity !== 'all') && (
            <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-1.5 flex-wrap">
                {selectedState !== 'all' && (
                  <span className="px-2.5 py-0.5 bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-xs font-bold rounded-lg flex items-center gap-1">
                    <span>{selectedState}</span>
                    <button
                      onClick={() => handleStateChange('all')}
                      className="hover:text-red-600 dark:hover:text-red-400 ml-0.5 cursor-pointer"
                      title="Clear state filter"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {selectedDistrict !== 'all' && (
                  <span className="px-2.5 py-0.5 bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold rounded-lg flex items-center gap-1">
                    <span>{selectedDistrict}</span>
                    <button
                      onClick={() => handleDistrictChange('all')}
                      className="hover:text-red-600 dark:hover:text-red-400 ml-0.5 cursor-pointer"
                      title="Clear district filter"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {selectedCity !== 'all' && (
                  <span className="px-2.5 py-0.5 bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-lg flex items-center gap-1">
                    <span>{selectedCity}</span>
                    <button
                      onClick={() => handleCityChange('all')}
                      className="hover:text-blue-600 dark:hover:text-blue-400 ml-0.5 cursor-pointer"
                      title="Clear city filter"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
              </div>

              <button
                onClick={clearLocationFilters}
                className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Reset Location</span>
              </button>
            </div>
          )}
        </div>

        {/* 4. Channels Presentation Section (Grid or List) */}
        {filteredChannels.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-12 text-center space-y-4 shadow-xs">
            <div className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
              <Tv className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">No channels found</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
                {selectedCity !== 'all'
                  ? `No channels found for ${selectedCity}.`
                  : selectedDistrict !== 'all' || selectedState !== 'all'
                  ? `No channels found matching ${selectedDistrict !== 'all' ? `${selectedDistrict}, ` : ''}${selectedState !== 'all' ? selectedState : ''}.`
                  : 'No channels match your active search and criteria.'}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                  clearLocationFilters();
                }}
                className="px-5 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold text-sm rounded-2xl shadow-xs transition-all active:scale-95 border border-zinc-200 dark:border-zinc-700 cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          /* Grid Presentation */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredChannels.map((channel) => {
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
                            onSelectChannel(channel.id);
                            onClose?.();
                          }}
                          className="font-black text-lg tracking-tight hover:underline cursor-pointer flex items-center gap-1.5 truncate"
                          style={{ color: '#00008B' }}
                        >
                          <div className="flex items-baseline gap-1 truncate">
                            <span className="truncate">{channel.name.replace(/\s*\(Home\)/gi, '').trim()}</span>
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
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenJoinChannel?.(channel);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 border shrink-0 cursor-pointer ${
                              isJoined
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
                                : 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600'
                            }`}
                            title={isJoined ? 'Joined community member — click to leave' : 'Join this channel community to post videos'}
                          >
                            {isJoined ? <Check className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                            <span>{isJoined ? 'Joined' : 'Join'}</span>
                          </button>
                          <button
                            onClick={() => {
                              onSelectChannel(channel.id);
                              onClose?.();
                            }}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 shrink-0 cursor-pointer"
                            title="Visit Channel"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Visit</span>
                          </button>
                        </div>
                      </div>

                      {/* Status Badges */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/70 shrink-0"
                          title="Community Channel"
                          aria-label="Community Channel"
                        >
                          <Users className="w-3.5 h-3.5" />
                        </span>
                        {isJoined && (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                            Can Post Videos
                          </span>
                        )}
                        {isSubscribed && !isJoined && (
                          <span className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-extrabold flex items-center gap-1">
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span>Subscribed</span>
                          </span>
                        )}
                      </div>

                      {/* Stats Pills */}
                      <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                        <span className="px-2.5 py-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 font-bold text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1 overflow-hidden">
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={formatCount(channel.subscribersCount || channel.subscribers || 0)}
                              initial={{ y: -10, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              exit={{ y: 10, opacity: 0, position: 'absolute' }}
                              transition={{ type: 'spring', stiffness: 400, damping: 25, duration: 0.2 }}
                              className="inline-block"
                            >
                              {formatCount(channel.subscribersCount || channel.subscribers || 0)}
                            </motion.span>
                          </AnimatePresence>
                          <span>subscribers</span>
                        </span>
                        <span className="px-2.5 py-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1 tabular-nums">
                          <Video className="w-3 h-3 text-zinc-400" />
                          <span>{Math.max(channel.videosCount || 0, 6)} videos · 6 shorts</span>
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
            {filteredChannels.map((channel) => {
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
                      onSelectChannel(channel.id);
                      onClose?.();
                    }}
                    className="flex items-start sm:items-center gap-3.5 cursor-pointer flex-1 min-w-0"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 w-full">
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                          <h4 className="font-extrabold text-base tracking-tight truncate hover:underline flex items-baseline gap-1" style={{ color: '#00008B' }}>
                            <span>{channel.name.replace(/\s*\(Home\)/gi, '').trim()}</span>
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
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                              Community Member
                            </span>
                          )}
                          {isSubscribed && !isJoined && (
                            <span className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold">
                              Subscribed
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenJoinChannel?.(channel);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 border shrink-0 cursor-pointer ${
                              isJoined
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
                                : 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600'
                            }`}
                            title={isJoined ? 'Joined community member — click to leave' : 'Join this channel community to post videos'}
                          >
                            {isJoined ? <Check className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                            <span>{isJoined ? 'Joined' : 'Join'}</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectChannel(channel.id);
                              onClose?.();
                            }}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 shrink-0 cursor-pointer"
                            title="Visit Channel"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Visit</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 font-medium truncate tabular-nums">
                        <span>{formatCount(channel.subscribersCount || channel.subscribers || 0)} subscribers</span>
                        <span>•</span>
                        <span>{Math.max(channel.videosCount || 0, 6)} videos</span>
                        <span>•</span>
                        <span>6 shorts</span>
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 bg-zinc-900 text-white rounded-2xl shadow-2xl border border-zinc-700 flex items-center gap-2.5 animate-in slide-in-from-bottom-5 duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-sm font-semibold">{toastMessage}</span>
          </div>
        )}

      </div>
    </div>
  );
};
