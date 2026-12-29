import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, User, Tag, ExternalLink, X, Sparkles, ShoppingBag } from 'lucide-react';
import { ContextualTag } from '../types';

interface ContextualTagsOverlayProps {
  tags?: ContextualTag[];
  currentTime: number;
}

export const ContextualTagsOverlay: React.FC<ContextualTagsOverlayProps> = ({ tags = [], currentTime }) => {
  const [selectedTag, setSelectedTag] = useState<ContextualTag | null>(null);

  if (!tags || tags.length === 0) return null;

  // Find tags active at current time (default duration 8 seconds if not specified)
  const activeTags = tags.filter((tag) => {
    const start = tag.timestampSeconds || 0;
    const duration = tag.durationSeconds || 10;
    return currentTime >= start && currentTime <= start + duration;
  });

  const getTagIcon = (type: ContextualTag['type']) => {
    switch (type) {
      case 'location':
        return <MapPin className="w-3.5 h-3.5 text-emerald-400" />;
      case 'person':
        return <User className="w-3.5 h-3.5 text-blue-400" />;
      case 'product':
        return <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />;
      default:
        return <Tag className="w-3.5 h-3.5 text-purple-400" />;
    }
  };

  const getTagBadgeColor = (type: ContextualTag['type']) => {
    switch (type) {
      case 'location':
        return 'bg-emerald-950/80 border-emerald-500/40 text-emerald-200 hover:bg-emerald-900/90';
      case 'person':
        return 'bg-blue-950/80 border-blue-500/40 text-blue-200 hover:bg-blue-900/90';
      case 'product':
        return 'bg-amber-950/80 border-amber-500/40 text-amber-200 hover:bg-amber-900/90';
      default:
        return 'bg-zinc-900/80 border-zinc-700 text-zinc-200 hover:bg-zinc-800';
    }
  };

  return (
    <>
      {/* Floating Active Tags on Video */}
      <div className="absolute top-16 left-4 z-30 flex flex-col gap-2 pointer-events-auto max-w-xs">
        <AnimatePresence>
          {activeTags.map((tag) => (
            <motion.button
              key={tag.id}
              initial={{ opacity: 0, x: -20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -15, scale: 0.9 }}
              transition={{ duration: 0.25 }}
              onClick={() => setSelectedTag(tag)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl backdrop-blur-md border shadow-lg cursor-pointer transition-transform hover:scale-105 text-left ${getTagBadgeColor(
                tag.type
              )}`}
            >
              <div className="p-1 rounded-lg bg-black/40">{getTagIcon(tag.type)}</div>
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-bold tracking-wider opacity-80">{tag.type} mentioned</div>
                <div className="text-xs font-black truncate">{tag.title}</div>
              </div>
              <Sparkles className="w-3 h-3 ml-auto opacity-70 shrink-0" />
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Contextual Tag Details Modal */}
      <AnimatePresence>
        {selectedTag && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-sm rounded-2xl bg-zinc-900 border border-zinc-800 text-white p-5 shadow-2xl relative overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 rounded-xl bg-zinc-800 border border-zinc-700">
                  {getTagIcon(selectedTag.type)}
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-zinc-300">
                    {selectedTag.type}
                  </span>
                  <h3 className="text-base font-black mt-0.5">{selectedTag.title}</h3>
                </div>
              </div>

              {selectedTag.imageUrl && (
                <div className="w-full h-36 rounded-xl overflow-hidden mb-3 border border-zinc-800 bg-zinc-950">
                  <img src={selectedTag.imageUrl} alt={selectedTag.title} className="w-full h-full object-cover" />
                </div>
              )}

              <p className="text-xs text-zinc-300 leading-relaxed mb-4">{selectedTag.description}</p>

              {selectedTag.linkUrl && (
                <a
                  href={selectedTag.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-md"
                >
                  <span>Learn More / Explore</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
