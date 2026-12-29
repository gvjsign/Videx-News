import React, { useState } from 'react';
import { MessageSquare, Bug, Lightbulb, ThumbsUp, Send, Paperclip } from 'lucide-react';
import { BackButton } from './BackButton';

export const FeedbackPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [feedbackType, setFeedbackType] = useState('general');
  const [submitted, setSubmitted] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) {
      // Spam detected, fail silently
      setSubmitted(true);
      return;
    }
    setSubmitted(true);
    // In a real app, this would send to an API
  };

  const feedbackTypes = [
    { id: 'general', label: 'General', icon: MessageSquare },
    { id: 'bug', label: 'Report Bug', icon: Bug },
    { id: 'feature', label: 'Feature Request', icon: Lightbulb },
    { id: 'praise', label: 'Compliment', icon: ThumbsUp },
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 md:py-20 animate-in fade-in duration-300 w-full">
      <BackButton onClick={onBack} className="mb-8" />
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <MessageSquare className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 dark:text-white mb-4 tracking-tight">
          We value your feedback
        </h1>
        <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto">
          Help us improve Videx News. Let us know what's working, what's broken, and what you'd like to see next.
        </p>
      </div>

      {submitted ? (
        <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-900/20 rounded-3xl p-12 text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <ThumbsUp className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-4">Thank You!</h2>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8 max-w-md mx-auto">
            Your feedback has been successfully submitted. Our team reviews all submissions to make Videx News better for everyone.
          </p>
          <button 
            onClick={() => setSubmitted(false)}
            className="px-6 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-medium rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors"
          >
            Submit Another Response
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 md:p-12 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                type="text"
                id="website"
                name="website"
                tabIndex={-1}
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                autoComplete="off"
              />
            </div>
            {/* Feedback Type Selector */}
            <div>
              <label className="block text-sm font-semibold text-zinc-900 dark:text-white mb-4">
                What kind of feedback do you have?
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {feedbackTypes.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setFeedbackType(type.id)}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-colors ${
                      feedbackType === type.id 
                        ? 'border-red-600 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-500' 
                        : 'border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <type.icon className="w-6 h-6 mb-2" />
                    <span className="text-sm font-medium">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-zinc-900 dark:text-white mb-2">
                Description
              </label>
              <textarea 
                id="description"
                rows={5}
                required
                placeholder="Please describe your feedback, issue, or idea in detail..."
                className="w-full px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all resize-none"
              ></textarea>
            </div>

            {/* Email (Optional) */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-zinc-900 dark:text-white mb-2">
                Email Address (Optional)
              </label>
              <input 
                type="email" 
                id="email"
                placeholder="Leave your email if you'd like us to follow up"
                className="w-full px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Attachment */}
            <div>
              <label className="block text-sm font-semibold text-zinc-900 dark:text-white mb-2">
                Attachments (Optional)
              </label>
              <div className="border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl p-8 text-center hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer group">
                <Paperclip className="w-8 h-8 text-zinc-400 group-hover:text-red-500 mx-auto mb-3 transition-colors" />
                <p className="text-sm text-zinc-600 dark:text-zinc-400 font-medium">
                  Click to upload screenshots or relevant files
                </p>
                <p className="text-xs text-zinc-500 mt-1">PNG, JPG, or PDF (Max 5MB)</p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800 flex justify-end">
              <button 
                type="submit"
                className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors flex items-center gap-2"
              >
                Send Feedback
                <Send className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
