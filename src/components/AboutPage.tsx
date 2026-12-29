import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Globe, 
  ShieldCheck, 
  Zap, 
  Users, 
  Radio, 
  MapPin, 
  ChevronDown, 
  ChevronRight, 
  CheckCircle2, 
  Building2, 
  ExternalLink, 
  Newspaper, 
  Award, 
  Scale, 
  Compass, 
  Layers, 
  Clock, 
  Send, 
  FileText,
  Sparkles,
  Camera
} from 'lucide-react';

interface AboutPageProps {
  onBack: () => void;
  onNavigate?: (section: any) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onBack, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'charter' | 'network' | 'leadership' | 'standards' | 'faq'>('charter');
  const [selectedRegion, setSelectedRegion] = useState<'ap' | 'tg' | 'national' | 'global'>('ap');
  const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(0);
  const [isCopiedCitation, setIsCopiedCitation] = useState(false);

  const handleCopyCitation = () => {
    const citation = 'Videx News Network. (2026). Institutional & Editorial Overview. Geddada Associates Media Center. https://videxnews.org/about';
    try {
      navigator.clipboard.writeText(citation);
      setIsCopiedCitation(true);
      window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: '📋 Official newsroom citation copied!' }));
      setTimeout(() => setIsCopiedCitation(false), 2500);
    } catch {
      window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: '📋 Citation: Geddada Associates / Videx News (2026)' }));
    }
  };

  const regionalStats = {
    ap: {
      title: 'Andhra Pradesh District Network',
      districtsCount: '26 Districts',
      hubs: ['Tadepalligudem (HQ)', 'Visakhapatnam', 'Dr. B.R. Ambedkar Konaseema', 'Krishna', 'Guntur', 'Tirupati'],
      languages: 'Telugu & English',
      dailyBulletins: '120+ live updates daily',
      leadCorrespondent: 'Bureau Chief, Coastal Andhra Desk',
      description: 'Comprehensive grassroots coverage across Coastal Andhra, Rayalaseema, and Uttarandhra. Every mandal and municipality dispatches verified reports to the Tadepalligudem hub.',
    },
    tg: {
      title: 'Telangana State Bureaus',
      districtsCount: '33 Districts',
      hubs: ['Hyderabad Central', 'Warangal', 'Nizamabad', 'Khammam', 'Karimnagar'],
      languages: 'Telugu, Urdu & English',
      dailyBulletins: '95+ live updates daily',
      leadCorrespondent: 'Regional Director, Hyderabad Bureau',
      description: 'Urban municipal governance, tech corridor industrial reports, and rural agrarian journalism spanning all 33 Telangana districts.',
    },
    national: {
      title: 'National India Desks',
      districtsCount: '780+ Districts Nationwide',
      hubs: ['New Delhi National Desk', 'Mumbai Financial Bureau', 'Bengaluru Technology Desk', 'Kolkata Eastern Hub'],
      languages: 'Hindi, English, Bengali, Tamil, Kannada, Marathi',
      dailyBulletins: '450+ dispatches daily',
      leadCorrespondent: 'National Editorial Board',
      description: 'Pan-Indian federated journalism tracking Parliament proceedings, Supreme Court jurisprudence, national economic policy, and inter-state developments.',
    },
    global: {
      title: 'International News Desks',
      districtsCount: '190+ Countries Monitored',
      hubs: ['Washington D.C.', 'London Bureau', 'Singapore Asia-Pacific', 'Dubai Middle East Desk'],
      languages: 'Global Multilingual Desks',
      dailyBulletins: '24/7 continuous wire service',
      leadCorrespondent: 'Chief Foreign Affairs Correspondent',
      description: 'Global geopolitical analysis, international trade agreements, humanitarian crises, climate reports, and diaspora news connected directly to local readers.',
    },
  };

  const editorialValues = [
    {
      title: 'Hyper-Local Truth & Grassroots Focus',
      description: 'We believe that democracy thrives when local communities possess verified information about their own schools, municipal budgets, and civic infrastructure.',
      metric: '780+ Dedicated district hubs',
      icon: MapPin,
    },
    {
      title: 'Dual-Source Verification & Fact Checking',
      description: 'Zero tolerance for misinformation. Every breaking dispatch undergoes mandatory provenance checks, timestamp verification, and on-ground confirmation.',
      metric: '100% Verified stories',
      icon: ShieldCheck,
    },
    {
      title: 'Independent Editorial Integrity',
      description: 'Founded by Geddada Associates with an unyielding firewall between commercial sponsorships and investigative newsroom reporting.',
      metric: 'Sovereign editorial board',
      icon: Scale,
    },
    {
      title: 'Citizen Journalism Accreditation',
      description: 'Equipping vetted community reporters and local residents with mobile broadcasting tools, verified credentials, and legal defense backing.',
      metric: '12,000+ Accredited citizen reporters',
      icon: Users,
    },
    {
      title: 'Rapid Emergency & Weather Alerting',
      description: 'Automated high-velocity dispatches for cyclone warnings, flood evacuations, civic emergencies, and public safety notices with sub-second distribution.',
      metric: '< 2 min Emergency alert latency',
      icon: Zap,
    },
    {
      title: 'Digital Durability & Open Accessibility',
      description: 'Engineered as an offline-capable progressive web application with automatic cloud synchronization, low-bandwidth audio mode, and free access for all.',
      metric: 'Zero paywalls on public safety',
      icon: Radio,
    },
  ];

  const leadershipTeam = [
    {
      name: 'Vijaykumar Geddada',
      role: 'Founder & Chief Executive Architect',
      organization: 'Geddada Associates',
      focus: 'System Architecture, Public Interest Media & Strategic Governance',
      bio: 'Visionary engineer and media architect who founded Videx News under Geddada Associates to eliminate news deserts and give every district a sovereign digital voice.',
    },
    {
      name: 'Editorial Standards Board',
      role: 'Governance & Fact Verification Directorate',
      organization: 'Videx Newsroom Council',
      focus: 'Ethical Guidelines, Retraction Standards & Source Protection',
      bio: 'Independent panel composed of veteran broadcast journalists, legal scholars, and investigative editors ensuring zero-compromise adherence to the Press Council code.',
    },
    {
      name: 'District Bureau Chiefs',
      role: 'Regional Correspondents Consortium',
      organization: 'Grassroots Operations',
      focus: 'Mandal-level Investigative Reporting & Field Dispatch Operations',
      bio: 'Decentralized network of 780+ district coordinators validating ground leads, conducting live video broadcasts, and mentoring aspiring community journalists.',
    },
  ];

  const faqs = [
    {
      q: 'How does Videx News verify citizen journalism and reader submissions?',
      a: 'Every community report passes through our three-tier verification protocol: first, metadata provenance inspection (EXIF data, geolocation tags, and recording timestamp); second, cross-referencing with municipal records or eyewitness statements; and third, sign-off by the accredited regional district bureau chief prior to publication.',
    },
    {
      q: 'What is Geddada Associates\' relationship to Videx News?',
      a: 'Geddada Associates is the founding technology and infrastructure parent firm that engineered Videx News. Geddada Associates provides technological backing, cloud infrastructure, and capital endowment while maintaining strict statutory separation from day-to-day editorial decisions.',
    },
    {
      q: 'How does the district-level channel architecture work?',
      a: 'Unlike traditional monolithic news networks, Videx is architected around district-level sovereign hubs (e.g., Tadepalligudem, Visakhapatnam, Hyderabad, Agra). Local residents can join their home district channel to view municipal bulletins, local weather alerts, real estate updates, and neighborhood council news.',
    },
    {
      q: 'Is access to Videx News completely free?',
      a: 'Yes. All breaking bulletins, live streaming video broadcasts, emergency weather warnings, and investigative journalism are freely accessible without subscription paywalls. Videx is supported by transparent, ethical community sponsorships and vetted local classifieds.',
    },
    {
      q: 'How does background synchronization and offline reading work?',
      a: 'Videx utilizes Progressive Web App (PWA) service workers and cloud database synchronization. Articles saved to your "Read Later" playlist are stored locally in your browser cache and seamlessly synced with your cloud account across devices whenever an internet connection is available.',
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-150">
      {/* Top Breadcrumb & Navigation Strip */}
      <div className="border-b border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/60 dark:bg-zinc-900/40 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Feed</span>
            </button>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Institutional Overview</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyCitation}
              className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              title="Copy official institutional citation"
            >
              {isCopiedCitation ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">Citation Copied</span>
                </>
              ) : (
                <>
                  <FileText className="w-3.5 h-3.5" />
                  <span>Copy Citation</span>
                </>
              )}
            </button>

            {onNavigate && (
              <button
                onClick={() => onNavigate('contact')}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:opacity-90 transition-opacity cursor-pointer"
              >
                <span>Contact Newsroom</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-16 space-y-16">
        {/* Masthead Header */}
        <header className="space-y-4 max-w-4xl">
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-medium tracking-wide">
            <span>Est. 2026</span>
            <span aria-hidden="true">·</span>
            <span>Geddada Associates</span>
            <span aria-hidden="true">·</span>
            <span>780+ District Desks</span>
            <span aria-hidden="true">·</span>
            <span>Global Broadcast Network</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-zinc-900 dark:text-white leading-[1.1] [text-wrap:balance]">
            Democratizing Journalism from District Desks to Global Screens
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-3xl pt-2">
            Videx News was founded by <strong className="font-semibold text-zinc-900 dark:text-white">Geddada Associates</strong> with 
            a clear mandate: eliminate geographic news deserts, equip independent district correspondents with state-of-the-art broadcast technology, 
            and deliver verified, real-time reporting that citizens can trust.
          </p>
        </header>

        {/* Hero Cinematic Studio Presentation */}
        <section className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900 aspect-16/9 sm:aspect-21/9 shadow-lg">
            <img
              src="/src/assets/images/newsroom_broadcast_center_1794015466821.jpg"
              alt="Videx Central Newsroom and Broadcast Studio"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
              <div>
                <p className="text-xs uppercase tracking-widest text-zinc-300 font-mono mb-1">Live Operations Facility</p>
                <h2 className="text-lg sm:text-2xl font-bold">Videx Central Newsroom & Broadcast Center</h2>
                <p className="text-xs sm:text-sm text-zinc-300 max-w-xl">
                  Coordinating real-time district feeds, multi-language video transcripts, breaking alerts, and satellite uplinks 24 hours a day.
                </p>
              </div>

              {onNavigate && (
                <button
                  onClick={() => onNavigate('Channels')}
                  className="self-start sm:self-auto px-4 py-2 bg-white text-zinc-900 text-xs font-bold rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer shrink-0"
                >
                  Explore 780+ Channels
                </button>
              )}
            </div>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 italic">
            Fig 1. Central Newsroom & District Dispatch Coordination Desk, Geddada Associates Media Center (Hyderabad & Tadepalligudem Hubs).
          </p>
        </section>

        {/* Operational Statistics Ribbon */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
          <div>
            <div className="text-2xl sm:text-4xl font-bold text-zinc-900 dark:text-white font-mono tabular-nums">780+</div>
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1">Verified District Bureaus</div>
            <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">Across 36 States & Union Territories</div>
          </div>
          <div>
            <div className="text-2xl sm:text-4xl font-bold text-red-600 dark:text-red-500 font-mono tabular-nums">50M+</div>
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1">Monthly Readers & Viewers</div>
            <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">Engaged across desktop & mobile</div>
          </div>
          <div>
            <div className="text-2xl sm:text-4xl font-bold text-zinc-900 dark:text-white font-mono tabular-nums">100%</div>
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1">Provenance-Checked Stories</div>
            <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">Dual-source editorial validation</div>
          </div>
          <div>
            <div className="text-2xl sm:text-4xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">&lt; 2 min</div>
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1">Breaking Dispatch Latency</div>
            <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">Instant emergency ticker delivery</div>
          </div>
        </section>

        {/* Interactive Curatorial Navigation Tabs */}
        <section className="space-y-8">
          <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto scrollbar-none pb-2">
            {[
              { id: 'charter', label: '01. Editorial Charter' },
              { id: 'network', label: '02. Regional Network' },
              { id: 'leadership', label: '03. Leadership & Governance' },
              { id: 'standards', label: '04. Technology & Provenance' },
              { id: 'faq', label: '05. Institutional FAQ' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap rounded-lg transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: EDITORIAL CHARTER */}
          {activeTab === 'charter' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="max-w-3xl space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Our Core Editorial Pillars</h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Every bulletin, investigative report, and community submission published across Videx News is bound by six non-negotiable principles.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {editorialValues.map((val, idx) => (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl bg-zinc-50/80 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-zinc-200/80 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-white">
                        <val.icon className="w-5 h-5 text-red-600 dark:text-red-500" />
                      </div>
                      <h3 className="text-base font-bold text-zinc-900 dark:text-white">{val.title}</h3>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {val.description}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-zinc-200/60 dark:border-zinc-800/80 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {val.metric}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: REGIONAL NETWORK EXPLORER */}
          {activeTab === 'network' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="max-w-3xl space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">The District Architecture</h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Videx operates as a federated broadcast system. Instead of centralized top-down commentary, every district bureau produces dedicated local programming while contributing to the global wire.
                </p>
              </div>

              {/* Region Selector */}
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'ap', label: 'Andhra Pradesh Desks' },
                  { id: 'tg', label: 'Telangana Desks' },
                  { id: 'national', label: 'National Indian Desks' },
                  { id: 'global', label: 'Global Foreign Desks' },
                ].map((reg) => (
                  <button
                    key={reg.id}
                    onClick={() => setSelectedRegion(reg.id as any)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all cursor-pointer ${
                      selectedRegion === reg.id
                        ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400'
                        : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {reg.label}
                  </button>
                ))}
              </div>

              {/* Selected Region Detailed Card */}
              <div className="p-6 sm:p-8 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-wider text-zinc-500">Active Bureau Coverage</span>
                    <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white mt-1">
                      {regionalStats[selectedRegion].title}
                    </h3>
                  </div>
                  <div className="text-right sm:text-right">
                    <div className="text-lg font-bold text-red-600 dark:text-red-500 font-mono">
                      {regionalStats[selectedRegion].districtsCount}
                    </div>
                    <div className="text-xs text-zinc-500">{regionalStats[selectedRegion].dailyBulletins}</div>
                  </div>
                </div>

                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {regionalStats[selectedRegion].description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
                    <span className="text-xs text-zinc-400 font-medium">Primary Hubs & Bureaus</span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {regionalStats[selectedRegion].hubs.map((hub, hIdx) => (
                        <span key={hIdx} className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                          {hub}{hIdx < regionalStats[selectedRegion].hubs.length - 1 ? ' · ' : ''}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
                    <span className="text-xs text-zinc-400 font-medium">Broadcast Languages & Leadership</span>
                    <div className="text-xs font-medium text-zinc-800 dark:text-zinc-200 mt-2">
                      Languages: {regionalStats[selectedRegion].languages}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Head: {regionalStats[selectedRegion].leadCorrespondent}
                    </div>
                  </div>
                </div>

                {onNavigate && (
                  <div className="pt-2">
                    <button
                      onClick={() => onNavigate('Channels')}
                      className="inline-flex items-center gap-2 text-xs font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                    >
                      <span>Tune into {regionalStats[selectedRegion].title} live stream</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: LEADERSHIP & GOVERNANCE */}
          {activeTab === 'leadership' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="max-w-3xl space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Leadership & Governance</h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Guided by public-interest technologists and senior editorial stewards committed to preserving authentic, uncensored local voices.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {leadershipTeam.map((leader, lIdx) => (
                  <div
                    key={lIdx}
                    className="p-6 rounded-2xl bg-zinc-50/80 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 space-y-4"
                  >
                    <div>
                      <div className="text-xs font-mono uppercase text-zinc-400 tracking-wider">{leader.organization}</div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white mt-1">{leader.name}</h3>
                      <div className="text-xs font-semibold text-red-600 dark:text-red-400 mt-0.5">{leader.role}</div>
                    </div>

                    <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                      Scope: {leader.focus}
                    </div>

                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed border-t border-zinc-200/80 dark:border-zinc-800 pt-3">
                      {leader.bio}
                    </p>
                  </div>
                ))}
              </div>

              {/* Editorial Independence Charter Box */}
              <div className="p-6 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-900/90 border border-zinc-800 space-y-3">
                <div className="flex items-center gap-2 text-red-400 text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Statutory Editorial Independence Guarantee</span>
                </div>
                <h4 className="text-base font-bold">Uncompromising Separation of Church and State</h4>
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-4xl">
                  Videx News upholds an impenetrable firewall between business sponsors, advertisers, and the editorial newsroom. 
                  No commercial partner, investor, or municipal entity exerts editorial control, story veto power, or preferential headline placement over our news desk. 
                  All advertising content is explicitly labeled and separated from investigative reporting.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: TECHNOLOGY & PROVENANCE */}
          {activeTab === 'standards' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="max-w-3xl space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Technology Pipeline & Verification Rigor</h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  How modern cloud infrastructure, AI-assisted transcription, and offline sync power resilient, lightning-fast news distribution.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-white">
                    <Radio className="w-5 h-5 text-red-600 dark:text-red-500" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">Low-Bandwidth Mobile Video Delivery</h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Custom HLS adaptive video streams and WebP optimized thumbnails enable seamless news viewing even in rural mandals with unstable 2G/3G connectivity.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-white">
                    <Sparkles className="w-5 h-5 text-red-600 dark:text-red-500" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">AI-Powered Multi-Language Transcripts</h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Speeches and regional video dispatches are automatically transcribed and translated with human oversight, ensuring speech-impaired access and cross-language comprehension.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-white">
                    <Layers className="w-5 h-5 text-red-600 dark:text-red-500" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">Cross-Device Cloud Synchronization</h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Built on Google Cloud Firestore with real-time listeners. Saved reading lists, viewing history, and notification preferences sync seamlessly between desktop and mobile devices.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-white">
                    <ShieldCheck className="w-5 h-5 text-red-600 dark:text-red-500" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">Cryptographic Source Protection</h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Whistleblower and citizen journalism portals strip location metadata prior to public archiving, safeguarding community informants against retaliatory harassment.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: INSTITUTIONAL FAQ */}
          {activeTab === 'faq' && (
            <div className="space-y-6 animate-in fade-in duration-200 max-w-4xl">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Frequently Asked Questions</h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Detailed transparency regarding our operations, verification policies, and public mission.
                </p>
              </div>

              <div className="space-y-3">
                {faqs.map((faq, fIdx) => (
                  <div
                    key={fIdx}
                    className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden transition-colors"
                  >
                    <button
                      onClick={() => setExpandedFaqIndex(expandedFaqIndex === fIdx ? null : fIdx)}
                      className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 bg-zinc-50/60 dark:bg-zinc-900/40 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-white">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-zinc-500 transition-transform duration-200 ${
                          expandedFaqIndex === fIdx ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {expandedFaqIndex === fIdx && (
                      <div className="p-4 sm:p-5 pt-0 bg-zinc-50/60 dark:bg-zinc-900/40 border-t border-zinc-200/60 dark:border-zinc-800/60">
                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed pt-3">
                          {faq.a}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Field Photojournalism Spotlight (Two-Column Asymmetric Section) */}
        <section className="p-8 sm:p-12 rounded-3xl bg-zinc-100/70 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
          <div className="w-full lg:w-1/2 aspect-4/3 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900 shadow-md">
            <img
              src="/src/assets/images/field_journalism_crew_1794015467291.jpg"
              alt="Videx Field Photojournalist on Location"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="w-full lg:w-1/2 space-y-4">
            <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 font-semibold uppercase tracking-wider">
              <Camera className="w-4 h-4" />
              <span>Ground Truth Matters</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              From the Streets to the Studio: Empowering Field Correspondents
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              When natural calamities, civic elections, or rural infrastructure crises unfold, real truth is not found in air-conditioned television debates. It is uncovered on muddy rural roads, bustling village panchayats, and crowded city squares.
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Videx provides mobile video broadcasting rigs, satellite upload priority, and full legal defense indemnity to accredited field correspondents, ensuring fearless reporting without censorship.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              {onNavigate && (
                <button
                  onClick={() => onNavigate('citizen-journalism')}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  Join Citizen Journalism Bureau
                </button>
              )}
              {onNavigate && (
                <button
                  onClick={() => onNavigate('Fact Check')}
                  className="px-4 py-2 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  View Fact Check Desk
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Action Callout / Newsroom Routing Strip */}
        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8 text-center space-y-4 bg-zinc-50 dark:bg-zinc-900/30">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
            Have a Story Lead or Public Grievance?
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Our newsroom investigative desk operates 24/7. Whether you represent a municipal council, community collective, or private citizen, our editors are ready to investigate.
          </p>

          <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
            {onNavigate && (
              <button
                onClick={() => onNavigate('contact')}
                className="px-5 py-2.5 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:opacity-90 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-sm active:scale-95"
              >
                Contact Investigative Desk
              </button>
            )}
            {onNavigate && (
              <button
                onClick={() => onNavigate('Press')}
                className="px-5 py-2.5 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700/60 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Press & Media Kit
              </button>
            )}
            {onNavigate && (
              <button
                onClick={() => onNavigate('Terms')}
                className="px-5 py-2.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Terms of Service
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
