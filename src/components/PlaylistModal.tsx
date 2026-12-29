import React, { useState } from 'react';
import { X, Plus, Check, Lock, Globe, Shuffle, Clock } from 'lucide-react';
import { Playlist, Video } from '../types';

interface PlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  video: Video | null;
  playlists: Playlist[];
  onToggleVideoInPlaylist: (playlistId: string, videoId: string) => void;
  onCreatePlaylist: (title: string, description: string, isPrivate: boolean) => void;
  onShufflePlaylist?: (playlistId: string) => void;
  isInWatchLater?: boolean;
  onToggleWatchLater?: (video: Video) => void;
}

export const PlaylistModal: React.FC<PlaylistModalProps> = ({
  isOpen,
  onClose,
  video,
  playlists,
  onToggleVideoInPlaylist,
  onCreatePlaylist,
  onShufflePlaylist,
  isInWatchLater = false,
  onToggleWatchLater,
}) => {
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);

  if (!isOpen || !video) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreatePlaylist(newTitle.trim(), 'Custom playlist', isPrivate);
    setNewTitle('');
    setShowCreate(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-6 text-zinc-900 dark:text-zinc-100">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <span className="font-bold text-base">Save video to...</span>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Existing Playlists Checklist */}
        <div className="my-4 space-y-2 max-h-60 overflow-y-auto">
          {/* Dedicated Watch Later Choice */}
          {onToggleWatchLater && (
            <label
              className="flex items-center justify-between p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer text-xs font-bold border-b border-zinc-100 dark:border-zinc-800/80 pb-2 mb-1"
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={isInWatchLater}
                  onChange={() => onToggleWatchLater(video)}
                  className="w-4 h-4 accent-red-600 rounded cursor-pointer"
                />
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-red-600" />
                  <span>Watch Later</span>
                </span>
              </div>
              <Lock className="w-3.5 h-3.5 text-zinc-400" />
            </label>
          )}

          {playlists
            .filter((pl) => pl.id !== 'pl-watch-later')
            .map((pl) => {
            const hasVideo = pl.videoIds.includes(video.id);
            return (
              <label
                key={pl.id}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer text-xs font-semibold"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={hasVideo}
                    onChange={() => onToggleVideoInPlaylist(pl.id, video.id)}
                    className="w-4 h-4 accent-red-600 rounded cursor-pointer"
                  />
                  <span>{pl.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  {onShufflePlaylist && pl.videoIds.length > 1 && (
                    <button
                      type="button"
                      title="Shuffle Playlist"
                      onClick={(e) => {
                        e.preventDefault();
                        onShufflePlaylist(pl.id);
                      }}
                      className="p-1.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 transition-colors"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {pl.isPrivate ? <Lock className="w-3.5 h-3.5 text-zinc-400" /> : <Globe className="w-3.5 h-3.5 text-zinc-400" />}
                </div>
              </label>
            );
          })}
        </div>

        {/* Create New Playlist Option */}
        {!showCreate ? (
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 w-full pt-3 border-t border-zinc-200 dark:border-zinc-800 font-bold text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            <Plus className="w-4 h-4" />
            <span>Create new playlist</span>
          </button>
        ) : (
          <form onSubmit={handleCreate} className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-3 text-xs">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Enter playlist title..."
              className="w-full h-9 px-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl focus:outline-none"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="accent-red-600"
                />
                Private Playlist
              </label>
              <button
                type="submit"
                disabled={!newTitle.trim()}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold rounded-full"
              >
                Create
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
