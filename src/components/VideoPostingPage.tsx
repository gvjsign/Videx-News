import React, { useState, useRef, useEffect, useMemo } from 'react';
import { DEFAULT_VIDEO_THUMBNAIL } from '../utils/thumbnailUtils';
import { 
  Upload, 
  Video as VideoIcon, 
  Tv, 
  Tag, 
  FileText, 
  Sparkles, 
  Check, 
  CheckCircle2, 
  AlertCircle, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Eye, 
  Trash2, 
  RefreshCw, 
  Clock, 
  ArrowLeft,
  ChevronDown,
  Layers,
  Search,
  Sliders,
  Send,
  Film,
  Users,
} from 'lucide-react';
import { Video, Channel, DEFAULT_AVATAR } from '../types';
import { INITIAL_CATEGORIES } from '../data/mockData';
import { moderateVideoUpload } from '../utils/moderationUtils';

interface VideoPostingPageProps {
  channels: Channel[];
  currentUser?: any;
  onPublishVideo: (newVideo: Video) => void;
  onJoinChannel?: (channel: Channel) => void;
  onNavigate: (section: string) => void;
  onSelectVideo?: (video: Video) => void;
  initialChannelId?: string;
}

const SAMPLE_VIDEOS = [
  {
    name: 'Broadband Fiber Rollout (Tech / Infrastructure)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1544652478-6653e09f18a2?w=800&auto=format&fit=crop&q=80',
    duration: '09:56',
    durationSeconds: 596,
  },
  {
    name: 'State Energy & Grid Summit (Breaking News)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
    duration: '00:15',
    durationSeconds: 15,
  },
  {
    name: 'Smart City Urban Mobility (Transportation)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800&auto=format&fit=crop&q=80',
    duration: '00:47',
    durationSeconds: 47,
  },
];

const QUICK_TAGS = [
  'Breaking',
  'Politics',
  'Telangana',
  'AndhraPradesh',
  'Technology',
  'Economy',
  'Sports',
  'Investigation',
  'PublicInterest',
  'VidexNews'
];

export const VideoPostingPage: React.FC<VideoPostingPageProps> = ({
  channels = [],
  currentUser,
  onPublishVideo,
  onJoinChannel,
  onNavigate,
  onSelectVideo,
  initialChannelId,
}) => {
  // 1. Channel Selection State
  const [selectedChannelId, setSelectedChannelId] = useState<string>(() => {
    if (initialChannelId) return initialChannelId;
    const workingCh = typeof window !== 'undefined' ? localStorage.getItem('videx_working_channel_id') : null;
    if (workingCh) return workingCh;
    const savedDistrictRaw = typeof window !== 'undefined' ? localStorage.getItem('videx_user_selected_district_channel') : null;
    if (savedDistrictRaw) {
      try {
        const parsed = JSON.parse(savedDistrictRaw);
        if (parsed?.id) return parsed.id;
      } catch (e) {}
    }
    return channels[0]?.id || 'ch-home';
  });

  const [channelSearchQuery, setChannelSearchQuery] = useState('');
  const [isChannelDropdownOpen, setIsChannelDropdownOpen] = useState(false);

  const selectedChannel = useMemo(() => {
    return channels.find((c) => c.id === selectedChannelId) || channels[0] || {
      id: 'ch-home',
      name: 'Videx News Network',
      handle: '@videxnews',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      subscribers: '128K',
      verified: true,
      isJoined: false,
    };
  }, [channels, selectedChannelId]);

  const isSelectedChannelJoined = Boolean(
    (selectedChannel as Channel).isJoined ||
    (selectedChannel as Channel).isOwner ||
    (selectedChannel as Channel).channelType === 'home' ||
    selectedChannel.id === 'ch-home'
  );

  const filteredChannels = useMemo(() => {
    if (!channelSearchQuery.trim()) return channels;
    const q = channelSearchQuery.toLowerCase();
    return channels.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.handle && c.handle.toLowerCase().includes(q))
    );
  }, [channels, channelSearchQuery]);

  // 2. Category State
  const categoriesList = useMemo(() => {
    return INITIAL_CATEGORIES.filter((c) => c !== 'All');
  }, []);

  const [category, setCategory] = useState<string>('Politics');

  // 3. Heading / Title State
  const [heading, setHeading] = useState('');
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false);

  // 4. Description State
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>(['VidexNews', 'Breaking']);
  const [customTagInput, setCustomTagInput] = useState('');

  // 5. Video File / Upload State
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [videoDuration, setVideoDuration] = useState<string>('03:45');
  const [videoDurationSeconds, setVideoDurationSeconds] = useState<number>(225);
  const [videoFileSize, setVideoFileSize] = useState<string>('18.2 MB');
  const [videoFileName, setVideoFileName] = useState<string>('');
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [videoPlayerError, setVideoPlayerError] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Status & Validation
  const [validationError, setValidationError] = useState<string | null>(null);
  const [publishSuccess, setPublishSuccess] = useState<Video | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const videoElementRef = useRef<HTMLVideoElement>(null);

  // Generate thumbnail from video file
  const generateThumbnailFromVideo = (file: File) => {
    try {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      video.playsInline = true;
      video.src = URL.createObjectURL(file);

      video.onloadedmetadata = () => {
        // extract duration
        const secs = Math.floor(video.duration) || 120;
        setVideoDurationSeconds(secs);
        const mins = Math.floor(secs / 60);
        const remSecs = secs % 60;
        setVideoDuration(`${mins.toString().padStart(2, '0')}:${remSecs.toString().padStart(2, '0')}`);
        
        // seek to 1 second or 25% for snapshot
        video.currentTime = Math.min(1.5, video.duration / 4);
      };

      video.onseeked = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 360;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setThumbnailUrl(dataUrl);
        }
      };
    } catch (err) {
      console.warn('Could not auto-generate thumbnail from video frame:', err);
    }
  };

  const handleVideoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      setValidationError('Please select a valid video file (MP4, WebM, MOV).');
      return;
    }

    setValidationError(null);
    setVideoFile(file);
    setVideoFileName(file.name);
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    setVideoFileSize(`${sizeMb} MB`);

    const blobUrl = URL.createObjectURL(file);
    setVideoUrl(blobUrl);
    generateThumbnailFromVideo(file);

    // Auto-fill heading if blank
    if (!heading) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setHeading(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }
  };

  const handleSelectSampleVideo = (sample: typeof SAMPLE_VIDEOS[0]) => {
    setVideoFile(null);
    setVideoUrl(sample.url);
    setThumbnailUrl(sample.thumbnail);
    setVideoDuration(sample.duration);
    setVideoDurationSeconds(sample.durationSeconds);
    setVideoFileName(sample.name);
    setVideoFileSize('14.6 MB');
    setValidationError(null);

    if (!heading) {
      setHeading(sample.name);
    }
  };

  const handleCustomThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (JPEG, PNG, WebP)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setThumbnailUrl(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddTag = (tagToAdd: string) => {
    const clean = tagToAdd.trim().replace(/^#/, '');
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  // AI Title Suggestion Assistant
  const handleAITitleAssistant = async () => {
    if (!heading && !description) {
      setValidationError('Please enter a topic, keyword, or brief description first.');
      return;
    }
    setIsGeneratingTitle(true);
    setValidationError(null);

    try {
      const res = await fetch('/api/ai/generate-metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: heading || description || category }),
      });
      const data = await res.json();
      if (data?.metadata?.catchyTitles && data.metadata.catchyTitles.length > 0) {
        setHeading(data.metadata.catchyTitles[0]);
        if (data.metadata.tags && Array.isArray(data.metadata.tags)) {
          setTags(Array.from(new Set([...tags, ...data.metadata.tags.slice(0, 4)])));
        }
      } else {
        setHeading(`Exclusive Dispatch: ${heading || category} Insights and Developments`);
      }
    } catch (e) {
      setHeading(`Exclusive Dispatch: ${heading || category} Updates Today`);
    } finally {
      setIsGeneratingTitle(false);
    }
  };

  // Video Submission
  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isSelectedChannelJoined) {
      setValidationError(`Please join the ${selectedChannel.name} channel community before posting a video.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!heading.trim()) {
      setValidationError('Please enter a Heading / Title for your video.');
      window.scrollTo({ top: 200, behavior: 'smooth' });
      return;
    }

    if (!videoUrl) {
      setValidationError('Please upload a video file or pick a broadcast sample.');
      window.scrollTo({ top: 400, behavior: 'smooth' });
      return;
    }

    // Safety moderation check
    const safety = moderateVideoUpload(heading, description);
    if (!safety.isAllowed) {
      setValidationError(safety.reason || 'Content rejected due to policy violations.');
      return;
    }

    setValidationError(null);
    setIsUploading(true);
    setUploadProgress(15);

    // Simulated progress curve for responsive feel
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 25;
      });
    }, 200);

    setTimeout(() => {
      clearInterval(interval);
      setUploadProgress(100);

      const videoId = `v-post-${Date.now()}`;
      const finalThumbnail =
        thumbnailUrl.trim() ||
        DEFAULT_VIDEO_THUMBNAIL;

      const createdVideo: Video = {
        id: videoId,
        title: heading.trim(),
        description: description.trim() || `Official video dispatch for ${selectedChannel.name} covering ${category}.`,
        videoUrl: videoUrl,
        thumbnailUrl: finalThumbnail,
        duration: videoDuration || '03:45',
        durationSeconds: videoDurationSeconds || 225,
        views: '1 view',
        viewsCount: 1,
        channelId: selectedChannel.id,
        channelName: selectedChannel.name,
        channelAvatar: selectedChannel.avatar || DEFAULT_AVATAR,
        channelHandle: selectedChannel.handle || `@${selectedChannel.name.toLowerCase().replace(/\s+/g, '')}`,
        channelSubscribers: selectedChannel.subscribers || '1.2K',
        channelVerified: selectedChannel.verified ?? true,
        uploadedAt: 'Just now',
        uploadTimestamp: Date.now(),
        category: category,
        tags: tags.length > 0 ? tags : ['News', category],
        status: 'Published',
        commentsCount: 0,
        likes: 1,
        dislikes: 0,
        isCreatedByUser: true,
      };

      onPublishVideo(createdVideo);
      setIsUploading(false);
      setPublishSuccess(createdVideo);
    }, 900);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-6 transition-all">
      {/* Page Title & Breadcrumb Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('home')}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
            title="Go back to Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-black uppercase tracking-wider bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-700/50">
                Studio Dispatch
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
                Video Posting
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
              Publish news stories, citizen video reports, and verified dispatches across Videx News.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('my-videos')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
          >
            My Video Library
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shorts')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Film className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>Shorts Feed</span>
          </button>
        </div>
      </div>

      {/* Success Notification Banner */}
      {publishSuccess && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                Video Published Successfully!
              </h3>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                "{publishSuccess.title}" is now live on <span className="font-bold">{publishSuccess.channelName}</span> in the <span className="font-bold">{publishSuccess.category}</span> feed.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (onSelectVideo) onSelectVideo(publishSuccess);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Watch Video</span>
            </button>
            <button
              onClick={() => {
                setPublishSuccess(null);
                setHeading('');
                setDescription('');
                setVideoFile(null);
                setVideoUrl('');
                setThumbnailUrl('');
              }}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Post Another
            </button>
          </div>
        </div>
      )}

      {/* Validation Error Alert */}
      {validationError && (
        <div className="mb-6 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-700/60 flex items-center gap-2.5 text-xs sm:text-sm font-bold text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Main Grid: Form Layout on Left, Live Feed Preview on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Input Form (8 cols on lg) */}
        <form onSubmit={handlePublish} className="lg:col-span-8 flex flex-col gap-6">
          {/* SECTION 1: SELECT CHANNEL */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                <Tv className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>1. Select Channel</span>
              </label>
              <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                Publishing Identity
              </span>
            </div>

            {/* Active Selected Channel Card */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={selectedChannel.avatar || DEFAULT_AVATAR}
                  alt={selectedChannel.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-blue-500 shadow-xs shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                      {selectedChannel.name}
                    </h4>
                    {selectedChannel.verified && (
                      <span className="text-blue-500" title="Verified Broadcast Channel">
                        ✓
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate flex items-center gap-1.5">
                    <span>{selectedChannel.handle || '@videxnews'}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1" title="Subscribers" aria-label="Subscribers">
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <span>{selectedChannel.subscribers?.replace(/\s*subscribers?/i, '') || '1.2K'}</span>
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsChannelDropdownOpen(!isChannelDropdownOpen)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <span>Change Channel</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isChannelDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {!isSelectedChannelJoined && (
              <div className="mt-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <span className="font-semibold">
                  You must join the <strong>{selectedChannel.name}</strong> community to post videos here.
                </span>
                {onJoinChannel && channels.some((c) => c.id === selectedChannel.id) && (
                  <button
                    type="button"
                    onClick={() => onJoinChannel(selectedChannel as Channel)}
                    className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Join Community
                  </button>
                )}
              </div>
            )}

            {/* Expandable Channel Picker Drawer */}
            {isChannelDropdownOpen && (
              <div className="mt-3 p-3 bg-zinc-50 dark:bg-zinc-800/90 rounded-xl border border-zinc-200 dark:border-zinc-700 animate-fade-in">
                <div className="relative mb-2.5">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={channelSearchQuery}
                    onChange={(e) => setChannelSearchQuery(e.target.value)}
                    placeholder="Search channels by name or district..."
                    className="w-full bg-white dark:bg-zinc-900 text-xs rounded-lg pl-8 pr-3 py-1.5 border border-zinc-300 dark:border-zinc-700 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="max-h-56 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                  {filteredChannels.map((ch) => {
                    const isSelected = ch.id === selectedChannel.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setSelectedChannelId(ch.id);
                          setIsChannelDropdownOpen(false);
                          try {
                            localStorage.setItem('videx_working_channel_id', ch.id);
                          } catch {}
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600 text-white font-bold'
                            : 'hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={ch.avatar || DEFAULT_AVATAR}
                            alt={ch.name}
                            className="w-7 h-7 rounded-full object-cover shrink-0"
                          />
                          <div className="min-w-0 truncate">
                            <p className="text-xs font-bold truncate">{ch.name}</p>
                            <p className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-zinc-500 dark:text-zinc-400'} truncate`}>
                              {ch.handle || '@channel'} • {ch.isJoined || ch.isOwner || ch.channelType === 'home' || ch.id === 'ch-home' ? 'Community Member' : 'Join to Post'}
                            </p>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-white shrink-0 ml-2" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* SECTION 2: SELECT CATEGORY */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>2. Select Category</span>
              </label>
              <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                Required for audience discoverability
              </span>
            </div>

            {/* Quick Access Popular Category Pills */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {['Politics', 'Sports', 'Technology', 'Science', 'Business', 'Weather', 'Culture', 'Entertainment'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    category === cat
                      ? 'bg-[#00008B] dark:bg-[#5c7cfa] text-white shadow-xs scale-102'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Full Category Dropdown */}
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-white text-xs sm:text-sm font-bold rounded-xl px-3.5 py-2.5 border border-zinc-300 dark:border-zinc-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer appearance-none"
              >
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat} className="bg-white dark:bg-zinc-900 py-1">
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* SECTION 3: HEADING / TITLE */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="video-heading-input" className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>3. Heading (Title)</span>
                <span className="text-red-500">*</span>
              </label>

              <button
                type="button"
                onClick={handleAITitleAssistant}
                disabled={isGeneratingTitle}
                className="px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-xs font-bold border border-purple-200 dark:border-purple-800/60 transition-all cursor-pointer flex items-center gap-1.5"
                title="Generate punchy headline suggestions using AI"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isGeneratingTitle ? 'animate-spin' : 'text-purple-500'}`} />
                <span>{isGeneratingTitle ? 'Generating...' : 'AI Heading Ideas'}</span>
              </button>
            </div>

            <div className="relative">
              <input
                id="video-heading-input"
                type="text"
                value={heading}
                maxLength={100}
                onChange={(e) => {
                  setHeading(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g. Breaking: Major Clean Energy & Trade Summit Concludes with 42-Nation Pact"
                className="w-full bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-white text-sm sm:text-base font-bold rounded-xl px-4 py-3 border border-zinc-300 dark:border-zinc-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:font-normal placeholder:text-zinc-400"
              />
              <span className={`absolute right-3.5 bottom-3 text-[11px] font-bold ${heading.length > 90 ? 'text-amber-500' : 'text-zinc-400'}`}>
                {heading.length}/100
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1.5">
              A clear, compelling heading informs viewers what news story or event this video represents.
            </p>
          </div>

          {/* SECTION 4: DESCRIPTION */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="video-description-input" className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>4. Description & Story Context</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  const template = `${description ? description + '\n\n' : ''}00:00 - Introduction & Overview\n01:15 - Core Updates\n02:40 - Expert Analysis\n03:20 - Summary & Conclusions`;
                  setDescription(template);
                }}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                + Add Timestamps Template
              </button>
            </div>

            <textarea
              id="video-description-input"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide context, interview transcripts, quotes, sources, and background for this video report..."
              className="w-full bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-white text-xs sm:text-sm rounded-xl p-3.5 border border-zinc-300 dark:border-zinc-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:text-zinc-400 leading-relaxed"
            />

            {/* Quick Hashtag Chips */}
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
                  Quick Hashtags / Topics:
                </span>
                <span className="text-[10px] text-zinc-400">Click to add</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TAGS.map((qTag) => {
                  const isAdded = tags.includes(qTag);
                  return (
                    <button
                      key={qTag}
                      type="button"
                      onClick={() => (isAdded ? handleRemoveTag(qTag) : handleAddTag(qTag))}
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                        isAdded
                          ? 'bg-blue-600 text-white'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                      }`}
                    >
                      #{qTag} {isAdded && '×'}
                    </button>
                  );
                })}
              </div>

              {/* Custom Tag Input */}
              <div className="flex items-center gap-2 mt-2.5">
                <input
                  type="text"
                  value={customTagInput}
                  onChange={(e) => setCustomTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag(customTagInput);
                      setCustomTagInput('');
                    }
                  }}
                  placeholder="Type custom tag & press Enter..."
                  className="bg-zinc-50 dark:bg-zinc-800 text-xs rounded-lg px-3 py-1.5 border border-zinc-300 dark:border-zinc-700 outline-none focus:ring-1 focus:ring-blue-500 w-52"
                />
                <button
                  type="button"
                  onClick={() => {
                    handleAddTag(customTagInput);
                    setCustomTagInput('');
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* SECTION 5: UPLOAD VIDEO */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                <VideoIcon className="w-4 h-4 text-red-600 dark:text-red-400" />
                <span>5. Upload Video</span>
                <span className="text-red-500">*</span>
              </label>
              {videoFileName && (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>Ready ({videoFileSize})</span>
                </span>
              )}
            </div>

            {/* Video File Dropzone */}
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/mkv"
              onChange={handleVideoFileSelect}
              className="hidden"
            />

            {!videoUrl ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-blue-500 dark:hover:border-blue-400 rounded-2xl p-8 text-center bg-zinc-50 dark:bg-zinc-800/40 hover:bg-blue-50/20 dark:hover:bg-blue-900/10 transition-all cursor-pointer group"
              >
                <div className="w-14 h-14 mx-auto rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Upload className="w-7 h-7" />
                </div>
                <h4 className="text-sm sm:text-base font-bold text-zinc-800 dark:text-zinc-200">
                  Select Video to Upload
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                  Drag and drop video file or click to browse. MP4, WebM, MOV supported up to 500MB.
                </p>
                <button
                  type="button"
                  className="mt-4 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs"
                >
                  Browse Video File
                </button>
              </div>
            ) : (
              /* Active Uploaded Video Preview */
              <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-black">
                <div className="relative aspect-video max-h-[360px] flex items-center justify-center bg-black">
                  <video
                    ref={videoElementRef}
                    src={videoUrl}
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                    onPlay={() => setIsVideoPlaying(true)}
                    onPause={() => setIsVideoPlaying(false)}
                  />
                </div>

                <div className="p-3 bg-zinc-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <VideoIcon className="w-4 h-4 text-red-500 shrink-0" />
                    <span className="font-bold truncate">{videoFileName || 'Uploaded Video Stream'}</span>
                    <span className="text-zinc-400">({videoDuration} • {videoFileSize})</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold transition-colors cursor-pointer"
                    >
                      Replace File
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVideoUrl('');
                        setVideoFile(null);
                        setVideoFileName('');
                        setThumbnailUrl('');
                      }}
                      className="p-1 rounded-md bg-red-900/60 hover:bg-red-800 text-red-300 transition-colors cursor-pointer"
                      title="Remove Video"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Sample Video Selection for Testing */}
            <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800">
              <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 block mb-2">
                Or select high-definition sample footage for fast posting:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {SAMPLE_VIDEOS.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSampleVideo(sample)}
                    className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-left transition-all cursor-pointer flex items-center gap-2"
                  >
                    <img
                      src={sample.thumbnail}
                      alt={sample.name}
                      className="w-10 h-7 object-cover rounded-md shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200 truncate">
                        Sample {idx + 1}
                      </p>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                        {sample.duration}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Thumbnail Selection Area */}
            <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                  <span>Video Thumbnail</span>
                </label>
                <input
                  ref={thumbnailInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCustomThumbnailUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => thumbnailInputRef.current?.click()}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Upload Custom Cover
                </button>
              </div>

              {thumbnailUrl && (
                <div className="flex items-center gap-3 p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                  <img
                    src={thumbnailUrl}
                    alt="Selected Thumbnail"
                    className="w-20 h-12 object-cover rounded-lg border border-zinc-300 dark:border-zinc-600 shadow-2xs shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
                      Active Thumbnail Cover
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      Auto-generated from video frame or uploaded custom graphic.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Submission Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-bold transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isUploading}
              className={`w-full sm:w-auto px-8 py-3 rounded-xl text-white text-sm font-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                isUploading
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-[#00008B] hover:bg-blue-800 active:scale-98'
              }`}
            >
              {isUploading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Publishing Dispatch ({uploadProgress}%)...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Publish Video Dispatch</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right Column: Live Card Preview (4 cols on lg) */}
        <div className="lg:col-span-4 sticky top-[70px]">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-blue-500" />
                <span>Live Feed Preview</span>
              </h3>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800/60">
                Live Card
              </span>
            </div>

            {/* Mocked Feed Video Card Preview */}
            <div className="rounded-2xl overflow-hidden bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 shadow-sm transition-all">
              {/* Thumbnail Container */}
              <div className="relative aspect-video w-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                {thumbnailUrl ? (
                  <img
                    src={thumbnailUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 p-4 text-center">
                    <VideoIcon className="w-8 h-8 mb-1 opacity-40" />
                    <span className="text-[11px] font-semibold">Upload video to preview thumbnail</span>
                  </div>
                )}

                {/* Duration Badge */}
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-bold tracking-wider">
                  {videoDuration || '03:45'}
                </span>

                {/* Live View Badge */}
                <div className="absolute top-2 left-2 flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-[10px] font-bold text-white border border-white/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span>1 view</span>
                </div>
              </div>

              {/* Card Meta Content */}
              <div className="p-3.5">
                <div className="flex gap-2.5 items-start">
                  <img
                    src={selectedChannel.avatar || DEFAULT_AVATAR}
                    alt={selectedChannel.name}
                    className="w-9 h-9 rounded-full object-cover border border-zinc-300 dark:border-zinc-600 shrink-0 mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white line-clamp-2 leading-snug">
                      {heading.trim() || 'Your headline will appear here...'}
                    </h4>
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1 flex items-center gap-1">
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                        {selectedChannel.name}
                      </span>
                      {selectedChannel.verified && <span className="text-blue-500 text-[10px]">✓</span>}
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-500 mt-0.5">
                      1 view • Just now • In <span className="font-bold text-blue-600 dark:text-blue-400">{category}</span>
                    </p>
                  </div>
                </div>

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2.5 pt-2 border-t border-zinc-200 dark:border-zinc-700/60">
                    {tags.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-semibold text-blue-600 dark:text-blue-400"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Tips */}
            <div className="mt-4 p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/40 text-[11px] text-zinc-600 dark:text-zinc-300 space-y-1">
              <p className="font-bold text-blue-900 dark:text-blue-200">
                💡 Videx Creator Guidelines:
              </p>
              <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-zinc-500 dark:text-zinc-400">
                <li>Verify facts before publishing high-velocity dispatches.</li>
                <li>Add timestamps in description for easier viewer navigation.</li>
                <li>Choose the right district/channel so local residents find it.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
