import React, { useState } from 'react';
import { X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoId: string;
  videoTitle: string;
  // Compatibility and comment reporting
  itemType?: 'video' | 'comment';
  commentAuthor?: string;
  title?: string; // Optional override for the item being reported
}

const REPORT_REASONS = [
  'Inappropriate',
  'Misinformation',
  'Poor Quality',
  'Copyright',
  'Spam',
  'Other'
];

export const ReportModal: React.FC<ReportModalProps> = ({ 
  isOpen, 
  onClose, 
  videoId, 
  videoTitle,
  itemType = 'video',
  commentAuthor,
  title
}) => {
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [details, setDetails] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const displayTitle = title || (itemType === 'comment' ? `comment by ${commentAuthor}` : videoTitle);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReason) return;
    if (db && !auth?.currentUser) {
      setError('You must be signed in to report content.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const reporterUid = auth?.currentUser?.uid || 'local-user';
      const reportId = `report_${reporterUid}_${videoId}_${Date.now()}`;

      if (db) {
        await setDoc(doc(db, 'reports', reportId), {
          id: reportId,
          videoId,
          reporterId: reporterUid,
          reason: selectedReason,
          details: details.trim(),
          itemType,
          commentAuthor: commentAuthor || null,
          createdAt: serverTimestamp(),
        });
      } else {
        try {
          const saved = localStorage.getItem('videx_reported_videos');
          const list = saved ? JSON.parse(saved) : [];
          list.push({
            id: reportId,
            videoId,
            videoTitle: displayTitle,
            reason: selectedReason,
            details: details.trim(),
            itemType,
            timestamp: new Date().toISOString(),
          });
          localStorage.setItem('videx_reported_videos', JSON.stringify(list));
        } catch {}
      }

      setIsSubmitted(true);
      setTimeout(() => {
        onClose();
        // Reset state after closing
        setTimeout(() => {
          setIsSubmitted(false);
          setSelectedReason('');
          setDetails('');
        }, 300);
      }, 2000);
    } catch (err) {
      console.error('Failed to submit report:', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, `reports/${videoId}`);
      } catch (formattedErr: any) {
        setError('Failed to submit report. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-900">Report Content</h3>
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {isSubmitted ? (
            <div className="flex flex-col items-center justify-center py-8 text-center animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Report Received</h4>
              <p className="text-slate-500">
                Thank you for helping us keep Videx News safe. Our team will review this report shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <p className="text-sm text-slate-500 mb-4">
                  Reporting {itemType}: <span className="font-medium text-slate-900">"{displayTitle}"</span>
                </p>
                
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Why are you reporting this?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {REPORT_REASONS.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setSelectedReason(reason)}
                      className={`px-4 py-2 text-sm text-left rounded-lg border transition-all ${
                        selectedReason === reason
                          ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="details" className="block text-sm font-medium text-slate-700 mb-2">
                  Additional Details (Optional)
                </label>
                <textarea
                  id="details"
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Provide more context..."
                  className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition-all resize-none"
                />
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 bg-rose-50 rounded-lg text-rose-600 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedReason || isSubmitting}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm transition-colors"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
