import { moderateVideoUpload } from '../utils/moderationUtils';
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, ShortVideo, Channel, OverlayVideoFrameConfig, DEFAULT_AVATAR, DEFAULT_VIDEO_THUMBNAIL } from '../types';
import { CATEGORIES } from '../data/mockData';
import { VidexLogoSymbol } from './VidexLogoSymbol';
import { VideoPlayer } from './VideoPlayer';
import { 
  X, 
  Upload, 
  FileVideo, 
  Layers, 
  Copy, 
  ZoomIn, 
  ZoomOut, 
  Move, 
  Volume2, 
  VolumeX, 
  Plus, 
  Trash2, 
  Maximize2,
  Tv,
  Sparkles,
  Palette,
  Check,
  Eye,
  Tag,
  Hash,
  Play,
  Pause,
  RotateCcw,
  FastForward,
  Clock,
  Users,
} from 'lucide-react';

export interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload?: (newVideo: Video) => void;
  onPublishVideo?: (newVideo: Video) => void;
  onPublishShort?: (newShort: ShortVideo) => void;
  uploadType?: 'video' | 'short';
  channels?: Channel[];
  targetChannelId?: string;
  onTargetChannelChange?: (id: string) => void;
  onJoinChannel?: (channel: Channel) => void;
  onNavigate?: (section: string) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onUpload,
  onPublishVideo,
  onPublishShort,
  uploadType = 'video',
  channels = [],
  targetChannelId,
  onTargetChannelChange,
  onJoinChannel,
  onNavigate
}) => {
  // Selected Channel for Upload (defaults to targetChannelId, user's selected District Channel, or working channel)
  const [selectedChannelId, setSelectedChannelId] = useState<string>(() => {
    if (targetChannelId) return targetChannelId;
    const workingCh = typeof window !== 'undefined' ? localStorage.getItem('videx_working_channel_id') : null;
    if (workingCh) return workingCh;
    const savedDistrictRaw = typeof window !== 'undefined' ? localStorage.getItem('videx_user_selected_district_channel') : null;
    if (savedDistrictRaw) {
      try {
        const parsed = JSON.parse(savedDistrictRaw);
        if (parsed?.id) return parsed.id;
      } catch (e) {}
    }
    const joinedId = typeof window !== 'undefined' ? localStorage.getItem('videx_joined_channel_id') : null;
    if (joinedId) return joinedId;
    return 'ch-district-westgodavari';
  });

  useEffect(() => {
    if (targetChannelId) {
      setSelectedChannelId(targetChannelId);
    }
  }, [targetChannelId]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('News');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const [durationString, setDurationString] = useState<string>('0:00');

  // Artistic Video Filters State
  const [selectedVideoFilter, setSelectedVideoFilter] = useState<string>('Normal');
  const VIDEO_FILTERS = [
    { name: 'Normal', css: 'none' },
    { name: 'Grayscale', css: 'grayscale(100%)' },
    { name: 'Sepia', css: 'sepia(100%)' },
    { name: 'Vintage', css: 'sepia(50%) contrast(120%) brightness(90%) saturate(80%)' },
    { name: 'Cinematic', css: 'contrast(130%) saturate(110%) brightness(95%)' },
    { name: 'Cyberpunk', css: 'invert(15%) hue-rotate(180deg) saturate(200%) contrast(140%)' },
    { name: 'Warm Glow', css: 'sepia(30%) saturate(140%) brightness(105%)' },
  ];

  // Custom Tags State for enhanced searchability and filtering
  const [tags, setTags] = useState<string[]>(['News', 'Breaking']);
  const [tagInput, setTagInput] = useState('');

  const SUGGESTED_TAGS = [
    'Breaking',
    'Trending',
    'Telangana',
    'Hyderabad',
    'National',
    'World',
    'Technology',
    'Politics',
    'Business',
    'Sports',
    'Exclusive'
  ];

  const handleAddTag = (rawTag: string) => {
    if (!rawTag) return;
    const parts = rawTag.split(/[,]+/);
    const newTags: string[] = [];
    parts.forEach((p) => {
      const cleanTag = p.trim().replace(/^#+/, '').trim();
      if (
        cleanTag && 
        !tags.some((t) => t.toLowerCase() === cleanTag.toLowerCase()) && 
        !newTags.some((t) => t.toLowerCase() === cleanTag.toLowerCase())
      ) {
        newTags.push(cleanTag);
      }
    });
    if (newTags.length > 0) {
      setTags((prev) => [...prev, ...newTags].slice(0, 15));
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag(tagInput);
    } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  // News Media Studio Customization State
  const [broadcastThemeColor, setBroadcastThemeColor] = useState('#DC2626');
  const [animationStyle, setAnimationStyle] = useState<'pulse' | 'wave' | 'cinematic' | 'glitch' | 'shimmer'>('pulse');
  const [customHeadline, setCustomHeadline] = useState('LIVE NEWS MEDIA STREAM');
  const [customTickerText, setCustomTickerText] = useState('BREAKING NEWS: Global news broadcast live stream. Real-time updates active across all regions.');
  const [enableStudioAds, setEnableStudioAds] = useState(true);

  const COLOR_PALETTE = [
    { name: 'Crimson Red', hex: '#DC2626' },
    { name: 'Cobalt Blue', hex: '#2563EB' },
    { name: 'Royal Violet', hex: '#7C3AED' },
    { name: 'Emerald Green', hex: '#059669' },
    { name: 'Amber Gold', hex: '#D97706' },
    { name: 'Pink Rose', hex: '#DB2777' },
    { name: 'Cyan Tech', hex: '#0891B2' },
    { name: 'Lime Green', hex: '#65A30D' },
    { name: 'Fuchsia Purple', hex: '#C026D3' },
    { name: 'Orange Flame', hex: '#EA580C' },
    { name: 'Slate Dark', hex: '#475569' },
    { name: 'Obsidian Black', hex: '#000000' },
  ];

  const ANIMATION_STYLES = [
    { id: 'pulse', label: 'Broadcast Pulse', animClass: 'animate-pulse' },
    { id: 'wave', label: 'Studio Wave', animClass: 'animate-bounce' },
    { id: 'cinematic', label: 'Cinematic Glow', animClass: 'transition-all duration-700 hover:scale-[1.01]' },
    { id: 'glitch', label: 'Glitch Tech', animClass: 'animate-pulse duration-300' },
    { id: 'shimmer', label: 'Neon Shimmer', animClass: 'bg-gradient-to-r from-red-500/20 via-blue-500/20 to-red-500/20' },
  ];

  // Overlay Video Frame State (Adjustable, Enlargible, Duplicatable)
  const [enableOverlayFrame, setEnableOverlayFrame] = useState(false);
  const [overlayFrames, setOverlayFrames] = useState<OverlayVideoFrameConfig[]>([]);
  const previewScreenRef = useRef<HTMLDivElement>(null);

  const [activeDraggingFrameId, setActiveDraggingFrameId] = useState<string | null>(null);
  const [dragStartPos, setDragStartPos] = useState<{ mouseX: number; mouseY: number; frameX: number; frameY: number } | null>(null);
  const [activeResizingFrameId, setActiveResizingFrameId] = useState<string | null>(null);
  const [resizeStartPos, setResizeStartPos] = useState<{ mouseX: number; initialWidth: number } | null>(null);

  // 16:9 Video Player Controls State
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState<boolean>(true);
  const [previewCurrentTime, setPreviewCurrentTime] = useState<number>(0);
  const [previewDuration, setPreviewDuration] = useState<number>(30);
  const [previewVolume, setPreviewVolume] = useState<number>(0.85);
  const [previewMuted, setPreviewMuted] = useState<boolean>(true);

  const formatPreviewTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const togglePreviewPlay = () => {
    if (!previewVideoRef.current) return;
    if (previewVideoRef.current.paused) {
      previewVideoRef.current.play().then(() => setIsPreviewPlaying(true)).catch(() => {});
    } else {
      previewVideoRef.current.pause();
      setIsPreviewPlaying(false);
    }
  };

  const handlePreviewSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!previewVideoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const newTime = pos * (previewDuration || 30);
    previewVideoRef.current.currentTime = newTime;
    setPreviewCurrentTime(newTime);
  };

  // Add default overlay frame
  const handleAddDefaultOverlay = () => {
    setEnableOverlayFrame(true);
    const newId = `overlay-${Date.now()}-${overlayFrames.length + 1}`;
    const newFrame: OverlayVideoFrameConfig = {
      id: newId,
      name: `Inset Frame #${overlayFrames.length + 1}`,
      videoUrl: videoUrl || 'https://files.vidstack.io/sprite-fight/720p.mp4',
      width: 190,
      x: 16 + ((overlayFrames.length * 28) % 160),
      y: 16 + ((overlayFrames.length * 24) % 100),
      isMuted: true,
      opacity: 1,
    };
    setOverlayFrames((prev) => [...prev, newFrame]);
  };

  // Duplicate overlay frame ("dublecatable")
  const handleDuplicateFrame = (source: OverlayVideoFrameConfig) => {
    const newId = `overlay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newFrame: OverlayVideoFrameConfig = {
      ...source,
      id: newId,
      name: `Inset #${overlayFrames.length + 1} (Copy)`,
      x: Math.min(source.x + 24, 280),
      y: Math.min(source.y + 24, 140),
    };
    setOverlayFrames((prev) => [...prev, newFrame]);
  };

  // Enlarge frame size
  const handleEnlargeFrame = (id: string) => {
    setOverlayFrames((prev) =>
      prev.map((f) => (f.id === id ? { ...f, width: Math.min(f.width + 40, 360) } : f))
    );
  };

  // Shrink frame size
  const handleShrinkFrame = (id: string) => {
    setOverlayFrames((prev) =>
      prev.map((f) => (f.id === id ? { ...f, width: Math.max(f.width - 40, 120) } : f))
    );
  };

  // Cycle S/M/L/XL size presets
  const handleCycleSize = (id: string) => {
    setOverlayFrames((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        let nextW = 190;
        if (f.width < 160) nextW = 190;
        else if (f.width < 240) nextW = 270;
        else if (f.width < 320) nextW = 340;
        else nextW = 130;
        return { ...f, width: nextW };
      })
    );
  };

  // Remove individual overlay frame
  const handleRemoveFrame = (id: string) => {
    setOverlayFrames((prev) => prev.filter((f) => f.id !== id));
  };

  // Toggle mute on overlay frame
  const handleToggleMuteFrame = (id: string) => {
    setOverlayFrames((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isMuted: !f.isMuted } : f))
    );
  };

  // Mouse move / up listeners for dragging and resizing overlay frames
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (activeDraggingFrameId && dragStartPos && previewScreenRef.current) {
        const dx = e.clientX - dragStartPos.mouseX;
        const dy = e.clientY - dragStartPos.mouseY;
        const screenRect = previewScreenRef.current.getBoundingClientRect();
        const currentFrame = overlayFrames.find((f) => f.id === activeDraggingFrameId);
        const frameW = currentFrame ? currentFrame.width : 180;
        const frameH = (frameW * 9) / 16;

        const maxX = Math.max(0, screenRect.width - frameW);
        const maxY = Math.max(0, screenRect.height - frameH - 24);

        const newX = Math.max(0, Math.min(dragStartPos.frameX + dx, maxX));
        const newY = Math.max(0, Math.min(dragStartPos.frameY + dy, maxY));

        setOverlayFrames((prev) =>
          prev.map((f) =>
            f.id === activeDraggingFrameId ? { ...f, x: Math.round(newX), y: Math.round(newY) } : f
          )
        );
      }

      if (activeResizingFrameId && resizeStartPos) {
        const dx = e.clientX - resizeStartPos.mouseX;
        const newWidth = Math.max(120, Math.min(resizeStartPos.initialWidth + dx, 380));
        setOverlayFrames((prev) =>
          prev.map((f) =>
            f.id === activeResizingFrameId ? { ...f, width: Math.round(newWidth) } : f
          )
        );
      }
    };

    const handleMouseUp = () => {
      setActiveDraggingFrameId(null);
      setDragStartPos(null);
      setActiveResizingFrameId(null);
      setResizeStartPos(null);
    };

    if (activeDraggingFrameId || activeResizingFrameId) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [activeDraggingFrameId, dragStartPos, activeResizingFrameId, resizeStartPos, overlayFrames]);

  // User's selected district channel from localStorage
  const userDistrictChannel: Channel | null = React.useMemo(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('videx_user_selected_district_channel') : null;
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }
    return null;
  }, []);

  // Merge userDistrictChannel with channels list if not already present
  const availableUploadChannels = React.useMemo(() => {
    const list = [...channels];
    if (userDistrictChannel && !list.some(c => c.id === userDistrictChannel.id)) {
      list.unshift(userDistrictChannel);
    }
    return list;
  }, [channels, userDistrictChannel]);

  const currentChannel = availableUploadChannels.find(c => c.id === selectedChannelId) ||
    (userDistrictChannel && selectedChannelId === userDistrictChannel.id ? userDistrictChannel : null) ||
    availableUploadChannels.find(c => c.id === targetChannelId) ||
    availableUploadChannels.find(c => c.isOwner || c.isCreatedByUser || c.channelType === 'home' || c.isJoined) ||
    availableUploadChannels[0];

  const isCurrentChannelJoined = Boolean(
    currentChannel &&
      (currentChannel.isJoined ||
        currentChannel.isOwner ||
        currentChannel.channelType === 'home' ||
        currentChannel.id === 'ch-home')
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (currentChannel && !isCurrentChannelJoined) {
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: `Join the ${currentChannel.name} community first to post videos.`,
        })
      );
      return;
    }

    const modCheck = moderateVideoUpload(title, description);
    if (!modCheck.isAllowed) {
      window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: `🛡️ Moderation Blocked: ${modCheck.reason}` }));
      alert(modCheck.reason);
      return;
    }

    if (uploadType === 'short' && onPublishShort) {
      const createdShort: ShortVideo = {
        id: `s_${Date.now()}`,
        title: title.trim(),
        videoUrl: videoUrl.trim() || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnailUrl: thumbnailUrl.trim() || DEFAULT_VIDEO_THUMBNAIL,
        channelId: currentChannel?.id || 'ch-home',
        channelName: currentChannel?.name || 'Videx Creator',
        channelHandle: currentChannel?.handle || '@creator',
        channelAvatar: currentChannel?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
        likes: 0,
        dislikes: 0,
        commentsCount: 0,
        sharesCount: 0,
        musicTitle: 'Original Audio',
        musicAuthor: currentChannel?.name || 'Videx Creator',
        isCreatedByUser: true,
        tags: tags.length > 0 ? tags : ['Shorts', category],
      };
      onPublishShort(createdShort);
    } else {
      const createdVideo: Video = {
        id: `v_${Date.now()}`,
        title: title.trim(),
        description: description.trim() || 'No description provided.',
        thumbnailUrl: thumbnailUrl.trim() || DEFAULT_VIDEO_THUMBNAIL,
        videoUrl:
          videoUrl.trim() ||
          'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        duration: durationString,
        durationSeconds: durationSeconds,
        channelName: currentChannel?.name || 'Videx Creator',
        channelAvatar:
          currentChannel?.avatar ||
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
        channelId: currentChannel?.id || 'ch-home',
        channelHandle: currentChannel?.handle || '@creator',
        channelSubscribers: currentChannel?.subscribers || '1.2K',
        channelVerified: Boolean(currentChannel?.isVerified),
        views: '0 views',
        viewsCount: 0,
        likes: 0,
        uploadedAt: 'Just now',
        uploadTimestamp: Date.now(),
        category,
        tags: tags.length > 0 ? tags : ['News', category],
        status: 'Published',
        watchTimeHours: 0,
        engagementRate: 0,
        commentsCount: 0,
        isCreatedByUser: true,
        videoFilter: selectedVideoFilter,
        overlayFrames: enableOverlayFrame && overlayFrames.length > 0 ? overlayFrames : undefined,
        locationInfo: currentChannel?.locationInfo,
      };

      if (onPublishVideo) {
        onPublishVideo(createdVideo);
      } else if (onUpload) {
        onUpload(createdVideo);
      }
    }

    // Reset
    setTitle('');
    setDescription('');
    setTags(['News', 'Breaking']);
    setTagInput('');
    setOverlayFrames([]);
    setEnableOverlayFrame(false);
    onClose();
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

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          key="upload-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto text-zinc-900"
        >
          <motion.div 
            key="upload-modal-dialog"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-zinc-200 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative space-y-5 max-h-[96vh] overflow-y-auto"
          >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-red-600/10 text-red-600 flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-zinc-900 flex items-center flex-wrap gap-1.5">
                <span>{uploadType === 'short' ? 'Upload New Short' : 'Upload New Video'}</span>
                <span className="text-zinc-500 font-normal">to</span>
                <span className="text-red-600 font-bold flex items-center gap-1.5 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200 text-xs shadow-2xs">
                  {currentChannel?.avatar && (
                    <img src={currentChannel.avatar} alt="" className="w-4 h-4 rounded-full object-cover" />
                  )}
                  {currentChannel?.name || 'My Channel'}
                </span>
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Header action buttons removed: made empty as requested */}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-zinc-700">Select Video from Computer *</label>
            <div className="border-2 border-dashed border-zinc-300 hover:border-red-600 rounded-2xl p-4 text-center bg-zinc-50 transition cursor-pointer relative group shadow-2xs">
              <input
                type="file"
                accept="video/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const objectUrl = URL.createObjectURL(file);
                    setVideoUrl(objectUrl);
                    if (!title) {
                      const cleanName = file.name.replace(/\.[^/.]+$/, "");
                      setTitle(cleanName);
                    }
                    
                    // Auto-calculate duration
                    const tempVideo = document.createElement('video');
                    tempVideo.src = objectUrl;
                    tempVideo.onloadedmetadata = () => {
                      const dur = Math.round(tempVideo.duration);
                      setDurationSeconds(dur);
                      const mins = Math.floor(dur / 60);
                      const secs = dur % 60;
                      setDurationString(`${mins}:${secs < 10 ? '0' : ''}${secs}`);
                    };
                  }
                }}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              />
              <div className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-red-600/10 text-red-600 flex items-center justify-center group-hover:scale-110 transition">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-zinc-900">
                    {videoUrl ? 'Video File Selected Successfully!' : 'Click to browse or drag video file here'}
                  </p>
                  <p className="text-zinc-500 text-[10px] mt-0.5">MP4, WebM, MOV, AVI up to 2GB</p>
                </div>
              </div>
            </div>
          </div>

          {/* Channel for Upload & Broadcast Selector */}
          <div className="space-y-2 p-3.5 sm:p-4 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-2xl">
            <div className="flex items-center justify-between">
              <label htmlFor="upload-channel-selector" className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Tv className="w-4 h-4 text-red-600 dark:text-red-400" />
                <span>Upload to Channel (District Channel) *</span>
              </label>
              <span className="text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-950/60 px-2 py-0.5 rounded-full border border-red-200 dark:border-red-800">
                Community Broadcast
              </span>
            </div>

            <select
              id="upload-channel-selector"
              value={selectedChannelId}
              onChange={(e) => {
                const newId = e.target.value;
                setSelectedChannelId(newId);
                if (onTargetChannelChange) onTargetChannelChange(newId);
                localStorage.setItem('videx_working_channel_id', newId);
              }}
              className="w-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer shadow-2xs"
            >
              {userDistrictChannel && (
                <option value={userDistrictChannel.id}>
                  ⭐ My Selected District Channel: {userDistrictChannel.name} ({userDistrictChannel.locationInfo?.district || userDistrictChannel.name}, {userDistrictChannel.locationInfo?.state || 'India'})
                </option>
              )}
              <optgroup label="District News Channels (26 Districts)">
                {availableUploadChannels
                  .filter(c => c.id.startsWith('ch-district-') && c.id !== userDistrictChannel?.id)
                  .map(c => (
                    <option key={c.id} value={c.id}>
                      📍 {c.name} ({c.locationInfo?.district || c.name})
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Other Network & Special Channels">
                {availableUploadChannels
                  .filter(c => !c.id.startsWith('ch-district-') && c.id !== userDistrictChannel?.id)
                  .map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.handle})
                    </option>
                  ))}
              </optgroup>
            </select>

            {/* Selected Channel Active Summary */}
            {currentChannel && (
              <div className="flex items-center gap-3 p-2.5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-700/80">
                <img
                  src={currentChannel.avatar}
                  alt={currentChannel.name}
                  className="w-9 h-9 rounded-xl object-cover border border-red-500/30 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-xs text-zinc-900 dark:text-white truncate">
                      {currentChannel.name}
                    </span>
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                      {currentChannel.handle}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                    {isCurrentChannelJoined
                      ? 'Community Member · Ready to post videos'
                      : 'Join this channel community to post videos'}
                  </p>
                </div>
                {!isCurrentChannelJoined && onJoinChannel && (
                  <button
                    type="button"
                    onClick={() => onJoinChannel(currentChannel)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Join Community
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-zinc-700">Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Breaking Tech & AI Updates..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-zinc-900 focus:outline-none focus:border-red-600 font-medium"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-zinc-700">Description</label>
            <textarea
              rows={3}
              placeholder="Brief summary of the video..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2 text-zinc-900 focus:outline-none focus:border-red-600 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-zinc-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-zinc-900 focus:outline-none focus:border-red-600 font-medium cursor-pointer"
              >
                {CATEGORIES.filter((c: string) => c !== 'All').map((cat: string) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-zinc-700">Duration (manual override)</label>
              <input
                type="text"
                placeholder="e.g. 5:20"
                value={durationString}
                onChange={(e) => setDurationString(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-zinc-900 focus:outline-none focus:border-red-600 font-medium"
              />
            </div>
          </div>

          {/* Tags (Keywords) Input Field */}
          <div className="space-y-2" id="upload-modal-tags-section">
            <div className="flex items-center justify-between">
              <label htmlFor="video-tags-input" className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 text-xs sm:text-sm">
                <Tag className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                <span>Tags</span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-normal hidden sm:inline">
                  (Keywords for search matching & video detail view)
                </span>
              </label>
              <span className="text-[11px] font-mono font-bold text-zinc-500 dark:text-zinc-400">
                {tags.length}/15 tags
              </span>
            </div>

            {/* Tag chips and input box */}
            <div className="bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-300 dark:border-zinc-700 rounded-2xl p-2.5 focus-within:border-red-600 dark:focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-600/20 transition-all shadow-2xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 bg-red-100/90 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/60 px-2.5 py-1 rounded-xl text-xs font-bold group animate-in fade-in"
                  >
                    <Tag className="w-3 h-3 text-red-600 dark:text-red-400 opacity-70" />
                    <span>#{tag.replace(/^#/, '')}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="text-red-600 dark:text-red-400 hover:text-white hover:bg-red-600 dark:hover:bg-red-500 rounded p-0.5 transition cursor-pointer"
                      title={`Remove tag: ${tag}`}
                      aria-label={`Remove tag: ${tag}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {tags.length < 15 && (
                  <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
                    <input
                      id="video-tags-input"
                      type="text"
                      placeholder={tags.length === 0 ? "Add keywords (e.g. Breaking, Tech, Policy)..." : "Add more tags..."}
                      value={tagInput}
                      onChange={(e) => {
                        if (e.target.value.includes(',')) {
                          handleAddTag(e.target.value);
                        } else {
                          setTagInput(e.target.value);
                        }
                      }}
                      onKeyDown={handleTagKeyDown}
                      className="w-full bg-transparent border-none text-zinc-900 dark:text-white text-xs px-2 py-1 focus:outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500 font-medium"
                    />
                    {tagInput.trim() && (
                      <button
                        type="button"
                        onClick={() => handleAddTag(tagInput)}
                        className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold shadow-2xs transition-all shrink-0 cursor-pointer active:scale-95"
                      >
                        Add
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Suggested quick tags */}
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                <span className="flex items-center gap-1 font-medium">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  Suggested keywords (click to add):
                </span>
                <span className="hidden sm:inline text-[10px]">Press Enter or comma to add</span>
              </div>
              <div className="flex items-center flex-wrap gap-1.5">
                {SUGGESTED_TAGS.filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase())).slice(0, 8).map((suggested) => (
                  <button
                    key={suggested}
                    type="button"
                    onClick={() => handleAddTag(suggested)}
                    disabled={tags.length >= 15}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700 transition cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <Plus className="w-2.5 h-2.5 text-zinc-500" />
                    <span>#{suggested}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Artistic Video Filters Suite */}
          <div className="space-y-2">
            <label className="font-semibold text-zinc-700 flex items-center gap-1.5 text-xs sm:text-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Artistic Video Filters</span>
              <span className="text-[11px] text-zinc-500 font-normal hidden sm:inline">(Apply color grading & cinematic filters)</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {VIDEO_FILTERS.map((filter) => {
                const isSelected = selectedVideoFilter === filter.name;
                return (
                  <button
                    key={filter.name}
                    type="button"
                    onClick={() => setSelectedVideoFilter(filter.name)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-red-600 text-white border-red-600 shadow-md'
                        : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-300'
                    }`}
                  >
                    <span>{filter.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-zinc-700 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span>Thumbnail URL</span>
              </span>
            </label>
            <input
              type="text"
              placeholder="https://images.unsplash.com/..."
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-zinc-900 focus:outline-none focus:border-red-600 font-medium"
            />
          </div>



          {/* NEWS MEDIA-STYLE SCREEN CUSTOMIZER & LIVE STUDIO PREVIEW */}
          <div className="rounded-2xl p-4 bg-zinc-50 border border-zinc-200 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-zinc-200">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-red-600/10 text-red-600">
                  <Tv className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 flex items-center gap-2">
                    <span>News Media Broadcast Screen Customizer</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-red-100 text-red-700 font-semibold border border-red-300">
                      Live Studio Screen
                    </span>
                  </h4>
                  <p className="text-[10px] text-zinc-600">
                    Fully customise logo, username, channel, ads, ticker, colours, and studio animations.
                  </p>
                </div>
              </div>
            </div>

            {/* 16:9 Video Screen Frame with Dark Blue Background & Video Controls */}
            <div 
              ref={previewScreenRef}
              className={`relative w-full aspect-video rounded-2xl bg-[#0B192C] overflow-hidden border-2 shadow-2xl flex flex-col justify-between p-3 select-none ${ANIMATION_STYLES.find(a => a.id === animationStyle)?.animClass || ''}`} 
              style={{ borderColor: broadcastThemeColor || '#1e3a8a' }}
            >
              {/* Background Dark Blue News-Studio Gradient Effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#0a192f] via-[#0B192C] to-[#040c17] pointer-events-none overflow-hidden">
                <div className="absolute -inset-10 opacity-35 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-600/30 via-transparent to-transparent blur-2xl animate-pulse" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px]" />
              </div>

              {/* Background Video Player Stream if available */}
              {videoUrl && (
                <video
                  ref={previewVideoRef}
                  src={videoUrl}
                  autoPlay
                  loop
                  muted={previewMuted}
                  playsInline
                  onTimeUpdate={() => {
                    if (previewVideoRef.current) setPreviewCurrentTime(previewVideoRef.current.currentTime);
                  }}
                  onLoadedMetadata={() => {
                    if (previewVideoRef.current && Number.isFinite(previewVideoRef.current.duration)) {
                      setPreviewDuration(previewVideoRef.current.duration);
                    }
                  }}
                  onPlay={() => setIsPreviewPlaying(true)}
                  onPause={() => setIsPreviewPlaying(false)}
                  className="absolute inset-0 w-full h-full object-cover opacity-85 z-0 transition-all duration-300"
                  style={{ filter: VIDEO_FILTERS.find(f => f.name === selectedVideoFilter)?.css || 'none' }}
                />
              )}

              {/* Top Row: Logo Watermark & User/Channel info & Live Ad Slot */}
              <div className="relative z-20 flex items-center justify-between gap-2">
                {/* Logo & Channel / Username */}
                <div className="flex items-center gap-2.5 bg-black/65 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 shadow-lg">
                  <VidexLogoSymbol borderColor={broadcastThemeColor} className="w-7 h-7 rounded-lg overflow-hidden shrink-0" size={28} />
                  <div>
                    <p className="text-[11px] font-black text-white tracking-wide truncate max-w-[140px]">
                      {currentChannel?.name || 'Videx News Studio'}
                    </p>
                    <p className="text-[9px] text-zinc-300 font-mono truncate max-w-[140px] flex items-center gap-1">
                      <span>@{currentChannel?.handle || 'creator'}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-0.5" title="Subscribers" aria-label="Subscribers">
                        <Users className="w-2.5 h-2.5 shrink-0" />
                        <span>{currentChannel?.subscribers || '1.2K'}</span>
                      </span>
                    </p>
                  </div>
                </div>

                {/* Ads Slot Preview */}
                {enableStudioAds && (
                  <div className="hidden sm:flex items-center gap-1.5 bg-amber-500/20 border border-amber-500/40 px-2.5 py-1 rounded-lg backdrop-blur-md text-[10px] font-bold text-amber-300 shadow-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                    <span>LOCAL AD: Videx Sponsor Partner</span>
                  </div>
                )}

                {/* Profile Avatar / Username badge */}
                <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/20 shadow-lg">
                  <img
                    src={currentChannel?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                    alt=""
                    className="w-6 h-6 rounded-full object-cover ring-1 ring-white"
                  />
                  <span className="text-[10px] font-bold text-white truncate max-w-[100px]">
                    {currentChannel?.name || 'User'}
                  </span>
                </div>
              </div>

              {/* Center: Custom Headline & Videx News Watermark */}
              <div className="relative z-20 text-center my-auto space-y-1 px-4">
                <div className="inline-block px-3 py-1 rounded-lg bg-black/75 backdrop-blur-xl border border-white/20 shadow-xl">
                  <span className="text-white text-xs sm:text-sm font-black tracking-widest uppercase" style={{ color: broadcastThemeColor === '#000000' ? '#FFFFFF' : broadcastThemeColor }}>
                    {customHeadline || title || 'VIDEX NEWS LIVE'}
                  </span>
                </div>
                <p className="text-[10px] text-blue-200 font-medium max-w-sm mx-auto truncate">
                  {description || '16:9 Dark Blue Broadcast Screen'}
                </p>
              </div>

              {/* Bottom: Ticker & Video Player Controls Bar */}
              <div className="relative z-20 space-y-2">
                {/* Breaking News Ticker inside Studio Screen */}
                <div className="bg-black/85 backdrop-blur-md border border-white/20 rounded-lg px-2.5 py-1 flex items-center gap-2 overflow-hidden shadow-lg">
                  <div className="bg-red-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded tracking-wider uppercase shrink-0 animate-pulse">
                    BREAKING
                  </div>
                  <div className="overflow-hidden whitespace-nowrap flex-1">
                    <p className="text-[10px] font-bold text-white tracking-wide">
                      {customTickerText}
                    </p>
                  </div>
                </div>

                {/* Video Controls Bar */}
                <div className="bg-[#0B192C]/90 backdrop-blur-md border border-blue-800/40 rounded-xl px-3 py-1.5 space-y-1.5 shadow-xl">
                  {/* Scrubber */}
                  <div 
                    onClick={handlePreviewSeek}
                    className="relative w-full h-1.5 bg-white/25 hover:h-2 rounded-full cursor-pointer transition-all group/scrubber"
                    title="Seek video position"
                  >
                    <div 
                      className="absolute top-0 bottom-0 left-0 bg-blue-500 rounded-full"
                      style={{ width: `${previewDuration > 0 ? (previewCurrentTime / previewDuration) * 100 : 0}%` }}
                    />
                  </div>

                  {/* Buttons & Indicators */}
                  <div className="flex items-center justify-between text-white text-[11px]">
                    <div className="flex items-center gap-2.5">
                      <div
                        onClick={togglePreviewPlay}
                        className="p-1 hover:text-blue-400 text-white rounded cursor-pointer active:scale-95"
                        title={isPreviewPlaying ? "Pause" : "Play"}
                      >
                        {isPreviewPlaying ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                      </div>

                      <div
                        onClick={() => {
                          if (previewVideoRef.current) {
                            previewVideoRef.current.currentTime = Math.max(0, previewVideoRef.current.currentTime - 10);
                            setPreviewCurrentTime(previewVideoRef.current.currentTime);
                          }
                        }}
                        className="p-1 hover:text-blue-400 text-zinc-300 rounded cursor-pointer active:scale-95 flex items-center gap-0.5"
                        title="Skip 10s backward"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span className="text-[9px] font-bold">10</span>
                      </div>

                      <div
                        onClick={() => {
                          if (previewVideoRef.current) {
                            previewVideoRef.current.currentTime = Math.min(previewDuration, previewVideoRef.current.currentTime + 10);
                            setPreviewCurrentTime(previewVideoRef.current.currentTime);
                          }
                        }}
                        className="p-1 hover:text-blue-400 text-zinc-300 rounded cursor-pointer active:scale-95 flex items-center gap-0.5"
                        title="Skip 10s forward"
                      >
                        <FastForward className="w-3 h-3" />
                        <span className="text-[9px] font-bold">10</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <div
                          onClick={() => {
                            if (previewVideoRef.current) {
                              previewVideoRef.current.muted = !previewMuted;
                              setPreviewMuted(!previewMuted);
                            }
                          }}
                          className="p-1 hover:text-blue-400 text-zinc-300 rounded cursor-pointer"
                          title={previewMuted ? "Unmute" : "Mute"}
                        >
                          {previewMuted ? <VolumeX className="w-3 h-3 text-red-400" /> : <Volume2 className="w-3 h-3" />}
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={previewMuted ? 0 : previewVolume}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setPreviewVolume(val);
                            if (previewVideoRef.current) {
                              previewVideoRef.current.volume = val;
                              previewVideoRef.current.muted = val === 0;
                              setPreviewMuted(val === 0);
                            }
                          }}
                          className="w-12 h-1 bg-white/30 accent-blue-500 rounded cursor-pointer"
                        />
                      </div>

                      <span className="font-mono text-[10px] text-zinc-300">
                        {formatPreviewTime(previewCurrentTime)} / {formatPreviewTime(previewDuration)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] text-blue-300 font-mono font-bold bg-blue-950/80 px-1.5 py-0.5 rounded border border-blue-700/40">
                        16:9 Screen
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Customization Inputs & 12-Colour Button Palette & Animation Style Button */}
            <div className="space-y-3 pt-2">
              {/* Text Editing Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-700">Edit Headline Text</label>
                  <input
                    type="text"
                    value={customHeadline}
                    onChange={(e) => setCustomHeadline(e.target.value)}
                    placeholder="LIVE NEWS MEDIA STREAM"
                    className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-2.5 py-1.5 text-zinc-900 text-xs focus:border-red-600 focus:outline-none font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-700">Edit Breaking News Ticker Text</label>
                  <input
                    type="text"
                    value={customTickerText}
                    onChange={(e) => setCustomTickerText(e.target.value)}
                    placeholder="Enter breaking news ticker headline..."
                    className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-2.5 py-1.5 text-zinc-900 text-xs focus:border-red-600 focus:outline-none font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* OVERLAY VIDEO FRAME STUDIO (Adjustable, Enlargible, Duplicatable) */}
          <div className="rounded-2xl p-4 bg-slate-900/90 border border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-600/20 text-blue-400">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-100 flex items-center gap-2">
                    <span>Overlay Video Frame on Screen</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 font-semibold">
                      Adjustable • Enlargible • Duplicatable
                    </span>
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    Add picture-in-picture / multi-camera inset overlay frames directly on the video screen.
                  </p>
                </div>
              </div>


            </div>

            {/* Live Video Screen Preview with Overlays */}
            {enableOverlayFrame && overlayFrames.length > 0 && (
              <div className="space-y-2 pt-1">
                <div 
                  ref={previewScreenRef}
                  className="relative w-full aspect-video rounded-xl bg-black overflow-hidden border border-slate-700 shadow-xl select-none"
                >
                  {/* Background Main Video */}
                  <video
                    src={videoUrl || 'https://files.vidstack.io/sprite-fight/720p.mp4'}
                    className="w-full h-full object-cover opacity-80"
                    muted
                    autoPlay
                    loop
                    playsInline
                  />

                  {/* Main Video Overlay Label */}
                  <div className="absolute top-2 left-2 pointer-events-none px-2 py-0.5 rounded bg-black/60 text-[10px] font-bold text-white border border-white/20 backdrop-blur-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>MAIN VIDEO SCREEN</span>
                  </div>

                  {/* Main Video Screen Duration Display Badge in Bottom-Right Corner (e.g., '02:45') */}
                  <div className="absolute bottom-2 right-2 pointer-events-none px-2 py-0.5 rounded-md bg-black/85 backdrop-blur-xs text-xs font-mono font-bold text-white border border-white/20 shadow-lg flex items-center gap-1.5 z-10">
                    <Clock className="w-3 h-3 text-blue-400" />
                    <span>{durationString || '02:45'}</span>
                  </div>

                  {/* RENDER OVERLAY VIDEO FRAMES (Adjustable, Enlargible, Duplicatable) */}
                  {overlayFrames.map((frame, index) => {
                    const frameHeight = Math.round((frame.width * 9) / 16);
                    return (
                      <div
                        key={frame.id}
                        id={`overlay-box-${frame.id}`}
                        style={{
                          left: `${frame.x}px`,
                          top: `${frame.y}px`,
                          width: `${frame.width}px`,
                          zIndex: 20 + index,
                        }}
                        className="absolute rounded-lg overflow-hidden border-2 border-blue-400 bg-slate-950 shadow-2xl group/frame"
                      >
                        {/* Frame Header Bar: Drag handle & Controls */}
                        <div
                          onMouseDown={(e) => {
                            setActiveDraggingFrameId(frame.id);
                            setDragStartPos({
                              mouseX: e.clientX,
                              mouseY: e.clientY,
                              frameX: frame.x,
                              frameY: frame.y,
                            });
                          }}
                          className="px-2 py-1 bg-slate-900/95 text-white flex items-center justify-between gap-1 cursor-move border-b border-slate-700 select-none"
                        >
                          <div className="flex items-center gap-1 min-w-0">
                            <Move className="w-3 h-3 text-blue-400 shrink-0" />
                            <span className="text-[10px] font-bold font-mono text-slate-200 truncate">
                              {frame.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-[9px] font-mono text-slate-400">Frame Active</span>
                          </div>
                        </div>

                        {/* Overlay Video View */}
                        <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
                          <video
                            src={frame.videoUrl || videoUrl || 'https://files.vidstack.io/sprite-fight/720p.mp4'}
                            className="w-full h-full object-cover"
                            muted={frame.isMuted}
                            autoPlay
                            loop
                            playsInline
                          />

                          <div className="absolute top-1 left-1 pointer-events-none px-1 rounded bg-black/70 text-[9px] font-bold text-white border border-white/20 flex items-center gap-1">
                            <span className="w-1 h-1 rounded-full bg-red-500 animate-pulse" />
                            <span>INSET {index + 1}</span>
                          </div>

                          <div className="absolute bottom-1 left-1 pointer-events-none px-1 rounded bg-black/70 text-[8px] font-mono text-slate-300">
                            {frame.width}×{frameHeight}px
                          </div>

                          <div className="absolute bottom-1 right-1 pointer-events-none px-1.5 py-0.5 rounded bg-black/85 text-[8.5px] font-mono font-bold text-white border border-white/20 shadow-md">
                            02:45
                          </div>
                        </div>

                        {/* Interactive Drag-to-Resize Corner Handle */}
                        <div
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            setActiveResizingFrameId(frame.id);
                            setResizeStartPos({
                              mouseX: e.clientX,
                              initialWidth: frame.width,
                            });
                          }}
                          className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize flex items-end justify-end p-0.5 text-white/60 hover:text-blue-400 transition"
                          title="Drag corner to freely enlarge or shrink"
                        >
                          <svg viewBox="0 0 6 6" className="w-2.5 h-2.5 fill-current">
                            <polygon points="6 0, 6 6, 0 6" />
                          </svg>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}
          </div>
        </form>
      </motion.div>

      {/* Live Video Broadcast Preview Modal */}
      {isPreviewing && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-3xl w-full p-5 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                  <Eye className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Live Broadcast Preview</h3>
                  <p className="text-[10px] text-zinc-400">Testing playback with your custom news media title, lower thirds & overlay frames.</p>
                </div>
              </div>
              <span
                onClick={() => setIsPreviewing(false)}
                className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </span>
            </div>

            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-zinc-800 shadow-2xl">
              <VideoPlayer
                videoId={`preview-${Date.now()}`}
                videoUrl={videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'}
                title={title || customHeadline || 'Videx News Live Broadcast'}
                posterUrl={thumbnailUrl || DEFAULT_VIDEO_THUMBNAIL}
                category={category}
                autoPlay={true}
                channelName={currentChannel?.name || 'Videx Creator'}
                uploadedAt="Just now"
                overlayFrames={enableOverlayFrame && overlayFrames.length > 0 ? overlayFrames : undefined}
              />
            </div>

            <div className="flex items-center justify-end pt-2">
              <span
                onClick={() => setIsPreviewing(false)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer"
              >
                Close Preview
              </span>
            </div>
          </div>
        </div>
      )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};


