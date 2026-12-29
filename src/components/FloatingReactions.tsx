import React from 'react';
import { motion } from 'motion/react';
import { ReactionType } from '../types';

const REACTIONS: { type: ReactionType; emoji: string; label: string }[] = [
  { type: 'like', emoji: '👍', label: 'Like' },
  { type: 'heart', emoji: '❤️', label: 'Love' },
  { type: 'laugh', emoji: '😂', label: 'Laugh' },
];

interface FloatingReactionsProps {
  onReaction: (type: ReactionType) => void;
}

export const FloatingReactions: React.FC<FloatingReactionsProps> = ({ onReaction }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: -10 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 flex flex-col gap-2 z-30"
      id="video-top-right-reaction-buttons"
    >
      {REACTIONS.map((r, i) => (
        <motion.button
          key={r.type}
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.08, duration: 0.25 }}
          whileHover={{ scale: 1.25 }}
          whileTap={{ scale: 0.88 }}
          onClick={(e) => {
            e.stopPropagation();
            onReaction(r.type);
          }}
          className="text-lg sm:text-xl p-2 sm:p-2.5 bg-black/60 hover:bg-black/85 active:bg-black/95 rounded-full backdrop-blur-md transition-all border border-white/20 shadow-xl cursor-pointer hover:border-white/40"
          title={`React with ${r.label}`}
          aria-label={`React with ${r.label}`}
        >
          {r.emoji}
        </motion.button>
      ))}
    </motion.div>
  );
};
