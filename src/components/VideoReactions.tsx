import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ThumbsUp, Lightbulb, Flame } from 'lucide-react';
import { db, auth } from '../lib/firebase';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, increment } from 'firebase/firestore';

interface VideoReactionsProps {
  videoId: string;
}

interface ReactionCounts {
  like: number;
  insightful: number;
  breaking: number;
}

interface FloatingParticle {
  id: string;
  type: 'like' | 'insightful' | 'breaking';
  emoji: string;
  xOffset: number;
  yTarget: number;
  rotation: number;
  scale: number;
}

export const VideoReactions: React.FC<VideoReactionsProps> = ({ videoId }) => {
  const [counts, setCounts] = useState<ReactionCounts>({ like: 0, insightful: 0, breaking: 0 });
  const [userReaction, setUserReaction] = useState<'like' | 'insightful' | 'breaking' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [floatingParticles, setFloatingParticles] = useState<FloatingParticle[]>([]);

  useEffect(() => {
    if (!videoId) return;

    if (!db) {
      try {
        const stored = JSON.parse(localStorage.getItem('videx_local_video_reactions') || '{}');
        const entry = stored[videoId];
        if (entry) {
          setCounts({
            like: Number(entry.like) || 0,
            insightful: Number(entry.insightful) || 0,
            breaking: Number(entry.breaking) || 0,
          });
          setUserReaction(entry.userReaction || null);
        } else {
          setCounts({ like: 0, insightful: 0, breaking: 0 });
          setUserReaction(null);
        }
      } catch {
        setCounts({ like: 0, insightful: 0, breaking: 0 });
        setUserReaction(null);
      }
      return;
    }

    const docRef = doc(db, 'video_reactions', videoId);

    // Listen in real-time to Firestore changes
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setCounts({
            like: Number(data.like) || 0,
            insightful: Number(data.insightful || data.love) || 0,
            breaking: Number(data.breaking || data.surprise) || 0,
          });

          const uid = auth?.currentUser?.uid || localStorage.getItem('videx_anon_uid') || 'guest';
          if (data.userReactions && data.userReactions[uid]) {
            let raw = data.userReactions[uid];
            if (raw === 'love') raw = 'insightful';
            if (raw === 'surprise') raw = 'breaking';
            setUserReaction(raw);
          } else {
            setUserReaction(null);
          }
        } else if (auth?.currentUser) {
          // Initialize document if missing for signed-in users
          setDoc(docRef, { like: 0, insightful: 0, breaking: 0, userReactions: {} }, { merge: true }).catch(() => {});
        }
      },
      (error) => {
        console.warn('Error listening to video reactions:', error);
      }
    );

    return () => unsubscribe();
  }, [videoId]);

  const triggerFloatingAnimation = (reactionType: 'like' | 'insightful' | 'breaking') => {
    const emojiMap = {
      like: '👍',
      insightful: '💡',
      breaking: '🔥',
    };
    const emoji = emojiMap[reactionType];

    const now = Date.now();
    const newParticles: FloatingParticle[] = [
      {
        id: `${now}-0`,
        type: reactionType,
        emoji,
        xOffset: (Math.random() - 0.5) * 20,
        yTarget: -55 - Math.random() * 20,
        rotation: (Math.random() - 0.5) * 20,
        scale: 1,
      },
      {
        id: `${now}-1`,
        type: reactionType,
        emoji,
        xOffset: (Math.random() - 0.5) * 36,
        yTarget: -70 - Math.random() * 25,
        rotation: (Math.random() - 0.5) * 30,
        scale: 0.85,
      },
      {
        id: `${now}-2`,
        type: reactionType,
        emoji,
        xOffset: (Math.random() - 0.5) * 28,
        yTarget: -45 - Math.random() * 15,
        rotation: (Math.random() - 0.5) * 25,
        scale: 1.15,
      },
    ];

    setFloatingParticles((prev) => [...prev, ...newParticles]);

    setTimeout(() => {
      setFloatingParticles((prev) => prev.filter((p) => !newParticles.some((np) => np.id === p.id)));
    }, 1200);
  };

  const handleReact = async (reactionType: 'like' | 'insightful' | 'breaking') => {
    triggerFloatingAnimation(reactionType);

    const uid = auth?.currentUser?.uid || localStorage.getItem('videx_anon_uid') || (() => {
      const newUid = `anon-${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem('videx_anon_uid', newUid);
      return newUid;
    })();

    const prevReaction = userReaction;
    const nextReaction = prevReaction === reactionType ? null : reactionType;

    // Optimistic UI update
    setUserReaction(nextReaction);
    setCounts((prev) => {
      const next = { ...prev };
      if (prevReaction === reactionType) {
        next[reactionType] = Math.max(0, next[reactionType] - 1);
      } else {
        if (prevReaction) {
          next[prevReaction] = Math.max(0, next[prevReaction] - 1);
        }
        next[reactionType] = (next[reactionType] || 0) + 1;
      }
      if (!db) {
        try {
          const stored = JSON.parse(localStorage.getItem('videx_local_video_reactions') || '{}');
          stored[videoId] = { ...next, userReaction: nextReaction };
          localStorage.setItem('videx_local_video_reactions', JSON.stringify(stored));
        } catch {}
      }
      return next;
    });

    if (!db) return;

    if (isLoading) return;
    setIsLoading(true);

    try {
      const docRef = doc(db, 'video_reactions', videoId);
      const snapshot = await getDoc(docRef);
      const data = snapshot.exists()
        ? snapshot.data()
        : { like: 0, insightful: 0, breaking: 0, userReactions: {} };

      const currentMap = data.userReactions || {};
      const previousReaction = currentMap[uid];

      const updates: Record<string, any> = {};

      if (previousReaction === reactionType) {
        updates[`userReactions.${uid}`] = null;
        updates[reactionType] = increment(-1);
      } else {
        if (previousReaction) {
          updates[previousReaction] = increment(-1);
        }
        updates[`userReactions.${uid}`] = reactionType;
        updates[reactionType] = increment(1);
      }

      if (!snapshot.exists()) {
        await setDoc(docRef, {
          like: reactionType === 'like' ? 1 : 0,
          insightful: reactionType === 'insightful' ? 1 : 0,
          breaking: reactionType === 'breaking' ? 1 : 0,
          userReactions: { [uid]: reactionType },
        });
      } else {
        await updateDoc(docRef, updates);
      }
    } catch (e) {
      console.error('Failed to update reaction:', e);
      setUserReaction(prevReaction);
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', { detail: '⚠️ Failed to record reaction. Please try again.' })
      );
    } finally {
      setIsLoading(false);
    }
  };

  const reactionsConfig = [
    {
      type: 'like',
      emoji: '👍',
      label: 'Like',
      count: counts.like,
      activeClass: 'bg-blue-600 text-white shadow-blue-500/30 ring-2 ring-blue-400',
      inactiveClass: 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 dark:hover:text-blue-400',
      Icon: ThumbsUp,
    },
    {
      type: 'insightful',
      emoji: '💡',
      label: 'Insightful',
      count: counts.insightful,
      activeClass: 'bg-amber-500 text-white shadow-amber-500/30 ring-2 ring-amber-300',
      inactiveClass: 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-600 dark:hover:text-amber-400',
      Icon: Lightbulb,
    },
    {
      type: 'breaking',
      emoji: '🔥',
      label: 'Breaking',
      count: counts.breaking,
      activeClass: 'bg-red-600 text-white shadow-red-500/30 ring-2 ring-red-400',
      inactiveClass: 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400',
      Icon: Flame,
    },
  ] as const;

  return (
    <div className="relative flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800/80 p-1.5 rounded-full border border-zinc-200 dark:border-zinc-700/60 shadow-xs">
      {reactionsConfig.map((item) => {
        const isSelected = userReaction === item.type;
        const buttonParticles = floatingParticles.filter((p) => p.type === item.type);

        return (
          <div key={item.type} className="relative">
            {/* Floating Emojis Burst */}
            <div className="absolute inset-0 pointer-events-none overflow-visible flex items-center justify-center">
              <AnimatePresence>
                {buttonParticles.map((particle) => (
                  <motion.span
                    key={particle.id}
                    initial={{
                      opacity: 0,
                      scale: 0.3,
                      y: 0,
                      x: particle.xOffset,
                      rotate: 0,
                    }}
                    animate={{
                      opacity: [0, 1, 0.95, 0],
                      scale: [0.3, particle.scale * 1.3, particle.scale, particle.scale * 0.6],
                      y: particle.yTarget,
                      x: particle.xOffset * 1.4,
                      rotate: particle.rotation,
                    }}
                    exit={{ opacity: 0, scale: 0.2 }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute text-xl sm:text-2xl select-none filter drop-shadow-md z-50 pointer-events-none"
                  >
                    {particle.emoji}
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>

            {/* Reaction Button */}
            <motion.button
              type="button"
              onClick={() => handleReact(item.type)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              disabled={isLoading}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-xs sm:text-sm transition-all cursor-pointer select-none shadow-xs border border-transparent ${
                isSelected
                  ? `${item.activeClass} shadow-md`
                  : item.inactiveClass
              }`}
              title={`Mark as ${item.label}`}
            >
              <span className="text-sm sm:text-base inline-flex items-center gap-1">
                <span className="leading-none">{item.emoji}</span>
              </span>
              <span className="hidden sm:inline-block font-semibold text-xs">{item.label}</span>
              <motion.span
                key={item.count}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                className={`tabular-nums font-extrabold text-xs px-1.5 py-0.5 rounded-full ${
                  isSelected
                    ? 'bg-white/25 text-white'
                    : 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200'
                }`}
              >
                {item.count}
              </motion.span>
            </motion.button>
          </div>
        );
      })}
    </div>
  );
};
