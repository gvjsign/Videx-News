import React, { useState, useMemo } from 'react';
import {
  Tv,
  Search,
  CheckCircle2,
  Eye,
  Building,
  Filter,
  Check,
  Globe,
  Radio,
  PlusCircle,
  Users,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Layers,
  Award,
  X,
  ChevronDown,
  RotateCcw,
  Edit3,
  Megaphone,
} from 'lucide-react';
import { Channel } from '../../types';
import { AdminEditChannelModal } from '../AdminEditChannelModal';
import { ChannelSponsoredAdsManager } from '../ChannelSponsoredAdsManager';
import {
  MAX_ADS_PER_CHANNEL,
  getChannelAdSummary,
  updateChannelAdSpaceConfig,
  CHANNEL_SPONSORED_ADS_EVENT,
  CHANNEL_ADSPACE_CONFIG_EVENT,
} from '../../utils/channelSponsoredAdUtils';

interface AdminChannelsTabProps {
  channels?: Channel[];
  onSelectChannel?: (channelId: string) => void;
  onUpdateChannel?: (channel: Channel) => void;
  onOpenCreateChannel?: () => void;
}

export const AdminChannelsTab: React.FC<AdminChannelsTabProps> = ({
  channels = [],
  onSelectChannel,
  onUpdateChannel,
  onOpenCreateChannel,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);
  const [managingAdsChannel, setManagingAdsChannel] = useState<Channel | null>(null);
  const [adConfigTick, setAdConfigTick] = useState(0);

  React.useEffect(() => {
    const syncAds = () => setAdConfigTick((t) => t + 1);
    window.addEventListener(CHANNEL_SPONSORED_ADS_EVENT, syncAds);
    window.addEventListener(CHANNEL_ADSPACE_CONFIG_EVENT, syncAds);
    return () => {
      window.removeEventListener(CHANNEL_SPONSORED_ADS_EVENT, syncAds);
      window.removeEventListener(CHANNEL_ADSPACE_CONFIG_EVENT, syncAds);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  // Filter channels - only district level channels, specifically filtering out any generic state news remnants
  const districtChannels = useMemo(() => {
    return channels
      .filter(c => {
        const name = (c.name || '').toLowerCase();
        if (name.includes('state news') || name.includes('ap state')) return false;
        if (c.id === 'ch-home' && (c.name === 'Your Channel' || c.name === 'Alex Johnson' || c.name === 'gvksign' || !c.locationInfo?.district)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const distA = a.locationInfo?.district || a.name || '';
        const distB = b.locationInfo?.district || b.name || '';
        return distA.localeCompare(distB, undefined, { sensitivity: 'base' });
      });
  }, [channels]);

  // Extract all available states and station counts in alphabetical order
  const availableStates = useMemo(() => {
    const stateCounts = new Map<string, number>();
    districtChannels.forEach(c => {
      const isWG = c.id === 'ch-district-westgodavari' || (c.name || '').toLowerCase().includes('west godavari') || (c.locationInfo?.district || '').toLowerCase().includes('west godavari');
      const stateName = isWG ? 'Andhra Pradesh' : (c.locationInfo?.state || 'Andhra Pradesh');
      stateCounts.set(stateName, (stateCounts.get(stateName) || 0) + 1);
    });
    return Array.from(stateCounts.entries())
      .map(([state, count]) => ({ state, count }))
      .sort((a, b) => a.state.localeCompare(b.state, undefined, { sensitivity: 'base' }));
  }, [districtChannels]);

  // Telemetry across all district stations
  const networkSummary = useMemo(() => {
    const totalSubs = districtChannels.reduce((acc, c) => acc + (c.subscribersCount || 100000), 0);
    const totalVideos = districtChannels.reduce((acc, c) => acc + (c.videosCount || 0), 0);
    return {
      activeCount: districtChannels.length,
      totalSubs,
      totalVideos,
      statesCount: availableStates.length,
    };
  }, [districtChannels, availableStates]);

  // Filtered district channels based on State and Search, fixed in strict Alphabetical Order (A-Z)
  const filteredChannels = useMemo(() => {
    return districtChannels.filter(c => {
      const channelDistrict = c.locationInfo?.district || c.name || '';
      const isWG = c.id === 'ch-district-westgodavari' || (c.name || '').toLowerCase().includes('west godavari') || (c.locationInfo?.district || '').toLowerCase().includes('west godavari');
      const channelState = isWG ? 'Andhra Pradesh' : (c.locationInfo?.state || 'Andhra Pradesh');

      // 1. State Filter
      if (selectedState !== 'all') {
        if (channelState.toLowerCase() !== selectedState.toLowerCase()) {
          return false;
        }
      }

      // 2. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesQuery =
          c.name.toLowerCase().includes(q) ||
          c.handle.toLowerCase().includes(q) ||
          channelDistrict.toLowerCase().includes(q) ||
          channelState.toLowerCase().includes(q) ||
          (c.description && c.description.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      return true;
    }).sort((a, b) => {
      const distA = a.locationInfo?.district || a.name || '';
      const distB = b.locationInfo?.district || b.name || '';
      return distA.localeCompare(distB, undefined, { sensitivity: 'base' });
    });
  }, [districtChannels, selectedState, searchQuery]);

  const formatSubsDisplay = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${Math.round(num / 1000)}K`;
    return num.toString();
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-semibold flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="text-xs opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-xs font-black uppercase tracking-wider flex items-center gap-1 border border-red-200 dark:border-red-900/50">
              <Tv className="w-3 h-3" />
              Broadcasting Governance
            </span>
            <span className="px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-bold">
              District Stations Network
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Tv className="w-6 h-6 text-red-500 shrink-0" />
            <span>District Channels Governance</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
            District broadcast station management, audience telemetry, and station operations.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {onOpenCreateChannel && (
            <button
              id="btn-admin-tab-create-channels"
              onClick={onOpenCreateChannel}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold rounded-2xl transition-all shadow-md hover:shadow-red-600/25 cursor-pointer active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Multiple Channels</span>
            </button>
          )}

          <div className="text-xs font-bold text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-3.5 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 flex items-center gap-2 shadow-2xs">
            <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />
            <span>Active Stations: <strong className="text-zinc-900 dark:text-white font-black text-sm">{districtChannels.length}</strong></span>
          </div>

          {/* State / Region Filter placed beside Active Stations */}
          <div className="relative">
            <select
              id="select-admin-state-filter"
              value={selectedState}
              onChange={e => setSelectedState(e.target.value)}
              className="pl-8 pr-8 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white font-semibold outline-none focus:ring-2 focus:ring-red-500/30 cursor-pointer shadow-xs appearance-none"
            >
              <option value="all">All States ({districtChannels.length} stations)</option>
              {availableStates.map(s => (
                <option key={s.state} value={s.state}>
                  {s.state} ({s.count} station{s.count === 1 ? '' : 's'})
                </option>
              ))}
            </select>
            <MapPin className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none" />
            <ChevronDown className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* NETWORK TELEMETRY CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Active Stations</div>
          <div className="text-xl font-black text-zinc-900 dark:text-white mt-1">
            {networkSummary.activeCount}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">District broadcast hubs</div>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Total Audience</div>
          <div className="text-xl font-black text-blue-600 dark:text-blue-400 mt-1">
            {formatSubsDisplay(networkSummary.totalSubs)}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Subscriber reach</div>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Telecasts</div>
          <div className="text-xl font-black text-purple-600 dark:text-purple-400 mt-1">
            {networkSummary.totalVideos}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Total bulletin videos</div>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Coverage States</div>
          <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {networkSummary.statesCount}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">States & Territories</div>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="p-4 rounded-3xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 shadow-xs">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            id="input-admin-search-stations"
            type="text"
            placeholder="Search stations by district name, handle, city, or keywords..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500/30 shadow-xs placeholder-zinc-400 font-medium"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs font-bold text-zinc-600 dark:text-zinc-400 px-1">
        <span>
          Showing <strong className="text-zinc-900 dark:text-white">{filteredChannels.length}</strong> of {districtChannels.length} district broadcast stations
          {selectedState !== 'all' && (
            <>
              {' '}in <span className="text-red-600 dark:text-red-400 font-extrabold">{selectedState}</span>
            </>
          )}
        </span>
        {(searchQuery || selectedState !== 'all') && (
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedState('all');
            }}
            className="text-red-600 dark:text-red-400 hover:underline cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* DISTRICT CHANNELS TABLE */}
      {filteredChannels.length > 0 ? (
        <div className="overflow-x-auto rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-zinc-50 dark:bg-zinc-950/60 text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="px-5 py-3.5 font-bold uppercase text-xs tracking-wider">District Channel Station</th>
                <th className="px-5 py-3.5 font-bold uppercase text-xs tracking-wider">Coverage Area</th>
                <th className="px-5 py-3.5 font-bold uppercase text-xs tracking-wider">Subscribers & Audience</th>
                <th className="px-5 py-3.5 font-bold uppercase text-xs tracking-wider">Telecasts</th>
                <th className="px-5 py-3.5 font-bold uppercase text-xs tracking-wider">AdSpace (Max {MAX_ADS_PER_CHANNEL})</th>
                <th className="px-5 py-3.5 font-bold uppercase text-xs tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80" data-ad-tick={adConfigTick}>
              {filteredChannels.map(channel => {
                const channelState = channel.locationInfo?.state || 'Telangana';
                const adSummary = getChannelAdSummary(channel.id, channel.name);

                return (
                  <tr key={channel.id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors group">
                    {/* Channel & Handle */}
                    <td className="px-5 py-4">
                      <div>
                        <div className="font-extrabold text-zinc-900 dark:text-white flex items-center gap-1.5 text-sm group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                          <span>{channel.name}</span>
                          {channel.isJoined && (
                            <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 text-xs font-black rounded-md uppercase">
                              HOME
                            </span>
                          )}
                        </div>
                        <div className="text-zinc-500 text-xs font-mono">{channel.handle}</div>
                      </div>
                    </td>

                    {/* Coverage Area (States only) */}
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedState(channelState)}
                        className="font-bold text-zinc-900 dark:text-white hover:text-red-600 dark:hover:text-red-400 flex items-center gap-1.5 cursor-pointer text-left transition-colors group/state"
                        title={`Filter stations in ${channelState}`}
                      >
                        <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 group-hover/state:scale-110 transition-transform" />
                        <span className="hover:underline underline-offset-2">{channelState}</span>
                      </button>
                    </td>

                    {/* Subscribers */}
                    <td className="px-5 py-4 font-bold text-zinc-900 dark:text-white">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-500" />
                        <span>{channel.subscribers || '100K+'} Viewers</span>
                      </div>
                    </td>

                    {/* Telecasts */}
                    <td className="px-5 py-4">
                      <div className="text-zinc-800 dark:text-zinc-200 font-bold">
                        {channel.videosCount || 0} Telecasts
                      </div>
                      <div className="text-xs text-zinc-400 font-medium">Daily newsfeed sync</div>
                    </td>

                    {/* AdSpace (Controlled by Channel Management, up to 100 Ads/channel) */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const nextEnabled = !adSummary.enabled;
                            updateChannelAdSpaceConfig(channel.id, { enabled: nextEnabled });
                            showToast(`${channel.name} AdSpace ${nextEnabled ? 'enabled' : 'disabled'}`);
                          }}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase cursor-pointer border transition ${
                            adSummary.enabled
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500 border-zinc-300 dark:border-zinc-700'
                          }`}
                          title="Toggle AdSpace for this channel"
                        >
                          {adSummary.enabled ? 'ON' : 'OFF'}
                        </button>
                        <span className="font-mono font-bold text-xs text-zinc-800 dark:text-zinc-200">
                          {adSummary.total}/{adSummary.maxAds} Ads
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">
                        {adSummary.active} active • {adSummary.rotationSeconds}s cycle
                      </div>
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setManagingAdsChannel(channel)}
                          className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs border border-amber-200/70 dark:border-amber-800/50"
                          title={`Manage up to ${MAX_ADS_PER_CHANNEL} ads for ${channel.name}`}
                        >
                          <Megaphone className="w-3.5 h-3.5" />
                          <span>Ads ({adSummary.total}/{adSummary.maxAds})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingChannel(channel)}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs border border-red-200/60 dark:border-red-900/40"
                          title="Admin: Edit District Station"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        {onSelectChannel && (
                          <button
                            onClick={() => onSelectChannel(channel.id)}
                            className="px-3.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                          >
                            <Eye className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
                            <span>View Station</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-12 text-center rounded-3xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
            <Tv className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              No district stations found
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
              There are currently no active broadcasting channels registered matching your search criteria.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedState('all');
              }}
              className="px-4 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-bold hover:bg-zinc-300 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
            {onOpenCreateChannel && (
              <button
                onClick={onOpenCreateChannel}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors shadow-sm flex items-center gap-1.5"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Create District Channels</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Admin District Channel Editor Modal */}
      <AdminEditChannelModal
        isOpen={Boolean(editingChannel)}
        onClose={() => setEditingChannel(null)}
        channel={editingChannel}
        channels={channels}
        onUpdateChannel={(updated) => {
          onUpdateChannel?.(updated);
          setEditingChannel(null);
          showToast(`✓ Station "${updated.name}" updated successfully`);
        }}
      />

      {/* Channel Management AdSpace Modal (Up to 100 Ads per Channel) */}
      {managingAdsChannel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setManagingAdsChannel(null)}
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30 flex items-center justify-center">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-zinc-900 dark:text-white">
                    {managingAdsChannel.name} — Channel AdSpace
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Channel Management controls up to {MAX_ADS_PER_CHANNEL} ads per channel
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setManagingAdsChannel(null)}
                className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                aria-label="Close channel AdSpace modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 sm:p-5 overflow-y-auto flex-1">
              <ChannelSponsoredAdsManager
                channelId={managingAdsChannel.id}
                channelName={managingAdsChannel.name}
                canManageChannelConfig={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
