import React, { useState } from 'react';
import { ArrowLeft, Megaphone, Sparkles, SlidersHorizontal, ShieldCheck, ChevronRight, Sliders, Layers } from 'lucide-react';
import { AdsManagerSection } from './AdsManagerSection';
import { SponsoredAdSettingsPage } from './SponsoredAdSettingsPage';
import { Channel } from '../types';

interface AdsManagerPageProps {
  currentUser?: any;
  channel?: Channel;
  userChannels?: Channel[];
  onNavigate?: (section: string) => void;
  initialTab?: 'settings' | 'campaigns';
}

export const AdsManagerPage: React.FC<AdsManagerPageProps> = ({
  currentUser,
  channel,
  userChannels = [],
  onNavigate,
  initialTab = 'settings',
}) => {
  const [activeTab, setActiveTab] = useState<'settings' | 'campaigns'>(initialTab);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors pb-16">
      {/* Navigation Switcher Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between gap-3 text-xs sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Ad Manager Settings &amp; Block Rules</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('campaigns')}
            className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'campaigns'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Broadcast Ad Campaigns</span>
          </button>
        </div>

        <button
          onClick={() => onNavigate?.('banner-ads')}
          className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 text-xs"
        >
          <span>Banner Ads</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {activeTab === 'settings' ? (
        <SponsoredAdSettingsPage
          channels={userChannels.length > 0 ? userChannels : channel ? [channel] : []}
          onBack={() => onNavigate?.('home')}
          onNavigate={onNavigate}
        />
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <AdsManagerSection
            currentUser={currentUser}
            channel={channel}
            userChannels={userChannels}
            onNavigate={onNavigate}
          />
        </div>
      )}
    </div>
  );
};

export default AdsManagerPage;
