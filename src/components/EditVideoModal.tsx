import React, { useState, useEffect } from 'react';
import { Video } from '../types';
import { getVideoThumbnail } from '../utils/thumbnailUtils';
import { CATEGORIES } from '../data/mockData';
import { X, Save, Edit, Image, Clock, Tag } from 'lucide-react';

interface EditVideoModalProps {
  video: Video | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedVideo: Video) => void;
}

export const EditVideoModal: React.FC<EditVideoModalProps> = ({
  video,
  isOpen,
  onClose,
  onSave
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('News');
  const [duration, setDuration] = useState('10:00');
  const [status, setStatus] = useState<'Published' | 'Draft' | 'Scheduled' | 'Unlisted'>('Published');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  useEffect(() => {
    if (video) {
      setTitle(video.title);
      setDescription(video.description);
      setCategory(video.category || 'News');
      setDuration(video.duration || '10:00');
      setStatus((video.status as 'Published' | 'Draft' | 'Scheduled' | 'Unlisted') || 'Published');
      setThumbnailUrl(video.thumbnailUrl || '');
      setTagsInput(video.tags ? video.tags.join(', ') : '');
    }
  }, [video]);

  if (!isOpen || !video) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: Video = {
      ...video,
      title: title.trim() || video.title,
      description: description.trim(),
      category,
      duration: duration.trim() || '10:00',
      status,
      thumbnailUrl: getVideoThumbnail(thumbnailUrl.trim() || video.thumbnailUrl),
      tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
    };

    onSave(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-xl w-full p-6 shadow-2xl relative space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Edit className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-extrabold text-slate-100">Edit Video Details</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Title */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-300">Video Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-300">Description</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Category & Status & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-300">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-red-500"
              >
                {CATEGORIES.filter((c: string) => c !== 'All').map((cat: string) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-300">Publication Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-red-500"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Unlisted">Unlisted</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-300 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Duration
              </label>
              <input
                type="text"
                value={duration}
                placeholder="14:20"
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          {/* Thumbnail URL */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Image className="w-3.5 h-3.5 text-slate-400" /> Thumbnail URL
              </span>
            </label>
            <input
              type="text"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Tags */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-300 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-slate-400" /> Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              placeholder="AI, News, Technology"
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-700 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2 rounded-xl transition flex items-center gap-2 shadow-md shadow-red-600/20"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
