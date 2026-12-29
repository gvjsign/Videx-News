import React, { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Zap, Volume2, VolumeX, ExternalLink, Play, Pause, 
  RotateCw, ShieldCheck, Tag, Flame, Activity, Radio
} from 'lucide-react';
import { VidexAd } from '../types';
import { MOTION_AD_STYLES } from '../data/ads';
import { trackAdClick } from '../services/firebaseService';
import { getSessionGoAdFree } from '../utils/adSettingsUtils';

interface MotionAdCardProps {
  ad: VidexAd;
  interactive?: boolean;
  className?: string;
  showControls?: boolean;
  onStyleChange?: (style: any) => void;
  aspectRatio?: '16:9' | '9:16' | 'responsive';
}

export const MotionAdCard: React.FC<MotionAdCardProps> = ({
  ad,
  interactive = true,
  className = '',
  showControls = false,
  onStyleChange,
  aspectRatio = 'responsive'
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeMotionStyle, setActiveMotionStyle] = useState(ad.motionStyle || 'kinetic');
  const [isSessionAdFree, setIsSessionAdFree] = useState<boolean>(() => getSessionGoAdFree());

  useEffect(() => {
    const syncAdFree = () => setIsSessionAdFree(getSessionGoAdFree());
    window.addEventListener('videx_go_ad_free_changed', syncAdFree);
    window.addEventListener('videx_sponsored_ad_settings_changed', syncAdFree);
    return () => {
      window.removeEventListener('videx_go_ad_free_changed', syncAdFree);
      window.removeEventListener('videx_sponsored_ad_settings_changed', syncAdFree);
    };
  }, []);

  // Accent color from ad or style
  const styleDef = useMemo(() => {
    return MOTION_AD_STYLES.find(s => s.id === activeMotionStyle) || MOTION_AD_STYLES[0];
  }, [activeMotionStyle]);

  const accentColor = ad.motionAccentColor || styleDef.accent;

  // 3D Parallax calculation on mouse move
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !cardRef.current || (activeMotionStyle !== 'parallax-3d' && !isHovered)) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rX = ((y - centerY) / centerY) * -10; // max -10 to +10 deg
    const rY = ((x - centerX) / centerX) * 10;
    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  // Split headline into words for kinetic staggered typography
  const words = useMemo(() => {
    const text = ad.overlayText || ad.title || 'Dynamic Motion Ad Creative';
    return text.split(' ');
  }, [ad.overlayText, ad.title]);

  const finalRatio = aspectRatio === 'responsive' ? (ad.aspectRatio || '16:9') : aspectRatio;

  if (isSessionAdFree) {
    return null;
  }

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {/* 3D Perspective Wrapper */}
      <div 
        style={{ perspective: 1000 }} 
        className="w-full flex items-center justify-center"
      >
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleMouseLeave}
          animate={{
            rotateX,
            rotateY,
            scale: isHovered ? 1.015 : 1,
          }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          style={{ transformStyle: 'preserve-3d' }}
          className={`relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl transition-shadow duration-300 border bg-zinc-950 ${
            finalRatio === '9:16' ? 'aspect-[9/16] max-h-[580px]' : 'aspect-video'
          }`}
        >
          {/* Animated Neon Pulse Border Glow */}
          {activeMotionStyle === 'neon-pulse' && (
            <motion.div
              animate={{
                boxShadow: [
                  `0 0 15px ${accentColor}40, inset 0 0 15px ${accentColor}20`,
                  `0 0 35px ${accentColor}80, inset 0 0 25px ${accentColor}40`,
                  `0 0 15px ${accentColor}40, inset 0 0 15px ${accentColor}20`,
                ],
              }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="absolute inset-0 pointer-events-none rounded-2xl sm:rounded-3xl z-30"
              style={{ border: `2px solid ${accentColor}` }}
            />
          )}

          {/* Standard Border if not neon */}
          {activeMotionStyle !== 'neon-pulse' && (
            <div 
              className="absolute inset-0 pointer-events-none rounded-2xl sm:rounded-3xl z-30 border border-white/20"
              style={isHovered ? { borderColor: `${accentColor}80` } : {}}
            />
          )}

          {/* Background Video Creative */}
          <div className="absolute inset-0 w-full h-full overflow-hidden bg-black">
            {finalRatio === '9:16' ? (
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Blurred ambient backdrop */}
                <video
                  src={ad.mediaUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-40 scale-125 pointer-events-none"
                />
                <motion.video
                  animate={activeMotionStyle === 'cinematic-zoom' ? {
                    scale: [1, 1.08, 1],
                  } : {}}
                  transition={{ repeat: Infinity, duration: 12, ease: "easeInOut" }}
                  src={ad.mediaUrl}
                  autoPlay
                  muted={isMuted}
                  loop
                  playsInline
                  className="w-full h-full object-cover relative z-10"
                />
              </div>
            ) : (
              <motion.video
                animate={activeMotionStyle === 'cinematic-zoom' ? {
                  scale: [1, 1.07, 1],
                } : {}}
                transition={{ repeat: Infinity, duration: 12, ease: "easeInOut" }}
                src={ad.mediaUrl}
                autoPlay
                muted={isMuted}
                loop
                playsInline
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* Hologram Specular Light Sweep Animation */}
          {activeMotionStyle === 'glass-shimmer' && (
            <motion.div
              animate={{
                x: ['-100%', '200%'],
              }}
              transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut", repeatDelay: 1.5 }}
              className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 pointer-events-none z-20"
            />
          )}

          {/* Ambient Particles Layer */}
          {activeMotionStyle === 'particles' && (
            <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    x: `${(i * 9) % 100}%`, 
                    y: '110%', 
                    opacity: 0 
                  }}
                  animate={{ 
                    y: '-10%', 
                    opacity: [0, 0.8, 0],
                    scale: [0.5, 1.2, 0.4] 
                  }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 3 + (i % 4), 
                    delay: (i * 0.4),
                    ease: "easeOut" 
                  }}
                  className="absolute w-2 h-2 rounded-full shadow-lg"
                  style={{ 
                    backgroundColor: i % 2 === 0 ? accentColor : '#ffffff',
                    boxShadow: `0 0 8px ${accentColor}`
                  }}
                />
              ))}
            </div>
          )}

          {/* Cinematic Dark Gradient Vignet */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/60 pointer-events-none z-15" />

          {/* Top Header Bar inside Card */}
          <div className="absolute top-3 sm:top-4 left-3 sm:left-4 right-3 sm:right-4 flex items-center justify-between z-30 pointer-events-auto">
            {/* Motion Ad Pill Badge */}
            <motion.div 
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-white shadow-lg text-xs sm:text-xs font-black tracking-wider uppercase"
            >
              <Zap className="w-3 h-3 fill-current text-amber-400 animate-pulse" />
              <span>MOTION AD</span>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
              <span className="text-xs font-mono text-zinc-300 font-bold hidden sm:inline">
                {styleDef.badge}
              </span>
            </motion.div>

            {/* Audio Wave Visualizer & Mute Toggle */}
            <div className="flex items-center gap-2">
              {!isMuted && (
                <div className="flex items-center gap-0.5 px-2 py-1 bg-black/70 backdrop-blur-md rounded-full border border-white/10">
                  <motion.span animate={{ height: ['4px', '14px', '6px'] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-1 bg-emerald-400 rounded-full" />
                  <motion.span animate={{ height: ['10px', '4px', '16px'] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-1 bg-emerald-400 rounded-full" />
                  <motion.span animate={{ height: ['6px', '16px', '8px'] }} transition={{ repeat: Infinity, duration: 0.7 }} className="w-1 bg-emerald-400 rounded-full" />
                  <motion.span animate={{ height: ['12px', '6px', '10px'] }} transition={{ repeat: Infinity, duration: 0.4 }} className="w-1 bg-emerald-400 rounded-full" />
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="p-1.5 sm:p-2 bg-black/80 hover:bg-black text-white rounded-full backdrop-blur-md border border-white/20 transition-all cursor-pointer shadow-md active:scale-95"
                title={isMuted ? "Unmute Motion Ad" : "Mute Sound"}
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </button>

              <div className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-xs font-mono font-bold text-zinc-300 border border-white/10 uppercase">
                {ad.duration}s
              </div>
            </div>
          </div>

          {/* Kinetic Typography Headline Section */}
          <div className="absolute inset-x-4 sm:inset-x-6 top-14 sm:top-18 z-30 pointer-events-none text-center">
            {activeMotionStyle === 'kinetic' ? (
              <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 max-w-xl mx-auto">
                {words.map((word, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, y: 15, scale: 0.85 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      delay: 0.08 * idx,
                      duration: 0.35,
                      ease: [0.175, 0.885, 0.32, 1.275]
                    }}
                    className={`font-black text-xs sm:text-sm md:text-base tracking-tight uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] ${
                      idx === 0 || idx === words.length - 1 
                        ? 'text-white font-extrabold' 
                        : 'text-zinc-100'
                    }`}
                    style={idx === 1 ? { color: accentColor } : {}}
                  >
                    {word}
                  </motion.span>
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="max-w-xl mx-auto"
              >
                <h3 className="font-black text-xs sm:text-sm md:text-base text-white tracking-tight uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                  {ad.overlayText || ad.title}
                </h3>
              </motion.div>
            )}
          </div>

          {/* Bottom Card Footer: Brand Details & Interactive CTA */}
          <div 
            style={{ transform: 'translateZ(30px)' }}
            className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 z-30 pointer-events-auto"
          >
            <div className="bg-black/85 backdrop-blur-xl p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-white/20 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 max-w-xs">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full text-xs font-black bg-blue-600 text-white uppercase tracking-wider">
                    {ad.badge || 'PROMOTED'}
                  </span>
                  <span className="text-xs font-bold text-zinc-300 truncate">
                    {ad.advertiser}
                  </span>
                  {ad.rating && (
                    <span className="text-xs font-bold text-amber-400">
                      ★ {ad.rating}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 line-clamp-1">
                  {ad.overlaySubtext || ad.description || `High-performance sponsored campaign in ${ad.category || 'General'}`}
                </p>
              </div>

              {/* Action Button */}
              <div className="flex items-center gap-2 shrink-0">
                {ad.discountCode && (
                  <div className="px-2 py-1 rounded-xl bg-white/10 border border-white/20 text-xs font-mono font-bold text-emerald-400">
                    {ad.discountCode}
                  </div>
                )}

                <a
                  href={ad.targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackAdClick(ad.id, ad.advertiser, 'display', ad.targetUrl)}
                  className="px-4 py-2 rounded-xl font-black text-xs text-white flex items-center justify-center gap-1.5 shadow-lg transition-all cursor-pointer hover:brightness-110 active:scale-95"
                  style={{ backgroundColor: accentColor }}
                >
                  <span>{ad.ctaText || 'Learn More'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Optional Interactive Motion Style Switcher Pill Bar */}
      {showControls && (
        <div className="mt-3 w-full bg-zinc-900/90 border border-zinc-800 rounded-2xl p-2.5 flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="flex items-center gap-1 text-zinc-400 font-bold text-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Motion FX Style:</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {MOTION_AD_STYLES.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => {
                  setActiveMotionStyle(style.id);
                  if (onStyleChange) onStyleChange(style.id);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  activeMotionStyle === style.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: style.accent }} />
                <span>{style.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
