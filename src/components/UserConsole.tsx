import React, { useState, useEffect, useRef } from 'react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import { 
  User, Mail, MapPin, Award, Video, Heart, Clock, Download, 
  Bookmark, Bell, DollarSign, ShieldCheck, CheckCircle2, 
  Edit3, Camera, Sparkles, TrendingUp, Radio, ExternalLink, 
  Settings, Check, Upload, AlertTriangle, Play, ThumbsUp, Trash2, Film, Newspaper,
  Pause, Volume2, VolumeX, Maximize2, Minimize2, RotateCcw, RotateCw, Sliders, Tv, Megaphone
} from 'lucide-react';
import { Channel, Video as VideoType, DEFAULT_AVATAR } from '../types';
import { VideoCreateSettingsModal } from './VideoCreateSettingsModal';
import { CreateVideoStudioModal } from './CreateVideoStudioModal';
import { VideoCreateHoverButton } from './VideoCreateHoverButton';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface UserConsoleProps {
  currentUser: any;
  channels: Channel[];
  videos: VideoType[];
  onNavigate?: (section: any) => void;
  onSelectVideo?: (video: VideoType) => void;
  onPublishVideo?: (video: VideoType) => void;
  initialTab?: string;
}

export const UserConsole: React.FC<UserConsoleProps> = ({
  currentUser,
  channels = [],
  videos = [],
  onNavigate,
  onSelectVideo,
  onPublishVideo,
  initialTab = 'profile'
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'subscriptions' | 'uploads' | 'wallet' | 'factchecks' | 'settings'>((initialTab as any) || 'profile');

  // Video Create Button & 16:9 Frame Settings Modals
  const [isVideoSettingsModalOpen, setIsVideoSettingsModalOpen] = useState(false);
  const [isStudioOpen, setIsStudioOpen] = useState(false);

  // 16:9 Video Frame State for Settings preview
  const [frameBgColor, setFrameBgColor] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('videx_16_9_frame_settings');
      if (saved) return JSON.parse(saved).bgColor || '#0B192C';
    } catch {}
    return '#0B192C';
  });
  const [frameScreenMode, setFrameScreenMode] = useState<'screen1-full' | 'split-35-65'>('screen1-full');
  const [isFramePlaying, setIsFramePlaying] = useState(true);
  const [isFrameMuted, setIsFrameMuted] = useState(true);
  const [frameCurrentTime, setFrameCurrentTime] = useState(0);
  const [frameDuration, setFrameDuration] = useState(30);
  const inlineVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const handleOpenEvent = () => setIsVideoSettingsModalOpen(true);
    window.addEventListener('videx_open_video_create_settings', handleOpenEvent);
    return () => window.removeEventListener('videx_open_video_create_settings', handleOpenEvent);
  }, []);

  useEffect(() => {
    if (initialTab && ['profile', 'subscriptions', 'uploads', 'wallet', 'factchecks', 'settings'].includes(initialTab)) {
      setActiveTab(initialTab as any);
    }
  }, [initialTab]);
  const userPhoto = currentUser?.photoURL || currentUser?.avatar || localStorage.getItem('videx_user_profile_avatar') || localStorage.getItem('videx_user_avatar') || '';
  const initialName = currentUser?.displayName || currentUser?.name || localStorage.getItem('videx_user_profile_name') || localStorage.getItem('videx_user_name') || 'Citizen Reporter';
  const [userName, setUserName] = useState(initialName);
  const [userBio, setUserBio] = useState('Ground reporter and active subscriber covering local rural news, agricultural updates, and civic issues.');
  const [preferredLang, setPreferredLang] = useState<'Telugu' | 'English' | 'Hindi'>('Telugu');
  const [userLocation, setUserLocation] = useState('Tadepalligudem, West Godavari');
  const [upiId, setUpiId] = useState('citizen.reporter@okaxis');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // User's submitted fact-check queries
  const [submittedFactChecks, setSubmittedFactChecks] = useState([
    {
      id: 'fc-1',
      claim: 'Viral WhatsApp audio regarding 3-day cyclone emergency holidays',
      submittedDate: 'Yesterday, 4:20 PM',
      status: 'VERIFIED_HOAX',
      verdictText: 'Debunked: District Collectorate confirmed schools operate normally.',
      verifier: 'Videx Truth Desk'
    },
    {
      id: 'fc-2',
      claim: 'PDS ration rice distribution policy modification circular',
      submittedDate: 'Sep 24, 2026',
      status: 'VERIFIED_GENUINE',
      verdictText: 'Confirmed: Civil Supplies department announced festive bonus quota.',
      verifier: 'PIB Fact Check'
    }
  ]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const subscribedChannels: Channel[] = [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-8 animate-in fade-in duration-300 pb-36 text-zinc-900 dark:text-zinc-100">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-2xl shadow-2xl text-sm font-bold border border-zinc-700 animate-in slide-in-from-bottom-3">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* User Console Profile Header Banner */}
      <div className="relative rounded-3xl overflow-visible bg-gradient-to-r from-blue-950 via-zinc-900 to-indigo-950 p-6 sm:p-8 text-white shadow-xl border border-blue-900/50">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-white/20 bg-blue-600 flex items-center justify-center text-white text-2xl sm:text-3xl font-black shadow-2xl">
                {userPhoto ? (
                  <img src={userPhoto} alt={userName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-black text-2xl sm:text-3xl">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <span className="absolute bottom-0 right-0 p-1.5 rounded-full bg-emerald-500 text-white shadow-md border-2 border-zinc-900" title="Active & Verified">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-3xl font-black tracking-tight">{userName}</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-300 text-xs font-black uppercase">
                  ⭐ Citizen Stringer
                </span>
              </div>
              <p className="text-zinc-300 text-xs sm:text-sm font-medium flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-zinc-400" />
                <span>{currentUser?.email || ''}</span>
                <span className="text-zinc-500">•</span>
                <MapPin className="w-3.5 h-3.5 text-red-400" />
                <span>{userLocation}</span>
              </p>
            </div>
          </div>          <div className="flex items-center gap-2.5 flex-wrap">
            <VideoCreateHoverButton
              id="btn-user-profile-header-video-create"
              variant="button"
              label="Video Create"
              onClick={() => setIsVideoSettingsModalOpen(true)}
            />
            <button
              type="button"
              id="btn-user-profile-ad-space"
              onClick={() => onNavigate?.('adspace')}
              className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-bold transition-all cursor-pointer shadow-md flex items-center gap-1.5"
              title="Open Ad Space & Sponsor Portal"
            >
              <Megaphone className="w-3.5 h-3.5 text-amber-300" />
              <span>Ad Space</span>
            </button>
            <button
              onClick={() => onNavigate?.('my-videos')}
              className="px-4 py-2 rounded-xl bg-zinc-850 hover:bg-zinc-800 text-white text-xs font-bold transition-all cursor-pointer shadow-md flex items-center gap-1.5 border border-zinc-700/80"
            >
              <Film className="w-3.5 h-3.5 text-red-400" />
              <span>Open My Videos</span>
            </button>
            <button
              onClick={() => showToast('Profile details updated successfully!')}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </div>

      {/* User KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Followed District Desks', value: `${subscribedChannels.length} Channels`, icon: Radio, color: 'text-blue-500' },
          { label: 'Citizen Stories Filed', value: '14 Clips', icon: Video, color: 'text-emerald-500' },
          { label: 'Creator Wallet Balance', value: '₹4,850', icon: DollarSign, color: 'text-amber-500' },
          { label: 'Fact-Checks Solved', value: '8 Debunks', icon: ShieldCheck, color: 'text-purple-500' }
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-zinc-500 text-xs font-bold">
                <span>{stat.label}</span>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white font-mono">{stat.value}</div>
            </div>
          );
        })}
      </div>

      {/* User Console Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-zinc-200 dark:border-zinc-800 pb-2">
        {[
          { id: 'profile', label: 'My Identity & Profile', icon: User },
          { id: 'subscriptions', label: `Followed Bureaus (${subscribedChannels.length})`, icon: Radio },
          { id: 'uploads', label: 'My Uploads & Media Clips', icon: Video },
          { id: 'wallet', label: 'Reporter Earnings & Wallet', icon: DollarSign },
          { id: 'factchecks', label: 'Fact-Check Tracker', icon: ShieldCheck },
          { id: 'settings', label: 'Viewing Preferences', icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PROFILE & IDENTITY */}
      {activeTab === 'profile' && (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-6">
          <div className="border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <h3 className="font-black text-lg">Citizen Reporter & Subscriber Profile</h3>
            <p className="text-xs text-zinc-500">Configure your public news byline, reporter bio, and regional language feed.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Display Name / Reporter Byline
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                District / City Location
              </label>
              <input
                type="text"
                value={userLocation}
                onChange={(e) => setUserLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold outline-none focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Bio & Coverage Focus
              </label>
              <textarea
                rows={3}
                value={userBio}
                onChange={(e) => setUserBio(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Preferred News Audio & Subtitle Language
              </label>
              <div className="flex items-center gap-2">
                {['Telugu', 'English', 'Hindi'].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setPreferredLang(lang as any)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      preferredLang === lang
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 16:9 Video Frame Settings for Create Video Button */}
          <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-black text-base text-zinc-900 dark:text-white flex items-center gap-2">
                    <Tv className="w-4 h-4 text-red-500" />
                    <span>Create Video Button · 16:9 Frame Settings</span>
                  </h4>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    1920 × 1080 (16:9)
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  16:9 video frame with dark blue background canvas and broadcast video controls.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <VideoCreateHoverButton
                  id="btn-user-profile-video-create"
                  variant="button"
                  label="Video Create"
                  onClick={() => setIsVideoSettingsModalOpen(true)}
                />
                <button
                  type="button"
                  onClick={() => setIsVideoSettingsModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Configure 16:9 Frame</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsStudioOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Open 16:9 Studio</span>
                </button>
              </div>
            </div>

            {/* The 16:9 Video Screen Frame (Dark Blue Background + Controls) */}
            <div
              className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl border-2 border-blue-900/60 flex flex-col justify-between group/player select-none transition-colors"
              style={{ backgroundColor: frameBgColor || '#0B192C' }}
            >
              {/* Header Graphics Overlay */}
              <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-3 sm:px-4 py-2 bg-gradient-to-b from-black/85 via-black/40 to-transparent pointer-events-none">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-600 text-white font-black text-[10px] uppercase tracking-wider shadow-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    <span>LIVE</span>
                  </div>
                  <div className="px-2 py-0.5 rounded bg-blue-950/90 text-blue-300 border border-blue-700/50 text-[9px] font-mono font-bold uppercase tracking-wider">
                    16:9 FRAME
                  </div>
                  <span className="text-white font-bold text-xs tracking-wide drop-shadow truncate max-w-[180px]">
                    VIDEX NEWS 24/7
                  </span>
                </div>

                <div className="flex items-center gap-2 text-white text-[11px] font-bold">
                  <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15">
                    <MapPin className="w-3 h-3 text-red-500" />
                    <span>{userLocation}</span>
                  </div>
                </div>
              </div>

              {/* Main Media Content in 16:9 */}
              <div
                className="flex-1 relative flex items-center justify-center overflow-hidden cursor-pointer"
                onClick={() => {
                  if (!inlineVideoRef.current) return;
                  if (inlineVideoRef.current.paused) {
                    inlineVideoRef.current.play().then(() => setIsFramePlaying(true)).catch(() => {});
                  } else {
                    inlineVideoRef.current.pause();
                    setIsFramePlaying(false);
                  }
                }}
              >
                <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: frameBgColor }} />

                {frameScreenMode === 'screen1-full' ? (
                  <div className="absolute inset-0 w-full h-full flex items-center justify-center">
                    <video
                      ref={inlineVideoRef}
                      src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                      autoPlay
                      loop
                      muted={isFrameMuted}
                      playsInline
                      onTimeUpdate={() => {
                        if (inlineVideoRef.current) setFrameCurrentTime(inlineVideoRef.current.currentTime);
                      }}
                      onLoadedMetadata={() => {
                        if (inlineVideoRef.current && Number.isFinite(inlineVideoRef.current.duration)) {
                          setFrameDuration(inlineVideoRef.current.duration);
                        }
                      }}
                      onPlay={() => setIsFramePlaying(true)}
                      onPause={() => setIsFramePlaying(false)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="absolute inset-0 w-full h-full flex flex-row">
                    <div className="w-[35%] h-full relative border-r-2 border-blue-500 bg-[#0B192C] flex items-center justify-center overflow-hidden">
                      <video
                        src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-8 left-2 bg-blue-600/90 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow">
                        35% ANCHOR
                      </div>
                    </div>
                    <div className="w-[65%] h-full relative bg-zinc-950 flex flex-col items-center justify-center p-4 text-center">
                      <Tv className="w-8 h-8 text-blue-400 mb-1" />
                      <h4 className="text-xs font-bold text-white">65% Studio Feed Window</h4>
                      <p className="text-[10px] text-blue-200/70">16:9 Split-Screen Layout</p>
                    </div>
                  </div>
                )}

                {!isFramePlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35 z-20 pointer-events-none">
                    <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-xl">
                      <Play className="w-6 h-6 ml-1 fill-white" />
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Video Player Controls Bar */}
              <div 
                className="relative z-30 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-3 pt-5 flex flex-col gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Seekbar */}
                <div
                  className="w-full h-1.5 hover:h-2 bg-white/20 rounded-full cursor-pointer transition-all relative flex items-center group/seek"
                  onClick={(e) => {
                    if (!inlineVideoRef.current) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    const targetTime = pos * (frameDuration || 30);
                    inlineVideoRef.current.currentTime = targetTime;
                    setFrameCurrentTime(targetTime);
                  }}
                  title="Seek video timeline"
                >
                  <div
                    className="h-full bg-red-600 rounded-full relative"
                    style={{ width: `${Math.min(100, Math.max(0, (frameCurrentTime / (frameDuration || 30)) * 100))}%` }}
                  >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white shadow-md opacity-0 group-hover/seek:opacity-100 transition-opacity" />
                  </div>
                </div>

                {/* Controls Row */}
                <div className="flex items-center justify-between text-white text-xs">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (!inlineVideoRef.current) return;
                        if (inlineVideoRef.current.paused) {
                          inlineVideoRef.current.play().then(() => setIsFramePlaying(true)).catch(() => {});
                        } else {
                          inlineVideoRef.current.pause();
                          setIsFramePlaying(false);
                        }
                      }}
                      className="p-1 rounded hover:bg-white/10 text-white transition-colors cursor-pointer"
                      title={isFramePlaying ? "Pause" : "Play"}
                    >
                      {isFramePlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!inlineVideoRef.current) return;
                        const target = Math.max(0, inlineVideoRef.current.currentTime - 10);
                        inlineVideoRef.current.currentTime = target;
                        setFrameCurrentTime(target);
                      }}
                      className="p-1 rounded hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                      title="Rewind 10s"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!inlineVideoRef.current) return;
                        const target = Math.min(frameDuration || 30, inlineVideoRef.current.currentTime + 10);
                        inlineVideoRef.current.currentTime = target;
                        setFrameCurrentTime(target);
                      }}
                      className="p-1 rounded hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                      title="Forward 10s"
                    >
                      <RotateCw className="w-3 h-3" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!inlineVideoRef.current) return;
                        const next = !isFrameMuted;
                        inlineVideoRef.current.muted = next;
                        setIsFrameMuted(next);
                      }}
                      className="p-1 rounded hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                      title={isFrameMuted ? "Unmute" : "Mute"}
                    >
                      {isFrameMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>

                    <div className="text-[10px] font-mono text-zinc-300 ml-1">
                      <span>{Math.floor(frameCurrentTime)}s</span>
                      <span className="text-zinc-500 mx-1">/</span>
                      <span>{Math.floor(frameDuration)}s</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-900/60 border border-blue-700/50 text-blue-200">
                      16:9 Widescreen
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Frame Palette Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">Background Tone:</span>
                {[
                  { name: 'Dark Blue (#0B192C)', hex: '#0B192C' },
                  { name: 'Deep Navy', hex: '#0A192F' },
                  { name: 'Royal Blue', hex: '#1E3A8A' },
                  { name: 'Midnight', hex: '#040C17' },
                ].map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => {
                      setFrameBgColor(c.hex);
                      try {
                        const saved = JSON.parse(localStorage.getItem('videx_16_9_frame_settings') || '{}');
                        localStorage.setItem('videx_16_9_frame_settings', JSON.stringify({ ...saved, bgColor: c.hex }));
                      } catch {}
                      showToast(`Frame background set to ${c.name}`);
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      frameBgColor === c.hex
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-600'
                        : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.hex }} />
                    <span>{c.hex}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFrameScreenMode(prev => prev === 'screen1-full' ? 'split-35-65' : 'screen1-full')}
                  className="px-3 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
                >
                  Mode: {frameScreenMode === 'screen1-full' ? '16:9 Full' : '35:65 Split'}
                </button>
              </div>
            </div>
          </div>

          {/* Video Performance Card with Mini-Chart (Last 7 Days) */}
          <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-black text-base text-zinc-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                    <span>Video Performance (Last 7 Days)</span>
                  </h4>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    +24.8% This Week
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Aggregated audience view count and engagement metrics across your published clips.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono font-bold text-zinc-700 dark:text-zinc-300">
                <div className="bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
                  Total Views: <span className="text-emerald-500 font-black">6,190</span>
                </div>
              </div>
            </div>

            {/* Mini Chart Container */}
            <div className="w-full h-48 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-3 pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[
                  { day: 'Mon', views: 340 },
                  { day: 'Tue', views: 520 },
                  { day: 'Wed', views: 480 },
                  { day: 'Thu', views: 790 },
                  { day: 'Fri', views: 1120 },
                  { day: 'Sat', views: 1540 },
                  { day: 'Sun', views: 1890 },
                ]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="userViewsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                  <XAxis dataKey="day" stroke="#9ca3af" fontSize={11} tickLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="views" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#userViewsGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUBSCRIPTIONS */}
      {activeTab === 'subscriptions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-black text-lg">My Subscribed District News Channels</h3>
              <p className="text-xs text-zinc-500">Live feeds and bulletins delivering daily updates to your home feed.</p>
            </div>
            <button
              onClick={() => onNavigate?.('explore')}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all cursor-pointer"
            >
              Explore 26 Districts
            </button>
          </div>

          <div className="p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No subscribed channels on the subscription page.
          </div>
        </div>
      )}

      {/* TAB 3: UPLOADS & CLIPS */}
      {activeTab === 'uploads' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-black text-lg">My Uploaded Citizen News Reports</h3>
              <p className="text-xs text-zinc-500">Videos submitted from mobile or exported news clips.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.slice(0, 3).map((v) => (
              <div key={v.id} className="p-4 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-2">
                <div className="aspect-video rounded-2xl overflow-hidden bg-black relative">
                  <img src={getVideoThumbnail(v.thumbnailUrl || v.thumbnail)} onError={handleThumbnailError} alt={v.title} className="w-full h-full object-cover" />
                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono">
                    {v.duration}
                  </span>
                </div>
                <h4 className="font-black text-xs text-zinc-900 dark:text-white line-clamp-2 leading-snug">{v.title}</h4>
                <div className="flex items-center justify-end text-[10px] font-bold text-zinc-400">
                  <span className="text-emerald-500 font-bold">● Published & Monetized</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}



      {/* TAB 4: WALLET & EARNINGS */}
      {activeTab === 'wallet' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-black text-lg">Citizen Reporter Wallet & Direct Payouts</h3>
              <p className="text-xs text-zinc-500">Earn revenue share for verified news contributions and field reports.</p>
            </div>
            <button
              onClick={() => showToast('Withdrawal request of ₹4,850 submitted to your linked UPI!')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer shadow-md shadow-emerald-600/20"
            >
              Withdraw to UPI (₹4,850)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 space-y-1">
              <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase">Available for Withdrawal</span>
              <div className="text-2xl font-black text-emerald-900 dark:text-emerald-200 font-mono">₹4,850.00</div>
              <span className="text-[10px] text-emerald-600">Instant UPI Transfer</span>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 space-y-1">
              <span className="text-[10px] font-bold text-blue-800 dark:text-blue-300 uppercase">Lifetime Earnings</span>
              <div className="text-2xl font-black text-blue-900 dark:text-blue-200 font-mono">₹28,420.00</div>
              <span className="text-[10px] text-blue-600">From 14 viral ground reports</span>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/50 space-y-1">
              <span className="text-[10px] font-bold text-purple-800 dark:text-purple-300 uppercase">Linked UPI ID</span>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full mt-1 px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-purple-200 dark:border-purple-800 text-xs font-mono font-bold"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: FACT-CHECKS */}
      {activeTab === 'factchecks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-black text-lg">My Submitted Fact-Check Queries</h3>
              <p className="text-xs text-zinc-500">Track verification status of rumors or suspicious viral messages you submitted.</p>
            </div>
            <button
              onClick={() => showToast('Fact check submission form opened')}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all cursor-pointer"
            >
              + Submit New Claim for Fact-Check
            </button>
          </div>

          <div className="space-y-3">
            {submittedFactChecks.map((fc) => (
              <div key={fc.id} className="p-4 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className={`px-2.5 py-0.5 rounded-full font-black text-[10px] ${
                    fc.status === 'VERIFIED_HOAX' ? 'bg-red-100 dark:bg-red-950 text-red-600' : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600'
                  }`}>
                    {fc.status === 'VERIFIED_HOAX' ? '❌ DEBUNKED FAKE NEWS' : '✅ VERIFIED OFFICIAL FACT'}
                  </span>
                  <span className="text-zinc-400 text-[10px]">{fc.submittedDate} • {fc.verifier}</span>
                </div>
                <h4 className="font-black text-xs sm:text-sm text-zinc-900 dark:text-white">{fc.claim}</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 font-medium bg-zinc-50 dark:bg-zinc-800/60 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
                  {fc.verdictText}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: SETTINGS */}
      {activeTab === 'settings' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
          <h3 className="font-black text-lg">Viewing & Playback Preferences</h3>

          <div className="space-y-3">
            {[
              { label: 'Auto-play continuous district live stream', desc: 'Seamlessly switch to next breaking bulletin when current stream completes', default: true },
              { label: 'High Priority Civil Emergency Push Alerts', desc: 'Receive instant notifications for severe weather and government alerts in your district', default: true },
              { label: 'Data Saver Mode on Mobile Cellular Network', desc: 'Automatically switch to 720p HD stream when on mobile cellular data', default: false }
            ].map((pref, i) => (
              <div key={i} className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between">
                <div>
                  <h4 className="font-black text-xs sm:text-sm text-zinc-900 dark:text-white">{pref.label}</h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">{pref.desc}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 font-bold text-[10px]">
                  ENABLED
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Video Create Button Settings Modal with 16:9 Frame */}
      <VideoCreateSettingsModal
        isOpen={isVideoSettingsModalOpen}
        onClose={() => setIsVideoSettingsModalOpen(false)}
        currentUser={currentUser}
        channels={channels}
        onPublishVideo={(newVideo) => {
          if (onPublishVideo) onPublishVideo(newVideo);
          showToast('🚀 Video created with 16:9 frame settings and published!');
        }}
        onOpenStudio={() => setIsStudioOpen(true)}
      />

      {/* 16:9 Video Studio Modal */}
      <CreateVideoStudioModal
        isOpen={isStudioOpen}
        onClose={() => setIsStudioOpen(false)}
        channels={channels}
        currentUser={currentUser}
        onPublishVideo={(newVideo) => {
          if (onPublishVideo) onPublishVideo(newVideo as VideoType);
          showToast('🎬 Broadcast studio video published!');
        }}
      />
    </div>
  );
};
