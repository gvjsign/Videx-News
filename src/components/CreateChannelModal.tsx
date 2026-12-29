import React, { useState, useMemo } from 'react';
import { 
  X, Tv, CheckCircle2, Sparkles, Image as ImageIcon, 
  Layers, Compass, Globe, ArrowRight, MapPin, Building2, 
  Grid, Check, Search, CheckSquare, Square, RefreshCw, Filter,
  ShieldAlert, Radio
} from 'lucide-react';
import { Channel } from '../types';
import { StateLocation } from '../data/indiaLocations';
import { COUNTRIES } from '../data/countries';
import { useLocations } from '../hooks/useLocations';
import { CHANNEL_100_BANNERS } from '../data/channelBanners';
import { formatChannelHandle } from '../utils/formatUtils';

interface CreateChannelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateChannel: (channel: Channel) => void;
  onCreateMultipleChannels?: (channels: Channel[]) => void;
  channels: Channel[];
}

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
];

export const CreateChannelModal: React.FC<CreateChannelModalProps> = ({
  isOpen,
  onClose,
  onCreateChannel,
  onCreateMultipleChannels,
  channels = [],
}) => {
  // Mode selection: 'single' or 'multiple'
  
  const { countryCode, locations: activeLocations } = useLocations();
  const countryName = COUNTRIES.find((c) => c.code === countryCode)?.name || 'Local';
  
  // Location States (Alphabetical A-Z)
  const defaultState = activeLocations[1] || activeLocations[0]; // Alaska
  const defaultDistrict = defaultState.districts?.[0]?.name || 'District 1';

  // --- Single Channel State ---
  const [selectedState, setSelectedState] = useState<string>(defaultState.state);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(defaultDistrict);
  const [name, setName] = useState(defaultDistrict);
  const [handle, setHandle] = useState(`@${defaultDistrict.toLowerCase().replace(/[^a-z0-9]/g, '')}`);
  const [selectedAvatar, setSelectedAvatar] = useState<string>('');
  const [selectedBanner, setSelectedBanner] = useState(CHANNEL_100_BANNERS[0].url);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Multi-District Channel State ---
  const [multiSelectedState, setMultiSelectedState] = useState<string>(defaultState.state);
  const [districtSearchQuery, setDistrictSearchQuery] = useState('');
  const [selectedDistrictNames, setSelectedDistrictNames] = useState<string[]>([]);
  const [bannerAssignmentMode, setBannerAssignmentMode] = useState<'random' | 'curated'>('random');
  const [multiIsSubmitting, setMultiIsSubmitting] = useState(false);
  const [creationProgress, setCreationProgress] = useState<{ current: number; total: number } | null>(null);

  const sortedLocations = useMemo(() => {
    return [...activeLocations].sort((a, b) => a.state.localeCompare(b.state, undefined, { sensitivity: 'base' }));
  }, [activeLocations]);

  // Existing channel lookup sets for names, location keys, and handles
  const existingDistrictSet = useMemo(() => {
    const set = new Set<string>();
    channels.forEach((c) => {
      if (c.name) set.add(c.name.trim().toLowerCase());
      if (c.locationInfo?.district) {
        set.add(`${c.locationInfo.state?.toLowerCase() || ''}:${c.locationInfo.district.toLowerCase()}`);
        set.add(c.locationInfo.district.toLowerCase());
      }
    });
    return set;
  }, [channels]);

  const existingHandleSet = useMemo(() => {
    const set = new Set<string>();
    channels.forEach((c) => {
      if (c.handle) set.add(formatChannelHandle(c.handle, c.name).toLowerCase());
      if (c.id) set.add(formatChannelHandle(c.id).toLowerCase());
      if (c.name) set.add(formatChannelHandle(c.name).toLowerCase());
    });
    return set;
  }, [channels]);

  const isHandleAlreadyTaken = (handleVal: string, fallbackName?: string) => {
    const formatted = formatChannelHandle(handleVal, fallbackName).toLowerCase();
    return existingHandleSet.has(formatted);
  };

  const isDistrictAlreadyCreated = (distName: string, stateName: string) => {
    const keyWithState = `${stateName.toLowerCase()}:${distName.toLowerCase()}`;
    const distHandle = formatChannelHandle(`@${distName.toLowerCase().replace(/[^a-z0-9]/g, '')}`, distName).toLowerCase();
    return (
      existingDistrictSet.has(distName.trim().toLowerCase()) ||
      existingDistrictSet.has(keyWithState) ||
      existingHandleSet.has(distHandle)
    );
  };

  const isSingleHandleDuplicate = isHandleAlreadyTaken(handle, name);
  const isSingleAlreadyCreated = isDistrictAlreadyCreated(name, selectedState) || isSingleHandleDuplicate;

  // Multi-district current state info
  const multiCurrentStateObj = useMemo(() => {
    return sortedLocations.find((s) => s.state === multiSelectedState) || sortedLocations[0];
  }, [sortedLocations, multiSelectedState]);

  // Filtered districts for multi mode
  const filteredMultiDistricts = useMemo(() => {
    const q = districtSearchQuery.trim().toLowerCase();
    const list = multiCurrentStateObj?.districts || [];
    return [...list]
      .filter((d) => {
        if (!q) return true;
        return d.name.toLowerCase().includes(q) || (d.cities && d.cities.some((c) => c.toLowerCase().includes(q)));
      })
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }, [multiCurrentStateObj, districtSearchQuery]);

  // Available (uncreated) districts in current state
  const availableDistrictsInState = useMemo(() => {
    const list = multiCurrentStateObj?.districts || [];
    return [...list]
      .filter((d) => !isDistrictAlreadyCreated(d.name, multiSelectedState))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }, [multiCurrentStateObj, multiSelectedState, existingDistrictSet, existingHandleSet]);

  // Handle Multi-district state change
  const handleMultiStateChange = (stateName: string) => {
    setMultiSelectedState(stateName);
    setSelectedDistrictNames([]);
    setDistrictSearchQuery('');
  };

  // Toggle district selection in multi mode
  const toggleDistrictSelection = (distName: string) => {
    if (isDistrictAlreadyCreated(distName, multiSelectedState)) return;
    setSelectedDistrictNames((prev) =>
      prev.includes(distName) ? prev.filter((d) => d !== distName) : [...prev, distName]
    );
  };

  // Select all available in current state
  const handleSelectAllAvailable = () => {
    const uncreatedNames = availableDistrictsInState.map((d) => d.name);
    setSelectedDistrictNames(uncreatedNames);
  };

  // Clear selection
  const handleClearSelection = () => {
    setSelectedDistrictNames([]);
  };

  // --- Single Channel Handlers ---
  const currentStateObj = sortedLocations.find((s) => s.state === selectedState) || sortedLocations[0];
  const currentDistricts = useMemo(() => {
    return currentStateObj
      ? [...currentStateObj.districts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
      : [];
  }, [currentStateObj]);

  const handleStateChange = (stateName: string) => {
    setSelectedState(stateName);
    const foundState = sortedLocations.find((s) => s.state === stateName);
    if (foundState && foundState.districts.length > 0) {
      const sortedDists = [...foundState.districts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
      const firstDistrict = sortedDists[0];
      applyDistrictSelection(firstDistrict.name);
    }
  };

  const applyDistrictSelection = (districtName: string) => {
    setSelectedDistrict(districtName);
    setName(districtName);
    const cleanSlug = districtName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 20);
    setHandle(`@${cleanSlug || 'districtchannel'}`);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!handle || handle.startsWith('@')) {
      const slug = val
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 20);
      setHandle(`@${slug}`);
    }
  };

  // Submit Single Channel
  const handleSubmitSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSingleAlreadyCreated) return;

    setIsSubmitting(true);
    let finalHandle = handle.startsWith('@') ? handle : `@${handle}`;
    let counter = 1;
    let baseHandle = finalHandle;
    while (existingHandleSet.has(formatChannelHandle(finalHandle).toLowerCase())) {
      finalHandle = `${baseHandle}${counter}`;
      counter++;
    }

    const trimmedCustom = customAvatarUrl.trim();
    const autoAvatar = trimmedCustom || selectedAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(name.trim())}&background=dc2626&color=fff&size=200&bold=true`;

    const newChannel: Channel = {
      id: `ch-created-${Date.now()}`,
      name: name.trim(),
      handle: finalHandle,
      avatar: autoAvatar,
      bannerUrl: selectedBanner,
      subscribers: '1',
      subscribersCount: 1,
      videosCount: 0,
      description: `Welcome to the official ${name.trim()} regional channel (${selectedDistrict}, ${selectedState}, ${countryName}). Broadcasting local breaking news, documentaries, bulletins, and community updates.`,
      isVerified: false,
      isSubscribed: false,
      joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      channelType: 'created',
      isCreatedByUser: true,
      locationInfo: {
        country: countryCode,
        state: selectedState,
        district: selectedDistrict,
      },
    };

    setTimeout(() => {
      onCreateChannel(newChannel);
      setIsSubmitting(false);
      onClose();
    }, 300);
  };

  // Submit Multiple Channels
  const handleBatchCreateChannels = () => {
    if (selectedDistrictNames.length === 0) return;

    setMultiIsSubmitting(true);
    setCreationProgress({ current: 0, total: selectedDistrictNames.length });

    const newlyCreatedList: Channel[] = [];
    const timestamp = Date.now();
    const batchHandleSet = new Set<string>();

    selectedDistrictNames.forEach((districtName, index) => {
      const cleanSlug = districtName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 20);
      
      let baseSlug = `@${cleanSlug || 'channel'}`;
      let finalHandle = formatChannelHandle(baseSlug, districtName);
      let lowerHandle = finalHandle.toLowerCase();

      // Check if handle is already taken by existing channel or within this batch
      if (existingHandleSet.has(lowerHandle) || batchHandleSet.has(lowerHandle)) {
        // Disambiguate with state name
        const stateSlug = multiSelectedState.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10);
        baseSlug = `@${cleanSlug}_${stateSlug}`;
        finalHandle = formatChannelHandle(baseSlug, districtName);
        lowerHandle = finalHandle.toLowerCase();
      }

      // If still duplicate, append numbers to ensure we NEVER create a page with the same handle
      let counter = 1;
      while (existingHandleSet.has(lowerHandle) || batchHandleSet.has(lowerHandle)) {
        finalHandle = formatChannelHandle(`${baseSlug}${counter}`, districtName);
        lowerHandle = finalHandle.toLowerCase();
        counter++;
      }

      batchHandleSet.add(lowerHandle);

      const bannerIndex = (index * 7) % CHANNEL_100_BANNERS.length;
      const banner = CHANNEL_100_BANNERS[bannerIndex]?.url || CHANNEL_100_BANNERS[0].url;

      // Generates vibrant distinct UI Avatar
      const colors = ['dc2626', '2563eb', '059669', '7c3aed', 'd97706', '0891b2', '4f46e5', 'be123c'];
      const bgColor = colors[index % colors.length];
      const autoAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(districtName)}&background=${bgColor}&color=fff&size=200&bold=true`;

      const channelItem: Channel = {
        id: `ch-created-${timestamp}-${index}`,
        name: districtName,
        handle: finalHandle,
        avatar: autoAvatar,
        bannerUrl: banner,
        subscribers: '1',
        subscribersCount: 1,
        videosCount: 0,
        description: `Welcome to the official ${districtName} regional news channel (${districtName}, ${multiSelectedState}, ${countryName}). Real-time local news bulletins, community stories, and administrative updates.`,
        isVerified: false,
        isSubscribed: false,
        joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        channelType: 'created',
        isCreatedByUser: true,
        locationInfo: {
          country: countryCode,
          state: multiSelectedState,
          district: districtName,
        },
      };

      newlyCreatedList.push(channelItem);
    });

    setTimeout(() => {
      if (onCreateMultipleChannels) {
        onCreateMultipleChannels(newlyCreatedList);
      } else {
        newlyCreatedList.forEach((c) => onCreateChannel(c));
      }
      setMultiIsSubmitting(false);
      setCreationProgress(null);
      setSelectedDistrictNames([]);
      onClose();
    }, 400);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-md animate-in fade-in duration-200" id="create-channel-modal-backdrop">
      <div 
        className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 max-w-3xl w-full p-5 sm:p-7 shadow-2xl max-h-[92vh] flex flex-col overflow-hidden text-zinc-900 dark:text-zinc-100 relative"
        id="create-channel-modal-container"
      >
        {/* Close Button */}
        <button
          id="btn-close-create-channel-modal"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-white bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors z-10"
          title="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="space-y-3 shrink-0 pr-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider">
              <Tv className="w-3.5 h-3.5" />
              <span>Channel Studio • {countryName}</span>
            </div></div>

          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
              'Create Regional City Channels'
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              'Select multiple districts at once to generate batch broadcast hubs.'
            </p>
          </div>
        </div>

        {/* Modal Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto pr-1 my-4 space-y-5">
          /* MULTIPLE DISTRICTS AT A TIME (BATCH CREATION MODE)          */
            /* ============================================================ */
            <div className="space-y-4">
              {/* State Selector & Filter Header */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-red-600/10 text-red-600 dark:text-red-400">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                        Select State / Region
                      </h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {multiCurrentStateObj.districts.length} total districts available in {multiSelectedState}
                      </p>
                    </div>
                  </div>

                  <select
                    id="select-multi-state"
                    value={multiSelectedState}
                    onChange={(e) => handleMultiStateChange(e.target.value)}
                    className="px-3.5 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-bold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500 cursor-pointer shadow-xs"
                  >
                    {sortedLocations.map((loc) => (
                      <option key={loc.state} value={loc.state}>
                        {loc.state} ({loc.districts.length} Cities)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Search & Bulk Select Controls */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800/80">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input
                      id="input-multi-district-search"
                      type="text"
                      value={districtSearchQuery}
                      onChange={(e) => setDistrictSearchQuery(e.target.value)}
                      placeholder={`Search districts in ${multiSelectedState}...`}
                      className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-[15px] font-semibold text-zinc-900 dark:text-white placeholder-zinc-400 outline-none focus:ring-2 focus:ring-red-500"
                    />
                    {districtSearchQuery && (
                      <button
                        onClick={() => setDistrictSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      id="btn-select-all-districts"
                      type="button"
                      onClick={handleSelectAllAvailable}
                      disabled={availableDistrictsInState.length === 0}
                      className="px-3 py-1.5 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 disabled:opacity-40 text-zinc-800 dark:text-zinc-200 font-bold text-sm flex items-center gap-1.5 transition-colors"
                    >
                      <CheckSquare className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                      <span>Select All Available ({availableDistrictsInState.length})</span>
                    </button>

                    {selectedDistrictNames.length > 0 && (
                      <button
                        id="btn-clear-selected-districts"
                        type="button"
                        onClick={handleClearSelection}
                        className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-bold text-sm transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Cities Multi-Select Grid */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Grid className="w-3.5 h-3.5 text-red-500" />
                    <span>Cities Grid ({filteredMultiDistricts.length} displayed)</span>
                  </span>
                  <span className="text-xs font-extrabold text-red-600 dark:text-red-400">
                    {selectedDistrictNames.length} selected for batch creation
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto p-1">
                  {filteredMultiDistricts.map((district) => {
                    const alreadyCreated = isDistrictAlreadyCreated(district.name, multiSelectedState);
                    const isSelected = selectedDistrictNames.includes(district.name);

                    return (
                      <button
                        key={district.name}
                        type="button"
                        disabled={alreadyCreated}
                        onClick={() => toggleDistrictSelection(district.name)}
                        className={`p-3 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                          alreadyCreated
                            ? 'bg-zinc-100/70 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-800/60 opacity-60 cursor-not-allowed'
                            : isSelected
                            ? 'bg-red-500/10 dark:bg-red-950/40 border-red-500 dark:border-red-600 ring-2 ring-red-500/20 shadow-xs'
                            : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-red-300 dark:hover:border-zinc-700 hover:shadow-xs'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-xl font-extrabold text-sm flex items-center justify-center uppercase shrink-0 transition-transform ${
                                alreadyCreated
                                  ? 'bg-zinc-300 dark:bg-zinc-800 text-zinc-500'
                                  : isSelected
                                  ? 'bg-red-600 text-white scale-105 shadow-xs'
                                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                              }`}
                            >
                              {district.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <h5 className="font-extrabold text-sm sm:text-sm text-zinc-900 dark:text-white truncate">
                                {district.name}
                              </h5>
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono truncate">
                                @{district.name.toLowerCase().replace(/[^a-z0-9]/g, '')}
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0 pt-0.5">
                            {alreadyCreated ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20">
                                <Check className="w-2.5 h-2.5" />
                                Created
                              </span>
                            ) : isSelected ? (
                              <div className="w-5 h-5 rounded-lg bg-red-600 text-white flex items-center justify-center shadow-xs">
                                <Check className="w-3.5 h-3.5" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-lg border-2 border-zinc-300 dark:border-zinc-700 hover:border-red-400" />
                            )}
                          </div>
                        </div>

                        {district.cities && district.cities.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                            <span>{district.cities.length} mandals/cities</span>
                            <span className="truncate max-w-[110px] text-zinc-400">
                              {district.cities.slice(0, 2).join(', ')}...
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Batch Channels Summary & Options */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-bold text-zinc-800 dark:text-zinc-200">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Auto-Configured for Every Selected City:</span>
                  </div>
                  <ul className="text-xs text-zinc-500 dark:text-zinc-400 space-y-0.5 list-disc list-inside">
                    <li>High-contrast district avatar monogram and HD channel banner</li>
                    <li>Official regional handle (e.g. <span className="font-mono text-zinc-700 dark:text-zinc-300">@districtname</span>)</li>
                    <li>Synchronized to Firestore Cloud database immediately</li>
                  </ul>
                </div>

                <div className="px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shrink-0 text-center w-full sm:w-auto">
                  <span className="text-xs uppercase font-bold text-zinc-400 block">Selected State</span>
                  <span className="font-extrabold text-xs text-red-600 dark:text-red-400">{multiSelectedState}</span>
                </div>
              </div>
            </div>
        </div>

        {/* Modal Bottom Action Footer */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span>
              {selectedDistrictNames.length === 0
                ? `Choose one or more districts from ${multiSelectedState}`
                : `Ready to create ${selectedDistrictNames.length} city channels`}
            </span>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-sm font-bold text-zinc-700 dark:text-zinc-300 transition-colors"
            >
              Cancel
            </button>
            <button
              id="btn-batch-create-submit"
              type="button"
              onClick={handleBatchCreateChannels}
              disabled={multiIsSubmitting || selectedDistrictNames.length === 0}
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white text-sm font-bold transition-all shadow-md shadow-red-600/20 flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {multiIsSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Creating {selectedDistrictNames.length} Channels...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Create {selectedDistrictNames.length || ''} City Channels</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
