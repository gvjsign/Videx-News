import React, { useState } from 'react';
import { 
  PlaySquare, Cpu, Globe2, ShieldCheck, Zap, Network, ArrowRight, Video, 
  Users, Activity, Server, Clock, Wallet, TrendingUp, Radio, Tv, CheckCircle2, 
  Sparkles, Smartphone, Share2, Flame, Layers, Lock, HelpCircle, ChevronDown, 
  ChevronUp, Play, Sliders, Database, Eye, ShieldAlert, Award, FileText
} from 'lucide-react';
import { BackButton } from './BackButton';

export const HowVidexWorksPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'viewers' | 'creators'>('pipeline');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const pipelineStages = [
    {
      step: '01',
      title: 'Ground Gathering & District Reporting',
      tag: 'Capture & Ingestion',
      desc: 'Field journalists and citizen reporters capture high-definition bulletins directly from towns and mandals across Andhra Pradesh and Telangana. Content is geotagged with verified GPS coordinates and instant metadata tags.',
      image: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=400&auto=format&fit=crop&q=80',
      icon: Radio,
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-50 dark:bg-red-950/40',
      borderColor: 'border-red-200 dark:border-red-900/50',
      highlights: [
        'Mobile field upload via Videx Studio App',
        'Mandatory district & mandal geotagging',
        'Live breaking news dispatch with priority flag',
        'Press credential verification & authenticity checks'
      ]
    },
    {
      step: '02',
      title: 'Adaptive Cloud Transcoding & AI Subtitles',
      tag: 'Real-time Processing',
      desc: 'Uploaded media is ingested into our ultra-low latency cloud pipeline. Videos are instantly transcoded into 1080p, 720p, 480p, and 360p multi-bitrate streams with synchronized auto-generated Telugu and English closed captions.',
      image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&auto=format&fit=crop&q=80',
      icon: Cpu,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-950/40',
      borderColor: 'border-blue-200 dark:border-blue-900/50',
      highlights: [
        'HLS adaptive bitrate encoding for zero buffering',
        'Automated speech-to-text AI captions in Telugu & English',
        'Audio loudness normalization for crystal-clear sound',
        'Smart thumbnail extraction and preview sprite generation'
      ]
    },
    {
      step: '03',
      title: 'Neural Recommendation & District Routing',
      tag: 'Smart Feed Engine',
      desc: 'Our semantic AI scoring engine indexes the topic, urgency, and geographic relevance of every bulletin. News is routed directly to viewers based on their district preferences, language choices, and engagement history.',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80',
      icon: Sparkles,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-950/40',
      borderColor: 'border-purple-200 dark:border-purple-900/50',
      highlights: [
        'Hyperlocal district preference prioritization',
        'Real-time viral velocity & breaking news detection',
        'Anti-clickbait and retention-weighted ranking score',
        'Personalized "Up Next" and district channel feeds'
      ]
    },
    {
      step: '04',
      title: 'Live Radar, Breaking Ticker & Audio Bulletins',
      tag: 'Broadcast Distribution',
      desc: 'Emergency state updates trigger sub-second breaking news tickers across the top of all user screens. Live broadcast streams run in parallel with ambient news audio players and interactive Live Radar map feeds.',
      image: 'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?w=400&auto=format&fit=crop&q=80',
      icon: Tv,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-950/40',
      borderColor: 'border-amber-200 dark:border-amber-900/50',
      highlights: [
        'Sub-second real-time emergency ticker alerts',
        'Picture-in-picture floating video playback',
        'Interactive district live stream radar map',
        'Continuous ambient audio news stream support'
      ]
    },
    {
      step: '05',
      title: 'Community Interaction & Multi-Screen Experience',
      tag: 'Viewer Engagement',
      desc: 'Audiences engage through real-time live chat during breaking broadcasts, time-stamped video comments, and social clip sharing. Users can download offline bulletins for reading or viewing on rural journeys.',
      image: 'https://images.unsplash.com/photo-1516251193007-45ef944ab0c6?w=400&auto=format&fit=crop&q=80',
      icon: Users,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/40',
      borderColor: 'border-emerald-200 dark:border-emerald-900/50',
      highlights: [
        'Real-time live chat with anti-spam moderation',
        'Interactive timestamps with chapter breakdown',
        'One-click WhatsApp & Telegram broadcast sharing',
        'Encrypted offline video download cache'
      ]
    },
    {
      step: '06',
      title: 'Creator Studio & Transparent Monetization',
      tag: 'Creator Economics',
      desc: 'Channel owners and district reporters access real-time analytics on view counts, subscriber growth, and estimated revenue. Ad revenues, memberships, and Super Chats are pooled and settled directly to creator bank accounts.',
      image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=400&auto=format&fit=crop&q=80',
      icon: Wallet,
      color: 'text-indigo-600 dark:text-indigo-400',
      bgColor: 'bg-indigo-50 dark:bg-indigo-950/40',
      borderColor: 'border-indigo-200 dark:border-indigo-900/50',
      highlights: [
        '55% revenue share for verified partner channels',
        'Integrated Ads Manager with district audience targeting',
        'Live Super Chats & paid channel memberships',
        'Direct bank payout settlement with zero hidden fees'
      ]
    }
  ];

  const viewerFeatures = [
    {
      title: 'Instant Hyperlocal News',
      desc: 'Pick your home district (e.g. West Godavari, Krishna, Guntur) to receive tailored bulletins immediately upon launch.',
      icon: Globe2,
      image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=240&auto=format&fit=crop&q=80'
    },
    {
      title: 'Adaptive Video Player',
      desc: 'Watch seamlessly in 1080p Full HD with auto-switching to lightweight 360p on spotty mobile network coverage.',
      icon: PlaySquare,
      image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=240&auto=format&fit=crop&q=80'
    },
    {
      title: 'Bilingual AI Captions',
      desc: 'Toggle real-time Telugu and English subtitles with customizable font sizes and high-contrast accessibility.',
      icon: FileText,
      image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=240&auto=format&fit=crop&q=80'
    },
    {
      title: 'Offline Download Cache',
      desc: 'Save critical morning news bulletins directly to browser storage for offline playback anytime without data.',
      icon: Database,
      image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=240&auto=format&fit=crop&q=80'
    }
  ];

  const creatorFeatures = [
    {
      title: 'Dedicated Videx Studio',
      desc: 'Upload multi-angle news footage, manage district channel branding, and schedule breaking broadcasts in seconds.',
      icon: Video,
      image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=240&auto=format&fit=crop&q=80'
    },
    {
      title: 'Audience & Payout Analytics',
      desc: 'Real-time charts displaying concurrent live viewers, video retention graphs, CPM rates, and total earnings.',
      icon: TrendingUp,
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=240&auto=format&fit=crop&q=80'
    },
    {
      title: 'Ads Manager & Campaigns',
      desc: 'Run targeted local video ads, sponsor news segments, and monitor live budget performance with precision metrics.',
      icon: Flame,
      image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=240&auto=format&fit=crop&q=80'
    },
    {
      title: 'Channel Badges & Verification',
      desc: 'Earn official District Lead and Verified Journalist badges for high editorial compliance and audience trust.',
      icon: Award,
      image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=240&auto=format&fit=crop&q=80'
    }
  ];

  const faqs = [
    {
      q: 'How does Videx News verify breaking news and avoid fake information?',
      a: 'Videx utilizes a two-tier verification process: automated AI duplicate detection that checks incoming news against official press releases and accredited news agencies, followed by swift review from certified District Chief Editors before wide broadcasting.'
    },
    {
      q: 'How does the video playback handle slow or fluctuating mobile networks?',
      a: 'Our video player utilizes HTTP Live Streaming (HLS) with adaptive bitrate switching. If your network signal drops, the player seamlessly transitions from 1080p to 720p or 480p without pausing or buffering the video audio.'
    },
    {
      q: 'How do channel creators and district reporters earn money on Videx?',
      a: 'Creators receive a transparent 55% share of programmatic video advertisements served on their bulletins. They can also earn through audience Super Chats during live coverage, monthly channel memberships, and direct local business sponsorships via the Videx Ads Manager.'
    },
    {
      q: 'Can I download news videos and watch them without an internet connection?',
      a: 'Yes. Every video card and watch page features a "Download" button that caches encrypted video chunks directly in your browser or Android app storage, allowing smooth offline viewing during flights, commutes, or remote travel.'
    },
    {
      q: 'What makes Videx News different from traditional social video platforms?',
      a: 'Videx is purpose-built for localized journalism. It organizes content by districts, mandals, and urgent topic categories with sub-second emergency ticker alerts, verified reporter identities, and zero algorithmic rage-bait.'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 animate-in fade-in duration-300 w-full space-y-12">
      <BackButton onClick={onBack} className="mb-2" />

      {/* Hero Header Section */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-xs font-black uppercase tracking-wider border border-red-200 dark:border-red-900/50">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          <span>Videx News Architecture & Workflow</span>
        </div>
        
        <h1 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight leading-tight">
          How Videx News Works in Detail
        </h1>
        
        <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
          From ground-level district reporting to instant cloud transcoding, neural AI recommendation, live tickers, and transparent creator earnings — explore the full pipeline.
        </p>

        {/* Global Pipeline Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
          {[
            { label: 'Global Edge Nodes', value: '150+', icon: Server, color: 'text-blue-600 dark:text-blue-400' },
            { label: 'Streaming Latency', value: '<50ms', icon: Activity, color: 'text-emerald-600 dark:text-emerald-400' },
            { label: 'District Coverage', value: '100% AP & TS', icon: Globe2, color: 'text-purple-600 dark:text-purple-400' },
            { label: 'Cloud Processing', value: 'Real-time AI', icon: Clock, color: 'text-amber-600 dark:text-amber-400' }
          ].map((stat, i) => (
            <div key={i} className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl flex flex-col items-center text-center shadow-2xs">
              <stat.icon className={`w-5 h-5 ${stat.color} mb-1.5`} />
              <div className="text-xl font-black text-zinc-900 dark:text-white">{stat.value}</div>
              <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Tabs for Views */}
      <div className="flex justify-center border-b border-zinc-200 dark:border-zinc-800 pb-1">
        <div className="inline-flex p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-2xl border border-zinc-200/80 dark:border-zinc-700/60">
          <button
            type="button"
            onClick={() => setActiveTab('pipeline')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'pipeline'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4 text-red-600" />
            <span>6-Stage Broadcast Pipeline</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('viewers')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'viewers'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Eye className="w-4 h-4 text-blue-600" />
            <span>Viewer Experience</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('creators')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'creators'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Wallet className="w-4 h-4 text-emerald-600" />
            <span>Creator & Reporter Journey</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: 6-STAGE BROADCAST PIPELINE WITH SMALL IMAGES */}
      {activeTab === 'pipeline' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="text-center space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
              The Complete End-to-End News Pipeline
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Each stage is engineered for high throughput, sub-second latency, and verified editorial integrity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {pipelineStages.map((stage) => {
              const Icon = stage.icon;
              return (
                <div
                  key={stage.step}
                  className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    {/* Top Tag & Stage Number */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-xl ${stage.bgColor} ${stage.color} flex items-center justify-center font-mono font-black text-xs border ${stage.borderColor}`}>
                          {stage.step}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                          {stage.tag}
                        </span>
                      </div>
                      <Icon className={`w-5 h-5 ${stage.color}`} />
                    </div>

                    {/* Small Image + Title Header */}
                    <div className="flex items-start gap-3.5 pt-1">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-700 shadow-2xs">
                        <img
                          src={stage.image}
                          alt={stage.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>
                      <div className="space-y-1 flex-1 min-w-0">
                        <h3 className="font-black text-base sm:text-lg text-zinc-900 dark:text-white tracking-tight leading-snug">
                          {stage.title}
                        </h3>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                          {stage.desc}
                        </p>
                      </div>
                    </div>

                    {/* Technical Highlights list */}
                    <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 space-y-1.5">
                      {stage.highlights.map((highlight, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{highlight}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: VIEWER EXPERIENCE WITH SMALL IMAGES */}
      {activeTab === 'viewers' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="text-center space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
              Designed for Seamless News Consumption
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              High-speed playback, localized reporting, and smart offline storage for everyday citizens.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {viewerFeatures.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="p-4 sm:p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl flex items-center gap-4 shadow-2xs hover:shadow-md transition-shadow"
                >
                  <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-700 shadow-2xs">
                    <img
                      src={feat.image}
                      alt={feat.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <h4 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-white">
                        {feat.title}
                      </h4>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Flow Demonstration */}
          <div className="p-6 bg-gradient-to-r from-blue-50/60 via-indigo-50/40 to-blue-50/60 dark:from-blue-950/20 dark:via-zinc-900 dark:to-indigo-950/20 rounded-3xl border border-blue-200/70 dark:border-blue-900/50 space-y-4">
            <h3 className="font-black text-base text-blue-950 dark:text-blue-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              How Viewers Receive Breaking News in Under 5 Seconds
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-blue-200/50 dark:border-blue-900/40 space-y-1">
                <span className="font-bold text-blue-600 block">1. Notification & Ticker</span>
                <p className="text-zinc-600 dark:text-zinc-400">Emergency red ticker pulses with instant audio alert across active devices.</p>
              </div>
              <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-blue-200/50 dark:border-blue-900/40 space-y-1">
                <span className="font-bold text-blue-600 block">2. Single-Tap Playback</span>
                <p className="text-zinc-600 dark:text-zinc-400">Tapping opens live stream in Picture-in-Picture mode without interrupting navigation.</p>
              </div>
              <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-blue-200/50 dark:border-blue-900/40 space-y-1">
                <span className="font-bold text-blue-600 block">3. District Social Share</span>
                <p className="text-zinc-600 dark:text-zinc-400">Share verifiable headline clip directly to WhatsApp groups and Telegram channels.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: CREATOR & REPORTER JOURNEY WITH SMALL IMAGES */}
      {activeTab === 'creators' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="text-center space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
              Empowering Independent Journalists & Channel Leads
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Complete monetization infrastructure, instant audience analytics, and verified reporting credentials.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {creatorFeatures.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="p-4 sm:p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl flex items-center gap-4 shadow-2xs hover:shadow-md transition-shadow"
                >
                  <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-700 shadow-2xs">
                    <img
                      src={feat.image}
                      alt={feat.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <h4 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-white">
                        {feat.title}
                      </h4>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Revenue Model Breakdown */}
          <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl space-y-4 shadow-2xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="font-bold text-base text-zinc-900 dark:text-white flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-emerald-600" />
                  Creator Economics & Transparent 55/45 Revenue Split
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Distributions are calculated daily based on validated view hours, viewer retention, and engagement quality.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                Weekly Bank Payouts
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200/70 dark:border-zinc-700/60 text-xs space-y-1">
                <span className="font-bold text-zinc-900 dark:text-white block">1. Video In-Stream Ads</span>
                <p className="text-zinc-500 dark:text-zinc-400">Pre-roll and mid-roll local sponsor clips targeted by district and category.</p>
              </div>
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200/70 dark:border-zinc-700/60 text-xs space-y-1">
                <span className="font-bold text-zinc-900 dark:text-white block">2. Live Super Chats & Tips</span>
                <p className="text-zinc-500 dark:text-zinc-400">Direct viewer contributions highlighted with custom badges in breaking live streams.</p>
              </div>
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200/70 dark:border-zinc-700/60 text-xs space-y-1">
                <span className="font-bold text-zinc-900 dark:text-white block">3. Channel Memberships</span>
                <p className="text-zinc-500 dark:text-zinc-400">Recurring subscriber supporter badges, early bulletin access, and member-only broadcasts.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRUST & SAFETY SECTION */}
      <div className="p-6 sm:p-8 bg-zinc-900 text-white dark:bg-zinc-950 rounded-3xl border border-zinc-800 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-red-600/20 text-red-400 flex items-center justify-center border border-red-500/30 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">Trust, Safety & Editorial Integrity</h3>
            <p className="text-xs text-zinc-400">Maintaining high standards of journalistic ethics across our digital broadcast network.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="p-3.5 bg-zinc-800/60 rounded-2xl border border-zinc-700/60 space-y-1">
            <span className="font-bold text-white block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Geotagged Proof
            </span>
            <p className="text-zinc-400">Field reporters upload tamper-proof GPS-tagged video evidence verified against local weather and landmark satellite maps.</p>
          </div>

          <div className="p-3.5 bg-zinc-800/60 rounded-2xl border border-zinc-700/60 space-y-1">
            <span className="font-bold text-white block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Anti-Deepfake AI
            </span>
            <p className="text-zinc-400">Automated frame-by-frame artifact scanning catches AI manipulated audio and synthetic speech impersonations.</p>
          </div>

          <div className="p-3.5 bg-zinc-800/60 rounded-2xl border border-zinc-700/60 space-y-1">
            <span className="font-bold text-white block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Copyright Protection
            </span>
            <p className="text-zinc-400">Automated audio fingerprint matching prevents uncredited rebroadcasts and ensures original creator attribution.</p>
          </div>
        </div>
      </div>

      {/* INTERACTIVE FREQUENTLY ASKED QUESTIONS */}
      <div className="space-y-4">
        <div className="text-center space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            Answers to common questions about Videx streaming, journalism standards, and channel partnerships.
          </p>
        </div>

        <div className="space-y-2.5 max-w-3xl mx-auto">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-2xs transition-all"
            >
              <button
                type="button"
                onClick={() => toggleFaq(idx)}
                className="w-full flex items-center justify-between text-left gap-3 font-bold text-sm text-zinc-900 dark:text-white cursor-pointer"
              >
                <span>{faq.q}</span>
                {openFaqIndex === idx ? (
                  <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                )}
              </button>
              {openFaqIndex === idx && (
                <p className="mt-2.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed animate-in fade-in duration-150">
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
