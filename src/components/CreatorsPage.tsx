import React from 'react';
import { Video, TrendingUp, DollarSign, Users, Award, ShieldCheck, PlayCircle, ArrowRight } from 'lucide-react';
import { BackButton } from './BackButton';

export const CreatorsPage: React.FC<{ onBack: () => void; onNavigate?: (sec: string) => void }> = ({ onBack, onNavigate }) => {
  const features = [
    {
      icon: DollarSign,
      title: 'Industry-Leading Revenue Share',
      desc: 'Keep up to 70% of your ad revenue. Plus, unlock channel memberships, super chats, and direct tipping to diversify your income.'
    },
    {
      icon: TrendingUp,
      title: 'Advanced Analytics',
      desc: 'Understand your audience better with real-time analytics, retention graphs, and demographic insights built right into your dashboard.'
    },
    {
      icon: Video,
      title: 'Next-Gen Video Quality',
      desc: 'Upload in stunning 4K HDR. Our ultra-fast processing and global CDN ensure your viewers get the best quality without buffering.'
    },
    {
      icon: ShieldCheck,
      title: 'Content ID & Protection',
      desc: 'Your intellectual property is safe with us. Our automated Content ID system protects your videos from unauthorized re-uploads.'
    },
    {
      icon: Users,
      title: 'Community Building Tools',
      desc: 'Engage with your fans through community posts, live streams, and dedicated subscriber-only Discord integrations.'
    },
    {
      icon: Award,
      title: 'Creator Milestone Awards',
      desc: 'We celebrate your success. Reach subscriber milestones and receive exclusive physical awards to display in your studio.'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 md:py-20 animate-in fade-in duration-300 w-full">
      <BackButton onClick={onBack} className="mb-8" />
      {/* Hero Section */}
      <div className="text-center mb-20">
        <div className="inline-flex items-center justify-center p-3 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-500 rounded-2xl mb-6">
          <PlayCircle className="w-10 h-10" />
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-zinc-900 dark:text-white mb-6 tracking-tight">
          Turn Your Passion into a Career
        </h1>
        <p className="text-lg md:text-xl text-zinc-500 dark:text-zinc-400 max-w-3xl mx-auto leading-relaxed">
          Videx News is designed for creators. Built by Geddada Associates, our platform provides the tools, monetization, and audience you need to thrive.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={() => onNavigate?.('Monetization Eligibility Rules')}
            className="w-full sm:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-95"
          >
            <span>Monetization Eligibility Rules</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          <button 
            onClick={() => onNavigate?.('Copyright School')}
            className="w-full sm:w-auto px-8 py-4 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-bold rounded-xl transition-colors border border-zinc-200 dark:border-zinc-700 cursor-pointer"
          >
            Copyright & Guidelines
          </button>
        </div>
      </div>

      {/* Video / Dashboard preview graphic */}
      <div className="mb-24 relative rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-4 md:p-8 shadow-2xl">
        <div className="aspect-[21/9] bg-zinc-200 dark:bg-zinc-950 rounded-xl border border-zinc-300 dark:border-zinc-800 flex flex-col relative overflow-hidden">
           {/* Mock Dashboard UI */}
           <div className="h-12 border-b border-zinc-300 dark:border-zinc-800 flex items-center px-4 gap-4 bg-zinc-100 dark:bg-zinc-900">
             <div className="flex gap-2">
               <div className="w-3 h-3 rounded-full bg-red-500"></div>
               <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
               <div className="w-3 h-3 rounded-full bg-green-500"></div>
             </div>
             <div className="h-4 w-32 bg-zinc-300 dark:bg-zinc-800 rounded mx-auto"></div>
           </div>
           <div className="flex-1 p-6 flex gap-6">
             <div className="w-1/4 flex flex-col gap-4">
               <div className="h-24 bg-zinc-300 dark:bg-zinc-800 rounded-lg"></div>
               <div className="h-24 bg-zinc-300 dark:bg-zinc-800 rounded-lg"></div>
             </div>
             <div className="flex-1 bg-zinc-300 dark:bg-zinc-800 rounded-lg flex items-center justify-center">
               <TrendingUp className="w-16 h-16 text-zinc-400 dark:text-zinc-600" />
             </div>
           </div>
           <div className="absolute inset-0 bg-gradient-to-t from-zinc-50/50 to-transparent dark:from-zinc-900/50 pointer-events-none"></div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="mb-20">
        <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-12 text-center">Everything You Need to Succeed</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <div key={i} className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-14 h-14 bg-zinc-50 dark:bg-zinc-800 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <feature.icon className="w-7 h-7 text-red-600 dark:text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3">{feature.title}</h3>
              <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Requirements Section */}
      <div className="bg-red-50 dark:bg-red-900/10 rounded-3xl p-10 md:p-16 border border-red-100 dark:border-red-900/20 text-center">
        <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-6">Partner Program Requirements</h2>
        <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto mb-10">
          We maintain a high standard of quality to ensure advertisers and viewers have the best experience. To apply for monetization, you must meet the following criteria:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">1,000</div>
            <div className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Subscribers</div>
          </div>
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">4,000</div>
            <div className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Valid Watch Hours</div>
          </div>
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">0</div>
            <div className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Active Guidelines Strikes</div>
          </div>
        </div>
      </div>
    </div>
  );
};
