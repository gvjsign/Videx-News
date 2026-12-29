import React from 'react';
import { X, Network, Home, Film, Newspaper, CalendarDays, Radio, ShieldAlert, Mic, BarChart3, Bookmark, History, Clock, ThumbsUp, Download, Building2, HelpCircle, FileText, Sparkles, Tv, FolderGit2 } from 'lucide-react';
import { NavSection } from '../types';

interface SitemapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (section: NavSection | string) => void;
}

export const SitemapModal: React.FC<SitemapModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  if (!isOpen) return null;

  const sitemapCategories = [
    {
      title: 'News & Live Broadcasts',
      icon: Newspaper,
      color: 'text-red-500',
      links: [
        { label: 'Home Feed', section: 'home' },
        { label: 'Skip Ads', section: 'skip-ads' },
        { label: 'Scrolling News', section: 'header-ticker' },
        { label: 'Banner Ads', section: 'banner-ads' },
        { label: 'Shorts & Dispatches', section: 'shorts' },
        { label: 'News Calendar', section: 'news-calendar' },
        { label: 'News Archive', section: 'news-archive' },
        { label: 'Trending News', section: 'trending' },
        { label: 'Fact-Check Bureau', section: 'fact-check' },
        { label: 'Citizen Journalism', section: 'citizen-journalism' },
        { label: 'Live Debates', section: 'debates' },
      ],
    },
    {
      title: 'Channels & Districts',
      icon: Tv,
      color: 'text-blue-500',
      links: [
        { label: 'District Channels (26 Districts)', section: 'admin-channels' },
        { label: 'All Channels Directory', section: 'channels' },
        { label: 'City Reporters & Staff', section: 'admin-users' },
        { label: 'Emergency Alerts', section: 'emergency-alerts' },
      ],
    },
    {
      title: 'Creator Studio & Tools',
      icon: Sparkles,
      color: 'text-amber-500',
      links: [
        { label: 'Video Posting', section: 'video-posting' },
        { label: 'Creator Studio', section: 'studio' },
        { label: 'My Videos & Uploads', section: 'my-videos' },
        { label: 'Video Analytics', section: 'admin-analytics' },
        { label: 'Snapshot Gallery', section: 'gallery' },
        { label: 'News Channel Software (OBS)', section: 'news-channel-software' },
        { label: 'Monetization & Eligibility', section: 'monetization' },
      ],
    },
    {
      title: 'Library & Personal',
      icon: Bookmark,
      color: 'text-purple-500',
      links: [
        { label: 'Watch History', section: 'history' },
        { label: 'Read History', section: 'read-history' },
        { label: 'Watch Later', section: 'watch-later' },
        { label: 'Read Later', section: 'read-later' },
        { label: 'Liked Videos', section: 'liked-videos' },
        { label: 'Offline Downloads', section: 'offline' },
        { label: 'Saved Properties (Real Estate)', section: 'real-estate-project' },
      ],
    },
    {
      title: 'Company & Support',
      icon: FileText,
      color: 'text-emerald-500',
      links: [
        { label: 'About Us', section: 'About' },
        { label: 'Newsroom Blog', section: 'Blog' },
        { label: 'Press & Media Kit', section: 'Press' },
        { label: 'Partners & Affiliates', section: 'Partners' },
        { label: 'Careers & Creators', section: 'Creators' },
        { label: 'Developers & API', section: 'API' },
        { label: 'Help & FAQ', section: 'Help' },
        { label: 'Terms & Privacy Policy', section: 'Privacy Policy' },
        { label: 'Contact Us', section: 'Contact Us' },
      ],
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border border-red-200/80 dark:border-red-900/50">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                Videx News Application Sitemap
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Complete directory of all pages, features, creator studio tools, and resources
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Close Sitemap"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Categories Grid */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8 flex-1 no-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sitemapCategories.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-zinc-50/70 dark:bg-zinc-850/40 border border-zinc-200/80 dark:border-zinc-800 space-y-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                    <Icon className={`w-5 h-5 ${cat.color}`} />
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                      {cat.title}
                    </h3>
                  </div>

                  <ul className="space-y-2">
                    {cat.links.map((link, lIdx) => (
                      <li key={lIdx}>
                        <button
                          onClick={() => {
                            onNavigate(link.section as any);
                            onClose();
                          }}
                          className="w-full text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 px-3 py-2 rounded-xl transition-colors flex items-center justify-between group cursor-pointer"
                        >
                          <span>{link.label}</span>
                          <span className="text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity font-bold">→</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80 flex items-center justify-between text-xs text-zinc-500">
          <span>Videx News Directory • Geddada Associates © 2026</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold rounded-xl transition-all cursor-pointer"
          >
            Close Sitemap
          </button>
        </div>
      </div>
    </div>
  );
};
