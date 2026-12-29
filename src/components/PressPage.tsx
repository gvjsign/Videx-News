import React from 'react';
import { Newspaper, Download, ArrowRight, Image as ImageIcon, FileText, Building2 } from 'lucide-react';
import { BackButton } from './BackButton';

export const PressPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const pressReleases = [
    {
      date: 'August 15, 2026',
      title: 'Videx News Surpasses 50 Million Active Users Globally',
      category: 'Company Milestone',
    },
    {
      date: 'July 22, 2026',
      title: 'Geddada Associates Announces Next-Gen Video Streaming Architecture',
      category: 'Technology',
    },
    {
      date: 'June 10, 2026',
      title: 'Videx News Launches New Creator Fund to Support Independent Journalism',
      category: 'Community',
    },
    {
      date: 'May 05, 2026',
      title: 'Global Expansion: Videx News Now Available in 15 Additional Languages',
      category: 'Product Update',
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 md:py-20 animate-in fade-in duration-300 w-full">
      <BackButton onClick={onBack} className="mb-8" />
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 dark:text-white mb-6 tracking-tight">
          Press Room
        </h1>
        <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          Get the latest news, announcements, and media resources from Videx News and Geddada Associates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content: Press Releases */}
        <div className="lg:col-span-2 space-y-8">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <Newspaper className="w-6 h-6 text-red-600 dark:text-red-500" />
            Latest Press Releases
          </h2>
          
          <div className="space-y-6">
            {pressReleases.map((release, i) => (
              <div 
                key={i} 
                className="group p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200 dark:border-zinc-700/50 hover:border-red-500/50 dark:hover:border-red-500/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 text-sm mb-3">
                  <span className="text-red-600 dark:text-red-500 font-medium">{release.category}</span>
                  <span className="text-zinc-400 dark:text-zinc-500 hidden sm:inline">•</span>
                  <span className="text-zinc-500 dark:text-zinc-400">{release.date}</span>
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-4 group-hover:text-red-600 dark:group-hover:text-red-500 transition-colors">
                  {release.title}
                </h3>
                <div className="flex items-center text-sm font-semibold text-zinc-900 dark:text-white">
                  Read Article <ArrowRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </div>
              </div>
            ))}
          </div>
          
          <button className="w-full py-4 rounded-xl border-2 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
            Load More News
          </button>
        </div>

        {/* Sidebar: Media Assets & Contact */}
        <div className="lg:col-span-1 space-y-8">
          {/* Media Assets */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">Brand Assets</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              Download official Videx News logos, brand guidelines, and product screenshots for media use.
            </p>
            
            <div className="space-y-3">
              <button className="w-full flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-xl transition-colors group">
                <div className="flex items-center gap-3 text-zinc-900 dark:text-white font-medium">
                  <ImageIcon className="w-5 h-5 text-zinc-500 group-hover:text-red-500 transition-colors" />
                  Logo Pack (ZIP)
                </div>
                <Download className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white" />
              </button>
              
              <button className="w-full flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-xl transition-colors group">
                <div className="flex items-center gap-3 text-zinc-900 dark:text-white font-medium">
                  <FileText className="w-5 h-5 text-zinc-500 group-hover:text-red-500 transition-colors" />
                  Brand Guidelines
                </div>
                <Download className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white" />
              </button>

              <button className="w-full flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-xl transition-colors group">
                <div className="flex items-center gap-3 text-zinc-900 dark:text-white font-medium">
                  <Building2 className="w-5 h-5 text-zinc-500 group-hover:text-red-500 transition-colors" />
                  Executive Bios
                </div>
                <Download className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white" />
              </button>
            </div>
          </div>

          {/* Media Contact */}
          <div className="bg-red-50 dark:bg-red-900/10 rounded-2xl p-8 border border-red-100 dark:border-red-900/20">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-4">Media Inquiries</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
              If you are a member of the media and need to reach our PR team, please email us directly.
            </p>
            <a 
              href="mailto:admin@videxnews.com" 
              className="inline-flex items-center justify-center w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-colors"
            >
              admin@videxnews.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
