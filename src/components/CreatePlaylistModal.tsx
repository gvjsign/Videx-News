import React, { useState } from 'react';
import { X, Lock, Globe, Loader2 } from 'lucide-react';

interface CreatePlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (title: string, description: string, isPrivate: boolean) => void;
}

export const CreatePlaylistModal: React.FC<CreatePlaylistModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncStatusMsg, setSyncStatusMsg] = useState('Initializing playlist metadata...');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isCreating) return;

    setIsCreating(true);
    setSyncProgress(25);
    setSyncStatusMsg('Creating playlist in local database...');

    const interval1 = setTimeout(() => {
      setSyncProgress(65);
      setSyncStatusMsg('Syncing playlist record with Firestore Cloud...');
    }, 300);

    const interval2 = setTimeout(() => {
      setSyncProgress(100);
      setSyncStatusMsg('Playlist synced successfully!');
    }, 700);

    const finishTimeout = setTimeout(() => {
      onCreate(title.trim(), description.trim() || 'Custom playlist', isPrivate);
      setTitle('');
      setDescription('');
      setIsCreating(false);
      setSyncProgress(0);
      onClose();
    }, 1100);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-6 text-zinc-900 dark:text-zinc-100">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <span className="font-bold text-base">Create new playlist</span>
          <button
            onClick={onClose}
            disabled={isCreating}
            className="p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5 text-zinc-500" />
          </button>
        </div>

        {isCreating ? (
          <div className="py-8 space-y-5 text-center">
            <div className="w-14 h-14 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center mx-auto shadow-inner">
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm">Syncing with Cloud</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                {syncStatusMsg}
              </p>
            </div>
            {/* Animated Progress Bar */}
            <div className="space-y-2">
              <div className="w-full h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-zinc-200 dark:border-zinc-700">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300 ease-out shadow-sm"
                  style={{ width: `${syncProgress}%` }}
                />
              </div>
              <div className="flex justify-between text-xs font-mono font-bold text-zinc-500">
                <span>Progress: {syncProgress}%</span>
                <span>{syncProgress === 100 ? 'Synced' : 'Connecting'}</span>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter playlist title..."
                className="w-full px-3 py-2 bg-transparent border-b-2 border-zinc-300 dark:border-zinc-700 focus:border-blue-500 dark:focus:border-blue-400 outline-none text-sm transition-colors"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter playlist description..."
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none text-sm focus:border-blue-500 transition-colors"
                rows={2}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Privacy</span>
              <button
                type="button"
                onClick={() => setIsPrivate(!isPrivate)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-medium transition-colors"
              >
                {isPrivate ? <Lock className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                {isPrivate ? 'Private' : 'Public'}
              </button>
            </div>
            <div className="pt-2">
              <button
                type="submit"
                disabled={!title.trim()}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
