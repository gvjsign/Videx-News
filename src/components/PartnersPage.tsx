import React, { useState, useMemo } from 'react';
import {
  Handshake,
  Building2,
  Tv,
  Globe2,
  Zap,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Mail,
  Send,
  Award,
  Sparkles,
  Users2,
  MapPin,
  Search,
  Filter
} from 'lucide-react';
import { BackButton } from './BackButton';

interface PartnersPageProps {
  onBack: () => void;
  onNavigate?: (section: string) => void;
}

interface PartnerItem {
  name: string;
  role: string;
  city: string;
  state: string;
  country: string;
  type: string;
  headquarters: string;
}

export const PartnersPage: React.FC<PartnersPageProps> = ({ onBack, onNavigate }) => {
  const [partnerType, setPartnerType] = useState('Media Syndication');
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [partnerCountry, setPartnerCountry] = useState('India');
  const [partnerState, setPartnerState] = useState('Andhra Pradesh');
  const [partnerCity, setPartnerCity] = useState('Visakhapatnam');
  const [proposalDetails, setProposalDetails] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Directory filter states
  const [selectedCountryFilter, setSelectedCountryFilter] = useState('All');
  const [locationSearchQuery, setLocationSearchQuery] = useState('');

  const partnerPrograms = [
    {
      icon: Tv,
      title: 'Broadcasting & Media Syndication',
      badge: 'Media Houses',
      badgeColor: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300',
      description:
        'Syndicate authentic live news streams, district-level video footage, and localized bulletins across Videx News digital channels.',
      benefits: ['Fast-track channel verification', 'Real-time multi-bitrate RTMP ingestion', '70% shared programmatic revenue'],
    },
    {
      icon: Building2,
      title: 'Brands & Advertising Alliances',
      badge: 'Commercial',
      badgeColor: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
      description:
        'Direct sponsorships, high-impact billboard video placements, custom ticker promotions, and targeted district consumer campaigns.',
      benefits: ['Guaranteed view-through rates', 'Targeted regional demographics', 'Quarterly performance analytics audit'],
    },
    {
      icon: Zap,
      title: 'Technology & AI Ecosystem',
      badge: 'Tech & Infra',
      badgeColor: 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300',
      description:
        'API integrations for high-speed video encoding, automated multilingual transcription, live fact-checking, and edge distribution.',
      benefits: ['Direct developer sandbox access', 'Zero-latency WebSocket hooks', 'Joint technical case study publication'],
    },
    {
      icon: Users2,
      title: 'Creator Collectives & MCNs',
      badge: 'Creators',
      badgeColor: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300',
      description:
        'Represent a roster of digital journalists, investigative reporters, or commentary channels? Scale their monetization and audience.',
      benefits: ['Consolidated agency payout ledger', 'Priority copyright whitelisting', 'Dedicated partner manager support'],
    },
  ];

  const featuredPartners: PartnerItem[] = [
    {
      name: 'Geddada Associates Media Group',
      role: 'Principal Foundation & Legal Counsel',
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      country: 'India',
      type: 'Legal & Governance',
      headquarters: 'Global Executive Bureau',
    },
    {
      name: 'Reuters Open Broadcast Wire',
      role: 'International Wire Dispatches & Real-time Feeds',
      city: 'London',
      state: 'Greater London',
      country: 'United Kingdom',
      type: 'Global News Wire',
      headquarters: 'European Hub',
    },
    {
      name: 'Press Trust Regional Network',
      role: 'National & State Press Syndication',
      city: 'New Delhi',
      state: 'Delhi NCT',
      country: 'India',
      type: 'National News Bureau',
      headquarters: 'Central Bureau',
    },
    {
      name: 'Google Cloud Media & CDN Infra',
      role: 'Neural Transcription & Video CDN Network',
      city: 'Mountain View',
      state: 'California',
      country: 'United States',
      type: 'Cloud & AI Infra',
      headquarters: 'Global Tech HQ',
    },
    {
      name: 'Andhra Regional Broadcasters',
      role: '26 District Live Stream Syndication',
      city: 'Vijayawada',
      state: 'Andhra Pradesh',
      country: 'India',
      type: 'Regional Broadcast',
      headquarters: 'State Bureau',
    },
    {
      name: 'Apex Commercial Media Solutions',
      role: 'Brand & Native Advertising Alliance',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      type: 'Commercial Advertising',
      headquarters: 'Commercial Headquarters',
    },
    {
      name: 'Pacific Broadcast Collective',
      role: 'Oceania News Syndication & Video Feeds',
      city: 'Sydney',
      state: 'New South Wales',
      country: 'Australia',
      type: 'Regional Broadcast',
      headquarters: 'Asia-Pacific Bureau',
    },
    {
      name: 'Veritas Global Fact Checking Network',
      role: 'Truth & Authenticity Verification Unit',
      city: 'Washington',
      state: 'District of Columbia',
      country: 'United States',
      type: 'Fact Check & Ethics',
      headquarters: 'Americas Bureau',
    },
    {
      name: 'Deccan Digital Broadcast Bureau',
      role: 'South India Investigative Video Dispatch',
      city: 'Hyderabad',
      state: 'Telangana',
      country: 'India',
      type: 'Investigative Media',
      headquarters: 'Deccan Regional Hub',
    },
    {
      name: 'Tadepalligudem Local Dispatches',
      role: 'Hyper-Local Citizen Reporting Bureau',
      city: 'Eluru',
      state: 'Andhra Pradesh',
      country: 'India',
      type: 'District Journalism',
      headquarters: 'District Bureau',
    },
    {
      name: 'Bengaluru Tech Wire Collective',
      role: 'Technology & Startup Video Coverage',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      type: 'Technology Bureau',
      headquarters: 'Tech Bureau',
    },
    {
      name: 'EuroPress Broadcast Alliance',
      role: 'Pan-European Breaking News Feeds',
      city: 'Berlin',
      state: 'Berlin',
      country: 'Germany',
      type: 'European Wire',
      headquarters: 'Central Europe Hub',
    },
  ];

  // Unique countries list for filter pills
  const availableCountries = useMemo(() => {
    const list = Array.from(new Set(featuredPartners.map((p) => p.country)));
    return ['All', ...list];
  }, []);

  // Filtered partners based on country and search
  const filteredPartners = useMemo(() => {
    return featuredPartners.filter((p) => {
      const matchesCountry = selectedCountryFilter === 'All' || p.country === selectedCountryFilter;
      const q = locationSearchQuery.toLowerCase().trim();
      if (!q) return matchesCountry;

      const matchesSearch =
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q);

      return matchesCountry && matchesSearch;
    });
  }, [selectedCountryFilter, locationSearchQuery]);

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 700);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-14 animate-in fade-in duration-300 w-full" id="partners-page">
      <BackButton onClick={onBack} className="mb-6" />

      {/* Hero Section */}
      <div className="text-center mb-16 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 rounded-full text-xs font-bold mb-4 border border-red-200 dark:border-red-800">
          <Handshake className="w-4 h-4" />
          <span>Videx News Partner Alliances</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight mb-4">
          Partner With Videx News
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
          We collaborate with media houses, premier brands, news bureaus, and technology innovators worldwide. Discover our global and district partner network, or submit your partnership inquiry.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#partner-form"
            className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-red-600/20 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>Apply to Become a Partner</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={() => onNavigate?.('monetization-eligibility')}
            className="px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            Creator Monetization Program
          </button>
        </div>
      </div>

      {/* Value Pillars */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4 mb-16">
        {[
          { metric: '50M+', label: 'Monthly Stream Impressions', icon: TrendingUp },
          { metric: '26+', label: 'District News Bureaus', icon: Globe2 },
          { metric: '99.9%', label: 'Broadcast SLA Uptime', icon: ShieldCheck },
          { metric: '70%', label: 'Revenue Share Potential', icon: Award },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="p-4 sm:p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xs text-center flex flex-col items-center justify-center"
            >
              <div className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mb-2">
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white">
                {stat.metric}
              </div>
              <div className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-0.5">
                {stat.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Partner Program Tracks */}
      <div className="mb-20">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white mb-2">
            Tailored Collaboration Programs
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-lg mx-auto">
            Choose the partner program tailored to your business model, media capacity, and growth goals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {partnerPrograms.map((track, i) => {
            const Icon = track.icon;
            return (
              <div
                key={i}
                className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl shadow-xs hover:border-red-500/40 dark:hover:border-red-500/40 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-red-600 dark:text-red-400 flex items-center justify-center shadow-xs">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${track.badgeColor}`}>
                      {track.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">
                    {track.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
                    {track.description}
                  </p>
                  <ul className="space-y-2 mb-6">
                    {track.benefits.map((b, j) => (
                      <li key={j} className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#partner-form"
                  onClick={() => setPartnerType(track.title)}
                  className="w-full py-2.5 px-4 rounded-xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/80 dark:hover:bg-zinc-750 text-zinc-800 dark:text-zinc-200 font-bold text-xs text-center border border-zinc-200 dark:border-zinc-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Select Track & Inquire</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            );
          })}
        </div>
      </div>

      {/* Partners Directory with Detailed Location (Country, State, City) */}
      <div className="mb-20 p-6 sm:p-8 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-3xl" id="partner-locations-directory">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-red-600 dark:text-red-400" />
              <h3 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white">
                Partners Directory by Location
              </h3>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Active broadcasting partners, media syndication nodes, and bureaus categorized by Country, State, and City.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 self-start md:self-auto">
            {filteredPartners.length} of {featuredPartners.length} Partners Listed
          </span>
        </div>

        {/* Location Filters Bar: Country Pills & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
          {/* Country Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none max-w-full">
            {availableCountries.map((c) => {
              const isSelected = selectedCountryFilter === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCountryFilter(c)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>

          {/* Location Search Bar */}
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={locationSearchQuery}
              onChange={(e) => setLocationSearchQuery(e.target.value)}
              placeholder="Search by city, state, or partner..."
              className="w-full pl-9 pr-3.5 py-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-red-500"
            />
          </div>
        </div>

        {/* Partners Grid with Country, State, and City */}
        {filteredPartners.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPartners.map((p, idx) => (
              <div
                key={idx}
                className="p-4 sm:p-5 bg-white dark:bg-zinc-800/90 rounded-2xl border border-zinc-200/80 dark:border-zinc-700/80 shadow-xs hover:border-red-500/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300">
                      {p.type}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-medium truncate">
                      {p.headquarters}
                    </span>
                  </div>

                  <h4 className="font-bold text-sm text-zinc-900 dark:text-white mb-1">
                    {p.name}
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3 leading-relaxed">
                    {p.role}
                  </p>
                </div>

                {/* Location Badge (Country, State, City) */}
                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-700/60 mt-2">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-300 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                    <span className="truncate">
                      <strong>{p.city}</strong>, {p.state}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400 dark:text-zinc-500 ml-5 font-semibold">
                    {p.country}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-white dark:bg-zinc-800/50 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 p-6">
            <MapPin className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
            <h4 className="font-bold text-sm text-zinc-900 dark:text-white">No Partners Found in this Location</h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Try resetting your search query or country filter to view all global locations.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCountryFilter('All');
                setLocationSearchQuery('');
              }}
              className="mt-3 px-3 py-1.5 bg-red-600 text-white rounded-xl text-xs font-bold"
            >
              Reset Location Filter
            </button>
          </div>
        )}
      </div>

      {/* Interactive Application Form with Country, State, and City */}
      <div id="partner-form" className="scroll-mt-24 p-6 sm:p-10 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-sm mb-16">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Partner Onboarding Portal</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
              Submit a Partnership Proposal
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Please include your organization location (Country, State, City) so our regional desk can review your inquiry.
            </p>
          </div>

          {isSubmitted ? (
            <div className="p-8 text-center bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-3xl space-y-3 animate-in zoom-in-95">
              <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                Partnership Inquiry Received!
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 max-w-md mx-auto leading-relaxed">
                Thank you, <strong>{contactName || companyName}</strong> from <strong>{partnerCity}, {partnerState}, {partnerCountry}</strong>. A regional alliances officer will review your proposal and reach out via <strong>{workEmail}</strong>.
              </p>
              <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-300 font-semibold bg-emerald-100/60 dark:bg-emerald-900/40 px-3 py-1 rounded-lg">
                <MapPin className="w-3.5 h-3.5" />
                <span>Partner Location: {partnerCity}, {partnerState}, {partnerCountry}</span>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setCompanyName('');
                    setContactName('');
                    setWorkEmail('');
                    setWebsite('');
                    setProposalDetails('');
                  }}
                  className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Submit Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handlePartnerSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Partnership Track
                </label>
                <select
                  value={partnerType}
                  onChange={(e) => setPartnerType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500"
                >
                  <option value="Media Syndication">Broadcasting & Media Syndication</option>
                  <option value="Brand Advertising">Brands & Commercial Sponsorships</option>
                  <option value="Technology & Infrastructure">Technology, AI & Video Infra</option>
                  <option value="Creator Collective">Creator Collective / MCN Network</option>
                  <option value="Academic & Fact Checking">Academic / Fact Checking Alliance</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Company / Organization Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. MediaOne Broadcast Group"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Primary Contact Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Rachel Adams"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    placeholder="partners@yourorganization.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Official Website / Portfolio
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://yourorganization.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              {/* Partner Location Fields: Country, State, City */}
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200/90 dark:border-zinc-700 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  <MapPin className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                  <span>Partner Location Details</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                      Country *
                    </label>
                    <input
                      type="text"
                      required
                      value={partnerCountry}
                      onChange={(e) => setPartnerCountry(e.target.value)}
                      placeholder="e.g. India, United States"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                      State / Province / Region *
                    </label>
                    <input
                      type="text"
                      required
                      value={partnerState}
                      onChange={(e) => setPartnerState(e.target.value)}
                      placeholder="e.g. Andhra Pradesh, California"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                      City / District *
                    </label>
                    <input
                      type="text"
                      required
                      value={partnerCity}
                      onChange={(e) => setPartnerCity(e.target.value)}
                      placeholder="e.g. Visakhapatnam, San Francisco"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Scope of Proposed Collaboration *
                </label>
                <textarea
                  required
                  rows={4}
                  value={proposalDetails}
                  onChange={(e) => setProposalDetails(e.target.value)}
                  placeholder="Tell us about your organization, anticipated streaming/ad volume, and what you would like to accomplish together..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-md shadow-red-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Submitting Proposal...' : 'Submit Partnership Application'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Direct Inquiries Banner */}
      <div className="p-8 text-center bg-zinc-50 dark:bg-zinc-900/40 rounded-3xl border border-zinc-200 dark:border-zinc-800">
        <Mail className="w-8 h-8 text-red-600 dark:text-red-400 mx-auto mb-2" />
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-1">
          Direct Executive Alliances
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mb-3">
          For bilateral press syndication agreements, API access licensing, or enterprise advertising packages:
        </p>
        <a
          href="mailto:admin@videxnews.com"
          className="text-sm font-black text-red-600 dark:text-red-400 hover:underline"
        >
          admin@videxnews.com
        </a>
      </div>
    </div>
  );
};
