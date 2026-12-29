import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, Play, Sparkles, Tv, Clock } from 'lucide-react';
import { DEFAULT_FRAME_SETTINGS, VideoFrameSettings } from './VideoCreateSettingsModal';

interface VideoCreateHoverButtonProps {
  id?: string;
  label?: string;
  variant?: 'dropdown' | 'button';
  durationSeconds?: number;
  onClick: () => void;
  className?: string;
}

const videoDurationCache = new Map<string, number>();

function getSavedFrameSettings(): VideoFrameSettings {
  if (typeof window === 'undefined') return DEFAULT_FRAME_SETTINGS;
  try {
    const raw = localStorage.getItem('videx_16_9_frame_settings');
    if (raw) return { ...DEFAULT_FRAME_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_FRAME_SETTINGS;
}

export function formatVideoDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const rounded = Math.floor(totalSeconds);
  const minutes = Math.floor(rounded / 60);
  const seconds = rounded % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export const VideoCreateHoverButton: React.FC<VideoCreateHoverButtonProps> = ({
  id = 'btn-user-profile-video-create',
  label = 'Video Create',
  variant = 'button',
  durationSeconds,
  onClick,
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [frameSettings, setFrameSettings] = useState<VideoFrameSettings>(() => getSavedFrameSettings());
  const [probedDuration, setProbedDuration] = useState<number | null>(() => {
    const initial = getSavedFrameSettings();
    if (initial.mediaUrl && videoDurationCache.has(initial.mediaUrl)) {
      return videoDurationCache.get(initial.mediaUrl) ?? null;
    }
    return typeof initial.durationSeconds === 'number' && initial.durationSeconds > 0
      ? initial.durationSeconds
      : null;
  });

  // Sync frame settings when saved in VideoCreateSettingsModal or across tabs
  useEffect(() => {
    const syncSettings = () => {
      const next = getSavedFrameSettings();
      setFrameSettings(next);
      if (next.mediaUrl && videoDurationCache.has(next.mediaUrl)) {
        setProbedDuration(videoDurationCache.get(next.mediaUrl) ?? null);
      } else if (typeof next.durationSeconds === 'number' && next.durationSeconds > 0) {
        setProbedDuration(next.durationSeconds);
      }
    };
    window.addEventListener('videx_16_9_frame_settings_changed', syncSettings);
    window.addEventListener('storage', syncSettings);
    return () => {
      window.removeEventListener('videx_16_9_frame_settings_changed', syncSettings);
      window.removeEventListener('storage', syncSettings);
    };
  }, []);

  // Probe actual video metadata duration from the configured video source
  useEffect(() => {
    if (typeof durationSeconds === 'number' && Number.isFinite(durationSeconds) && durationSeconds > 0) {
      setProbedDuration(durationSeconds);
      return;
    }

    if (frameSettings.mediaType !== 'video' || !frameSettings.mediaUrl) {
      setProbedDuration(frameSettings.durationSeconds ?? 0);
      return;
    }

    const url = frameSettings.mediaUrl;
    if (videoDurationCache.has(url)) {
      setProbedDuration(videoDurationCache.get(url) ?? null);
      return;
    }

    if (typeof document === 'undefined') return;

    let isCancelled = false;
    const probeVideo = document.createElement('video');
    probeVideo.preload = 'metadata';
    probeVideo.muted = true;

    const handleLoadedMetadata = () => {
      if (isCancelled) return;
      if (Number.isFinite(probeVideo.duration) && probeVideo.duration > 0) {
        videoDurationCache.set(url, probeVideo.duration);
        setProbedDuration(probeVideo.duration);
      }
    };

    const handleError = () => {
      if (isCancelled) return;
      if (typeof frameSettings.durationSeconds === 'number' && frameSettings.durationSeconds > 0) {
        setProbedDuration(frameSettings.durationSeconds);
      }
    };

    probeVideo.addEventListener('loadedmetadata', handleLoadedMetadata);
    probeVideo.addEventListener('error', handleError);
    probeVideo.src = url;

    return () => {
      isCancelled = true;
      probeVideo.removeEventListener('loadedmetadata', handleLoadedMetadata);
      probeVideo.removeEventListener('error', handleError);
      probeVideo.removeAttribute('src');
      probeVideo.load();
    };
  }, [durationSeconds, frameSettings.mediaType, frameSettings.mediaUrl, frameSettings.durationSeconds]);

  const effectiveDurationSeconds = useMemo(() => {
    if (typeof durationSeconds === 'number' && Number.isFinite(durationSeconds) && durationSeconds > 0) {
      return durationSeconds;
    }
    if (typeof probedDuration === 'number' && Number.isFinite(probedDuration) && probedDuration > 0) {
      return probedDuration;
    }
    if (typeof frameSettings.durationSeconds === 'number' && Number.isFinite(frameSettings.durationSeconds) && frameSettings.durationSeconds > 0) {
      return frameSettings.durationSeconds;
    }
    return 0;
  }, [durationSeconds, probedDuration, frameSettings.durationSeconds]);

  const formattedDuration = useMemo(
    () => formatVideoDuration(effectiveDurationSeconds),
    [effectiveDurationSeconds]
  );

  const handleOpenPreview = () => {
    setFrameSettings(getSavedFrameSettings());
    setIsHovered(true);
  };

  const handleClosePreview = () => {
    setIsHovered(false);
  };

  if (variant === 'dropdown') {
    return (
      <div
        className={`relative w-full ${className}`}
        onMouseEnter={handleOpenPreview}
        onMouseLeave={handleClosePreview}
      >
        <button
          type="button"
          id={id}
          onClick={onClick}
          onFocus={handleOpenPreview}
          onBlur={handleClosePreview}
          className="w-full flex items-center justify-between px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-lg bg-red-600/15 text-red-600 dark:text-red-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Video className="w-3.5 h-3.5" />
            </span>
            <span className="text-zinc-900 dark:text-white font-semibold text-[13.5px]">
              {label}
            </span>
          </div>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60 font-mono">
            16:9
          </span>
        </button>

        {/* Subtle 16:9 Thumbnail Expansion on Hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              id={`${id}-hover-preview`}
              initial={{ opacity: 0, height: 0, scale: 0.94 }}
              animate={{ opacity: 1, height: 'auto', scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.94 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden px-4 pb-2.5 pointer-events-none"
            >
              <motion.div
                initial={{ scale: 0.96 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="w-full aspect-video rounded-xl overflow-hidden border border-blue-500/40 shadow-md relative flex flex-col justify-between p-2.5 text-white"
                style={{ backgroundColor: frameSettings.bgColor || '#0B192C' }}
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-950/70 via-transparent to-indigo-500/20 pointer-events-none" />
                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span className="px-1.5 py-0.5 rounded bg-red-600 text-[9px] font-black tracking-wider uppercase flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    16:9 Studio
                  </span>
                  <span className="text-[9px] font-mono font-bold text-blue-200 bg-black/50 px-1.5 py-0.5 rounded border border-white/10">
                    1920×1080
                  </span>
                </div>

                <div className="relative z-10 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center shadow-lg">
                    <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                  </div>
                </div>

                <div className="relative z-10 flex items-center justify-between gap-2 text-[10px]">
                  <span className="font-bold truncate text-zinc-100 flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                    <span className="truncate">{frameSettings.stationTitle || 'VIDEX NEWS 24/7'}</span>
                  </span>
                  <span
                    id={`${id}-duration-badge`}
                    title={`Video duration: ${formattedDuration}`}
                    aria-label={`Video duration ${formattedDuration}`}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/85 text-white font-mono text-[10px] font-bold tracking-tight border border-white/15 shadow-xs shrink-0"
                  >
                    <Clock className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                    <span>{formattedDuration}</span>
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      className={`relative inline-block ${className}`}
      onMouseEnter={handleOpenPreview}
      onMouseLeave={handleClosePreview}
    >
      <motion.button
        type="button"
        id={id}
        onClick={onClick}
        onFocus={handleOpenPreview}
        onBlur={handleClosePreview}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-md shadow-red-600/20 flex items-center gap-1.5 cursor-pointer"
      >
        <Video className="w-3.5 h-3.5" />
        <span>{label}</span>
        <span className="px-1 py-0.2 rounded bg-white/20 text-[9px] font-mono font-black">
          16:9
        </span>
      </motion.button>

      {/* Subtle 16:9 Thumbnail Expansion Popover on Hover */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            id={`${id}-hover-preview`}
            initial={{ opacity: 0, scale: 0.86, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: -4 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            style={{ transformOrigin: 'top right' }}
            className="absolute top-full right-0 mt-2 z-50 w-60 rounded-2xl bg-zinc-950/95 border border-zinc-700/80 shadow-2xl p-2 pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.94 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="w-full aspect-video rounded-xl overflow-hidden border border-blue-500/40 relative flex flex-col justify-between p-2.5 text-white"
              style={{ backgroundColor: frameSettings.bgColor || '#0B192C' }}
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-950/75 via-transparent to-indigo-500/20 pointer-events-none" />
              <div className="relative z-10 flex items-center justify-between gap-1">
                <span className="px-1.5 py-0.5 rounded bg-red-600 text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                  <Tv className="w-2.5 h-2.5" />
                  16:9 Preview
                </span>
                <span className="text-[9px] font-mono font-bold text-blue-200 bg-black/50 px-1.5 py-0.5 rounded border border-white/10">
                  HD Frame
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-center">
                <div className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-xs border border-white/30 flex items-center justify-center shadow-lg">
                  <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-2 text-[10px]">
                <span className="font-bold truncate text-zinc-100">
                  {frameSettings.stationTitle || 'VIDEX NEWS 24/7'}
                </span>
                <span
                  id={`${id}-duration-badge`}
                  title={`Video duration: ${formattedDuration}`}
                  aria-label={`Video duration ${formattedDuration}`}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/85 text-white font-mono text-[10px] font-bold tracking-tight border border-white/15 shadow-xs shrink-0"
                >
                  <Clock className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                  <span>{formattedDuration}</span>
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
