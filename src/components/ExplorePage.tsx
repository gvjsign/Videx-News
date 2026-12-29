import React, { useState, useMemo } from 'react';
import {
  Compass,
  BarChart3,
  Building2,
  Code2,
  ChevronRight,
  Search,
  Zap,
  Download,
} from 'lucide-react';
import { Video, Channel } from '../types';

interface ExplorePageProps {
  videos?: Video[];
  channels?: Channel[];
  onSelectVideo?: (video: Video) => void;
  onSelectChannel?: (channelId: string) => void;
  onNavigate: (section: string) => void;
  onBack?: () => void;
}

interface ExploreFeatureItem {
  id: string;
  title: string;
  category: 'trending' | 'media' | 'creator' | 'developer' | 'civic' | string;
  categoryLabel: string;
  description: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  badge: string;
  stats: string;
  actionText: string;
}

export const ExplorePage: React.FC<ExplorePageProps> = ({
  videos = [],
  channels = [],
  onSelectVideo,
  onSelectChannel,
  onNavigate,
  onBack,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'media' | 'civic' | 'developer'>('all');

  // Comprehensive catalog of explore features
  const features: ExploreFeatureItem[] = useMemo(
    () => [
      {
        id: 'Analytics',
        title: 'Broadcast & Audience Analytics',
        category: 'developer',
        categoryLabel: 'Intelligence',
        description: 'Deep telemetry into impressions, average view durations, geographic reach, and viewer retention.',
        icon: BarChart3,
        iconColor: 'text-amber-600 dark:text-amber-400',
        iconBg: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-900/60',
        badge: 'Real-Time Stats',
        stats: 'Telemetry & Reports',
        actionText: 'View Analytics',
      },
      {
        id: 'API',
        title: 'API & Developer Platform',
        category: 'developer',
        categoryLabel: 'Engineering',
        description: 'Comprehensive REST API documentation, embed widgets, webhook hooks, and JSON data endpoints.',
        icon: Code2,
        iconColor: 'text-cyan-600 dark:text-cyan-400',
        iconBg: 'bg-cyan-50 dark:bg-cyan-950/60 border-cyan-200 dark:border-cyan-900/60',
        badge: 'REST v2 API',
        stats: 'SDKs & Sandbox',
        actionText: 'Explore API',
      },
      {
        id: 'emergency-alerts',
        title: 'Emergency Alert & Cyclone Radar Hub',
        category: 'civic',
        categoryLabel: 'Public Safety',
        description: 'Instant statewide alerts for severe weather, cyclone warnings, flood telemetry, and urgent government bulletins.',
        icon: Zap,
        iconColor: 'text-rose-600 dark:text-rose-400',
        iconBg: 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-900/60',
        badge: 'Priority System',
        stats: '<2.5s Dispatch',
        actionText: 'Open Radar',
      },
      {
        id: 'downloads',
        title: 'Offline Video & Media Download Vault',
        category: 'media',
        categoryLabel: 'Offline Access',
        description: 'Store high-definition news bulletins, documentaries, and reports locally for zero-data offline viewing.',
        icon: Download,
        iconColor: 'text-violet-600 dark:text-violet-400',
        iconBg: 'bg-violet-50 dark:bg-violet-950/60 border-violet-200 dark:border-violet-900/60',
        badge: 'Zero Data',
        stats: '1080p Local Cache',
        actionText: 'Open Vault',
      },
    ],
    []
  );

  // Filter features based on search query and category
  const filteredFeatures = useMemo(() => {
    return features.filter((feat) => {
      const matchesCategory = activeCategory === 'all' || feat.category === activeCategory;
      const matchesSearch =
        searchQuery.trim() === '' ||
        feat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feat.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feat.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [features, activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 pb-20 select-none">
      {/* Top Header & Search Bar */}
      <section className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-red-600 dark:text-red-400 uppercase tracking-wider mb-1">
                <Compass className="w-4 h-4 text-red-600 dark:text-red-400" />
                <span>Videx Explore Center</span>
                <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">·</span>
                <span>{features.length} Specialized Hubs</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Explore Features & Portals
              </h1>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
                Discover audio assets, emergency alerts, offline downloads, and developer platform tools.
              </p>
            </div>

            {/* Quick In-Page Search */}
            <div className="relative w-full md:w-80 shrink-0">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search features (e.g. Audio, API, Analytics, Alerts)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-red-500 text-zinc-900 dark:text-white placeholder-zinc-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Interactive Category Filter Segmented Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-5 mt-2 border-t border-zinc-100 dark:border-zinc-800/80">
            {[
              { id: 'all', label: `All Hubs (${features.length})` },
              { id: 'media', label: 'Audio & Media' },
              { id: 'civic', label: 'Civic & Voice' },
              { id: 'developer', label: 'Developer & Labs' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Grid: Explore Features Showcase */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 space-y-10">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <span>Featured Portals & Capabilities</span>
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  ({filteredFeatures.length} available)
                </span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Click any tile to launch the corresponding studio console or public hub.
              </p>
            </div>
          </div>

          {filteredFeatures.length === 0 ? (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 text-center">
              <Search className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                No matching feature found
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Try searching for "API", "Audio", "Monetization", or "Analytics".
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="mt-3 px-3 py-1.5 text-xs font-medium bg-zinc-100 dark:bg-zinc-800 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFeatures.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.id}
                    onClick={() => onNavigate(feat.id)}
                    className="group flex flex-col justify-between p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 rounded-2xl transition-all duration-150 hover:shadow-md cursor-pointer text-left"
                  >
                    <div>
                      {/* Top metadata row without pill styling */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${feat.iconBg}`}>
                          <Icon className={`w-5 h-5 ${feat.iconColor}`} />
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                          <span>{feat.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-zinc-700 dark:text-zinc-300">{feat.badge}</span>
                        </div>
                      </div>

                      {/* Title & Description */}
                      <h3 className="text-base font-bold text-zinc-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-1">
                        {feat.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed line-clamp-2">
                        {feat.description}
                      </p>
                    </div>

                    {/* Card Footer: Stats & Launch Action */}
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800/80">
                      <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                        {feat.stats}
                      </span>
                      <div className="flex items-center gap-1 text-xs font-bold text-red-600 dark:text-red-400 group-hover:translate-x-0.5 transition-transform">
                        <span>{feat.actionText}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Section 2: Developer & API Platform */}
        <section className="w-full">
          {/* Developer & API Callout */}
          <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 text-white rounded-2xl p-6 sm:p-7 relative overflow-hidden border border-zinc-800 shadow-xs">
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
                <Code2 className="w-4 h-4 text-cyan-400" />
                <span>Developer Platform & Integrations</span>
              </div>
              <h3 className="text-xl font-extrabold tracking-tight mb-2">
                Programmatic Video Delivery & Telemetry
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed mb-5 max-w-xl">
                Connect external CMS platforms, mobile applications, and ingest pipelines via Videx REST API v2.
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('API')}
                  className="px-4 py-2 text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-zinc-950 rounded-xl transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-zinc-950 fill-zinc-950" />
                  <span>API Documentation</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('Partners')}
                  className="px-4 py-2 text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl transition-colors border border-zinc-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Syndication Network</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
