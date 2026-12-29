import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ReactionType } from '../types';
import { useVideoReactions } from '../utils/reactionsManager';
import { formatViewCount } from '../utils/formatUtils';

interface ReactionConfig {
  type: ReactionType;
  emoji: string;
  label: string;
  activeColor: string;
  activeBg: string;
  activeBorder: string;
  ringColor: string;
}

const REACTIONS: ReactionConfig[] = [
  {
    type: 'like',
    emoji: '👍',
    label: 'Like',
    activeColor: 'text-blue-600 dark:text-blue-400',
    activeBg: 'bg-blue-50 dark:bg-blue-950/50',
    activeBorder: 'border-blue-200 dark:border-blue-800',
    ringColor: 'ring-blue-400/30',
  },
  {
    type: 'insightful',
    emoji: '💡',
    label: 'Insightful',
    activeColor: 'text-amber-600 dark:text-amber-400',
    activeBg: 'bg-amber-50 dark:bg-amber-950/50',
    activeBorder: 'border-amber-200 dark:border-amber-800',
    ringColor: 'ring-amber-400/30',
  },
  {
    type: 'breaking',
    emoji: '🔥',
    label: 'Breaking',
    activeColor: 'text-red-600 dark:text-red-400',
    activeBg: 'bg-red-50 dark:bg-red-950/50',
    activeBorder: 'border-red-200 dark:border-red-800',
    ringColor: 'ring-red-400/30',
  },
];

export interface ReactionButtonsProps {
  videoId: string;
  initialLikes?: number;
  isLiked?: boolean;
  size?: 'compact' | 'full';
  showLabels?: boolean;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  onReactionChange?: (type: ReactionType, currentReaction: ReactionType | null) => void;
}

export const ReactionButtons: React.FC<ReactionButtonsProps> = ({
  videoId,
  initialLikes = 0,
  isLiked = false,
  size = 'compact',
  showLabels = false,
  orientation = 'horizontal',
  className = '',
  onReactionChange,
}) => {
  const { reactions, react } = useVideoReactions(videoId, initialLikes, isLiked);
  // Track which reaction just popped for animation
  const [poppingReaction, setPoppingReaction] = useState<ReactionType | null>(null);
  // Track floating particle for burst effect
  const [popParticles, setPopParticles] = useState<{ id: number; type: ReactionType; emoji: string }[]>([]);

  const handleClick = (e: React.MouseEvent, type: ReactionType) => {
    e.stopPropagation();
    e.preventDefault();

    // Trigger pop animation
    setPoppingReaction(type);
    setTimeout(() => {
      setPoppingReaction((prev) => (prev === type ? null : prev));
    }, 450);

    // Spawn subtle floating pop particle if activating
    const isActivating = reactions.userReaction !== type;
    if (isActivating) {
      const reactionItem = REACTIONS.find((r) => r.type === type);
      const particleId = Date.now() + Math.random();
      setPopParticles((prev) => [
        ...prev.slice(-3),
        { id: particleId, type, emoji: reactionItem?.emoji || '✨' },
      ]);
      setTimeout(() => {
        setPopParticles((prev) => prev.filter((p) => p.id !== particleId));
      }, 700);
    }

    react(type);
    onReactionChange?.(type, reactions.userReaction === type ? null : type);
  };

  const isFull = size === 'full';
  const isVertical = orientation === 'vertical';

  return (
    <div
      className={`inline-flex select-none ${
        isVertical
          ? 'flex-col items-stretch gap-1.5 p-2 bg-black/80 backdrop-blur-md rounded-2xl border border-white/15 shadow-2xl'
          : `items-center ${
              isFull
                ? 'p-1 bg-zinc-100 dark:bg-zinc-800/90 rounded-full border border-zinc-200/80 dark:border-zinc-700/80 shadow-xs'
                : 'p-0.5 bg-zinc-100/90 dark:bg-zinc-800/80 rounded-full border border-zinc-200/60 dark:border-zinc-700/50 backdrop-blur-xs'
            }`
      } ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {REACTIONS.map((item, index) => {
        const isSelected = reactions.userReaction === item.type;
        const count = (reactions as any)[item.type] || 0;
        const isPopping = poppingReaction === item.type;
        const formattedCount = formatViewCount(count, { withSuffix: false });

        return (
          <React.Fragment key={item.type}>
            {index > 0 && (
              <div
                className={
                  isVertical
                    ? 'h-[1px] w-full bg-white/10 my-0.5'
                    : `h-3 w-[1px] ${
                        isFull ? 'bg-zinc-300 dark:bg-zinc-700 mx-0.5' : 'bg-zinc-200 dark:bg-zinc-700/60'
                      }`
                }
              />
            )}

            <div className="relative inline-flex items-center">
              <motion.button
                id={`reaction-btn-${item.type}-${videoId}`}
                type="button"
                aria-label={`${item.label} (${count})`}
                aria-pressed={isSelected}
                onClick={(e) => handleClick(e, item.type)}
                whileTap={{ scale: 0.85 }}
                animate={
                  isPopping
                    ? {
                        scale: [1, 1.28, 0.92, 1.06, 1],
                        y: [0, -3, 1, 0],
                      }
                    : {
                        scale: 1,
                        y: 0,
                      }
                }
                transition={{
                  duration: 0.4,
                  ease: [0.175, 0.885, 0.32, 1.275], // Elastic spring bounce
                }}
                className={`group relative flex items-center justify-center transition-colors cursor-pointer rounded-full ${
                  isFull
                    ? 'px-3 py-1.5 gap-1.5 text-xs sm:text-sm font-semibold'
                    : 'px-2 py-1 gap-1 text-xs font-medium'
                } ${
                  isSelected
                    ? `${item.activeBg} ${item.activeColor} ${item.activeBorder} border shadow-xs ring-2 ${item.ringColor}`
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-zinc-700/60 border border-transparent'
                }`}
                title={`${item.label}: ${count.toLocaleString()} reactions`}
              >
                {/* Emoji with Pop Animation */}
                <motion.span
                  className={`inline-block shrink-0 leading-none ${
                    isFull ? 'text-base sm:text-lg' : 'text-xs sm:text-sm'
                  }`}
                  animate={
                    isPopping
                      ? {
                          scale: [1, 1.45, 0.85, 1.15, 1],
                          rotate: item.type === 'laugh' ? [0, -14, 14, -6, 0] : [0, -10, 10, 0],
                        }
                      : {
                          scale: 1,
                          rotate: 0,
                        }
                  }
                  whileHover={{ scale: 1.2 }}
                  transition={{ duration: 0.35 }}
                >
                  {item.emoji}
                </motion.span>

                {/* Optional Label (WatchPage or when showLabels=true) */}
                {(isFull || showLabels) && (
                  <span className="hidden sm:inline-block leading-none text-xs font-semibold">
                    {item.label}
                  </span>
                )}

                {/* Count Badge */}
                <span
                  className={`leading-none tabular-nums transition-colors text-base sm:text-lg ${
                    isSelected ? 'font-bold' : 'font-medium opacity-90'
                  }`}
                >
                  {formattedCount}
                </span>

                {/* Subtle Ripple / Burst Wave on pop */}
                {isPopping && (
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0.6 }}
                    animate={{ scale: 1.6, opacity: 0 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className={`absolute inset-0 rounded-full pointer-events-none ${
                      item.type === 'like'
                        ? 'bg-blue-400/30'
                        : item.type === 'heart'
                        ? 'bg-rose-400/30'
                        : 'bg-amber-400/30'
                    }`}
                  />
                )}
              </motion.button>

              {/* Floating '+1' Pop Particle */}
              <AnimatePresence>
                {popParticles
                  .filter((p) => p.type === item.type)
                  .map((p) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 1, y: 0, scale: 0.7, x: '-50%' }}
                      animate={{
                        opacity: 0,
                        y: isFull ? -32 : -22,
                        scale: 1.25,
                        x: '-50%',
                      }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.65, ease: 'easeOut' }}
                      className={`absolute left-1/2 -top-2 pointer-events-none z-30 font-black text-xs sm:text-sm flex items-center gap-0.5 whitespace-nowrap shadow-sm drop-shadow ${item.activeColor}`}
                    >
                      <span>{p.emoji}</span>
                      <span className="text-xs font-extrabold">+1</span>
                    </motion.div>
                  ))}
              </AnimatePresence>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
