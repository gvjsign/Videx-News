import React, { useState, useEffect } from 'react';
import {
  Bell,
  Home,
  Clock,
  ThumbsUp,
  History,
  Download,
  ChevronRight,
  Tv,
  Calendar,
  CalendarDays,
  Archive,
  Library,
  BarChart3,
  Code2,
  Shield,
  Mic,
  DollarSign,
  ImageIcon,
  Activity,
  SlidersHorizontal,
  Film,
  LayoutGrid,
  Sparkles,
  Smartphone,
  Zap,
  Newspaper,
  User,
  ShieldAlert,
  Sun,
  Moon,
  Bookmark,
  BookOpen,
  Radio,
  MonitorPlay,
  Grid3X3,
  Type,
  Tag,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  MessageCircle,
  MessageSquare,
  Send,
  Share2,
} from 'lucide-react';

import { AndroidSymbol } from './Header';
import {
Channel, NavSection } from '../types';
import {
isAIStudioActive, isPublishMode, getEnvironmentInfo } from '../utils/envUtils';
import { NavbarWeatherReport } from './WeatherWidget';
import { OfflineIndicator } from './OfflineIndicator';
import { getStoredReadLaterArticles } from '../utils/readLaterUtils';

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
  activeSection: NavSection;
  activeChannelTab?: string;
  selectedChannelId?: string | null;
  onNavigate: (section: string) => void;
  channels: Channel[];
  onSelectChannel: (channelId: string) => void;
  onOpenSubscribeChannels?: (filter?: 'all' | 'subscribed' | 'unsubscribed') => void;
  currentUserRole?: string;
  onToggleAdminMode?: (newMode: 'admin' | 'user') => void;
  onOpenAndroidAppModal?: () => void;
  hasTicker?: boolean;
  currentUser?: any;
  onOpenAuthModal?: (mode: 'signin' | 'signup') => void;
  isDarkMode?: boolean;
  toggleDarkMode?: () => void;
  activeCountryCode?: string;
  onSelectCountry?: (countryCode: string) => void;
  onOpenLocationPopup?: (location?: string) => void;
  watchLaterCount?: number;
  readLaterCount?: number;
  onOpenLive?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  activeSection,
  activeChannelTab,
  selectedChannelId,
  onNavigate,
  channels,
  onSelectChannel,
  onOpenSubscribeChannels,
  currentUserRole,
  onToggleAdminMode,
  onOpenAndroidAppModal,
  hasTicker = false,
  currentUser,
  onOpenAuthModal,
  isDarkMode = false,
  toggleDarkMode,
  activeCountryCode,
  onSelectCountry,
  onOpenLocationPopup,
  watchLaterCount = 0,
  readLaterCount,
  onOpenLive,
}) => {
  const [readLaterArticlesCount, setReadLaterArticlesCount] = React.useState<number>(() => {
    return typeof readLaterCount === 'number' ? readLaterCount : getStoredReadLaterArticles().length;
  });

  React.useEffect(() => {
    if (typeof readLaterCount === 'number') {
      setReadLaterArticlesCount(readLaterCount);
    }
  }, [readLaterCount]);

  React.useEffect(() => {
    const handleReadLaterUpdate = (e: any) => {
      if (e?.detail && Array.isArray(e.detail)) {
        setReadLaterArticlesCount(e.detail.length);
      } else {
        setReadLaterArticlesCount(getStoredReadLaterArticles().length);
      }
    };
    window.addEventListener('videx_read_later_articles_updated', handleReadLaterUpdate);
    return () => {
      window.removeEventListener('videx_read_later_articles_updated', handleReadLaterUpdate);
    };
  }, []);

  const isAiStudio = isAIStudioActive();
  const isPublish = isPublishMode();
  const isAdmin = currentUserRole === 'chief_admin' || currentUserRole === 'admin' || currentUser?.email === 'gvksign@gmail.com';
  const subscribedChannels: Channel[] = [];
  const subscribedCount = 0;
  const mainNavItems: { id: NavSection; label: string; shortLabel?: string; icon: any; badge?: string }[] = [
    { id: 'home' as NavSection, label: 'Home', icon: Home },
    { id: 'channel-videos' as NavSection, label: 'Channel Video', shortLabel: 'Ch. Videos', icon: Tv },
    { id: 'channel-shorts' as NavSection, label: 'Channel Shorts', shortLabel: 'Ch. Shorts', icon: Zap },
    { id: 'shorts' as NavSection, label: 'Shorts', icon: Film },
    { id: 'events' as NavSection, label: 'Events', icon: Calendar },
    { id: 'community' as NavSection, label: 'Community', icon: MessageSquare },
    { id: 'news-calendar' as NavSection, label: 'News Calendar', shortLabel: 'Calendar', icon: CalendarDays },
    { id: 'history' as NavSection, label: 'Watch History', shortLabel: 'History', icon: History },
    { id: 'go-live' as NavSection, label: 'Go Live Now', shortLabel: 'Go Live', icon: Radio, badge: 'LIVE' },
    { id: 'news-archive' as NavSection, label: 'News Archive', shortLabel: 'Archive', icon: Archive, badge: 'Date' },
  ];

  const isNavItemActive = (itemId: NavSection) => {
    if (itemId === 'admin-users') return activeSection.startsWith('admin');
    if (itemId === 'channel-videos') return activeSection === 'channel-page' && activeChannelTab === 'videos';
    if (itemId === 'channel-shorts') return activeSection === 'channel-page' && activeChannelTab === 'shorts';
    if (itemId === 'events') return activeSection === 'channel-page' && activeChannelTab === 'events';
    if (itemId === 'community') return activeSection === 'channel-page' && activeChannelTab === 'community';
    if (itemId === 'home') return activeSection === 'home';
    return activeSection === itemId;
  };

  const [isAdminLocked, setIsAdminLocked] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('videx_admin_console_locked');
      if (saved === null) {
        localStorage.setItem('videx_admin_console_locked', 'true');
        return true;
      }
      return saved === 'true';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const handleAdminLockToggled = () => {
      try {
        setIsAdminLocked(localStorage.getItem('videx_admin_console_locked') === 'true');
      } catch {}
    };
    window.addEventListener('videx_admin_lock_toggled', handleAdminLockToggled);
    return () => window.removeEventListener('videx_admin_lock_toggled', handleAdminLockToggled);
  }, []);

  const toggleAdminLock = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsAdminLocked((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('videx_admin_console_locked', String(next));
      } catch {}
      window.dispatchEvent(new CustomEvent('videx_admin_lock_toggled'));
      if (onToggleAdminMode) {
        onToggleAdminMode(next ? 'user' : 'admin');
      }
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: next ? '🔒 Admin Console locked' : '🔓 Admin Console unlocked',
        })
      );
      return next;
    });
  };

  const libraryNavItems = [
    { id: 'downloads' as NavSection, label: 'Downloads', icon: Download },
    { id: 'read-history' as NavSection, label: 'Read History', icon: BookOpen },
    { id: 'watch-later' as NavSection, label: 'Watch Later', icon: Clock },
    { id: 'read-later' as NavSection, label: 'Read Later', icon: Bookmark },
    { id: 'liked-videos' as NavSection, label: 'Liked Videos', icon: ThumbsUp },
  ];

  const adminNavItems = [
    { id: 'admin-users' as NavSection, label: 'City Reporters', icon: Mic, badge: 'Staff' },
    { id: 'admin-finance' as NavSection, label: 'Finance & Payouts', icon: DollarSign, badge: '₹ Payouts' },
    { id: 'admin-channels' as NavSection, label: 'District Channels', icon: Tv, badge: '26 Dist' },
    { id: 'admin-banners' as NavSection, label: 'Banners & Themes', icon: ImageIcon, badge: '100 HD' },
    { id: 'admin-audit' as NavSection, label: 'Audit Logs', icon: Activity, badge: 'Live' },
    { id: 'admin-analytics' as NavSection, label: 'Firebase Analytics', icon: Zap, badge: 'Telemetry' },
    { id: 'admin-settings' as NavSection, label: 'Admin Control Settings', icon: SlidersHorizontal, badge: 'Config' },
  ];



  // Collapsed Sidebar View (when isOpen is false) - shows Videx style compact navigation rail
  if (!isOpen) {
    return (
      <aside 
        className="sticky left-0 shrink-0 w-[78px] bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 z-30 py-3 hidden sm:flex flex-col items-center gap-1.5 select-none overflow-y-auto no-scrollbar"
        style={{
          top: hasTicker ? '105px' : '53px',
          height: hasTicker ? 'calc(100vh - 105px)' : 'calc(100vh - 53px)',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = isNavItemActive(item.id);
          return (
            <React.Fragment key={item.id}>
              <button
                type="button"
                onClick={() => {
                  if (item.id === 'banner-ads') {
                    onNavigate('banner-ads');
                    return;
                  }
                  if (item.id === 'go-live' && onOpenLive) {
                    onOpenLive();
                    if (onClose) onClose();
                    return;
                  }
                  onNavigate(item.id);
                }}
                id={`rail-nav-${item.id}`}
                className={`group relative flex flex-col items-center justify-center w-[68px] py-2.5 px-1 rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white dark:hover:text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white dark:hover:text-white'
                }`}
                title={item.label}
              >
                <div className="relative flex items-center justify-center">
                  <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? 'text-red-600 dark:text-red-400 group-hover:text-white' : 'group-hover:text-white'}`} />
                  {item.badge === 'LIVE' && (
                    <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-red-600 animate-pulse ring-2 ring-white dark:ring-zinc-900" />
                  )}
                </div>
                <span className="text-[10px] mt-1 leading-tight text-center max-w-[64px] truncate font-medium">
                  {item.shortLabel || item.label}
                </span>
              </button>

              {/* Subscribed channels on collapsed rail below Subscriptions - initial letters without profile images */}
              {item.id === 'subscriptions' && subscribedChannels.length > 0 && (
                <div className="flex flex-col items-center gap-1.5 my-1 pt-1.5 pb-1 border-t border-b border-zinc-200/60 dark:border-zinc-800/60 w-full" id="rail-subscribed-channels-list">
                  {subscribedChannels.map((channel) => {
                    const isChannelActive = selectedChannelId === channel.id || selectedChannelId === channel.handle;
                    return (
                      <button
                        key={channel.id}
                        onClick={() => onSelectChannel(channel.id)}
                        id={`rail-subscribed-channel-${channel.id}`}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${
                          isChannelActive
                            ? 'bg-red-600 text-white shadow-xs scale-105 ring-1 ring-red-500/50 hover:bg-[#00008B]'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white hover:scale-105'
                        }`}
                        title={`${channel.name} (${channel.handle})`}
                      >
                        {channel.name.charAt(0).toUpperCase()}
                      </button>
                    );
                  })}
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Watch Later Collapsed Rail Navigation */}
        <button
          onClick={() => onNavigate('watch-later')}
          id="rail-nav-watch-later"
          className={`group relative flex flex-col items-center justify-center w-[68px] py-2.5 px-1 rounded-xl transition-all cursor-pointer ${
            activeSection === 'watch-later'
              ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white dark:hover:text-white'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white dark:hover:text-white'
          }`}
          title="Watch Later"
        >
          <div className="relative flex items-center justify-center">
            <Clock className={`w-5 h-5 shrink-0 transition-colors ${activeSection === 'watch-later' ? 'text-red-600 dark:text-red-400 group-hover:text-white' : 'group-hover:text-white'}`} />
            {watchLaterCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                {watchLaterCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-1 leading-tight text-center max-w-[64px] truncate font-medium">
            Watch Later
          </span>
        </button>

        {/* Read Later Collapsed Rail Navigation */}
        <button
          onClick={() => onNavigate('read-later')}
          id="rail-nav-read-later"
          className={`group relative flex flex-col items-center justify-center w-[68px] py-2.5 px-1 rounded-xl transition-all cursor-pointer ${
            activeSection === 'read-later'
              ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white dark:hover:text-white'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white dark:hover:text-white'
          }`}
          title="Read Later"
        >
          <div className="relative flex items-center justify-center">
            <Bookmark className={`w-5 h-5 shrink-0 transition-colors ${activeSection === 'read-later' ? 'text-amber-600 dark:text-amber-400 fill-current group-hover:text-white' : 'group-hover:text-white'}`} />
            {readLaterArticlesCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-4 px-1 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                {readLaterArticlesCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-1 leading-tight text-center max-w-[64px] truncate font-medium">
            Read Later
          </span>
        </button>

        {/* Collapsed Rail Admin Console Section with Lock / Unlock */}
        <div className="mt-auto">
          <OfflineIndicator />
        </div>
      </aside>
    );
  }

  // Expanded Sidebar View (when isOpen is true)
  return (
    <>
      {/* Mobile backdrop overlay when open on small screens */}
      {onClose && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 sm:hidden transition-opacity cursor-pointer" 
          onClick={onClose} 
          aria-hidden="true"
        />
      )}
      <aside 
        className="sticky left-0 shrink-0 w-[190px] sm:w-[260px] bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 overflow-y-auto z-30 p-2 sm:p-3 text-zinc-800 dark:text-zinc-200 text-sm transition-all no-scrollbar [&::-webkit-scrollbar]:hidden"
        style={{
          top: hasTicker ? '105px' : '53px',
          height: hasTicker ? 'calc(100vh - 105px)' : 'calc(100vh - 53px)',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
      {/* Primary Section */}
      <div className="pb-3 border-b border-zinc-200 dark:border-zinc-800 space-y-0.5">
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = isNavItemActive(item.id);

          return (
            <React.Fragment key={item.id}>
              <button
                type="button"
                onClick={() => {
                  if (item.id === 'go-live' && onOpenLive) {
                    onOpenLive();
                    if (onClose) onClose();
                    return;
                  }
                  onNavigate(item.id);
                }}
                id={`nav-item-${item.id}`}
                className={`group flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-semibold hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white dark:hover:text-white'
                    : 'hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white dark:hover:text-white text-zinc-700 dark:text-zinc-300 font-medium'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? 'text-red-600 dark:text-red-400 group-hover:text-white' : 'text-zinc-500 dark:text-zinc-400 group-hover:text-white'}`} />
                <span className="flex-1 text-left truncate">{item.label}</span>
                {item.badge && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 leading-none transition-colors ${
                    item.badge === 'LIVE'
                      ? 'bg-red-600 text-white'
                      : isActive
                      ? 'bg-red-100 dark:bg-red-900/60 text-red-700 dark:text-red-300 group-hover:bg-white/20 group-hover:text-white'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 group-hover:bg-white/20 group-hover:text-white'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Subscriptions Section */}
      <div className="py-2 border-b border-zinc-200 dark:border-zinc-800 space-y-0.5">
        <div className="flex items-center justify-between px-3 py-1 font-semibold text-zinc-900 dark:text-white group cursor-pointer" onClick={() => onNavigate('subscriptions')}>
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Subscriptions <ChevronRight className="w-[20.2px] h-[20.2px] text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </div>
        {subscribedChannels.length > 0 && (
          <div className="space-y-0.5 mt-1" id="sidebar-subscribed-channels-list">
            {subscribedChannels.map((channel) => {
              const isChannelActive = selectedChannelId === channel.id || selectedChannelId === channel.handle;
              return (
                <button
                  key={channel.id}
                  onClick={() => onSelectChannel(channel.id)}
                  id={`sidebar-subscribed-channel-${channel.id}`}
                  className={`flex items-center justify-between w-full px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    isChannelActive
                      ? 'bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 font-bold ring-1 ring-red-500/30 shadow-2xs hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white hover:ring-transparent'
                      : 'hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white dark:hover:text-white text-zinc-700 dark:text-zinc-300'
                  }`}
                  title={`${channel.name} (${channel.handle})`}
                >
                  <span className="flex-1 text-left truncate leading-tight font-normal group-hover:font-medium">
                    {channel.name}
                  </span>
                  {isChannelActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-red-600 dark:bg-red-400 shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Admin Console Section Removed */}

      {/* You / Library Section */}
      <div className="py-2 border-b border-zinc-200 dark:border-zinc-800 space-y-0.5">
        <div className="flex items-center justify-between px-3 py-1 font-semibold text-zinc-900 dark:text-white group cursor-pointer" onClick={() => onNavigate('watch-later')}>
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            <Library className="w-4 h-4 shrink-0" />
            Library <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </div>
        {libraryNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              id={`nav-${item.id}`}
              className={`group flex items-center justify-between w-full px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white font-semibold hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white'
                  : 'hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white dark:hover:text-white text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? 'text-red-600 dark:text-red-400 group-hover:text-white' : 'text-zinc-500 dark:text-zinc-400 group-hover:text-white'}`} />
                <span>{item.label}</span>
              </div>
              {item.id === 'watch-later' && watchLaterCount > 0 && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-400">
                  {watchLaterCount}
                </span>
              )}
              {item.id === 'read-later' && readLaterArticlesCount > 0 && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400">
                  {readLaterArticlesCount}
                </span>
              )}
            </button>
          );
        })}
      </div>


      {/* Explore Features Section */}
      <div className="py-2 border-b border-zinc-200 dark:border-zinc-800 space-y-0.5">
        <div className="flex items-center justify-between px-3 py-1">
          <span className="font-semibold text-xs text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            Explore Features
          </span>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400">
            Discover
          </span>
        </div>
        {[
          { id: 'Analytics', label: 'Analytics', icon: BarChart3, badge: 'Live', badgeColor: 'bg-indigo-600 text-white' },
          { id: 'API', label: 'API & Developers', icon: Code2, badge: 'v2.4', badgeColor: 'bg-zinc-700 text-zinc-200' },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as any)}
              className={`group flex items-center justify-between w-full px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white font-semibold hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white'
                  : 'hover:bg-[#00008B] dark:hover:bg-blue-900 hover:text-white dark:hover:text-white text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-5 h-5 shrink-0 transition-colors ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400 group-hover:text-white'
                      : 'text-zinc-500 dark:text-zinc-400 group-hover:text-white'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 shadow-2xs ${item.badgeColor}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>





      {/* Android Mobile App Promotion & Installation Card */}
      {onOpenAndroidAppModal && (
        <div className="pt-3 pb-1 border-t border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            id="sidebar-btn-android-app"
            onClick={onOpenAndroidAppModal}
            className="w-full flex items-center justify-between p-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-left transition-all group cursor-pointer active:scale-98"
            title="Download Videx News Android APK & WebAPK"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                <AndroidSymbol className="w-[20.2px] h-[20.2px] text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                    Android App
                  </span>
                  <span className="px-1.5 py-0.2 rounded text-xs font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    APK
                  </span>
                </div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 block truncate">
                  Install on Phone & Tablet
                </span>
              </div>
            </div>
            <Download className="w-[20.2px] h-[20.2px] text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:translate-y-0.5 transition-transform" />
          </button>
        </div>
      )}

      {/* Live Weather Report in Sidebar Bottom Navigation */}
      <div className="pt-3 pb-2 mt-2 border-t border-zinc-200 dark:border-zinc-800" id="sidebar-bottom-weather-section">
        <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5 px-1 flex items-center justify-between">
          <span>Live Weather</span>
          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
            Global
          </span>
        </div>
        <NavbarWeatherReport
          activeCountryCode={activeCountryCode}
          onSelectCountry={onSelectCountry}
          onOpenLocationPopup={onOpenLocationPopup}
          className="w-full"
          popupDirection="top"
        />
      </div>

    </aside>
    </>
  );
};

