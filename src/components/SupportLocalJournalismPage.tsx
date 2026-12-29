import React, { useState } from 'react';
import {
  Newspaper,
  ShieldCheck,
  Users,
  HeartHandshake,
  Globe2,
  CheckCircle2,
  Sliders,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Radio,
  Sparkles,
  Lock,
} from 'lucide-react';
import { BackButton } from './BackButton';

interface SupportLocalJournalismPageProps {
  onBack: () => void;
  onNavigate?: (section: string) => void;
}

export const SupportLocalJournalismPage: React.FC<SupportLocalJournalismPageProps> = ({
  onBack,
  onNavigate,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const pillars = [
    {
      icon: Radio,
      title: 'Funding On-the-Ground District Reporters',
      description:
        'Ad revenue pays for field equipment, travel, and daily reporting stipends so independent journalists can cover municipal meetings, rural infrastructure, agriculture, and neighborhood issues that major networks overlook.',
      accent: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/40',
      border: 'border-amber-200 dark:border-amber-900/50',
    },
    {
      icon: Globe2,
      title: 'Keeping Breaking & Local News Free for Everyone',
      description:
        'Unlike paywalled publications, Videx News keeps emergency weather bulletins, civic updates, and regional video dispatches 100% free so every resident stays informed regardless of ability to pay.',
      accent: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      border: 'border-emerald-200 dark:border-emerald-900/50',
    },
    {
      icon: ShieldCheck,
      title: 'Supporting Fact-Checking & Verification',
      description:
        'Every local tip and citizen dispatch goes through editorial verification, timestamp validation, and misinformation screening—essential work financed directly by ethical sponsorships.',
      accent: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-950/40',
      border: 'border-blue-200 dark:border-blue-900/50',
    },
    {
      icon: Users,
      title: '55% Revenue Share for Local Channels',
      description:
        'More than half of eligible ad earnings flows straight back to verified local partner channels and community storytellers, keeping diverse regional voices sustainable year-round.',
      accent: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-50 dark:bg-purple-950/40',
      border: 'border-purple-200 dark:border-purple-900/50',
    },
  ];

  const adStandards = [
    'No disruptive pop-up traps or deceptive download buttons',
    'Clear "Sponsored" labeling on every paid placement',
    'Local-first sponsors aligned with regional audiences rather than invasive tracking',
    'Full viewer control to hide individual ads or tune preferences anytime',
  ];

  const whitelistSteps = [
    {
      step: '1',
      title: 'Open your ad-blocker menu',
      detail: 'Click the shield or extension icon in the top-right corner of your browser toolbar while on Videx News.',
    },
    {
      step: '2',
      title: 'Allow ads on this site',
      detail: 'Select "Pause on this site", "Disable for videx.news", or toggle off blocking for the current domain.',
    },
    {
      step: '3',
      title: 'Refresh the page',
      detail: 'Reload your browser tab once. Light, clearly labeled local sponsorships will appear without blocking your stories.',
    },
  ];

  const faqs = [
    {
      q: 'Why does Videx News rely on ads instead of a hard paywall?',
      a: 'Local civic news—like flood alerts, road closures, school board updates, and community accountability—should never be locked behind a paywall. Privacy-respecting ads allow everyone in the community to read and watch freely while sustaining our newsroom and partner reporters.',
    },
    {
      q: 'Does allowing ads on Videx News compromise my privacy?',
      a: 'No. We prioritize contextual and regional relevance over invasive third-party tracking profiles. You can also adjust your ad preferences or inspect our safety practices anytime.',
    },
    {
      q: 'Can I customize the types of sponsored ads I see?',
      a: 'Yes. You can manage sponsored ad preferences, hide specific placements, or review local advertiser guidelines directly from Sponsored Ad Settings.',
    },
    {
      q: 'How else can I support local journalism on Videx News?',
      a: 'Besides whitelisting Videx News, you can subscribe to local district channels, share verified community stories, or submit verified local tips through Citizen Journalism.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-10 text-zinc-900 dark:text-zinc-100">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <BackButton onClick={onBack} label="Back" />
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <HeartHandshake className="w-4 h-4 text-amber-500" />
          <span>Reader-Supported Open Journalism</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-gradient-to-br from-amber-50 via-white to-orange-50 dark:from-zinc-900 dark:via-zinc-900 dark:to-amber-950/30 p-6 sm:p-10 shadow-sm">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 text-xs font-semibold">
            <Newspaper className="w-3.5 h-3.5" />
            <span>Why Ads Matter at Videx News</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-tight">
            Your Attention Powers Independent Local Journalism
          </h1>
          <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
            Quality district reporting doesn’t happen by accident. Every verified bulletin, live field broadcast, and neighborhood investigation takes reporters on the ground. Ethical, non-intrusive advertising keeps Videx News free and accessible for every reader—no paywalls required.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {onNavigate && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors shadow-sm"
                >
                  <span>Return to News Feed</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('sponsored-ad')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-100 text-sm font-semibold transition-colors"
                >
                  <Sliders className="w-4 h-4" />
                  <span>Manage Ad Preferences</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Where Ad Support Goes */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
            How Whitelisting Supports Your Community
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Allowing lightweight sponsored placements directly strengthens four core pillars of local news.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className={`rounded-2xl border ${pillar.border} bg-white dark:bg-zinc-900 p-5 shadow-sm transition-colors`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2.5 rounded-xl ${pillar.bg} shrink-0`}>
                    <Icon className={`w-5 h-5 ${pillar.accent}`} />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-base text-zinc-900 dark:text-white">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Respectful Advertising Pledge & Whitelist Guide */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Our Respectful Ad Pledge */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50">
              <Lock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                Our Respectful Ad Standards
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Built around reader trust and clarity
              </p>
            </div>
          </div>

          <ul className="space-y-3 pt-1">
            {adStandards.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {onNavigate && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('Privacy Policy & Safety')}
                className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Read our Privacy &amp; Safety commitment</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* How to Whitelist */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/50">
              <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                How to Whitelist Videx News
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Takes less than 10 seconds in any browser
              </p>
            </div>
          </div>

          <ol className="space-y-3 pt-1">
            {whitelistSteps.map((item) => (
              <li key={item.step} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {item.step}
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                    {item.title}
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4 shadow-sm">
        <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div key={faq.q} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between gap-4 text-left py-1.5 text-sm font-semibold text-zinc-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 shrink-0 text-zinc-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0 text-zinc-500" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
