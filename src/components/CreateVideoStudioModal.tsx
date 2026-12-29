import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Music,
  Video as VideoIcon,
  Image as ImageIcon,
  Sparkles,
  Download,
  Upload,
  CheckCircle2,
  Tv,
  Clock,
  MapPin,
  Sliders,
  Type,
  Palette,
  Layers,
  Repeat,
  Send,
  Save,
  Maximize2,
  Minimize2,
  FolderOpen,
  RotateCcw,
  FastForward
} from 'lucide-react';
import { Video, Channel } from '../types';

interface CreateVideoStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  channels: Channel[];
  currentUser?: any;
  onPublishVideo: (newVideo: Partial<Video>) => void;
}

const COLOR_BLOCKS = [
  { name: 'Classic Red', hex: '#b40016' },
  { name: 'Dark Navy', hex: '#090d16' },
  { name: 'Royal Blue', hex: '#1e3a8a' },
  { name: 'Emerald', hex: '#065f46' },
  { name: 'Amber Gold', hex: '#d97706' },
  { name: 'Purple Night', hex: '#581c87' },
  { name: 'Slate Dark', hex: '#1e293b' },
  { name: 'Crimson Glow', hex: '#991b1b' },
  { name: 'Teal Depth', hex: '#115e59' },
  { name: 'Charcoal', hex: '#0f172a' },
  { name: 'Magenta Strike', hex: '#831843' },
  { name: 'Pure White', hex: '#ffffff' },
];

const FONT_OPTIONS = [
  { name: 'Poppins', label: 'Poppins (Modern Sans)' },
  { name: 'Playfair Display', label: 'Playfair (Editorial Serif)' },
  { name: 'Ramaraja', label: 'Ramaraja (Telugu & Classic)' },
  { name: 'Inter', label: 'Inter (Clean UI)' },
];

export const resolveJoinedChannel = (channelsList: Channel[] = [], currentUser?: any): Channel => {
  if (typeof window === 'undefined') return channelsList[0] || ({} as Channel);

  // 1. Saved district channel object from Account Settings
  const savedDistrictChanRaw = localStorage.getItem('videx_user_selected_district_channel');
  if (savedDistrictChanRaw) {
    try {
      const parsed = JSON.parse(savedDistrictChanRaw);
      const match = channelsList.find(c => c.id === parsed.id || (parsed.name && c.name?.toLowerCase() === parsed.name.toLowerCase()));
      if (match) return match;
      if (parsed.id) return parsed as Channel;
    } catch {}
  }

  // 2. videx_joined_channel_id or videx_working_channel_id
  const joinedId = localStorage.getItem('videx_joined_channel_id') || localStorage.getItem('videx_working_channel_id');
  if (joinedId) {
    const match = channelsList.find(c => c.id === joinedId);
    if (match) return match;
  }

  // 3. User object selectedDistrictChannelId
  if (currentUser?.selectedDistrictChannelId) {
    const match = channelsList.find(c => c.id === currentUser.selectedDistrictChannelId);
    if (match) return match;
  }

  // 4. Any channel marked as isJoined
  const explicitlyJoined = channelsList.find(c => c.isJoined);
  if (explicitlyJoined) return explicitlyJoined;

  // 5. User selected state & district from localStorage
  const userDistrict = localStorage.getItem('videx_user_district') || currentUser?.district;
  if (userDistrict) {
    const normDist = userDistrict.toLowerCase().replace(/[^a-z0-9]/g, '');
    const match = channelsList.find(c => {
      const cDist = (c.locationInfo?.district || c.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return cDist.includes(normDist) || normDist.includes(cDist);
    });
    if (match) return match;
  }

  // 6. Default fallback to West Godavari District Channel
  const wg = channelsList.find(c => c.id === 'ch-district-westgodavari' || (c.name && c.name.toLowerCase().includes('west godavari')));
  if (wg) return wg;

  return channelsList[0] || ({} as Channel);
};

export const CreateVideoStudioModal: React.FC<CreateVideoStudioModalProps> = ({
  isOpen,
  onClose,
  channels,
  currentUser,
  onPublishVideo,
}) => {
  // Resolve joined channel from Account Settings
  const joinedChannel = React.useMemo(() => resolveJoinedChannel(channels, currentUser), [channels, currentUser]);

  // Screen Behaviour State
  const [activeScreenMode, setActiveScreenMode] = useState<'screen1-full' | 'split-35-65'>('screen1-full');

  // Media / Uploads State
  const [screen1MediaUrl, setScreen1MediaUrl] = useState<string>('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
  const [screen2MediaUrl, setScreen2MediaUrl] = useState<string>('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4');
  const [screen1MediaType, setScreen1MediaType] = useState<'video' | 'image'>('video');
  const [screen2MediaType, setScreen2MediaType] = useState<'video' | 'image'>('video');

  // Background & Branding: Default to Dark Blue & user's joined channel from Account Settings
  const [bgColor, setBgColor] = useState<string>('#0B192C');
  const [selectedChannelId, setSelectedChannelId] = useState<string>(() => joinedChannel.id || channels[0]?.id || 'chan-1');
  const [channelTitle, setChannelTitle] = useState<string>(() => joinedChannel.name ? joinedChannel.name.toUpperCase() : 'TADEPALLIGUDEM CHANNEL');
  const [userName, setUserName] = useState<string>(currentUser?.name || 'Senior Bureau Chief');
  const [locationName, setLocationName] = useState<string>(() => {
    const dist = joinedChannel.locationInfo?.district || (typeof window !== 'undefined' ? localStorage.getItem('videx_user_district') : null) || 'West Godavari';
    const st = joinedChannel.locationInfo?.state || (typeof window !== 'undefined' ? localStorage.getItem('videx_user_state') : null) || 'Andhra Pradesh';
    return `${dist}, ${st}`;
  });
  const [clockTime, setClockTime] = useState<string>('06:24 AM');

  // Automatically sync to user's joined channel whenever modal opens
  useEffect(() => {
    if (isOpen) {
      const active = resolveJoinedChannel(channels, currentUser);
      if (active?.id) {
        setSelectedChannelId(active.id);
        setChannelTitle(active.name ? active.name.toUpperCase() : 'TADEPALLIGUDEM CHANNEL');
        const dist = active.locationInfo?.district || localStorage.getItem('videx_user_district') || 'West Godavari';
        const st = active.locationInfo?.state || localStorage.getItem('videx_user_state') || 'Andhra Pradesh';
        setLocationName(`${dist}, ${st}`);
      }
    }
  }, [isOpen, channels, currentUser]);

  const handleSelectChannel = (chId: string) => {
    setSelectedChannelId(chId);
    const chosen = channels.find(c => c.id === chId);
    if (chosen) {
      setChannelTitle(chosen.name ? chosen.name.toUpperCase() : 'NEWS CHANNEL');
      const dist = chosen.locationInfo?.district || '';
      const st = chosen.locationInfo?.state || '';
      setLocationName(dist && st ? `${dist}, ${st}` : dist || st || 'Amaravati & Hyderabad');
    }
  };

  const handleResetToJoinedChannel = () => {
    const active = resolveJoinedChannel(channels, currentUser);
    if (active?.id) {
      setSelectedChannelId(active.id);
      setChannelTitle(active.name ? active.name.toUpperCase() : 'TADEPALLIGUDEM CHANNEL');
      const dist = active.locationInfo?.district || localStorage.getItem('videx_user_district') || 'West Godavari';
      const st = active.locationInfo?.state || localStorage.getItem('videx_user_state') || 'Andhra Pradesh';
      setLocationName(`${dist}, ${st}`);
      showToast(`✓ Studio re-fixed to joined channel: ${active.name}`);
    }
  };

  // 16:9 Video Player Controls State
  const videoRef = useRef<HTMLVideoElement>(null);
  const screenStageRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [videoCurrentTime, setVideoCurrentTime] = useState<number>(0);
  const [videoDuration, setVideoDuration] = useState<number>(165);
  const [videoVolume, setVideoVolume] = useState<number>(0.85);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const formatPlaybackTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const newTime = pos * (videoDuration || 30);
    videoRef.current.currentTime = newTime;
    setVideoCurrentTime(newTime);
  };

  const toggleMute = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVideoVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const skipTime = (delta: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!videoRef.current) return;
    const target = Math.max(0, Math.min(videoDuration || 30, videoRef.current.currentTime + delta));
    videoRef.current.currentTime = target;
    setVideoCurrentTime(target);
  };

  const toggleFullscreen = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!screenStageRef.current) return;
    if (!document.fullscreenElement) {
      screenStageRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Font & Typography
  const [selectedFont, setSelectedFont] = useState<string>('Poppins');
  const [titleFontSize, setTitleFontSize] = useState<number>(28);

  // Audio / Background Music State
  const [bgMusicEnabled, setBgMusicEnabled] = useState<boolean>(true);
  const [bgMusicVolume, setBgMusicVolume] = useState<number>(65);
  const [selectedAudioName, setSelectedAudioName] = useState<string>('Broadcast News Cinematic Beat.mp3');

  // Timeline / Layers state
  const [timelineTracks, setTimelineTracks] = useState([
    { id: 't1', type: 'video', name: 'Screen 1 Main Feed', duration: '00:30', active: true },
    { id: 't2', type: 'video', name: 'Screen 2 PIP Feed', duration: '00:30', active: activeScreenMode === 'split-35-65' },
    { id: 't4', type: 'audio', name: 'Background Cinematic Music', duration: '00:30', active: bgMusicEnabled },
  ]);

  // Project & Export State
  const [projectTitle, setProjectTitle] = useState<string>('Live Broadcast Production #1');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Clock updater
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setClockTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Handle file uploads
  const handleUploadFile = (type: 'video' | 'image' | 'audio', screen?: 1 | 2) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = type === 'audio' ? 'audio/*' : type === 'video' ? 'video/*' : 'image/*';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      if (type === 'audio') {
        setSelectedAudioName(file.name);
        showToast(`🎵 Background music uploaded: ${file.name}`);
      } else if (screen === 1) {
        setScreen1MediaUrl(url);
        setScreen1MediaType(type);
        showToast(`✅ Screen 1 media uploaded successfully.`);
      } else if (screen === 2) {
        setScreen2MediaUrl(url);
        setScreen2MediaType(type);
        setActiveScreenMode('split-35-65'); // Automatically open Screen 2 in 65% frame
        showToast(`✅ Screen 2 uploaded and activated (35:65 split frame)!`);
      }
    };
    input.click();
  };

  // Export 16:9 Full HD MP4 Simulation
  const handleExportMP4 = () => {
    setIsExporting(true);
    setExportProgress(0);
    const interval = setInterval(() => {
      setExportProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsExporting(false);
          showToast('🎉 Full HD 16:9 MP4 (1920x1080) successfully rendered and downloaded!');
          return 100;
        }
        return prev + 20;
      });
    }, 400);
  };

  // Publish to Channel
  const handlePublishToChannel = () => {
    const chosenChan = channels.find(c => c.id === selectedChannelId) || joinedChannel || channels[0];
    onPublishVideo({
      id: `vid-studio-${Date.now()}`,
      title: projectTitle || `${chosenChan?.name || 'Studio Broadcast'} Production`,
      description: `Live Broadcast produced via Videx News Studio for ${chosenChan?.name || 'Channel'}. Location: ${locationName}. Features 16:9 dark blue composition, real-time news graphics, and verified regional updates.`,
      thumbnailUrl: screen1MediaType === 'image' ? screen1MediaUrl : 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop',
      videoUrl: screen1MediaUrl,
      channelName: chosenChan?.name || 'Tadepalligudem',
      channelId: chosenChan?.id || 'ch-district-westgodavari',
      channelAvatar: chosenChan?.avatar || 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop',
      channelVerified: true,
      views: '1.2K',
      viewsCount: 1200,
      duration: formatPlaybackTime(videoDuration || 165),
      durationSeconds: videoDuration || 165,
      uploadedAt: new Date().toISOString(),
      category: 'Breaking News',
    });
    showToast(`🚀 Published to ${chosenChan?.name || 'channel'}!`);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto animate-fade-in text-zinc-900"
    >
      <div className="relative w-full max-w-7xl bg-white border border-zinc-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[96vh]">
        
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-zinc-200 bg-zinc-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-md shadow-red-600/20">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-zinc-900 tracking-wide">Videx News Studio & Create Video</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-600 text-white uppercase tracking-wider">
                  HD 1080p
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Channel: <strong>{(channels.find(c => c.id === selectedChannelId) || joinedChannel)?.name}</strong></span>
                </span>
              </div>
              <p className="text-xs text-zinc-600 font-medium">
                Fixed to joined broadcast channel ({joinedChannel.name || joinedChannel.locationInfo?.city || 'Tadepalligudem'}, {joinedChannel.locationInfo?.state || 'Andhra Pradesh'}) from Account Settings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportMP4}
              disabled={isExporting}
              className="bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 text-zinc-800 text-xs font-bold px-3 py-1.5 rounded-xl shadow-2xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Render 16:9 Full HD MP4"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export MP4</span>
            </button>
            <button
              type="button"
              onClick={handlePublishToChannel}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl shadow-md shadow-red-600/20 transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              title={`Publish to ${(channels.find(c => c.id === selectedChannelId) || joinedChannel)?.name || 'Channel'}`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publish to Channel</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-zinc-500 hover:text-zinc-800 hover:bg-zinc-200/60 rounded-xl transition cursor-pointer"
              aria-label="Close Studio"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        {toastMessage && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Main Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-hidden">
          
          {/* Left / Center: 16:9 Full HD Preview Composer */}
          <div className="lg:col-span-8 bg-zinc-50 p-4 sm:p-6 flex flex-col justify-between overflow-y-auto border-r border-zinc-200">
            
            {/* Screen Behaviour Toggle Bar */}
            <div className="flex items-center justify-between mb-4 bg-white p-3 rounded-2xl border border-zinc-200 shadow-2xs">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-700">Screen Mode:</span>
                <div
                  onClick={() => setActiveScreenMode('screen1-full')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeScreenMode === 'screen1-full'
                      ? 'bg-red-600 text-white shadow-md'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 border border-zinc-300'
                  }`}
                >
                  1. Screen 1 Full (Default)
                </div>
                <div
                  onClick={() => setActiveScreenMode('split-35-65')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeScreenMode === 'split-35-65'
                      ? 'bg-red-600 text-white shadow-md'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 border border-zinc-300'
                  }`}
                >
                  2. Split Screen 35:65 (Active)
                </div>
              </div>

              <div className="text-xs font-mono font-semibold text-zinc-600">
                1920 × 1080 Full HD (16:9)
              </div>
            </div>

            {/* 16:9 Video Screen Frame with Dark Blue Background & Video Controls */}
            <div 
              ref={screenStageRef}
              className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl border-2 border-blue-900/60 bg-[#0B192C] flex flex-col justify-between group/player select-none" 
              style={{ backgroundColor: bgColor || '#0B192C' }}
            >
              {/* Channel Top Header Graphics */}
              <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/85 via-black/40 to-transparent pointer-events-none">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-red-600 text-white font-black text-xs uppercase tracking-wider shadow-md">
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                    <span>LIVE</span>
                  </div>
                  <div className="px-2 py-0.5 rounded bg-blue-950/90 text-blue-300 border border-blue-700/50 text-[10px] font-black uppercase tracking-wider">
                    HD 1080P (16:9)
                  </div>
                  <span className="text-white font-bold text-xs tracking-wide drop-shadow truncate max-w-[200px]">
                    {channelTitle}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-white text-xs font-bold">
                  <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/15">
                    <MapPin className="w-3 h-3 text-red-500" />
                    <span>{locationName}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/15 font-mono">
                    <Clock className="w-3 h-3 text-amber-400" />
                    <span>{clockTime}</span>
                  </div>
                </div>
              </div>

              {/* Main 16:9 Screen Content Area with Dark Blue Base */}
              <div 
                className="flex-1 relative flex items-center justify-center overflow-hidden cursor-pointer"
                onClick={togglePlay}
              >
                {/* Dark Blue Base Layer */}
                <div className="absolute inset-0 bg-[#0B192C] bg-gradient-to-br from-[#0a192f] via-[#0B192C] to-[#040c17] pointer-events-none" />

                {activeScreenMode === 'screen1-full' ? (
                  /* Screen 1 Full Screen Video */
                  <div className="absolute inset-0 w-full h-full flex items-center justify-center">
                    {screen1MediaType === 'video' ? (
                      <video
                        ref={videoRef}
                        src={screen1MediaUrl}
                        autoPlay
                        loop
                        muted={isMuted}
                        playsInline
                        onTimeUpdate={() => {
                          if (videoRef.current) setVideoCurrentTime(videoRef.current.currentTime);
                        }}
                        onLoadedMetadata={() => {
                          if (videoRef.current && Number.isFinite(videoRef.current.duration)) {
                            setVideoDuration(videoRef.current.duration);
                          }
                        }}
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img src={screen1MediaUrl} alt="Screen 1" className="w-full h-full object-cover" />
                    )}
                  </div>
                ) : (
                  /* Split Screen 35:65 mode */
                  <div className="absolute inset-0 w-full h-full flex flex-row">
                    <div className="w-[35%] h-full relative border-r-2 border-blue-500 bg-[#0B192C] flex items-center justify-center overflow-hidden">
                      {screen1MediaType === 'video' ? (
                        <video
                          ref={videoRef}
                          src={screen1MediaUrl}
                          autoPlay
                          loop
                          muted={isMuted}
                          playsInline
                          onTimeUpdate={() => {
                            if (videoRef.current) setVideoCurrentTime(videoRef.current.currentTime);
                          }}
                          onLoadedMetadata={() => {
                            if (videoRef.current && Number.isFinite(videoRef.current.duration)) {
                              setVideoDuration(videoRef.current.duration);
                            }
                          }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img src={screen1MediaUrl} alt="Screen 1" className="w-full h-full object-cover" />
                      )}
                      <div className="absolute top-12 left-3 bg-blue-600/90 text-white text-[10px] font-black px-2 py-0.5 rounded shadow">
                        35% FRAME
                      </div>
                    </div>

                    <div className="w-[65%] h-full relative bg-[#0B192C] flex items-center justify-center overflow-hidden">
                      {screen2MediaType === 'video' ? (
                        <video src={screen2MediaUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                      ) : (
                        <img src={screen2MediaUrl} alt="Screen 2" className="w-full h-full object-cover" />
                      )}
                      <div className="absolute top-12 left-3 bg-emerald-600/90 text-white text-[10px] font-black px-2 py-0.5 rounded shadow">
                        65% FRAME
                      </div>
                    </div>
                  </div>
                )}

                {/* Big Center Play Icon Overlay when Paused */}
                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-2xs z-30 pointer-events-none">
                    <div className="w-16 h-16 rounded-full bg-blue-600/90 text-white flex items-center justify-center shadow-2xl pl-1 border border-white/20">
                      <Play className="w-8 h-8 fill-white" />
                    </div>
                  </div>
                )}

                {/* Duration Display in Bottom-Right Corner of Video Frame (e.g., '02:45') */}
                <div 
                  id="video-frame-duration-badge"
                  className="absolute bottom-3 right-3 z-25 bg-black/85 backdrop-blur-md px-2.5 py-1 rounded-lg text-white font-mono text-xs font-bold border border-white/20 shadow-xl pointer-events-none flex items-center gap-1.5"
                >
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  <span>{formatPlaybackTime(videoDuration || 165)}</span>
                </div>
              </div>

              {/* VIDEO CONTROLS BAR (16:9 Screen Bottom) */}
              <div 
                className="relative z-30 bg-gradient-to-t from-[#0B192C] via-black/85 to-transparent pt-6 pb-3 px-4 space-y-2 border-t border-blue-900/30"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Seek Bar (Scrubber) */}
                <div 
                  onClick={handleSeek}
                  className="relative w-full h-2 bg-white/20 hover:h-2.5 rounded-full cursor-pointer transition-all group/scrubber"
                  title="Seek video progress"
                >
                  {/* Progress Fill */}
                  <div 
                    className="absolute top-0 bottom-0 left-0 bg-blue-500 rounded-full shadow-[0_0_12px_rgba(59,130,246,0.8)]"
                    style={{ width: `${videoDuration > 0 ? (videoCurrentTime / videoDuration) * 100 : 0}%` }}
                  />
                  {/* Scrubber Knob */}
                  <div 
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white rounded-full border-2 border-blue-500 shadow-md opacity-0 group-hover/scrubber:opacity-100 transition-opacity pointer-events-none"
                    style={{ left: `${videoDuration > 0 ? (videoCurrentTime / videoDuration) * 100 : 0}%` }}
                  />
                </div>

                {/* Controls Bottom Row */}
                <div className="flex items-center justify-between text-white text-xs">
                  {/* Left Controls */}
                  <div className="flex items-center gap-2 sm:gap-3">
                    {/* Play/Pause */}
                    <div
                      onClick={togglePlay}
                      className="p-1.5 hover:text-blue-400 text-white rounded transition-colors cursor-pointer active:scale-95"
                      title={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                    </div>

                    {/* Skip -10s */}
                    <div
                      onClick={(e) => skipTime(-10, e)}
                      className="p-1 hover:text-blue-400 text-zinc-300 rounded transition-colors cursor-pointer active:scale-95 flex items-center gap-0.5"
                      title="Backward 10 seconds"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold">10</span>
                    </div>

                    {/* Skip +10s */}
                    <div
                      onClick={(e) => skipTime(10, e)}
                      className="p-1 hover:text-blue-400 text-zinc-300 rounded transition-colors cursor-pointer active:scale-95 flex items-center gap-0.5"
                      title="Forward 10 seconds"
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold">10</span>
                    </div>

                    {/* Volume Slider & Mute Toggle */}
                    <div className="flex items-center gap-1.5 group/vol">
                      <div
                        onClick={toggleMute}
                        className="p-1 hover:text-blue-400 text-zinc-200 rounded transition-colors cursor-pointer"
                        title={isMuted ? "Unmute" : "Mute"}
                      >
                        {isMuted || videoVolume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={isMuted ? 0 : videoVolume}
                        onChange={handleVolumeChange}
                        className="w-14 sm:w-20 h-1 bg-white/30 accent-blue-500 rounded cursor-pointer"
                        title={`Volume: ${Math.round((isMuted ? 0 : videoVolume) * 100)}%`}
                      />
                    </div>

                    {/* Time Counter */}
                    <div className="font-mono text-[11px] sm:text-xs font-bold text-zinc-200 select-none">
                      <span>{formatPlaybackTime(videoCurrentTime)}</span>
                      <span className="mx-1 text-zinc-500">/</span>
                      <span>{formatPlaybackTime(videoDuration)}</span>
                    </div>
                  </div>

                  {/* Right Controls */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-blue-300 font-mono font-bold bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800/60 hidden sm:inline-block">
                      16:9 Dark Blue Frame
                    </span>
                    <div
                      onClick={toggleFullscreen}
                      className="p-1.5 text-zinc-300 hover:text-white rounded transition-colors cursor-pointer active:scale-95"
                      title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                    >
                      {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline & Media Tracks */}
            <div className="mt-6 bg-white p-4 rounded-2xl border border-zinc-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-zinc-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-600" />
                  <span>Editable Timeline & Media Layers</span>
                </h4>
                <span className="text-[11px] font-mono font-semibold text-zinc-600">Duration: 00:30 Full HD</span>
              </div>

              <div className="space-y-2">
                {timelineTracks.map((track) => (
                  <div key={track.id} className="flex items-center justify-between bg-zinc-50 px-3 py-2 rounded-xl border border-zinc-200">
                    <div className="flex items-center gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full ${track.active ? 'bg-emerald-600 animate-pulse' : 'bg-zinc-400'}`} />
                      <span className="text-xs font-bold text-zinc-900">{track.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-mono font-semibold text-zinc-600">{track.duration}</span>
                      <span
                        onClick={() => {
                          setTimelineTracks(prev => prev.map(t => t.id === track.id ? { ...t, active: !t.active } : t));
                        }}
                        className={`px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                          track.active ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-zinc-200 text-zinc-600'
                        }`}
                      >
                        {track.active ? 'Active' : 'Muted'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Export Progress Modal Overlay */}
            {isExporting && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 space-y-4 text-white">
                <div className="w-16 h-16 rounded-3xl bg-red-600 text-white flex items-center justify-center animate-spin">
                  <Tv className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-black">Rendering 16:9 Full HD MP4 (1920×1080)...</h3>
                <div className="w-full max-w-md bg-zinc-800 h-3 rounded-full overflow-hidden border border-zinc-700">
                  <div className="bg-red-600 h-full transition-all duration-300" style={{ width: `${exportProgress}%` }} />
                </div>
                <p className="text-xs font-mono text-zinc-300">{exportProgress}% Completed</p>
              </div>
            )}

          </div>

          {/* Right Sidebar: Comprehensive Editing Controls */}
          <div className="lg:col-span-4 bg-white p-4 sm:p-6 flex flex-col space-y-6 overflow-y-auto">
            
            {/* Section 1: Project Details & Destination */}
            <div className="space-y-3 bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-700 uppercase tracking-wider flex items-center gap-2">
                  <FolderOpen className="w-3.5 h-3.5 text-red-600" />
                  <span>Channel & Broadcast Settings</span>
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  Joined Channel
                </span>
              </div>

              {/* Joined Channel Alert Box */}
              <div className="bg-white p-3 rounded-xl border border-blue-200 shadow-2xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-blue-950 flex items-center gap-1.5">
                    <Tv className="w-3.5 h-3.5 text-blue-600" />
                    <span>Fixed to Joined Channel:</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {joinedChannel.name}
                  </span>
                </div>
                <p className="text-[10px] text-zinc-600 leading-relaxed">
                  Your broadcast studio is automatically configured to publish under your joined regional channel ({joinedChannel.name || joinedChannel.locationInfo?.city || 'Tadepalligudem'}, {joinedChannel.locationInfo?.state || 'Andhra Pradesh'}).
                </p>
                {selectedChannelId !== joinedChannel.id && (
                  <button
                    type="button"
                    onClick={handleResetToJoinedChannel}
                    className="text-[10px] font-bold text-blue-600 hover:text-blue-800 underline cursor-pointer pt-0.5 flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset back to Joined Channel ({joinedChannel.name})
                  </button>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-700 block mb-1">Project Title</label>
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="Broadcast Title / Breaking News Headline..."
                  className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-700 block mb-1">Destination Channel</label>
                <select
                  value={selectedChannelId}
                  onChange={(e) => handleSelectChannel(e.target.value)}
                  className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 font-medium focus:ring-2 focus:ring-red-600 focus:outline-none cursor-pointer"
                >
                  {channels.map((c) => {
                    const isJoined = c.id === joinedChannel.id || c.isJoined;
                    return (
                      <option key={c.id} value={c.id}>
                        {c.name} {isJoined ? '👑 (Joined in Account Settings)' : `(${c.locationInfo?.district || 'State'})`}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="text-[10px] font-bold text-zinc-600 block mb-1">Station Lower Third</label>
                  <input
                    type="text"
                    value={channelTitle}
                    onChange={(e) => setChannelTitle(e.target.value)}
                    placeholder="Station Header..."
                    className="w-full bg-white border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs text-zinc-900 font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-600 block mb-1">Location Tag</label>
                  <input
                    type="text"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder="District / State..."
                    className="w-full bg-white border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs text-zinc-900 font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Screen Uploads & Mode Control */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-zinc-700 uppercase tracking-wider flex items-center gap-2">
                <VideoIcon className="w-3.5 h-3.5 text-red-600" />
                <span>Media & Screen Layout</span>
              </h3>

              <div className="grid grid-cols-2 gap-2">
                <div
                  onClick={() => handleUploadFile('video', 1)}
                  className="p-3 bg-zinc-50 hover:bg-zinc-100 rounded-xl border border-zinc-300 text-left transition-all cursor-pointer space-y-1 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-900">Screen 1</span>
                    <Upload className="w-3.5 h-3.5 text-red-600" />
                  </div>
                  <p className="text-[10px] text-zinc-600 truncate">Upload Video/Image</p>
                </div>

                <div
                  onClick={() => handleUploadFile('video', 2)}
                  className="p-3 bg-zinc-50 hover:bg-zinc-100 rounded-xl border border-zinc-300 text-left transition-all cursor-pointer space-y-1 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-900">Screen 2 (PIP)</span>
                    <Upload className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <p className="text-[10px] text-zinc-600 truncate">Triggers 35:65 Split</p>
                </div>
              </div>
            </div>

            {/* Section 3: Solid Background & 12 Color Blocks */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-zinc-700 uppercase tracking-wider flex items-center gap-2">
                <Palette className="w-3.5 h-3.5 text-red-600" />
                <span>Background Theme (12 Color Blocks)</span>
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {COLOR_BLOCKS.map((col) => (
                  <div
                    key={col.hex}
                    onClick={() => setBgColor(col.hex)}
                    className={`h-9 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                      bgColor === col.hex ? 'ring-2 ring-red-600 scale-105 border-transparent shadow-md' : 'border-zinc-300 hover:scale-102'
                    }`}
                    style={{ backgroundColor: col.hex }}
                    title={col.name}
                  >
                    {bgColor === col.hex && <CheckCircle2 className={`w-4 h-4 ${col.hex === '#ffffff' ? 'text-black' : 'text-white'} drop-shadow`} />}
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: Audio & Background Music */}
            <div className="space-y-3 bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                  <Music className="w-3.5 h-3.5 text-purple-600" />
                  <span>Background Music</span>
                </h3>
                <div
                  onClick={() => setBgMusicEnabled(!bgMusicEnabled)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    bgMusicEnabled ? 'bg-purple-600 text-white' : 'bg-zinc-200 text-zinc-700'
                  }`}
                >
                  {bgMusicEnabled ? 'ON' : 'OFF'}
                </div>
              </div>

              {bgMusicEnabled && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between text-xs text-zinc-700">
                    <span className="truncate max-w-[180px] font-medium">{selectedAudioName}</span>
                    <span
                      onClick={() => handleUploadFile('audio')}
                      className="text-purple-600 hover:text-purple-700 text-xs font-bold underline cursor-pointer"
                    >
                      Change Audio
                    </span>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-600 mb-1">
                      <span>Volume</span>
                      <span className="font-mono font-semibold">{bgMusicVolume}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={bgMusicVolume}
                      onChange={(e) => setBgMusicVolume(Number(e.target.value))}
                      className="w-full accent-purple-600 cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Section 5: Fonts & Unicode Settings */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-zinc-700 uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-red-600" />
                <span>Typography & Unicode (Telugu/Global)</span>
              </h3>
              <select
                value={selectedFont}
                onChange={(e) => setSelectedFont(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 font-medium focus:ring-2 focus:ring-red-600 focus:outline-none cursor-pointer"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.name} value={f.name}>{f.label}</option>
                ))}
              </select>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
