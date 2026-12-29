import React, { useState } from 'react';
import { Playlist } from '../types';
import { X, Plus, ListVideo, Check } from 'lucide-react';

interface BulkPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  playlists: Playlist[];
  selectedCount: number;
  onAddToPlaylist: (playlistId: string) => void;
  onCreateNewPlaylist: (name: string) => void;
}

export const BulkPlaylistModal: React.FC<BulkPlaylistModalProps> = ({
  isOpen,
  onClose,
  playlists,
  selectedCount,
  onAddToPlaylist,
  onCreateNewPlaylist
}) => {
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showCreateNew, setShowCreateNew] = useState(false);

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    onCreateNewPlaylist(newPlaylistName.trim());
    setNewPlaylistName('');
    setShowCreateNew(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <ListVideo className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-extrabold text-slate-100">
              Add {selectedCount} Video{selectedCount > 1 ? 's' : ''} to Playlist
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Existing Playlists */}
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {playlists.map((pl) => (
            <button
              key={pl.id}
              onClick={() => onAddToPlaylist(pl.id)}
              className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-900 border border-slate-800 hover:border-red-500/50 hover:bg-slate-800 text-left transition text-xs font-semibold text-slate-200 group"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-slate-800 group-hover:bg-red-600 text-slate-300 group-hover:text-white transition">
                  <ListVideo className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-slate-100">{pl.title}</div>
                  <div className="text-[10px] text-slate-400">{pl.videoIds.length} videos</div>
                </div>
              </div>
              <span className="text-red-400 font-bold group-hover:translate-x-1 transition-transform">
                Add +
              </span>
            </button>
          ))}
        </div>

        {/* Create New Playlist Option */}
        {showCreateNew ? (
          <form onSubmit={handleCreate} className="pt-2 border-t border-slate-700 space-y-3">
            <input
              type="text"
              placeholder="Playlist Title..."
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-red-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateNew(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-1.5 rounded-xl text-xs transition"
              >
                Create & Add
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowCreateNew(true)}
            className="w-full py-2.5 border border-dashed border-slate-700 hover:border-slate-500 rounded-2xl text-slate-300 hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition"
          >
            <Plus className="w-4 h-4 text-red-500" />
            <span>Create New Playlist</span>
          </button>
        )}
      </div>
    </div>
  );
};
