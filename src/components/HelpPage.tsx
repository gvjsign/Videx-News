import React, { useState } from 'react';
import { 
  Search, 
  User, 
  PlayCircle, 
  DollarSign, 
  ShieldCheck, 
  Settings, 
  MessageCircle,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ArrowRight,
  Users,
  X
} from 'lucide-react';
import { BackButton } from './BackButton';

interface HelpPageProps {
  onNavigate?: (tab: string) => void;
  onOpenCommunity?: () => void;
  onBack?: () => void;
}

export const HelpPage: React.FC<HelpPageProps> = ({ onNavigate, onOpenCommunity, onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const categories = [
    { icon: User, title: 'Account & Profile', desc: 'Manage your settings, subscriptions, and profile.' },
    { icon: PlayCircle, title: 'Watching Videos', desc: 'Playback issues, quality settings, and history.' },
    { icon: DollarSign, title: 'Monetization', desc: 'Partner program, payments, and revenue.' },
    { icon: ShieldCheck, title: 'Privacy & Safety', desc: 'Content guidelines, safety tools, and reporting.' },
    { icon: Settings, title: 'Troubleshooting', desc: 'Fix common errors and connectivity issues.' },
    { icon: MessageCircle, title: 'Creator Studio', desc: 'Uploading, analytics, and channel management.' },
  ];

  const faqs = [
    {
      question: 'How do I change my video playback quality?',
      answer: 'While watching a video, click the gear icon in the bottom right corner of the video player. Select "Quality" and choose your preferred resolution (e.g., 1080p, 4K, or Auto).'
    },
    {
      question: 'Why is my video buffering?',
      answer: 'Buffering is typically caused by a slow internet connection. Try lowering the video quality, closing other tabs, or restarting your router. If the issue persists, our servers might be experiencing high traffic.'
    },
    {
      question: 'How do I apply for the Partner Program?',
      answer: 'Once you reach 1,000 subscribers and 4,000 valid watch hours, you can apply from the Monetization tab in your Creator Studio. Applications are typically reviewed within 30 days.'
    },
    {
      question: 'How do I report inappropriate content?',
      answer: 'Below any video, click the three-dot menu and select "Report." Choose the category that best describes the violation. Our Trust & Safety team will review the report shortly.'
    },
    {
      question: 'Can I download videos to watch offline?',
      answer: 'Yes, if you have a Videx Premium subscription, you can download videos on mobile devices by tapping the "Download" button below the video player.'
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 md:py-20 animate-in fade-in duration-300 w-full">
      {onBack && <BackButton onClick={onBack} className="mb-8" />}
      {/* Hero Section */}
      <div className="text-center mb-16">
        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <HelpCircle className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 dark:text-white mb-6 tracking-tight">
          How can we help you today?
        </h1>
        
        {/* Search Bar */}
        <div className="max-w-2xl mx-auto relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-6 w-6 text-zinc-400 group-focus-within:text-blue-500 transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-12 pr-28 py-4 md:text-lg border-2 border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-0 focus:border-blue-500 dark:focus:border-blue-500 transition-colors shadow-sm"
            placeholder="Search for articles, features, or troubleshooting..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute inset-y-0 right-2 flex items-center gap-1.5">
            {Boolean(searchQuery) && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                title="Clear search"
                aria-label="Clear search"
              >
                <X className="w-5 h-5" />
              </button>
            )}
            <button className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors">
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="mb-20">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-8 text-center">Browse by Topic</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, i) => (
            <div 
              key={i} 
              className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/10 text-blue-600 dark:text-blue-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <category.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">{category.title}</h3>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed">{category.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-3xl mx-auto mb-20">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-8 text-center">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div 
              key={i} 
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm transition-all"
            >
              <button
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <span className="text-lg font-semibold text-zinc-900 dark:text-white pr-8">
                  {faq.question}
                </span>
                <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-zinc-50 dark:bg-zinc-800 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`}>
                  <ChevronDown className="w-5 h-5 text-zinc-500" />
                </div>
              </button>
              <div 
                className={`px-6 overflow-hidden transition-all duration-300 ease-in-out ${
                  openFaq === i ? 'max-h-48 pb-6 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Still Need Help CTA */}
      <div className="bg-zinc-50 dark:bg-zinc-900 rounded-3xl p-10 md:p-14 border border-zinc-200 dark:border-zinc-800 text-center flex flex-col items-center">
        <div className="w-16 h-16 bg-white dark:bg-zinc-800 rounded-full shadow-sm border border-zinc-200 dark:border-zinc-700 flex items-center justify-center mb-6">
          <MessageCircle className="w-8 h-8 text-zinc-700 dark:text-zinc-300" />
        </div>
        <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-4">Still need help?</h2>
        <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-xl mx-auto mb-8">
          Our support team is available 24/7 to assist you with any issues not covered in our help center.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <a 
            href="mailto:admin@videxnews.com" 
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            Contact Support (admin@videxnews.com)
            <ArrowRight className="w-5 h-5" />
          </a>
          <button 
            onClick={() => {
              if (onOpenCommunity) {
                onOpenCommunity();
              } else if (onNavigate) {
                onNavigate('community');
              }
            }}
            id="btn-ask-the-community"
            className="px-8 py-4 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-bold rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            title="Connect with Channel Community"
          >
            <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Ask the Community</span>
          </button>
        </div>
      </div>
    </div>
  );
};
