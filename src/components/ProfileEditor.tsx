import React, { useState, useEffect } from 'react';
import { User, AtSign, Camera, Check, Sparkles, Image as ImageIcon, X } from 'lucide-react';
import { DEFAULT_AVATAR } from '../types';

const DEFAULT_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
];

interface ProfileEditorProps {
  onClose?: () => void;
  isModal?: boolean;
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({ onClose, isModal = false }) => {
  const [displayName, setDisplayName] = useState(() => localStorage.getItem('videx_user_name') || 'Alex Johnson');
  const [handle, setHandle] = useState(() => localStorage.getItem('videx_user_handle') || '@alexjohnson');
  const [avatar, setAvatar] = useState(() => localStorage.getItem('videx_user_avatar') || DEFAULT_AVATAR);
  const [bio, setBio] = useState(() => localStorage.getItem('videx_user_bio') || 'Citizen journalist & news subscriber covering local updates.');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync state if localStorage changes externally
  useEffect(() => {
    const handleSync = () => {
      setDisplayName(localStorage.getItem('videx_user_name') || 'Alex Johnson');
      setHandle(localStorage.getItem('videx_user_handle') || '@alexjohnson');
      setAvatar(localStorage.getItem('videx_user_avatar') || DEFAULT_AVATAR);
      setBio(localStorage.getItem('videx_user_bio') || 'Citizen journalist & news subscriber covering local updates.');
    };
    window.addEventListener('videx_user_profile_updated', handleSync);
    return () => window.removeEventListener('videx_user_profile_updated', handleSync);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setErrorMsg('Display name cannot be empty.');
      return;
    }

    let cleanHandle = handle.trim();
    if (cleanHandle && !cleanHandle.startsWith('@')) {
      cleanHandle = `@${cleanHandle}`;
    }
    if (!cleanHandle) {
      cleanHandle = `@${trimmedName.toLowerCase().replace(/\s+/g, '')}`;
    }

    try {
      localStorage.setItem('videx_user_name', trimmedName);
      localStorage.setItem('videx_user_handle', cleanHandle);
      localStorage.setItem('videx_user_avatar', avatar);
      localStorage.setItem('videx_user_bio', bio);
      localStorage.setItem('videx_channel_name', trimmedName);

      // Dispatch global sync events
      window.dispatchEvent(new Event('videx_user_profile_updated'));
      window.dispatchEvent(new CustomEvent('videx_user_profile_updated', {
        detail: {
          name: trimmedName,
          handle: cleanHandle,
          avatar,
          bio,
        }
      }));

      setSuccessMsg('Profile updated successfully!');
      setErrorMsg(null);
      setTimeout(() => {
        setSuccessMsg(null);
        if (onClose) onClose();
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save profile.');
    }
  };

  const content = (
    <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-6 max-w-xl mx-auto w-full text-zinc-900 dark:text-zinc-100">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-black">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black tracking-tight">Edit Profile</h2>
            <p className="text-xs text-zinc-500">Update your public identity and avatar across Videx News</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Profile Picture & Presets */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">
            Profile Picture & Avatar
          </label>
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-blue-500 shadow-md bg-zinc-200 dark:bg-zinc-800 shrink-0">
              <img src={avatar || DEFAULT_AVATAR} alt="Avatar Preview" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 space-y-2">
              <input
                type="url"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="Paste Image URL (Unsplash, etc.)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium outline-none focus:border-blue-500"
              />
              <p className="text-[11px] text-zinc-500">Choose a preset avatar below or paste any image URL.</p>
            </div>
          </div>

          <div className="grid grid-cols-8 gap-2 pt-1">
            {DEFAULT_AVATARS.map((presetUrl, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => setAvatar(presetUrl)}
                className={`relative rounded-full overflow-hidden aspect-square border-2 transition-all cursor-pointer hover:scale-105 ${
                  avatar === presetUrl ? 'border-blue-600 ring-2 ring-blue-600/30' : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img src={presetUrl} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Display Name */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">
            Display Name / Reporter Byline
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
              <User className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Alex Johnson"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold outline-none focus:border-blue-500"
              required
            />
          </div>
        </div>

        {/* Handle */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">
            User Handle
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
              <AtSign className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="@alexjohnson"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold outline-none focus:border-blue-500 font-mono"
            />
          </div>
        </div>

        {/* Bio */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">
            Reporter / Subscriber Bio
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            placeholder="Write a brief bio about your reporting beat or interests..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium outline-none focus:border-blue-500 resize-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-all cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-lg shadow-blue-600/30 transition-all cursor-pointer flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Save Profile Changes</span>
          </button>
        </div>
      </form>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto no-scrollbar">
          {content}
        </div>
      </div>
    );
  }

  return content;
};
