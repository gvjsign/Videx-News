import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Tv,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Save,
  Image as ImageIcon,
  AlertCircle,
  Radio,
  Megaphone,
} from 'lucide-react';
import { Channel } from '../types';
import { useLocations } from '../hooks/useLocations';
import { CHANNEL_100_BANNERS } from '../data/channelBanners';
import { formatChannelHandle } from '../utils/formatUtils';
import {
  MAX_ADS_PER_CHANNEL,
  getChannelAdSpaceConfig,
  updateChannelAdSpaceConfig,
} from '../utils/channelSponsoredAdUtils';

interface AdminEditChannelModalProps {
  isOpen: boolean;
  onClose: () => void;
  channel: Channel | null;
  onUpdateChannel: (channel: Channel) => void;
  channels?: Channel[];
}

export const AdminEditChannelModal: React.FC<AdminEditChannelModalProps> = ({
  isOpen,
  onClose,
  channel,
  onUpdateChannel,
  channels = [],
}) => {
  const { countryCode, locations: activeLocations } = useLocations();

  // Alphabetically sorted locations
  const sortedLocations = useMemo(() => {
    return [...activeLocations].sort((a, b) =>
      a.state.localeCompare(b.state, undefined, { sensitivity: 'base' })
    );
  }, [activeLocations]);

  // Initial State derived from channel or first location
  const initialSelectedState = useMemo(() => {
    if (!channel) return sortedLocations[0]?.state || 'Telangana';
    const stateFromLoc = channel.locationInfo?.state;
    if (stateFromLoc && sortedLocations.some((s) => s.state.toLowerCase() === stateFromLoc.toLowerCase())) {
      return sortedLocations.find((s) => s.state.toLowerCase() === stateFromLoc.toLowerCase())!.state;
    }
    // Fallback detection
    if (channel.id.includes('westgodavari') || channel.name.toLowerCase().includes('godavari')) return 'Andhra Pradesh';
    return sortedLocations[0]?.state || 'Telangana';
  }, [channel, sortedLocations]);

  const [selectedState, setSelectedState] = useState<string>(initialSelectedState);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [channelName, setChannelName] = useState<string>('');
  const [channelHandle, setChannelHandle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [bannerUrl, setBannerUrl] = useState<string>('');
  const [customBannerUrl, setCustomBannerUrl] = useState<string>('');
  const [socialLinks, setSocialLinks] = useState({
    whatsapp: '',
    twitter: '',
    facebook: '',
    linkedin: '',
    instagram: '',
    youtube: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [adSpaceEnabled, setAdSpaceEnabled] = useState<boolean>(true);
  const [adSpaceMaxAds, setAdSpaceMaxAds] = useState<number>(MAX_ADS_PER_CHANNEL);
  const [adSpaceRotationSecs, setAdSpaceRotationSecs] = useState<number>(15);

  // Current state object with districts
  const currentStateObj = useMemo(() => {
    return sortedLocations.find((s) => s.state === selectedState) || sortedLocations[0];
  }, [sortedLocations, selectedState]);

  // Filtered districts for the chosen State, sorted A-Z
  const availableDistricts = useMemo(() => {
    if (!currentStateObj) return [];
    return [...currentStateObj.districts].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    );
  }, [currentStateObj]);

  // Sync state whenever channel or modal opens
  useEffect(() => {
    if (!channel || !isOpen) return;

    const stateMatch = channel.locationInfo?.state;
    const foundState = sortedLocations.find(
      (s) => s.state.toLowerCase() === (stateMatch || '').toLowerCase()
    );
    const resolvedState = foundState ? foundState.state : (sortedLocations[0]?.state || 'Telangana');
    setSelectedState(resolvedState);

    const targetStateObj = sortedLocations.find((s) => s.state === resolvedState) || sortedLocations[0];
    const distMatch = channel.locationInfo?.district || channel.name;
    const foundDist = targetStateObj?.districts.find(
      (d) => d.name.toLowerCase() === (distMatch || '').toLowerCase()
    );

    const resolvedDistrict = foundDist ? foundDist.name : (targetStateObj?.districts[0]?.name || channel.name);
    setSelectedDistrict(resolvedDistrict);
    setChannelName(resolvedDistrict);

    const cleanHandle = formatChannelHandle(channel.handle || `@${resolvedDistrict.toLowerCase().replace(/[^a-z0-9]/g, '')}`, resolvedDistrict);
    setChannelHandle(cleanHandle);

    setDescription(
      channel.description ||
        `Official ${resolvedDistrict} district broadcast station (${resolvedState}). Coverage of regional governance, development, infrastructure, and local civic telecasts.`
    );
    setBannerUrl(channel.bannerUrl || CHANNEL_100_BANNERS[0].url);
    setCustomBannerUrl('');
    setSocialLinks({
      whatsapp: channel.socialLinks?.whatsapp || '',
      twitter: channel.socialLinks?.twitter || '',
      facebook: channel.socialLinks?.facebook || '',
      linkedin: channel.socialLinks?.linkedin || '',
      instagram: channel.socialLinks?.instagram || '',
      youtube: channel.socialLinks?.youtube || ''
    });
    const adCfg = getChannelAdSpaceConfig(channel.id);
    setAdSpaceEnabled(adCfg.enabled);
    setAdSpaceMaxAds(adCfg.maxAds);
    setAdSpaceRotationSecs(adCfg.rotationSeconds);
    setErrorMsg(null);
  }, [channel, isOpen, sortedLocations]);

  if (!isOpen || !channel) return null;

  // When State changes, filter districts and auto-set first district
  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    const targetStateObj = sortedLocations.find((s) => s.state === newState);
    if (targetStateObj && targetStateObj.districts.length > 0) {
      const sortedDists = [...targetStateObj.districts].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
      );
      const firstDist = sortedDists[0].name;
      setSelectedDistrict(firstDist);
      setChannelName(firstDist);
      const cleanSlug = firstDist.toLowerCase().replace(/[^a-z0-9]/g, '');
      setChannelHandle(`@${cleanSlug || 'districtchannel'}`);
    }
  };

  // When District changes, update channel name and handle automatically
  const handleDistrictChange = (newDistrict: string) => {
    setSelectedDistrict(newDistrict);
    setChannelName(newDistrict);
    const cleanSlug = newDistrict.toLowerCase().replace(/[^a-z0-9]/g, '');
    setChannelHandle(`@${cleanSlug || 'districtchannel'}`);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelName.trim()) {
      setErrorMsg('Please select a valid district for this station.');
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedDistrictObj = currentStateObj?.districts.find((d) => d.name === selectedDistrict);
      const primaryCity = selectedDistrictObj?.cities?.[0] || selectedDistrict;

      const finalName = (channel.id === 'ch-district-visakhapatnam' || /visakhapatnam\s+district/i.test(channelName))
        ? 'Visakhapatnam'
        : channelName.trim();

      const updatedChannel: Channel = {
        ...channel,
        name: finalName,
        handle: channelHandle.startsWith('@') ? channelHandle : `@${channelHandle}`,
        description: description.trim(),
        bannerUrl: customBannerUrl.trim() || bannerUrl,
        socialLinks: {
          whatsapp: socialLinks.whatsapp.trim(),
          twitter: socialLinks.twitter.trim(),
          facebook: socialLinks.facebook.trim(),
          linkedin: socialLinks.linkedin.trim(),
          instagram: socialLinks.instagram.trim(),
          youtube: socialLinks.youtube.trim()
        },
        locationInfo: {
          country: channel.locationInfo?.country || countryCode || 'IN',
          state: selectedState,
          district: channelName.trim(),
          city: primaryCity,
        },
      };

      updateChannelAdSpaceConfig(channel.id, {
        enabled: adSpaceEnabled,
        maxAds: Math.max(0, Math.min(MAX_ADS_PER_CHANNEL, adSpaceMaxAds)),
        rotationSeconds: adSpaceRotationSecs,
      });

      onUpdateChannel(updatedChannel);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update channel.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-white bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors z-10 cursor-pointer"
          title="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 space-y-2 pr-12">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-xs font-black uppercase tracking-wider flex items-center gap-1 border border-red-200 dark:border-red-900/50">
              <ShieldCheck className="w-3 h-3" />
              Admin Only
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-bold">
              District Station Governance
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            <Tv className="w-6 h-6 text-red-600 shrink-0" />
            <span>Edit District Station</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            All channel names strictly represent administrative districts filtered from selected states. Only administrators have authorization to modify channel geography and station credentials.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl text-xs text-red-600 dark:text-red-300 flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STATE & DISTRICT SELECTION (DISTRICT FILTERED FROM STATE) */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-red-600/10 text-red-600 dark:text-red-400">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                  Coverage Geography (State & District)
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Select the state to filter and set the official administrative district channel.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* State Dropdown */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  1. State / Region
                </label>
                <select
                  id="select-admin-edit-state"
                  value={selectedState}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white font-semibold outline-none focus:ring-2 focus:ring-red-500/30 shadow-xs cursor-pointer"
                >
                  {sortedLocations.map((loc) => (
                    <option key={loc.state} value={loc.state}>
                      {loc.state} ({loc.districts.length} districts)
                    </option>
                  ))}
                </select>
              </div>

              {/* District Dropdown (Filtered strictly by chosen State) */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  2. District Station (Channel Name)
                </label>
                <select
                  id="select-admin-edit-district"
                  value={selectedDistrict}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white font-bold outline-none focus:ring-2 focus:ring-red-500/30 shadow-xs cursor-pointer"
                >
                  {availableDistricts.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name} {d.cities?.length ? `(${d.cities.length} mandals/cities)` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* CHANNEL NAME & HANDLE (DERIVED DIRECTLY FROM DISTRICT) */}
            <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Channel Station Name
                  </label>
                  <span className="text-xs text-zinc-400 font-semibold">Derived from District</span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    id="input-admin-channel-name"
                    value={channelName}
                    readOnly
                    className="w-full px-3.5 py-2.5 bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white font-extrabold shadow-inner cursor-not-allowed"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold rounded">
                      District Station
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Broadcast Handle
                  </label>
                  <span className="text-xs text-zinc-400 font-semibold">Official handle</span>
                </div>
                <input
                  type="text"
                  id="input-admin-channel-handle"
                  value={channelHandle}
                  onChange={(e) => setChannelHandle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white font-mono outline-none focus:ring-2 focus:ring-red-500/30 shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Station Broadcast Description
            </label>
            <textarea
              id="input-admin-channel-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Official district channel editorial charter..."
              className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500/30 shadow-xs resize-none"
            />
          </div>

          {/* SOCIAL MEDIA LINKS */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2">
              Social Media Links
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="WhatsApp URL"
                value={socialLinks.whatsapp}
                onChange={(e) => setSocialLinks({...socialLinks, whatsapp: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500/30"
              />
              <input
                type="text"
                placeholder="X / Twitter URL"
                value={socialLinks.twitter}
                onChange={(e) => setSocialLinks({...socialLinks, twitter: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500/30"
              />
              <input
                type="text"
                placeholder="Facebook URL"
                value={socialLinks.facebook}
                onChange={(e) => setSocialLinks({...socialLinks, facebook: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500/30"
              />
              <input
                type="text"
                placeholder="LinkedIn URL"
                value={socialLinks.linkedin}
                onChange={(e) => setSocialLinks({...socialLinks, linkedin: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500/30"
              />
            </div>
          </div>

          {/* BANNER SELECTION */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2">
              Broadcast Studio Banner Theme
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto p-1">
              {CHANNEL_100_BANNERS.slice(0, 8).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setBannerUrl(b.url);
                    setCustomBannerUrl('');
                  }}
                  className={`relative rounded-xl overflow-hidden aspect-video border-2 transition-all cursor-pointer ${
                    bannerUrl === b.url && !customBannerUrl
                      ? 'border-red-600 scale-102 shadow-md ring-2 ring-red-500/20'
                      : 'border-zinc-200 dark:border-zinc-700 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={b.url} alt={b.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-black/60 px-1 py-0.5 text-[10px] text-white truncate text-center font-bold">
                    {b.title}
                  </div>
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Or enter custom panoramic banner image URL (https://...)"
              value={customBannerUrl}
              onChange={(e) => setCustomBannerUrl(e.target.value)}
              className="mt-2 w-full px-3.5 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500/30"
            />
          </div>

          {/* CHANNEL ADSPACE SETTINGS (UP TO 100 ADS) */}
          <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                    Channel AdSpace (Up to {MAX_ADS_PER_CHANNEL} Ads)
                  </h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Controlled by Channel Management for this station.
                  </p>
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-200 cursor-pointer">
                <span>{adSpaceEnabled ? 'ON' : 'OFF'}</span>
                <input
                  type="checkbox"
                  checked={adSpaceEnabled}
                  onChange={(e) => setAdSpaceEnabled(e.target.checked)}
                  className="w-4 h-4 accent-amber-600 cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  <span>Max Ad Slots</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400">
                    {adSpaceMaxAds} / {MAX_ADS_PER_CHANNEL}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={MAX_ADS_PER_CHANNEL}
                  value={adSpaceMaxAds}
                  onChange={(e) => setAdSpaceMaxAds(Number(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Rotation Speed
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[10, 15, 30, 60].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setAdSpaceRotationSecs(sec)}
                      className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        adSpaceRotationSecs === sec
                          ? 'bg-amber-600 text-white'
                          : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !channelName}
              className="px-5 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-md hover:shadow-red-600/25 flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving...' : 'Save Station Changes (Admin)'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
