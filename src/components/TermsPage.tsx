import React, { useState, useEffect, useMemo } from 'react';
import { 
  Scale, CheckCircle2, ShieldAlert, FileText, User, AlertTriangle, 
  Copyright, ShieldCheck, HelpCircle, Search, Printer, Share2, 
  ChevronDown, ChevronUp, Mail, Clock, Globe, Lock, Check,
  MessageSquare, DollarSign, AlertCircle, ArrowLeft,
  Flame, Gavel, Sparkles
} from 'lucide-react';
import { BackButton } from './BackButton';

interface TermsPageProps {
  onBack: () => void;
  onNavigate?: (page: string) => void;
}

interface TermSection {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  icon: React.ComponentType<{ className?: string }>;
  summary: string;
  content: React.ReactNode;
}

export const TermsPage: React.FC<TermsPageProps> = ({ onBack, onNavigate }) => {
  const [activeSection, setActiveSection] = useState('acceptance');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const sections: TermSection[] = useMemo(() => [
    {
      id: 'acceptance',
      number: '01',
      title: 'Acceptance of Terms & Eligibility',
      shortTitle: 'Acceptance & Eligibility',
      icon: CheckCircle2,
      summary: 'You agree to these Terms by accessing Videx News. You must be at least 13 years old to use the platform.',
      content: (
        <div className="space-y-4">
          <p>
            Welcome to Videx News ("Videx", "Platform", "we", "us", or "our"). These Terms of Service constitute a legally binding agreement between you ("User", "Reporter", "Creator", or "you") and Videx News Corporation regarding your access to and use of the Videx News website, web applications, media player, mobile interfaces, live ticker services, and content publishing network.
          </p>
          <p>
            By accessing, creating an account on, browsing, or publishing to Videx News, you acknowledge that you have read, understood, and unequivocally agree to be bound by these Terms, as well as our incorporated Privacy Policy, Copyright Policy, and Community Guidelines. If you do not agree with all of these terms, you are expressly prohibited from using the Platform and must discontinue use immediately.
          </p>

          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200">
            <h4 className="font-bold flex items-center gap-2 mb-1.5 text-amber-800 dark:text-amber-300">
              <AlertCircle className="w-5 h-5 shrink-0" />
              Minimum Age Requirement (COPPA & Global Standards)
            </h4>
            <p className="text-sm leading-relaxed">
              Videx News is intended for general audiences interested in journalism, current affairs, breaking news, and multimedia reporting. <strong>This service is not directed to or intended for children under 13 years of age.</strong> If you are between 13 and 17 years old (or the age of majority in your jurisdiction), you represent that your parent or legal guardian has reviewed and agreed to these Terms on your behalf prior to creating an account or publishing material.
            </p>
          </div>

          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            We reserve the right to revise and update these Terms at any time at our sole discretion. All revisions become effective immediately upon posting. We will update the "Effective Date" at the top of this page. Your continued use of the Platform following updated terms indicates your acceptance of the changes.
          </p>
        </div>
      )
    },
    {
      id: 'accounts',
      number: '02',
      title: 'User Accounts & Reporter Credentials',
      shortTitle: 'Accounts & Credentials',
      icon: User,
      summary: 'You are responsible for your account security. Legitimate representation is required for verified reporters.',
      content: (
        <div className="space-y-4">
          <p>
            To submit breaking news stories, upload broadcast videos, leave comments, participate in live debates, or customize your local news beats, you may need to register an account with Videx News.
          </p>
          <ul className="space-y-2.5 text-zinc-600 dark:text-zinc-300">
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-500 mt-1 shrink-0" />
              <span><strong>Account Accuracy:</strong> You agree to provide accurate, current, and complete registration information and keep profile details updated.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-500 mt-1 shrink-0" />
              <span><strong>Credential Security:</strong> You are solely responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-500 mt-1 shrink-0" />
              <span><strong>No Account Transfer:</strong> You may not sell, rent, lease, or transfer your account or verification badge to any third party without explicit prior written authorization.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-500 mt-1 shrink-0" />
              <span><strong>Citizen Journalist Badges:</strong> Verified Reporter and Citizen Journalist credentials are conferred upon editorial review. False representation or fraudulent identity will result in immediate revocation and ban.</span>
            </li>
          </ul>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            If you suspect unauthorized access or security compromise of your Videx account, you must contact our security team at <span className="font-mono text-zinc-800 dark:text-zinc-200">admin@videxnews.com</span> without delay.
          </p>
        </div>
      )
    },
    {
      id: 'content',
      number: '03',
      title: 'User Content & Broadcast License',
      shortTitle: 'Content & License',
      icon: FileText,
      summary: 'You keep 100% ownership of your news reports and media. You grant Videx a license to distribute and display it.',
      content: (
        <div className="space-y-4">
          <p>
            Videx News is a community-empowered platform. We champion independent reporters, videographers, and eyewitness contributors.
          </p>
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-900 dark:text-blue-200 space-y-2">
            <h4 className="font-bold text-blue-950 dark:text-blue-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-500" />
              In Plain English: You Own Your Journalism
            </h4>
            <p className="text-sm leading-relaxed">
              You retain all ownership rights and copyright to your videos, photographs, audio recordings, articles, and submissions. Uploading to Videx News does <em>not</em> transfer your intellectual property to us.
            </p>
          </div>
          <p>
            However, to operate our streaming infrastructure, display breaking news tickers, transcode video feeds, and broadcast your stories across mobile and web interfaces, you grant Videx News a <strong>non-exclusive, worldwide, royalty-free, transferable license</strong> (with right to sub-license to content delivery partners) to host, store, cache, transcode, display, syndicate, distribute, and format your content in connection with operating the Platform.
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            This license terminates within a commercially reasonable timeframe if you permanently delete your content from the Platform, except where content has already been syndicated, shared, or archived as legally mandated for press retention records.
          </p>
        </div>
      )
    },
    {
      id: 'journalism',
      number: '04',
      title: 'Editorial Integrity & Breaking News Standards',
      shortTitle: 'Editorial & Breaking News',
      icon: Flame,
      summary: 'Truthful reporting, source verification, and transparent corrections are required for breaking news submissions.',
      content: (
        <div className="space-y-4">
          <p>
            Because Videx News serves millions of readers seeking urgent, factual updates on live global events, weather emergencies, public safety matters, and local developments, all contributors submitting to the breaking news stream must adhere to core journalistic ethics:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="p-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60">
              <h5 className="font-bold text-zinc-900 dark:text-white mb-1">Factual Accuracy</h5>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Reports must be grounded in verified facts, first-hand eyewitness observation, or credible on-the-record sources. Fabricated rumors are strictly prohibited.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60">
              <h5 className="font-bold text-zinc-900 dark:text-white mb-1">Clear Attribution</h5>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Always attribute secondary reporting, quotes, data points, or archival footage to their original source or publication.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60">
              <h5 className="font-bold text-zinc-900 dark:text-white mb-1">Synthetic Media & AI Disclosure</h5>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Any automated, computer-generated, or AI-synthesized imagery or video must be explicitly labeled. Deceptive deepfakes are immediately removed.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60">
              <h5 className="font-bold text-zinc-900 dark:text-white mb-1">Retractions & Corrections</h5>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                If a published breaking report contains a substantive error, the author is obligated to issue a transparent correction or retract the dispatch.
              </p>
            </div>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Videx News reserves the right to append fact-check notices, community notes, context banners, or disclaimers to any published report when warranted by independent verification.
          </p>
        </div>
      )
    },
    {
      id: 'prohibited',
      number: '05',
      title: 'Prohibited Conduct & Community Safety',
      shortTitle: 'Prohibited Conduct',
      icon: ShieldAlert,
      summary: 'Zero tolerance for hate speech, harassment, illegal content, graphic violence, or malicious exploitation.',
      content: (
        <div className="space-y-4">
          <p>
            To safeguard our community and preserve a trusted reporting environment, you agree that you will not upload, post, transmit, or promote any content that:
          </p>
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-950 dark:text-rose-200 space-y-2">
            <h4 className="font-bold flex items-center gap-2 text-rose-900 dark:text-rose-300">
              <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
              Strictly Prohibited on Videx News:
            </h4>
            <ul className="text-sm space-y-1.5 list-disc pl-5">
              <li><strong>Hate Speech:</strong> Promoting violence or inciting hatred against protected groups based on race, ethnicity, religion, disability, gender, age, or sexual orientation.</li>
              <li><strong>Child Exploitation:</strong> Any child sexual abuse material (CSAM) or endangerment is reported immediately to NCMEC and law enforcement.</li>
              <li><strong>Severe Harassment & Doxxing:</strong> Targeted intimidation, stalking, disclosing private phone numbers, home addresses, or financial data without consent.</li>
              <li><strong>Graphic Violence for Shock Value:</strong> Glorifying gory violence, self-harm, suicide, or terroristic manifestos (distinguished from legitimate newsworthy combat journalism with sensitive content warnings).</li>
              <li><strong>Malicious Code & Interference:</strong> Distributing viruses, scraping with malicious bots, denial-of-service attempts, or bypassing site security.</li>
            </ul>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Violations of these guidelines can result in immediate content takedown, credential cancellation, permanent device/IP bans, and, where appropriate, referral to competent legal authorities.
          </p>
        </div>
      )
    },
    {
      id: 'ip',
      number: '06',
      title: 'Intellectual Property & DMCA Copyright',
      shortTitle: 'Intellectual Property & DMCA',
      icon: Copyright,
      summary: 'We respect copyright. Learn how we protect creators and process DMCA takedown notices.',
      content: (
        <div className="space-y-4">
          <p>
            The Videx News brand, logomarks, proprietary algorithms, streaming software, user interface designs, and editorial compilations are the exclusive property of Videx News and protected by international intellectual property laws.
          </p>
          <p>
            We strictly enforce the Digital Millennium Copyright Act of 1998 (17 U.S.C. § 512) and international copyright directives. If you are a copyright owner or an authorized agent and believe in good faith that any content hosted on Videx News infringes your protected work, you may file an expedited DMCA Notice with our designated copyright agent.
          </p>
          <div className="p-4 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h5 className="font-bold text-zinc-900 dark:text-white">Copyright & DMCA Submission Center</h5>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Submit takedown notices, counter-notices, or check claim statuses.</p>
            </div>
            <button
              onClick={() => onNavigate ? onNavigate('Copyright') : null}
              className="px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-bold rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors shrink-0"
            >
              Visit Copyright Center
            </button>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Notice: Repeat infringers will have their publishing privileges and accounts permanently terminated pursuant to our Repeat Infringer Policy.
          </p>
        </div>
      )
    },
    {
      id: 'debates',
      number: '07',
      title: 'Debates, Comments & Live Discussion',
      shortTitle: 'Community Debates & Chat',
      icon: MessageSquare,
      summary: 'Guidelines for productive public debates, live chat comments, and citizen forums.',
      content: (
        <div className="space-y-4">
          <p>
            Videx News features community comment sections, live breaking news chat rooms, and structured debate forums to foster civic discourse on crucial issues.
          </p>
          <ul className="space-y-2 text-zinc-600 dark:text-zinc-300 text-sm">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
              <span><strong>Civil Discourse:</strong> Debate the policy, issue, or evidence, not the person. Personal attacks and derogatory slurs will be automatically hidden or removed.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
              <span><strong>Spam & Self-Promotion:</strong> Commercial link spamming, repetitive flood messages, and coordinated bot manipulation are prohibited.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
              <span><strong>Automated Moderation:</strong> We employ a blend of algorithmic filters and community moderation. Videx reserves the right to mute or disable comments on sensitive breaking events to preserve order.</span>
            </li>
          </ul>
        </div>
      )
    },
    {
      id: 'monetization',
      number: '08',
      title: 'Monetization, Creator Tips & Payments',
      shortTitle: 'Monetization & Tips',
      icon: DollarSign,
      summary: 'Rules governing reader tips, creator revenue sharing, subscriptions, and payouts.',
      content: (
        <div className="space-y-4">
          <p>
            Eligible reporters and media creators may participate in the Videx Creator Partner Program, receiving direct tips, subscriber contributions, and ad-revenue shares.
          </p>
          <ul className="space-y-2 text-zinc-600 dark:text-zinc-300 text-sm">
            <li><strong>Tips & Donations:</strong> Voluntary tips given to reporters are deemed non-refundable contributions supporting their reporting, except where required by consumer protection law.</li>
            <li><strong>Platform Processing Fees:</strong> Videx News charges standard transparent payment processing and platform infrastructure fees as displayed during checkout.</li>
            <li><strong>Tax Responsibilities:</strong> Creators and reporters are solely responsible for calculating and paying all applicable local, state, and federal taxes on earnings received through the Platform.</li>
          </ul>
        </div>
      )
    },
    {
      id: 'disclaimers',
      number: '09',
      title: 'Disclaimers of Warranties & News Notice',
      shortTitle: 'Disclaimers of Warranties',
      icon: AlertTriangle,
      summary: 'Videx News is provided "AS IS". Breaking news evolves in real time; verify before making critical life choices.',
      content: (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wide leading-relaxed font-mono">
            DISCLAIMER: VIDEX NEWS, ITS CONTENT, REAL-TIME BREAKING TICKERS, LIVE VIDEO FEEDS, AND RELATED SERVICES ARE PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.
          </div>
          <p>
            <strong>Important Real-Time News Notice:</strong> Breaking news events are inherently fast-moving and subject to rapid change. While Videx News works diligently with our reporters and community to verify facts, we do not warrant that all reporting, ticker alerts, or commentary will be uninterrupted, error-free, or exhaustive.
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Videx News does not provide financial, medical, legal, or emergency evacuation advice. In severe natural disasters or urgent emergencies, always consult official government and emergency services directives.
          </p>
        </div>
      )
    },
    {
      id: 'liability',
      number: '10',
      title: 'Limitation of Liability',
      shortTitle: 'Limitation of Liability',
      icon: Gavel,
      summary: 'Limits on monetary damages and indirect liabilities to the fullest extent permitted by law.',
      content: (
        <div className="space-y-4">
          <p>
            To the maximum extent permitted by applicable law, in no event shall Videx News Corporation, its officers, directors, employees, affiliates, agents, or licensors be liable for any indirect, incidental, punitive, special, or consequential damages, including loss of profits, loss of data, personal distress, or business interruption arising from:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-600 dark:text-zinc-300 text-sm">
            <li>Your access to, reliance upon, or inability to access the Platform;</li>
            <li>Any conduct, statement, or content of any third-party reporter, commenter, or advertiser;</li>
            <li>Unauthorized access to or alteration of your content or account transmissions;</li>
            <li>Any bugs, viruses, Trojan horses, or server downtime transmitted through the platform.</li>
          </ul>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            In jurisdictions that do not allow the exclusion or limitation of certain damages, our aggregate liability shall be limited to the amount paid by you to Videx News in the preceding six (6) months, or $100 USD, whichever is greater.
          </p>
        </div>
      )
    },
    {
      id: 'disputes',
      number: '11',
      title: 'Dispute Resolution, Arbitration & Governing Law',
      shortTitle: 'Dispute Resolution',
      icon: Scale,
      summary: 'Informal resolution first, binding individual arbitration, and waiver of class actions.',
      content: (
        <div className="space-y-4">
          <p>
            We strive to resolve disputes amicably and expeditiously. Before initiating formal arbitration or legal proceedings, you and Videx agree to first attempt informal resolution by submitting a written notice of dispute to <span className="font-mono text-zinc-800 dark:text-zinc-200">admin@videxnews.com</span>. We will engage in good-faith negotiations for at least 30 days.
          </p>
          <p>
            If a dispute cannot be resolved informally, any controversy or claim arising out of these Terms shall be resolved exclusively through final and binding arbitration administered by the American Arbitration Association (AAA) or equivalent neutral body under its Consumer Arbitration Rules.
          </p>
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-900 dark:text-amber-200 text-sm">
            <strong>Class Action Waiver:</strong> You and Videx News agree that any dispute resolution proceedings will be conducted only on an individual basis and not in a class, consolidated, or representative action.
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            These Terms shall be governed by and construed in accordance with the laws of the State of California, United States, without giving effect to any principles of conflicts of law.
          </p>
        </div>
      )
    },
    {
      id: 'contact',
      number: '12',
      title: 'Modifications, Notices & Contact Info',
      shortTitle: 'Contact & Notices',
      icon: Mail,
      summary: 'How to contact Videx Legal and how formal legal notifications are sent.',
      content: (
        <div className="space-y-4">
          <p>
            If you have questions, inquiries, regulatory notices, or feedback regarding these Terms of Service, our legal team is available:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/60">
              <h5 className="font-bold text-zinc-900 dark:text-white flex items-center gap-2 mb-2">
                <Mail className="w-4 h-4 text-blue-500" />
                Legal Inquiries & Counsel
              </h5>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs mb-1">Email: <a href="mailto:admin@videxnews.com" className="text-blue-600 dark:text-blue-400 underline font-medium">admin@videxnews.com</a></p>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs">Typical response time: 24–48 business hours</p>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/60">
              <h5 className="font-bold text-zinc-900 dark:text-white flex items-center gap-2 mb-2">
                <Globe className="w-4 h-4 text-emerald-500" />
                Physical Headquarters
              </h5>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Videx News Corporation<br />
                Attn: Legal & Compliance Department<br />
                500 Broadcast Way, Suite 1200<br />
                San Francisco, CA 94105, USA
              </p>
            </div>
          </div>
        </div>
      )
    }
  ], [onNavigate]);

  // Filter sections by search query
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return sections;
    const q = searchQuery.toLowerCase();
    return sections.filter(sec => 
      sec.title.toLowerCase().includes(q) ||
      sec.summary.toLowerCase().includes(q)
    );
  }, [sections, searchQuery]);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  // Scroll spy to update active section
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 220;
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections]);

  const faqs = [
    {
      q: 'Do I surrender copyright to my breaking news footage by posting on Videx?',
      a: 'No! You retain full copyright ownership of your videos, photos, and writing. You grant Videx News a non-exclusive license so we can stream, transcode, and display your work across the platform.'
    },
    {
      q: 'Can young teenagers or children create accounts and post reports?',
      a: 'Videx News is not directed to children under 13. Users aged 13 through 17 are permitted to use the platform only with the consent and supervision of a parent or legal guardian.'
    },
    {
      q: 'What happens if a citizen report I submitted turns out to have inaccurate details?',
      a: 'Journalism in breaking situations moves fast. If an honest error occurs, you are required to issue a transparent correction or retract the post. Deliberate fabrications or malicious hoaxes, however, will result in account suspension.'
    },
    {
      q: 'How does Videx handle copyright infringement claims (DMCA)?',
      a: 'We process DMCA takedown notices expeditiously through our Copyright Center. Verified infringements result in content takedown, and repeat infringers face permanent termination.'
    }
  ];

  return (
    <div className="w-full bg-zinc-50 dark:bg-zinc-950 min-h-screen text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* Top Banner / Breadcrumb / Back button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-2">
        <div className="flex items-center justify-between gap-4">
          <BackButton onClick={onBack} label="Back to Videx News" className="hover:bg-zinc-200 dark:hover:bg-zinc-800" />
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors shadow-sm"
              title="Copy shareable link"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors shadow-sm"
              title="Print terms of service"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hero Header Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8 md:pb-12">
        <div className="bg-gradient-to-br from-white via-zinc-50 to-zinc-100 dark:from-zinc-900 dark:via-zinc-900/90 dark:to-zinc-950 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm relative overflow-hidden">
          {/* Subtle decorative glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mb-20" />

          <div className="relative z-10 max-w-4xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-wider mb-5">
              <Scale className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Legal & Community Agreement
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-4">
              Terms of Service
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed mb-6 max-w-3xl">
              These Terms outline the rights, responsibilities, and guidelines governing your use of Videx News, whether you are a reader, video creator, citizen reporter, or commenter. Please read them thoroughly.
            </p>

            {/* Meta badges strip */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs text-zinc-500 dark:text-zinc-400 font-medium pt-2 border-t border-zinc-200/80 dark:border-zinc-800">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-400" />
                Effective Date: <strong className="text-zinc-700 dark:text-zinc-200">October 12, 2026</strong>
              </span>
              <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-zinc-400" />
                Jurisdiction: <strong className="text-zinc-700 dark:text-zinc-200">Global & USA</strong>
              </span>
              <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                Version <strong className="text-zinc-700 dark:text-zinc-200">3.4 (Verified)</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Prominent Child Safety & Age Eligibility Alert Box */}
        <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-amber-950 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-amber-200/70 dark:bg-amber-900/60 flex items-center justify-center shrink-0 text-amber-800 dark:text-amber-300">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <span>Important Notice: Age Eligibility & Child Safety</span>
              <span className="px-2 py-0.5 rounded-md bg-amber-200 dark:bg-amber-900/80 text-[11px] font-extrabold uppercase tracking-wide text-amber-800 dark:text-amber-200">
                13+ Required
              </span>
            </div>
            <p className="text-xs sm:text-sm text-amber-800/90 dark:text-amber-300/90 leading-relaxed mt-0.5">
              Videx News is a general news broadcast and citizen journalism service. <strong>This website is not directed to or intended for young children.</strong> You must be at least 13 years old to use this platform. Minors aged 13–17 require parental or guardian consent.
            </p>
          </div>
        </div>

        {/* "At A Glance" Key Highlights Matrix */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
              <Copyright className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-zinc-900 dark:text-white mb-1">You Own Your Content</h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              You retain all copyright to your journalistic reports and video uploads. You simply grant us a streaming license.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-zinc-900 dark:text-white mb-1">Journalistic Truth</h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Reporters are expected to post truthful, verified information. Deceptive deepfakes and deliberate hoaxes are banned.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
            <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-3">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-zinc-900 dark:text-white mb-1">Zero Hate or Harm</h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              We enforce strict zero-tolerance policies for harassment, illegal acts, doxxing, child abuse material, and violence.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
            <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-3">
              <Lock className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-zinc-900 dark:text-white mb-1">Your Privacy Protected</h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              We protect your data and identity. Review our Privacy & Safety Center for granular privacy and cookie controls.
            </p>
          </div>
        </div>
      </div>

      {/* Main Layout: Sticky Sidebar + Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Left Sidebar (Sticky Table of Contents) */}
          <div className="w-full lg:w-80 shrink-0 lg:sticky lg:top-20 z-10 space-y-4">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Table of Contents
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                  {sections.length} Clauses
                </span>
              </div>

              {/* Search within Terms */}
              <div className="relative mb-4">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter sections..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-800/80 border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-zinc-900 text-zinc-900 dark:text-white outline-none transition-all placeholder:text-zinc-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Navigation Links */}
              <nav className="space-y-1 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
                {filteredSections.map((sec) => {
                  const Icon = sec.icon;
                  const isActive = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => scrollToSection(sec.id)}
                      className={`w-full flex items-center justify-between text-left px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-bold border border-blue-200/60 dark:border-blue-800/60'
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          isActive 
                            ? 'bg-blue-200/60 dark:bg-blue-800/60 text-blue-800 dark:text-blue-200' 
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                        }`}>
                          {sec.number}
                        </span>
                        <span className="truncate">{sec.shortTitle}</span>
                      </div>
                      <Icon className={`w-3.5 h-3.5 shrink-0 ml-1.5 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-400'}`} />
                    </button>
                  );
                })}

                {filteredSections.length === 0 && (
                  <div className="py-4 text-center text-xs text-zinc-400">
                    No matching clauses found.
                  </div>
                )}
              </nav>

              <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
                <span>Need legal help?</span>
                <a
                  href="mailto:admin@videxnews.com"
                  className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                >
                  Contact Legal
                </a>
              </div>
            </div>

            {/* Quick Policies Switcher Card */}
            <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm text-xs space-y-2">
              <span className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Related Legal Centers</span>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => onNavigate ? onNavigate('Privacy & Safety') : null}
                  className="flex items-center justify-between py-1.5 px-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors text-left"
                >
                  <span className="flex items-center gap-2"><Lock className="w-3.5 h-3.5 text-blue-500" /> Privacy & Safety</span>
                  <span className="text-[10px] text-zinc-400">→</span>
                </button>
                <button
                  onClick={() => onNavigate ? onNavigate('Copyright') : null}
                  className="flex items-center justify-between py-1.5 px-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors text-left"
                >
                  <span className="flex items-center gap-2"><Copyright className="w-3.5 h-3.5 text-purple-500" /> Copyright & DMCA</span>
                  <span className="text-[10px] text-zinc-400">→</span>
                </button>
                <button
                  onClick={() => onNavigate ? onNavigate('About') : null}
                  className="flex items-center justify-between py-1.5 px-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors text-left"
                >
                  <span className="flex items-center gap-2"><Globe className="w-3.5 h-3.5 text-emerald-500" /> About Videx News</span>
                  <span className="text-[10px] text-zinc-400">→</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Main Content (All Sections with rich cards) */}
          <div className="flex-1 min-w-0 space-y-8 w-full">
            <div className="space-y-6">
              {filteredSections.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeSection === sec.id;

                return (
                  <section
                    key={sec.id}
                    id={sec.id}
                    className={`scroll-mt-24 bg-white dark:bg-zinc-900 rounded-3xl border p-6 sm:p-8 md:p-10 shadow-sm transition-all duration-300 ${
                      isActive
                        ? 'border-blue-400/80 dark:border-blue-500/50 ring-1 ring-blue-400/20 shadow-md'
                        : 'border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    {/* Section Header */}
                    <div className="flex items-start justify-between gap-4 mb-6 pb-4 border-b border-zinc-100 dark:border-zinc-800">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 text-zinc-900 dark:text-white flex items-center justify-center shrink-0">
                          <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded">
                              SECTION {sec.number}
                            </span>
                          </div>
                          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
                            {sec.title}
                          </h2>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#${sec.id}`);
                          scrollToSection(sec.id);
                        }}
                        className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        title="Link to this clause"
                      >
                        #{sec.id}
                      </button>
                    </div>

                    {/* Summary highlight */}
                    <div className="mb-6 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-700/50 text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                      <span><strong>Key Point:</strong> {sec.summary}</span>
                    </div>

                    {/* Section Body */}
                    <div className="text-zinc-700 dark:text-zinc-300 leading-relaxed text-sm sm:text-[15px]">
                      {sec.content}
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Frequently Asked Questions Accordion */}
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-10 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
                    Frequently Asked Questions
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Common questions regarding user rights, child safety, and journalism guidelines.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {faqs.map((faq, idx) => {
                  const isOpen = expandedFaq === idx;
                  return (
                    <div
                      key={idx}
                      className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden transition-colors"
                    >
                      <button
                        onClick={() => setExpandedFaq(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between p-4 text-left font-semibold text-sm text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                      >
                        <span className="pr-4">{faq.q}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/20">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions Card */}
            <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
              <div className="space-y-2 text-center md:text-left">
                <h4 className="text-xl font-bold">Have a legal inquiry or question?</h4>
                <p className="text-blue-100 text-xs sm:text-sm max-w-xl leading-relaxed">
                  Our legal and compliance team is available to assist with inquiries, copyright filings, law enforcement requests, or terms clarification.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <a
                  href="mailto:admin@videxnews.com"
                  className="px-5 py-2.5 rounded-xl bg-white text-blue-700 font-bold text-xs hover:bg-blue-50 transition-colors shadow-sm"
                >
                  Contact Legal Team
                </a>
                <button
                  onClick={onBack}
                  className="px-5 py-2.5 rounded-xl bg-blue-800/80 hover:bg-blue-800 text-white font-bold text-xs border border-white/20 transition-colors"
                >
                  Back to App
                </button>
              </div>
            </div>

            {/* Back to top / back button */}
            <div className="pt-4 flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="hover:text-zinc-900 dark:hover:text-white font-medium flex items-center gap-1"
              >
                ↑ Back to top
              </button>
              <span>Videx News Legal & Community Agreement © {new Date().getFullYear()}</span>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
