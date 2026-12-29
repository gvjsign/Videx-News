import React, { useState, useEffect } from 'react';
import { 
  X, Search, Bell, CheckCircle2, Tv, Users, 
  ExternalLink, Sparkles, Check, Compass, Eye, MapPin, Filter, Layers,
  BellRing, BellOff, ChevronDown, Trash2, Globe
} from 'lucide-react';
import { Channel, MAX_SUBSCRIBED_CHANNELS } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { formatCount } from '../utils/dateUtils';
import { deduplicateChannelsList } from '../utils/formatUtils';
import { useLocations } from '../hooks/useLocations';
import { generateChannelsForCountry, getLocationsForCountry } from '../data/locations';
import { COUNTRIES } from '../data/countries';
import { isRemovedChannel } from '../App';
import { SearchableCityDropdown } from './SearchableCityDropdown';

interface SubscribeChannelModalProps {
  isOpen: boolean;
  onClose: () => void;
  channels: Channel[];
  currentUser?: any;
  onSignInWithGoogle?: () => Promise<void>;
  onToggleSubscribe: (channelId: string) => boolean | void;
  onSelectChannel: (channelId: string) => void;
  initialFilter?: 'all' | 'subscribed' | 'unsubscribed';
  onUpdateChannel?: (channelId: string, updated: Partial<Channel>) => void;
  onOpenJoinChannel?: (channel: Channel) => void;
  onUnsubscribeAll?: () => void;
  onSubscribeAll?: (channelIds?: string[]) => void;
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

export const SubscribeChannelModal: React.FC<SubscribeChannelModalProps> = ({
  isOpen,
  onClose,
  channels,
  currentUser,
  onSignInWithGoogle,
  onToggleSubscribe,
  onSelectChannel,
  initialFilter = 'all',
  onUpdateChannel,
  onOpenJoinChannel,
  onUnsubscribeAll,
  onSubscribeAll,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'subscribed' | 'unsubscribed'>(initialFilter || 'all');
  const { locations: activeLocations, countryCode } = useLocations();
  
  // Target District Channel search & filter state
  const [selectedState, setSelectedState] = useState<string>('all');
  const [draftState, setDraftState] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [draftDistrict, setDraftDistrict] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [draftCity, setDraftCity] = useState<string>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const sortedLocations = React.useMemo(() => {
    return [...activeLocations].sort((a, b) => a.state.localeCompare(b.state, undefined, { sensitivity: 'base' }));
  }, [activeLocations]);

  const currentStateObj = sortedLocations.find((s) => s.state === draftState);
  const currentDistricts = React.useMemo(() => {
    return currentStateObj
      ? [...currentStateObj.districts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
      : [];
  }, [currentStateObj]);

  const currentCities = React.useMemo(() => {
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

  const clearLocationFilters = () => {
    setSelectedState('all');
    setDraftState('all');
    setSelectedDistrict('all');
    setDraftDistrict('all');
    setSelectedCity('all');
    setDraftCity('all');
  };

  const allAvailableChannels = React.useMemo(() => {
    const countrySpecific = generateChannelsForCountry(countryCode);
    const valid = countrySpecific.filter((c) => {
      if (isRemovedChannel(c)) return false;
      if (c.name.toLowerCase().includes('geddada') || c.name.toLowerCase().includes('vijaykumar')) return false;
      return true;
    });
    return deduplicateChannelsList(valid);
  }, [countryCode]);

  const [isLimitBannerDismissed, setIsLimitBannerDismissed] = useState(false);

  const subscribedCount = allAvailableChannels.filter((c) => c.isSubscribed).length;
  
  const filteredChannels = React.useMemo(() => {
    return allAvailableChannels.filter((channel) => {
      // 1. Match State
      const matchesState =
        selectedState === 'all' ||
        (channel.locationInfo?.state
          ? channel.locationInfo.state.toLowerCase() === selectedState.toLowerCase()
          : channel.description.toLowerCase().includes(selectedState.toLowerCase()));

      // 2. Match District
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

      // 3. Match Search Query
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
      return true;
    }).sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }, [allAvailableChannels, selectedState, selectedDistrict, selectedCity, searchQuery, activeFilter]);

  const handleToggleAllSubscriptions = () => {
    if (subscribedCount > 0) {
      // Toggle off: Unsubscribe from all channels
      if (onUnsubscribeAll) {
        onUnsubscribeAll();
      } else {
        allAvailableChannels
          .filter((c) => c.isSubscribed)
          .forEach((c) => onToggleSubscribe(c.id));
      }
    } else {
      const targetPool = filteredChannels.length > 0 ? filteredChannels : allAvailableChannels;
      const unSubscribedTargets = targetPool.filter(
        (c) =>
          !c.isSubscribed &&
          !c.isJoined &&
          c.channelType !== 'home' &&
          c.id !== 'ch-home' &&
          c.id !== 'ch-district-westgodavari' &&
          c.name?.toLowerCase() !== 'west godavari'
      );
      const toSubscribe = unSubscribedTargets.slice(0, MAX_SUBSCRIBED_CHANNELS);

      if (toSubscribe.length === 0) {
        setToastMessage('No channels available to subscribe');
        setTimeout(() => setToastMessage(null), 2500);
        return;
      }

      if (onSubscribeAll) {
        onSubscribeAll(toSubscribe.map((c) => c.id));
      } else {
        toSubscribe.forEach((c) => onToggleSubscribe(c.id));
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 max-w-3xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] flex flex-col space-y-6 relative text-zinc-900 dark:text-zinc-100">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-white bg-zinc-100 dark:bg-zinc-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" />
            <span>Channel Directory & Subscriptions</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-3 flex-wrap">
              <span>Subscribe to Channels</span>
              <span className="text-[21px] font-extrabold px-3.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 flex items-center gap-2 shadow-xs">
                <span>{countryCode === 'IN' ? '🇮🇳' : countryCode === 'US' ? '🇺🇸' : '🌍'}</span>
                <span>{countryCode === 'IN' ? 'INDIA' : countryCode === 'US' ? 'UNITED STATES' : (COUNTRIES.find(c => c.code === countryCode)?.name.toUpperCase() || countryCode)}</span>
              </span>
            </h2>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-2 shadow-2xs ${
                subscribedCount >= MAX_SUBSCRIBED_CHANNELS
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
              }`}>
                <span className={`w-2 h-2 rounded-full ${subscribedCount >= MAX_SUBSCRIBED_CHANNELS ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                <span>
                  Subscribed:{' '}
                  <span className="inline-flex">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={subscribedCount}
                        initial={{ y: -10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 10, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        className="inline-block"
                      >
                        {subscribedCount}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  {' '}/ {MAX_SUBSCRIBED_CHANNELS} Max
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Subscription Limit Reached Banner */}
        {subscribedCount >= MAX_SUBSCRIBED_CHANNELS && !isLimitBannerDismissed && (
          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 dark:text-amber-200 shadow-2xs relative">
            <div className="flex items-center gap-2.5">
              <span className="text-xl shrink-0">⚠️</span>
              <div className="text-xs sm:text-sm pr-6">
                <span className="font-extrabold">Subscription Limit Reached ({MAX_SUBSCRIBED_CHANNELS}/{MAX_SUBSCRIBED_CHANNELS} Channels):</span>{' '}
                <span className="opacity-90">You have subscribed to the maximum allowed 10 channels. Unsubscribe from any channel below to free up a slot.</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveFilter('subscribed')}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shrink-0 transition-colors shadow-2xs cursor-pointer"
              >
                Manage Subscriptions
              </button>
              <button
                onClick={() => setIsLimitBannerDismissed(true)}
                className="p-1 hover:bg-amber-100 dark:hover:bg-amber-900 rounded-lg transition-colors text-amber-700 dark:text-amber-400"
                title="Dismiss alert"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search channels by name, handle, state, or district..."
              className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 shrink-0 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                activeFilter === 'all'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              All ({allAvailableChannels.length})
            </button>
            
            <button
              onClick={() => setActiveFilter('subscribed')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                activeFilter === 'subscribed'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              Subscribed (
                <span className="inline-flex">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={subscribedCount}
                      initial={{ y: -10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 10, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      className="inline-block"
                    >
                      {subscribedCount}
                    </motion.span>
                  </AnimatePresence>
                </span>
                /{MAX_SUBSCRIBED_CHANNELS})
            </button>
          </div>

          {/* 'Unsubscribe/Subscribe All' Toggle Button */}
          <button
            id="btn-toggle-unsubscribe-subscribe-all"
            onClick={handleToggleAllSubscriptions}
            className={`px-3 py-1.5 rounded-xl border transition-all flex items-center justify-between sm:justify-start gap-2 shrink-0 cursor-pointer shadow-2xs active:scale-98 ${
              subscribedCount > 0
                ? 'bg-red-50 hover:bg-red-100 text-red-600 border-red-200 dark:bg-red-950/40 dark:hover:bg-red-900/50 dark:text-red-400 dark:border-red-900/50'
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 dark:border-zinc-700'
            }`}
            title={subscribedCount > 0 ? "Toggle to Unsubscribe from all channels" : "Toggle to Subscribe to all channels (up to 10 max)"}
            aria-label="Unsubscribe/Subscribe All"
          >
            {/* Sliding Toggle Pill */}
            <div
              className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                subscribedCount > 0 ? 'bg-red-600 justify-end' : 'bg-zinc-400 dark:bg-zinc-600 justify-start'
              }`}
            >
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="w-3 h-3 rounded-full bg-white shadow-xs"
              />
            </div>

            <span className="text-xs sm:text-sm font-bold whitespace-nowrap">
              Unsubscribe/Subscribe All
            </span>

            <span
              className={`text-xs sm:text-xs px-1.5 py-0.5 rounded-md font-bold shrink-0 transition-colors ${
                subscribedCount > 0
                  ? 'bg-red-200/70 text-red-800 dark:bg-red-900/80 dark:text-red-200'
                  : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              {subscribedCount > 0 ? `Unsubscribe (${subscribedCount})` : 'Subscribe (10)'}
            </span>
          </button>
        </div>

        {/* Regional State, District & Searchable City Filter Section */}
        <div className="p-3 bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl space-y-2.5">
          {(selectedState !== 'all' || selectedDistrict !== 'all' || selectedCity !== 'all') && (
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-1 flex-wrap">
                {selectedState !== 'all' && (
                  <span className="px-2 py-0.5 bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-xs font-bold rounded-lg flex items-center gap-1">
                    <span>{selectedState}</span>
                    <button
                      onClick={() => handleStateChange('all')}
                      className="hover:text-red-600 dark:hover:text-red-400 ml-0.5 cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {selectedDistrict !== 'all' && (
                  <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold rounded-lg flex items-center gap-1">
                    <span>{selectedDistrict}</span>
                    <button
                      onClick={() => handleDistrictChange('all')}
                      className="hover:text-red-600 dark:hover:text-red-400 ml-0.5 cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {selectedCity !== 'all' && (
                  <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-lg flex items-center gap-1">
                    <span>{selectedCity}</span>
                    <button
                      onClick={() => handleCityChange('all')}
                      className="hover:text-blue-600 dark:hover:text-blue-400 ml-0.5 cursor-pointer"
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
                <span>Clear Location Filter</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {/* Option 1: State Selector */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-red-500" />
                <span>State / Region ({sortedLocations.length})</span>
              </label>
              <select
                id="modal-target-state-select"
                value={draftState}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full h-10 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500 cursor-pointer shadow-2xs truncate"
              >
                <option value="all">🗺️ All States & Regions ({sortedLocations.length})</option>
                {sortedLocations.map((loc) => (
                  <option key={loc.state} value={loc.state}>
                    {loc.state} ({loc.districts.length})
                  </option>
                ))}
              </select>
            </div>

            {/* Option 2: District Selector */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-amber-500" />
                <span>District ({currentDistricts.length})</span>
              </label>
              <select
                id="modal-target-district-select"
                value={draftDistrict}
                onChange={(e) => handleDistrictChange(e.target.value)}
                disabled={!currentStateObj}
                className={`w-full h-10 px-3 py-1.5 rounded-xl text-sm font-semibold outline-none transition-colors shadow-2xs truncate ${
                  currentStateObj
                    ? 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:ring-2 focus:ring-red-500 cursor-pointer'
                    : 'bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 text-zinc-400 cursor-not-allowed'
                }`}
              >
                <option value="all">All Districts ({currentDistricts.length})</option>
                {currentDistricts.map((dist) => (
                  <option key={dist.name} value={dist.name}>
                    {dist.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Option 3: Searchable City Quick-Filter Dropdown */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                <span>City Quick-Filter ({currentCities.length})</span>
              </label>
              <SearchableCityDropdown
                id="modal-target-city-select"
                value={draftCity}
                onChange={handleCityChange}
                cities={currentCities}
                allLabel={`All Cities (${currentCities.length})`}
                optionSuffix=" Channel"
                placeholder="Quick-search city or area..."
                ariaLabel="Quick-filter by City"
                variant="default"
                align="right"
              />
            </div>
          </div>
        </div>

        {/* Channels List */}
        <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/80 pr-1 space-y-1 scrollbar-thin">
          {filteredChannels.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <Tv className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto" />
              <p className="text-sm font-semibold text-zinc-500">
                No channels available on the subscription page.
              </p>
            </div>
          ) : (
            filteredChannels.map((channel) => (
              <div
                key={channel.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-zinc-50 dark:hover:bg-zinc-800/30 px-3 rounded-2xl transition-colors"
              >
                {/* Channel Identity */}
                <div 
                  onClick={() => {
                    onSelectChannel(channel.id);
                    onClose();
                  }}
                  className="flex items-start sm:items-center gap-4 cursor-pointer min-w-0 flex-1"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 flex items-center justify-center font-bold text-base text-blue-700 dark:text-blue-300 shrink-0 shadow-2xs">
                    {channel.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="font-extrabold text-sm sm:text-base transition-colors truncate" style={{ color: '#00008B' }}>
                        {channel.name.replace(/\s*\(Home\)/gi, '').trim()}
                      </h4>
                      {channel.isVerified && (
                        <CheckCircle2 className="w-4 h-4 text-zinc-400 shrink-0" />
                      )}
                      {channel.isJoined ? (
                        <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-bold">
                          Member of the Channel
                        </span>
                      ) : channel.isSubscribed ? (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                          Subscribed Channel
                        </span>
                      ) : null}

                      {/* State & City Tag */}
                      {(channel.locationInfo?.district || channel.locationInfo?.state) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold border border-zinc-200 dark:border-zinc-700">
                          <MapPin className="w-2.5 h-2.5 text-red-500 shrink-0" />
                          <span>
                            {channel.locationInfo.district ? `${channel.locationInfo.district}, ` : ''}
                            {channel.locationInfo.state}
                          </span>
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 space-x-1.5 truncate">
                      <span className="font-medium">{channel.handle}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                        <motion.span
                          key={channel.subscribersCount || channel.subscribers}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                          className="font-bold text-zinc-800 dark:text-zinc-200"
                        >
                          {formatCount(
                            String(channel.subscribersCount || channel.subscribers || '0')
                              .replace(/\b(members|subscribers|subscriber|member|subs)\b/gi, '')
                              .trim()
                          )}
                        </motion.span>
                        <span className="text-zinc-500 dark:text-zinc-400 font-normal">subscribers</span>
                      </span>
                      <span>•</span>
                      <span>{channel.videosCount} videos</span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-1">
                      {channel.description}
                    </p>
                  </div>
                </div>

                {/* Actions: Subscribe toggle + Visit */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {Boolean(
                    channel.isJoined ||
                    channel.channelType === 'home' ||
                    channel.id === 'ch-home' ||
                    channel.id === 'ch-district-westgodavari' ||
                    channel.name?.toLowerCase() === 'west godavari' ||
                    channel.name?.toLowerCase() === 'tadepalligudem'
                  ) ? (
                    <span
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1.5 select-none"
                      title="This is your joined home station"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>My Joined Channel</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        if (subscribedCount >= MAX_SUBSCRIBED_CHANNELS && !channel.isSubscribed) {
                          setToastMessage(`⚠️ Subscription limit reached (${MAX_SUBSCRIBED_CHANNELS}/${MAX_SUBSCRIBED_CHANNELS}). Please unsubscribe from a channel first.`);
                          setTimeout(() => setToastMessage(null), 3500);
                          return;
                        }
                        const res = onToggleSubscribe(channel.id);
                        if (res !== false && !channel.isSubscribed) {
                          if (onUpdateChannel) {
                            onUpdateChannel(channel.id, { notificationPreference: 'personalized' });
                          }
                        }
                      }}
                      className={`px-3 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer border shadow-2xs ${
                        channel.isSubscribed
                          ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950 border-emerald-700 dark:border-emerald-400 hover:bg-emerald-700 dark:hover:bg-emerald-400'
                          : 'bg-[#00008B] text-white dark:bg-blue-900 border-[#00008B] dark:border-blue-800 hover:bg-blue-950 dark:hover:bg-blue-800'
                      }`}
                      title={channel.isSubscribed ? "Subscribed" : "Subscribe"}
                    >
                      {channel.isSubscribed ? <Check className="w-3.5 h-3.5 text-white dark:text-zinc-950" /> : <Bell className="w-3.5 h-3.5 text-white" />}
                      <span>{channel.isSubscribed ? 'Subscribed' : 'Subscribe'}</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      onSelectChannel(channel.id);
                      onClose();
                    }}
                    className="px-3 py-2 rounded-xl text-sm font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1"
                    title="View Channel"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Visit</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 bg-zinc-900 text-white rounded-2xl shadow-2xl border border-zinc-700 flex items-center gap-2.5 animate-in slide-in-from-bottom-5 duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold">{toastMessage}</span>
          </div>
        )}

        {/* Modal Footer */}
        <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span>Manage notifications and dispatches from subscribed creators</span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 font-bold text-zinc-800 dark:text-zinc-200 transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
