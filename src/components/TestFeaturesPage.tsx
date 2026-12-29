import React, { useState } from 'react';
import { FlaskConical, Sparkles, Languages, FastForward, MessageSquarePlus, Zap, Check, Send, Users, Activity, Volume2, BookOpen } from 'lucide-react';
import { BackButton } from './BackButton';

export const TestFeaturesPage: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const [features, setFeatures] = useState<Record<string, boolean>>({
    'ai-dubbing': false,
    'smart-skip': true,
    'live-translate': false,
    'enhanced-comments': false,
    'spatial-audio': true,
    'neural-captions': false,
  });
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const toggleFeature = (id: string) => {
    setFeatures(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const experimentalFeatures = [
    {
      id: 'ai-dubbing',
      title: 'AI Auto-Dubbing (Alpha)',
      description: 'Automatically generate high-quality voice dubs in 14 different languages using advanced AI models. Watch content seamlessly without relying on subtitles.',
      icon: Languages,
      color: 'text-violet-500',
      bgColor: 'bg-violet-100 dark:bg-violet-900/30',
    },
    {
      id: 'smart-skip',
      title: 'Smart Skip Highlights (Beta)',
      description: 'Uses machine learning to identify the most engaging parts of a video. Double-tap to jump directly to the community\'s most replayed moments.',
      icon: FastForward,
      color: 'text-blue-500',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      id: 'spatial-audio',
      title: '3D Spatial Audio & Ambience',
      description: 'Experience immersive acoustic depth for field reporting and studio broadcasts with directional soundstage simulation.',
      icon: Volume2,
      color: 'text-cyan-500',
      bgColor: 'bg-cyan-100 dark:bg-cyan-900/30',
    },
    {
      id: 'live-translate',
      title: 'Real-time Chat Translation',
      description: 'Instantly translate live stream chat messages into your preferred language. Connect with global communities without the language barrier.',
      icon: MessageSquarePlus,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-100 dark:bg-emerald-900/30',
    },
    {
      id: 'neural-captions',
      title: 'Contextual Smart Jargon Explainer',
      description: 'Hover or tap technical geopolitical or economic terms in captions to view real-time encyclopedic briefs and background summaries.',
      icon: BookOpen,
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-100 dark:bg-indigo-900/30',
    },
    {
      id: 'enhanced-comments',
      title: 'AI Comment Summaries',
      description: 'Get a quick summary of the general sentiment and top themes in the comment section before diving into the discussion.',
      icon: Sparkles,
      color: 'text-amber-500',
      bgColor: 'bg-amber-100 dark:bg-amber-900/30',
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 md:py-20 animate-in fade-in duration-300 w-full">
      {onBack && (
        <div className="mb-6">
          <BackButton onClick={onBack} label="Back" />
        </div>
      )}

      {/* Hero Section */}
      <div className="text-center mb-16 relative">
        <div className="absolute top-0 right-0 md:top-4 md:right-12 hidden md:flex flex-col items-end">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-sm font-bold tracking-wide">
            <Activity className="w-4 h-4" /> System Online
          </div>
          <span className="text-xs font-medium text-zinc-500 mt-2">v2.4.1-alpha</span>
        </div>
        
        <div className="w-16 h-16 bg-violet-100 dark:bg-violet-900/20 text-violet-600 dark:text-violet-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-violet-200 dark:border-violet-800">
          <FlaskConical className="w-8 h-8" />
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 text-xs font-bold uppercase tracking-wider mb-4">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Videx Labs Preview</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-zinc-900 dark:text-white mb-6 tracking-tight">
          New Features to Explore
        </h1>
        <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-8">
          Get exclusive early access to experimental features before they roll out to the public. Turn them on, try them out, and help us shape the future of Videx News.
        </p>
        
        <div className="inline-flex items-center gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full px-4 py-2 shadow-sm">
          <Users className="w-4 h-4 text-zinc-400" />
          <span className="text-sm font-bold text-zinc-900 dark:text-white">142,509</span>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">active testers shaping the future</span>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 mb-12 flex items-start gap-4">
        <Zap className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1">Expect the unexpected</h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            These features are currently in active development. They might change, break, or disappear completely. If you experience any issues, you can disable them here at any time.
          </p>
        </div>
      </div>

      {/* Features List */}
      <div className="space-y-6">
        {experimentalFeatures.map((feature) => {
          const isEnabled = features[feature.id];
          return (
            <div 
              key={feature.id} 
              className={`p-6 md:p-8 rounded-3xl border-2 transition-all duration-300 flex flex-col md:flex-row gap-6 items-start md:items-center ${
                isEnabled 
                  ? 'border-violet-500/50 bg-violet-50/30 dark:bg-violet-900/10' 
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${feature.bgColor} ${feature.color}`}>
                <feature.icon className="w-7 h-7" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-white">{feature.title}</h3>
                  {isEnabled && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-400">
                      <Check className="w-3 h-3" /> Enabled
                    </span>
                  )}
                </div>
                <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {/* Toggle Switch */}
              <button
                onClick={() => toggleFeature(feature.id)}
                className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 ${
                  isEnabled ? 'bg-violet-600' : 'bg-zinc-200 dark:bg-zinc-700'
                }`}
                role="switch"
                aria-checked={isEnabled}
              >
                <span className="sr-only">Toggle {feature.title}</span>
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    isEnabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm">
        {!showFeedback && !feedbackSubmitted ? (
          <div className="text-center">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3">Help Us Improve</h3>
            <p className="text-zinc-500 dark:text-zinc-400 mb-6 max-w-lg mx-auto">
              Your feedback is crucial to our development process. Let us know what you think about these experimental features.
            </p>
            <button 
              onClick={() => setShowFeedback(true)}
              className="px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-colors flex items-center gap-2 mx-auto"
            >
              <MessageSquarePlus className="w-5 h-5" />
              Provide Feedback
            </button>
          </div>
        ) : feedbackSubmitted ? (
          <div className="text-center animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">Feedback Received</h3>
            <p className="text-zinc-500 dark:text-zinc-400 mb-6">
              Thank you for helping us make Videx Labs better! Our product team reviews all submissions.
            </p>
            <button 
              onClick={() => {
                setFeedbackSubmitted(false);
                setShowFeedback(false);
              }}
              className="text-sm font-bold text-violet-600 dark:text-violet-400 hover:underline"
            >
              Submit another response
            </button>
          </div>
        ) : (
          <form 
            className="animate-in slide-in-from-bottom-4 duration-300 max-w-2xl mx-auto"
            onSubmit={(e) => {
              e.preventDefault();
              setFeedbackSubmitted(true);
            }}
          >
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">Feedback Report</h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-bold text-zinc-900 dark:text-white mb-2">Which feature are you providing feedback on?</label>
                <select className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 dark:text-white appearance-none">
                  <option value="general">General Labs Feedback</option>
                  {experimentalFeatures.map(f => (
                    <option key={f.id} value={f.id}>{f.title}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-zinc-900 dark:text-white mb-2">Your thoughts</label>
                <textarea 
                  required 
                  rows={4} 
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 dark:text-white resize-none" 
                  placeholder="What works well? What could be improved?"
                ></textarea>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button 
                type="button"
                onClick={() => setShowFeedback(false)}
                className="px-6 py-3 font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-colors flex items-center gap-2"
              >
                Submit Feedback
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
