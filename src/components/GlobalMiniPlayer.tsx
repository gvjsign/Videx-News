import React, { useRef, useState, useEffect } from 'react';
import { getVideoThumbnail } from '../utils/thumbnailUtils';
import {
  Maximize2,
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Radio,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Camera,
} from 'lucide-react';
import { Video } from '../types';
import { formatVideoDate } from '../utils/dateUtils';
import { getVideoUserInfo } from '../utils/userUtils';


interface GlobalMiniPlayerProps {
  video: Video;
  onExpand: (video: Video) => void;
  onClose: () => void;
  onSnapshot?: (snapshot: Video) => void;
  onPlay?: () => void;
  onPause?: () => void;
}

export const GlobalMiniPlayer: React.FC<GlobalMiniPlayerProps> = ({
  video,
  onExpand,
  onClose,
  onSnapshot,
  onPlay,
  onPause,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(false);
  const [snapshotSuccess, setSnapshotSuccess] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().then(() => {
        setIsPlaying(true);
        if (onPlay) onPlay();
      }).catch((e) => {
        console.warn('Auto-play in PiP was prevented:', e);
        setIsMuted(true);
        if (videoRef.current) {
          videoRef.current.muted = true;
          videoRef.current.play().then(() => {
            setIsPlaying(true);
          }).catch(() => {
            setIsPlaying(false);
            if (onPause) onPause();
          });
        }
      });
    }
  }, [video.id, video.videoUrl, onPlay, onPause]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      if (onPause) onPause();
    } else {
      videoRef.current.play().then(() => {
        setIsPlaying(true);
        if (onPlay) onPlay();
      }).catch(() => {});
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    const next = !isMuted;
    setIsMuted(next);
    videoRef.current.muted = next;
    if (!next && volume === 0) {
      setVolume(0.5);
      videoRef.current.volume = 0.5;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const cur = videoRef.current.currentTime;
      const dur = videoRef.current.duration || 100;
      setCurrentTime(cur);
      if (videoRef.current.duration) {
        setDuration(videoRef.current.duration);
      }
      if (dur > 0) {
        const percentage = Math.min(100, Math.floor((cur / dur) * 100));
        if (percentage > 0) {
          try {
            const storedProgress = localStorage.getItem('videx_watch_progress');
            const progressMap = storedProgress ? JSON.parse(storedProgress) : {};
            progressMap[video.id] = percentage;
            localStorage.setItem('videx_watch_progress', JSON.stringify(progressMap));
          } catch (e) {}
        }
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const val = parseFloat(e.target.value);
    setCurrentTime(val);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
    }
  };

  const handleRestart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSnapshot = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    const v = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth || 1280;
    canvas.height = v.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
      const snapshot: Video = {
        id: `snapshot-${Date.now()}`,
        title: `Snapshot: ${video.title}`,
        description: `Captured from ${video.title} at ${formatTime(v.currentTime)}`,
        thumbnailUrl: dataUrl,
        videoUrl: video.videoUrl,
        channelId: video.channelId,
        channelName: video.channelName,
        channelHandle: video.channelHandle || '@creator',
        channelAvatar: video.channelAvatar,
        channelVerified: video.channelVerified,
        channelSubscribers: video.channelSubscribers,
        views: '1 view',
        viewsCount: 1,
        uploadedAt: formatVideoDate(Date.now()),
        uploadTimestamp: Date.now(),
        duration: video.duration || '0:00',
        durationSeconds: Math.floor(v.currentTime),
        likes: 0,
        commentsCount: 0,
        category: 'Gallery',
        tags: ['Snapshot', 'Gallery'],
      };
      if (onSnapshot) {
        onSnapshot(snapshot);
      }
      setSnapshotSuccess(true);
      setTimeout(() => setSnapshotSuccess(false), 2000);
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      id="global-picture-in-picture-player"
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
      onClick={() => onExpand(video)}
      className="fixed bottom-5 right-5 z-50 w-[320px] sm:w-[380px] md:w-[420px] aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border-2 border-zinc-700/80 dark:border-zinc-700/90 group cursor-pointer animate-in slide-in-from-bottom-5 transition-all hover:shadow-red-600/10 hover:border-red-500/80 select-none"
      title="Click to expand to full Watch Page"
    >
      {/* Underlying Video */}
      <video
        ref={videoRef}
        src={video.videoUrl}
        poster={getVideoThumbnail(video.thumbnailUrl || video.thumbnail)}
        playsInline
        autoPlay
        muted={isMuted}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => {
          if (videoRef.current) setDuration(videoRef.current.duration);
        }}
        onPlay={() => {
          setIsPlaying(true);
          if (onPlay) onPlay();
        }}
        onPause={() => {
          setIsPlaying(false);
          if (onPause) onPause();
        }}
        onEnded={() => {
          setIsPlaying(false);
          if (onPause) onPause();
        }}
        className="w-full h-full object-cover"
      />



      {/* Snapshot Success Overlay */}
      {snapshotSuccess && (
        <div className="absolute inset-0 bg-red-600/85 backdrop-blur-sm flex items-center justify-center z-30 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 text-white font-extrabold text-xs sm:text-sm px-4 py-2 rounded-full bg-black/60 shadow-lg border border-white/20">
            <Camera className="w-4 h-4 animate-bounce text-white" />
            <span>Snapshot Saved to Gallery!</span>
          </div>
        </div>
      )}

      {/* Top Header Controls Bar (Always Visible or on hover) */}
      <div className="absolute top-0 left-0 right-0 p-2.5 bg-gradient-to-b from-black/90 via-black/50 to-transparent flex items-center justify-between z-20 transition-opacity">
        <div className="flex items-center gap-1.5 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/20 text-white text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
          <span className="tracking-wide">PiP Playing</span>
        </div>

        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          {/* Snapshot Button */}
          <button
            type="button"
            onClick={handleSnapshot}
            title="Capture Snapshot to Gallery"
            aria-label="Capture snapshot"
            className="p-1.5 rounded-full bg-black/70 hover:bg-red-600 text-zinc-200 hover:text-white backdrop-blur-md border border-white/20 transition-all active:scale-95 flex items-center gap-1 px-2.5"
          >
            <Camera className="w-3.5 h-3.5 text-red-400 group-hover:text-white" />
            <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Snapshot</span>
          </button>

          {/* Expand to Watch page */}
          <button
            type="button"
            onClick={() => onExpand(video)}
            title="Expand to Full Watch View"
            aria-label="Expand video"
            className="p-1.5 rounded-full bg-black/70 hover:bg-white/30 text-zinc-200 hover:text-white backdrop-blur-md border border-white/20 transition-all active:scale-95"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {/* Volume Control with Hover Vertical Slider */}
          <div
            className="relative group/vol flex items-center justify-center"
            onMouseEnter={() => setShowVolumeSlider(true)}
            onMouseLeave={() => setShowVolumeSlider(false)}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Vertical Volume Slider Popup with Waveform */}
            {showVolumeSlider && (
              <div className="absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 p-3 bg-zinc-950/95 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl flex flex-col items-center z-40 animate-in fade-in zoom-in-95 duration-150 min-w-[170px]">
                {/* Header with Title & Precision Numeric Badge */}
                <div className="w-full flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-white/10">
                  <span className="text-xs text-zinc-400 font-semibold">Media Volume</span>
                  <span className={`px-2 py-0.5 rounded-lg text-xs font-mono font-black ${
                    isMuted || volume === 0
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}>
                    {isMuted ? 'MUTED' : `${Math.round(volume * 100)}%`}
                  </span>
                </div>
                
                {/* Real-time Visual Spectrum Analyzer / Waveform */}
                <div className="flex items-end gap-1 h-5 mb-2.5 px-2 w-full justify-center">
                  {[0.5, 0.85, 1.0, 0.7, 0.9, 0.4].map((multiplier, i) => {
                    const level = isMuted ? 0 : volume * multiplier;
                    return (
                      <div
                        key={i}
                        className="w-1.5 bg-red-500 rounded-full transition-all duration-75"
                        style={{
                          height: `${Math.max(3, Math.round(level * 20))}px`,
                          opacity: level === 0 ? 0.25 : 0.75 + (i % 2) * 0.25,
                        }}
                      />
                    );
                  })}
                </div>

                {/* Vertical Slider with Calibrated Numeric Percentage Scale */}
                <div className="w-full flex items-center justify-center gap-3 py-1">
                  <div className="h-28 w-6 flex items-center justify-center relative">
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="w-28 h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-red-600 focus:outline-none -rotate-90 origin-center"
                      style={{
                        background: `linear-gradient(to right, #dc2626 ${((isMuted ? 0 : volume)) * 100}%, rgba(255, 255, 255, 0.25) ${((isMuted ? 0 : volume)) * 100}%)`,
                      }}
                      aria-label="Player volume slider"
                    />
                  </div>

                  {/* Numeric Percentage Scale & Clickable Calibration Ticks */}
                  <div className="h-28 flex flex-col justify-between items-start py-0.5 text-xs font-mono font-bold select-none">
                    {[
                      { val: 1.0, label: '100%' },
                      { val: 0.75, label: '75%' },
                      { val: 0.5, label: '50%' },
                      { val: 0.25, label: '25%' },
                      { val: 0.0, label: '0%' },
                    ].map((tick) => {
                      const currentVal = isMuted ? 0 : volume;
                      const isClosest = Math.abs(currentVal - tick.val) < 0.12;
                      return (
                        <button
                          key={tick.label}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (tick.val === 0) {
                              setIsMuted(true);
                              if (videoRef.current) videoRef.current.muted = true;
                            } else {
                              setIsMuted(false);
                              setVolume(tick.val);
                              if (videoRef.current) {
                                videoRef.current.muted = false;
                                videoRef.current.volume = tick.val;
                              }
                            }
                          }}
                          className={`flex items-center gap-1.5 px-1 py-0.5 rounded transition-all cursor-pointer ${
                            isClosest && (!isMuted || tick.val === 0)
                              ? 'text-red-400 font-black bg-red-500/15'
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                          title={`Set volume to ${tick.label}`}
                        >
                          <span className={`w-2 h-0.5 rounded-full ${
                            isClosest && (!isMuted || tick.val === 0) ? 'bg-red-400' : 'bg-zinc-600'
                          }`} />
                          <span>{tick.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick-Snap Preset Percentage Chips */}
                <div className="w-full grid grid-cols-4 gap-1 mt-2 pt-2 border-t border-white/10">
                  {[
                    { val: 0, label: 'Mute' },
                    { val: 0.35, label: '35%' },
                    { val: 0.7, label: '70%' },
                    { val: 1.0, label: '100%' },
                  ].map((preset) => {
                    const isActive = preset.val === 0 
                      ? (isMuted || volume === 0)
                      : (!isMuted && Math.abs(volume - preset.val) < 0.08);
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (preset.val === 0) {
                            setIsMuted(true);
                            if (videoRef.current) videoRef.current.muted = true;
                          } else {
                            setIsMuted(false);
                            setVolume(preset.val);
                            if (videoRef.current) {
                              videoRef.current.muted = false;
                              videoRef.current.volume = preset.val;
                            }
                          }
                        }}
                        className={`px-1 py-1 rounded-md text-xs font-mono font-bold transition-all text-center cursor-pointer ${
                          isActive
                            ? 'bg-red-600 text-white shadow-sm'
                            : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? "Unmute" : "Mute"}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="p-1.5 rounded-full bg-black/70 hover:bg-white/30 text-zinc-200 hover:text-white backdrop-blur-md border border-white/20 transition-all active:scale-95 flex items-center justify-center"
            >
              {isMuted || volume === 0 ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-red-500" />}
            </button>
          </div>

          {/* Close PiP */}
          <button
            type="button"
            onClick={onClose}
            title="Close Picture in Picture"
            aria-label="Close Picture in Picture"
            className="p-1.5 rounded-full bg-black/70 hover:bg-red-600 text-white backdrop-blur-md border border-white/20 transition-all hover:scale-105 active:scale-95"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Top-Right Sponsored Ad Display on Mini Watch Page */}


      {/* Center Play/Pause button overlay if paused */}
      {!isPlaying && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/40 z-10"
        >
          <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform pl-0.5">
            <Play className="w-6 h-6 fill-white" />
          </div>
        </div>
      )}

      {/* Bottom Info & Controls Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-2.5 pt-6 z-20 transition-opacity duration-200 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-90 group-hover:opacity-100'
        }`}
      >
        {/* Scrubber */}
        <div className="relative flex items-center mb-1.5 cursor-pointer">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-red-600 focus:outline-none"
            style={{
              background: `linear-gradient(to right, #dc2626 ${progressPercent}%, rgba(255, 255, 255, 0.3) ${progressPercent}%)`,
            }}
          />
        </div>

        <div className="flex items-center justify-between text-white text-xs">
          <div className="flex items-center gap-2 min-w-0 pr-2">
            <button
              onClick={togglePlay}
              className="p-1 hover:text-red-400 transition-colors shrink-0"
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
            </button>

            <button
              onClick={handleRestart}
              className="p-1 hover:text-zinc-300 transition-colors shrink-0 hidden sm:block"
              title="Replay from start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="font-bold text-xs truncate leading-tight text-white group-hover:text-red-400 transition-colors">
                {video.title}
              </p>
              {(() => {
                const gmUser = getVideoUserInfo(video);
                return (
                  <div className="flex items-center gap-1.5 mt-0.5 text-xs text-zinc-400 truncate">
                    <span className="px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30 font-bold truncate max-w-[120px] shrink-0">
                      {video.channelName}
                    </span>
                    <span className="opacity-40 shrink-0">•</span>
                    <img
                      src={gmUser.userAvatar}
                      alt={gmUser.userName}
                      className="w-3 h-3 rounded-full object-cover shrink-0 ring-1 ring-white/30 shadow-2xs"
                      referrerPolicy="no-referrer"
                    />
                    <span className="truncate text-zinc-300 font-medium">
                      {gmUser.userName}
                    </span>
                    <span className="mx-0.5 opacity-40 shrink-0">•</span>
                    <span className="shrink-0">{formatTime(currentTime)} / {formatTime(duration)}</span>
                  </div>
                );
              })()}
            </div>
          </div>

          <button
            onClick={() => onExpand(video)}
            className="px-2 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1 shrink-0 shadow-sm active:scale-95 transition-all"
          >
            <span>Expand</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
