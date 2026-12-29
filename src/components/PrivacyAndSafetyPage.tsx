import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, Lock, Eye, FileText, UserCheck, AlertTriangle, CheckCircle2, 
  ChevronRight, Activity, Database, Sparkles, Printer, Share2, 
  Search, Check, Clock, Globe, ShieldCheck, Mail, Sliders, 
  Download, Trash2, Key, Users, AlertCircle, ExternalLink, HelpCircle,
  ChevronDown, ChevronUp, RefreshCw, Send, LifeBuoy
} from 'lucide-react';
import { BackButton } from './BackButton';

interface PrivacyAndSafetyPageProps {
  onBack?: () => void;
  onNavigate?: (page: string) => void;
}

interface PrivacySection {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  category: 'privacy' | 'safety' | 'rights';
  icon: React.ComponentType<{ className?: string }>;
  summary: string;
  badge?: string;
  content: React.ReactNode;
}

export const PrivacyAndSafetyPage: React.FC<PrivacyAndSafetyPageProps> = ({ onBack, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'privacy' | 'safety' | 'rights'>('all');
  const [activeSection, setActiveSection] = useState<string>('collection');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Interactive Privacy Controls Simulator State
  const [privacySettings, setPrivacySettings] = useState({
    personalizedRecommendations: true,
    watchHistoryTracking: true,
    locationBasedNews: false,
    adPersonalization: false,
    citizenReporterAnonymity: true,
    twoFactorAuth: true
  });
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [dataExportStatus, setDataExportStatus] = useState<'idle' | 'generating' | 'ready'>('idle');

  const toggleSetting = (key: keyof typeof privacySettings) => {
    setPrivacySettings(prev => ({ ...prev, [key]: !prev[key] }));
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2400);
  };

  const handleExportData = () => {
    setDataExportStatus('generating');
    setTimeout(() => {
      setDataExportStatus('ready');
      // Create a downloadable JSON mock file
      const exportPayload = {
        platform: "Videx News Corporation",
        exportDate: new Date().toISOString(),
        userCategory: "Citizen Journalist / Viewer",
        profile: {
          pseudonym: "CitizenReporter_Verified",
          privacyTier: "Enhanced Privacy & Encryption Enabled",
          telemetrySharing: false
        },
        privacyPreferences: privacySettings,
        complianceCertifications: ["GDPR Art. 20 Compliant", "CCPA Section 1798.100", "COPPA Verified Safe"]
      };
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `videx-privacy-data-archive-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1200);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const sections: PrivacySection[] = useMemo(() => [
    {
      id: 'collection',
      number: '01',
      title: 'Information We Collect & Telemetry',
      shortTitle: 'Data We Collect',
      category: 'privacy',
      icon: Eye,
      summary: 'Transparent breakdown of what we collect: direct account details, media uploads, and strictly minimal usage telemetry.',
      badge: 'Transparent',
      content: (
        <div className="space-y-4">
          <p>
            At Videx News ("Videx", "we", "us", or "our"), we operate on a principle of <strong>strict data minimization</strong>. We collect only what is strictly required to provide trusted broadcast streams, empower citizen journalists, verify news authenticity, and protect the platform from disinformation attacks.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-2">
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/60">
              <h5 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Information You Provide Directly
              </h5>
              <ul className="text-xs space-y-1.5 text-zinc-600 dark:text-zinc-300">
                <li>• <strong>Account Details:</strong> Email address, username, profile photo, and chosen news channels.</li>
                <li>• <strong>Citizen Reports & Uploads:</strong> Video files, headline transcripts, audio eyewitness recordings, and timestamps.</li>
                <li>• <strong>Verification Credentials:</strong> Press pass verification documents or government ID (only if applying for verified press tier; encrypted and purged after verification).</li>
                <li>• <strong>Communications:</strong> Direct inquiries to our news desk, editorial inquiries, or support tickets.</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/60">
              <h5 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4 text-blue-500" />
                Automatically Collected Usage Data
              </h5>
              <ul className="text-xs space-y-1.5 text-zinc-600 dark:text-zinc-300">
                <li>• <strong>Player Interactions:</strong> Videos watched, stream quality selected, playback duration, and live ticker pause/resume actions.</li>
                <li>• <strong>Community Engagement:</strong> Debates joined, poll votes cast, and upvoted comments.</li>
                <li>• <strong>Diagnostic & Device Telemetry:</strong> Anonymized browser type, OS version, video codec compatibility, and crash traces.</li>
                <li>• <strong>Approximate Location:</strong> Broad metropolitan region (never precise GPS unless you explicitly tag a breaking news spot on the map).</li>
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-950 dark:text-blue-200">
            <div className="flex items-center gap-2 font-bold text-sm mb-1 text-blue-900 dark:text-blue-300">
              <Sparkles className="w-4 h-4 text-blue-500" />
              What We Never Collect or Sell
            </div>
            <p className="text-xs leading-relaxed text-blue-900/90 dark:text-blue-200/90">
              We do <strong>not</strong> sell your personal information to third-party data brokers. We do not track you across external unrelated websites, nor do we build shadow profiles for behavioral advertising brokers.
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'usage',
      number: '02',
      title: 'How We Use & Process Your Data',
      shortTitle: 'How Data Is Used',
      category: 'privacy',
      icon: Activity,
      summary: 'Data is used solely to deliver video broadcasts, curate personalized breaking news beats, and combat disinformation.',
      content: (
        <div className="space-y-4">
          <p>
            Videx News utilizes collected information under recognized legal bases (including legitimate interest, contractual necessity, and explicit consent) for the following explicit purposes:
          </p>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 text-xs font-bold">1</div>
              <div>
                <h5 className="font-bold text-sm text-zinc-900 dark:text-white">Delivering Broadcast Feeds & Video Transcoding</h5>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Optimizing multi-bitrate video delivery based on your device bandwidth, enabling low-latency live streaming, and caching trending local news near your region.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800">
              <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 text-xs font-bold">2</div>
              <div>
                <h5 className="font-bold text-sm text-zinc-900 dark:text-white">Editorial Fact-Checking & Misinformation Prevention</h5>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Running submitted media metadata against automated duplicate and synthetic-media detectors to flag generative AI deepfakes and preserve broadcast integrity.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800">
              <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 text-xs font-bold">3</div>
              <div>
                <h5 className="font-bold text-sm text-zinc-900 dark:text-white">Tailored News Recommendations (Opt-In / Controllable)</h5>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Serving you breaking headlines from topics you choose (e.g. World, Tech, Economy, Science) without trapping you in polarized algorithmic echo chambers.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800">
              <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 text-xs font-bold">4</div>
              <div>
                <h5 className="font-bold text-sm text-zinc-900 dark:text-white">Account Security & Threat Neutralization</h5>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Detecting credential stuffing, defending against DDoS attacks on live ticker infrastructure, and securing citizen journalist reporter communications.</p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'security-standards',
      number: '03',
      title: 'Enterprise Security Architecture & Encryption',
      shortTitle: 'Security & Encryption',
      category: 'safety',
      icon: Lock,
      summary: 'End-to-end TLS 1.3 in transit, AES-256 storage at rest, SOC 2 compliant datacenters, and zero-knowledge reporter vaults.',
      badge: 'AES-256',
      content: (
        <div className="space-y-4">
          <p>
            Videx News implements defense-in-depth security engineered for high-consequence journalistic operations where source confidentiality is critical.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                <Lock className="w-4 h-4" />
                Data In Transit
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                All network communication with Videx News requires <strong>TLS 1.3 encryption</strong> with strict HTTP Strict Transport Security (HSTS) and Perfect Forward Secrecy (PFS). Unencrypted HTTP calls are rejected at edge boundaries.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm">
                <Database className="w-4 h-4" />
                Data At Rest
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Databases, uploaded media archives, and user profiles are encrypted using industry-standard <strong>AES-256 encryption</strong> with automated KMS key rotation and role-isolated access privileges.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-bold text-sm">
                <Key className="w-4 h-4" />
                Multi-Factor Authentication (2FA)
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Mandatory for verified news editors, correspondents, and channel administrators using Time-based One-Time Passwords (TOTP) or hardware security keys (FIDO2/WebAuthn).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
                <ShieldCheck className="w-4 h-4" />
                Third-Party Security Audits
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Undergoes continuous vulnerability scanning, automated penetration testing, and independent SOC 2 Type II attestation to guarantee zero unauthorized data leakage.
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'reporter-safety',
      number: '04',
      title: 'Citizen Journalist & Source Protection',
      shortTitle: 'Source & Reporter Safety',
      category: 'safety',
      icon: UserCheck,
      summary: 'Robust metadata stripping, optional pseudonymity, and whistle-blower protections for investigative reports.',
      badge: 'Whistleblower Safe',
      content: (
        <div className="space-y-4">
          <p>
            Investigative journalism and eyewitness reporting can carry physical or legal risks in sensitive regions. Videx News has built specialized technological safeguards to shield news contributors.
          </p>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
            <h5 className="font-bold text-emerald-950 dark:text-emerald-200 text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Automated EXIF & Geo-Metadata Sanitization
            </h5>
            <p className="text-xs text-emerald-900/90 dark:text-emerald-200/90 leading-relaxed">
              When an eyewitness uploads raw camera video or photography, our ingress pipeline automatically scrubs sensitive EXIF metadata (camera serial numbers, focal aperture, precise GPS coordinates, device timestamps) from publicly streamed artifacts to prevent involuntary physical location triangulation.
            </p>
          </div>

          <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
            <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>Pseudonymous Byline Mode:</strong> Citizen journalists can publish validated news pieces under a verified pseudonym to protect their private identity while preserving public reporting integrity.</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>Subpoena Resistance & Legal Standing:</strong> Videx News will rigorously evaluate and legally contest any overly broad or illegitimate government demands to unmask protected whistleblowers or news sources under applicable Reporter's Shield Laws.</span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'community-moderation',
      number: '05',
      title: 'Community Safety, Harassment & 24/7 Moderation',
      shortTitle: 'Community & Moderation',
      category: 'safety',
      icon: Shield,
      summary: 'Proactive AI detection and 24/7 human Trust & Safety review against hate speech, doxxing, harassment, and deepfakes.',
      content: (
        <div className="space-y-4">
          <p>
            Videx News exists to empower fearless journalism, but public safety is absolute. We enforce unwavering safety standards across videos, livestreams, debate threads, and comment channels.
          </p>

          <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50">
            <h5 className="font-bold text-sm text-rose-900 dark:text-rose-200 flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              Zero-Tolerance Safety Violations
            </h5>
            <ul className="text-xs space-y-1.5 text-rose-800 dark:text-rose-300">
              <li>• <strong>Child Sexual Exploitation & Abuse (CSAE):</strong> Immediate account termination, automated hashing (PhotoDNA/MD5), and mandatory referral to NCMEC and international law enforcement.</li>
              <li>• <strong>Doxxing & Personal Identifying Disclosures:</strong> Publishing private phone numbers, home addresses, family details, or private financial records.</li>
              <li>• <strong>Violent Extremism & Terrorist Recruitment:</strong> Glorification of mass casualty events or coordinated militant propaganda.</li>
              <li>• <strong>Targeted Harassment & Coordinated Brigading:</strong> Organizing campaigns to silence or threaten journalists, debate participants, or public figures.</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 gap-3">
            <div>
              <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">Witnessed a safety or privacy violation?</h5>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Our Trust & Safety response unit reviews flagged incidents 24/7.</p>
            </div>
            <a
              href="mailto:admin@videxnews.com?subject=Urgent%20Safety%20Concern"
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition-colors shrink-0 flex items-center gap-1.5 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              File Expedited Report
            </a>
          </div>
        </div>
      )
    },
    {
      id: 'child-safety',
      number: '06',
      title: 'Child & Teen Safety (COPPA & Global Standards)',
      shortTitle: 'Child & Teen Safety',
      category: 'safety',
      icon: AlertCircle,
      summary: 'Strict 13+ age restriction, COPPA and Age-Appropriate Design Code compliance, and restricted content filters.',
      badge: '13+ Enforced',
      content: (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-950 dark:text-amber-200 space-y-2">
            <h5 className="font-bold text-sm text-amber-900 dark:text-amber-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Not Directed to Children Under 13
            </h5>
            <p className="text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
              Videx News is a general news broadcast service. In compliance with the U.S. <strong>Children's Online Privacy Protection Act (COPPA)</strong>, the EU General Data Protection Regulation (GDPR), and the UK Age-Appropriate Design Code, we do not knowingly solicit, collect, or store personal data from children under 13 years of age.
            </p>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
            If a parent or legal guardian discovers that their child under 13 has registered an account or provided personal details without consent, please notify our privacy compliance team at <span className="font-mono text-zinc-900 dark:text-white font-bold">admin@videxnews.com</span>. We will promptly delete all corresponding records, credentials, and video archives from our active systems.
          </p>

          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800">
            <h6 className="font-bold text-xs text-zinc-900 dark:text-white mb-1.5">Protections for Minors Aged 13–17:</h6>
            <ul className="text-xs space-y-1 text-zinc-600 dark:text-zinc-400 list-disc pl-4">
              <li>Direct messaging and location sharing default to strict private mode.</li>
              <li>Sensory/graphic sensitive content warnings are strictly applied on warzone and breaking accident news.</li>
              <li>Algorithmic profiling for targeted advertising is categorically turned off for detected minor accounts.</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'privacy-dashboard',
      number: '07',
      title: 'Interactive Privacy Dashboard & Data Controls',
      shortTitle: 'Your Privacy Dashboard',
      category: 'rights',
      icon: Sliders,
      summary: 'Take full control: toggle personalization, manage history, opt out of tracking, and download or purge your data.',
      badge: 'Interactive',
      content: (
        <div className="space-y-5">
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
            You hold total sovereignty over your Videx experience. Adjust your real-time privacy and telemetric preferences below. Changes save instantly across your session.
          </p>

          {/* Interactive Toggle Controls Matrix */}
          <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-700 pb-3">
              <span className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-500" />
                Live Privacy & Preference Toggles
              </span>
              {showSavedToast && (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full animate-in fade-in flex items-center gap-1">
                  <Check className="w-3 h-3" /> Saved!
                </span>
              )}
            </div>

            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">Personalized News Recommendations</div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Suggest headlines based on your news beat reading history.</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting('personalizedRecommendations')}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 shrink-0 ${
                    privacySettings.personalizedRecommendations ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                  aria-label="Toggle Personalized News Recommendations"
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    privacySettings.personalizedRecommendations ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">Watch History Tracking</div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Retain watched broadcast history for resuming playback across devices.</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting('watchHistoryTracking')}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 shrink-0 ${
                    privacySettings.watchHistoryTracking ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                  aria-label="Toggle Watch History Tracking"
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    privacySettings.watchHistoryTracking ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">Local Metropolitan News Feed</div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Surface breaking news alerts happening in your approximate city.</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting('locationBasedNews')}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 shrink-0 ${
                    privacySettings.locationBasedNews ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                  aria-label="Toggle Local Metropolitan News Feed"
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    privacySettings.locationBasedNews ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">Ad Personalization</div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Deliver contextual journalism sponsors instead of generic banners.</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting('adPersonalization')}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 shrink-0 ${
                    privacySettings.adPersonalization ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                  aria-label="Toggle Ad Personalization"
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    privacySettings.adPersonalization ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">Citizen Reporter Byline Masking</div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Enforce verified pseudonyms across public debates and comment threads.</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting('citizenReporterAnonymity')}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 shrink-0 ${
                    privacySettings.citizenReporterAnonymity ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                  aria-label="Toggle Citizen Reporter Byline Masking"
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    privacySettings.citizenReporterAnonymity ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>
            </div>
          </div>

          {/* Data Portability and Deletion Action Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 font-bold text-sm text-zinc-900 dark:text-white mb-1">
                  <Download className="w-4 h-4 text-blue-500" />
                  Export Personal Data Archive
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-4">
                  Request an instant, machine-readable JSON archive containing your watch history, report transcripts, and account preferences (GDPR Art. 20).
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportData}
                disabled={dataExportStatus === 'generating'}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
              >
                {dataExportStatus === 'generating' ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Packaging Archive...
                  </>
                ) : dataExportStatus === 'ready' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Archive Downloaded Again
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    Download Data Archive (.json)
                  </>
                )}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 font-bold text-sm text-zinc-900 dark:text-white mb-1">
                  <Trash2 className="w-4 h-4 text-rose-500" />
                  Right to Erasure ("Forget Me")
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-4">
                  Permanently purge your account, reporter credentials, watch telemetry, and identity markers from Videx News servers within 30 days.
                </p>
              </div>
              <a
                href="mailto:admin@videxnews.com?subject=GDPR%20Erasure%20Request%20-%20Videx%20News"
                className="w-full py-2.5 px-4 rounded-xl bg-zinc-200 dark:bg-zinc-700/80 hover:bg-rose-100 hover:text-rose-700 dark:hover:bg-rose-950/60 dark:hover:text-rose-300 text-zinc-800 dark:text-zinc-200 font-bold text-xs transition-colors flex items-center justify-center gap-2 text-center"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Initiate Erasure Request
              </a>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'global-rights',
      number: '08',
      title: 'Jurisdiction Rights: GDPR, CCPA/CPRA & Global Privacy',
      shortTitle: 'GDPR, CCPA & Global Rights',
      category: 'rights',
      icon: Globe,
      summary: 'Specific statutory legal disclosures for European Union (GDPR), California (CCPA/CPRA), UK, and Brazilian (LGPD) citizens.',
      content: (
        <div className="space-y-4">
          <p>
            Depending on your jurisdiction, international data protection statutes grant you specific legal rights concerning your personal data. Videx News honors these rights unconditionally.
          </p>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800">
              <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white flex items-center gap-2 mb-2">
                <Globe className="w-4 h-4 text-blue-500" />
                European Union & UK Residents (GDPR / UK GDPR)
              </h5>
              <div className="text-xs text-zinc-600 dark:text-zinc-400 space-y-1 leading-relaxed">
                <p>You possess the statutory right to: <strong>Access</strong> (Art. 15), <strong>Rectification</strong> (Art. 16), <strong>Erasure / Right to be Forgotten</strong> (Art. 17), <strong>Restriction of Processing</strong> (Art. 18), <strong>Data Portability</strong> (Art. 20), and <strong>Right to Object</strong> (Art. 21). You also have the right to lodge a complaint with your local EU Data Protection Authority (DPA).</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800">
              <h5 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white flex items-center gap-2 mb-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                California Consumers (CCPA & CPRA)
              </h5>
              <div className="text-xs text-zinc-600 dark:text-zinc-400 space-y-1.5 leading-relaxed">
                <p>Under the California Consumer Privacy Act and California Privacy Rights Act:
                </p>
                <ul className="list-disc pl-4 space-y-1">
                  <li><strong>Notice at Collection:</strong> We disclose categories of personal information collected at or before collection.</li>
                  <li><strong>Do Not Sell or Share My Personal Information:</strong> Videx News does <em>not</em> sell or share personal information for cross-context behavioral advertising.</li>
                  <li><strong>Non-Discrimination:</strong> We will never penalize, degrade streaming speeds, or deny access to viewers who exercise their statutory privacy rights.</li>
                  <li><strong>Limiting Use of Sensitive Personal Information:</strong> We only process sensitive personal information for necessary operational broadcast functions.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'cookies',
      number: '09',
      title: 'Cookies, Local Storage & Tracking Technologies',
      shortTitle: 'Cookies & Storage Policy',
      category: 'privacy',
      icon: Database,
      summary: 'Essential cookies for sessions and video player state; zero third-party surveillance cookies.',
      content: (
        <div className="space-y-4">
          <p>
            Videx News uses cookies, web beacons, and browser LocalStorage to provide a functional and reliable broadcast environment.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                  <th className="py-2.5 px-3 font-bold">Category</th>
                  <th className="py-2.5 px-3 font-bold">Purpose</th>
                  <th className="py-2.5 px-3 font-bold">Duration</th>
                  <th className="py-2.5 px-3 font-bold">Necessity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-300">
                <tr>
                  <td className="py-2.5 px-3 font-semibold">Strictly Essential</td>
                  <td className="py-2.5 px-3">Session authentication, CSRF tokens, CDN edge routing.</td>
                  <td className="py-2.5 px-3">Session / 30 Days</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-600 dark:text-emerald-400">Mandatory</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold">Preferences</td>
                  <td className="py-2.5 px-3">Dark/light mode theme, video player volume, audio mute state.</td>
                  <td className="py-2.5 px-3">Persistent (1 Year)</td>
                  <td className="py-2.5 px-3 text-zinc-500">User Choice</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold">Performance & Ticker</td>
                  <td className="py-2.5 px-3">Buffering telemetry, ticker update caches, stream latency.</td>
                  <td className="py-2.5 px-3">Session</td>
                  <td className="py-2.5 px-3 text-zinc-500">Configurable</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold">Third-Party Tracking</td>
                  <td className="py-2.5 px-3">Cross-site behavioral data aggregators.</td>
                  <td className="py-2.5 px-3">None</td>
                  <td className="py-2.5 px-3 font-bold text-rose-600 dark:text-rose-400">Blocked by Default</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )
    },
    {
      id: 'contact-dpo',
      number: '10',
      title: 'Data Protection Officer (DPO) & Regulatory Contact',
      shortTitle: 'DPO & Contact Info',
      category: 'rights',
      icon: Mail,
      summary: 'Direct contact channels for our independent Data Protection Officer, regulatory inquiries, and privacy escalations.',
      content: (
        <div className="space-y-4">
          <p>
            If you have inquiries, complaints, or need assistance regarding our privacy architecture or safety mechanisms, you can contact our dedicated Data Protection Officer:
          </p>

          <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-xs uppercase font-bold text-zinc-400 tracking-wider">Data Protection Officer</span>
                <p className="text-sm font-bold text-zinc-900 dark:text-white mt-0.5">Videx News Trust & Compliance Office</p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Attn: Legal & Privacy Governance</p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">100 Newsroom Plaza, Media District</p>
              </div>

              <div>
                <span className="text-xs uppercase font-bold text-zinc-400 tracking-wider">Direct Digital Desks</span>
                <div className="mt-1 space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-blue-500" />
                    <span>General Privacy: <a href="mailto:admin@videxnews.com" className="font-mono text-blue-600 dark:text-blue-400 underline">admin@videxnews.com</a></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5 text-rose-500" />
                    <span>Trust & Safety: <a href="mailto:admin@videxnews.com" className="font-mono text-rose-600 dark:text-rose-400 underline">admin@videxnews.com</a></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Data Protection Officer: <a href="mailto:admin@videxnews.com" className="font-mono text-emerald-600 dark:text-emerald-400 underline">admin@videxnews.com</a></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    }
  ], [privacySettings, showSavedToast, dataExportStatus]);

  // Frequently Asked Questions
  const faqs = [
    {
      q: "Does Videx News sell my viewing habits or search queries?",
      a: "No. Videx News never sells, rents, or licenses personal information, video watch records, or reader telemetry to commercial data brokers. Our revenue is generated via verified news subscriptions, broadcast sponsorships, and direct creator contributions."
    },
    {
      q: "How does Videx protect eyewitness citizen journalists from retaliation?",
      a: "Our ingestion system automatically strips location and device EXIF metadata from uploaded footage. Furthermore, contributors can publish under verified pseudonyms while retaining journalistic legitimacy."
    },
    {
      q: "Can I download or delete all my watch history and comments?",
      a: "Yes. Use our Interactive Privacy Dashboard above to export a full machine-readable JSON archive or trigger a complete permanent account erasure under GDPR Article 17 and CCPA."
    },
    {
      q: "How does Videx handle deepfakes and artificial intelligence media?",
      a: "All submitted reports pass through automated synthetic media detectors. Creators are required by our Terms of Service to label AI-assisted or generated content. Deceptive deepfakes impersonating public figures or manufacturing false breaking crises are immediately taken down."
    },
    {
      q: "What is your turnaround time for Privacy and Safety reports?",
      a: "Urgent physical safety and child safety reports are triaged within minutes by our 24/7 Trust & Safety center. GDPR/CCPA data access requests are formally fulfilled within 30 calendar days."
    }
  ];

  // Filtered sections based on search and tab
  const filteredSections = useMemo(() => {
    return sections.filter((sec) => {
      const matchesTab = activeTab === 'all' || sec.category === activeTab;
      if (!matchesTab) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        sec.title.toLowerCase().includes(q) ||
        sec.summary.toLowerCase().includes(q) ||
        sec.shortTitle.toLowerCase().includes(q)
      );
    });
  }, [sections, activeTab, searchQuery]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 animate-in fade-in duration-300">
      
      {/* Top Header Bar / Back button */}
      <div className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack && <BackButton onClick={onBack} />}
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-extrabold text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Videx Legal & Trust Hub
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors"
            title="Copy shareable link"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Share</span>
              </>
            )}
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors"
            title="Print Privacy Policy"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>
        </div>
      </div>

      {/* Hero Header Section */}
      <div className="relative overflow-hidden bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 py-12 sm:py-16 px-4 sm:px-6">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-blue-500/5 to-purple-500/5 pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/10 dark:bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100/80 dark:bg-emerald-950/70 border border-emerald-300/60 dark:border-emerald-800/80 text-emerald-800 dark:text-emerald-300 text-xs font-bold mb-5 shadow-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Official Videx News Privacy & Trust Architecture</span>
            <span className="px-1.5 py-0.2 rounded bg-emerald-200 dark:bg-emerald-800 text-[10px] font-extrabold uppercase">
              v4.2 Certified
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-zinc-900 dark:text-white mb-5 leading-tight">
            Privacy Policy & <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600">Safety Center</span>
          </h1>

          <p className="text-sm sm:text-lg text-zinc-600 dark:text-zinc-300 max-w-3xl mx-auto leading-relaxed mb-6">
            Your trust is the bedrock of our journalism. Understand how Videx protects your personal data, shields eyewitness reporters, enforces community standards, and guarantees complete sovereign control over your information.
          </p>

          {/* Metadata badges strip */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-zinc-500 dark:text-zinc-400 font-medium pt-4 border-t border-zinc-200/80 dark:border-zinc-800">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              Effective Date: <strong className="text-zinc-700 dark:text-zinc-200">October 12, 2026</strong>
            </span>
            <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
            <span className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-zinc-400" />
              Standard: <strong className="text-zinc-700 dark:text-zinc-200">GDPR, CCPA/CPRA, COPPA</strong>
            </span>
            <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-500" />
              Encryption: <strong className="text-zinc-700 dark:text-zinc-200">TLS 1.3 & AES-256</strong>
            </span>
          </div>

          {/* Quick Pillar Cards */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-sm text-zinc-900 dark:text-white mb-1">Zero Data Selling</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                We never monetize your private reading records or personal profiles to third-party ad brokers.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
              <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                <UserCheck className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-sm text-zinc-900 dark:text-white mb-1">Source Protection</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                EXIF camera metadata is scrubbed automatically to safeguard investigative and citizen journalists.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
              <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-3">
                <Sliders className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-sm text-zinc-900 dark:text-white mb-1">Total Control</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Instant interactive toggles for recommendations, telemetry, tracking, and instant JSON data download.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
              <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-3">
                <Shield className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-sm text-zinc-900 dark:text-white mb-1">24/7 Trust & Safety</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Zero tolerance for harassment, doxxing, child endangerment, or malicious AI deepfakes.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start">

          {/* Sticky Left Navigation Sidebar */}
          <div className="w-full lg:w-80 shrink-0 lg:sticky lg:top-20 z-10 space-y-4">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Navigation & Filters
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                  {sections.length} Chapters
                </span>
              </div>

              {/* Category Tab Selector */}
              <div className="grid grid-cols-4 gap-1 p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-xl mb-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className={`py-1 text-[11px] font-bold rounded-lg transition-colors ${
                    activeTab === 'all'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('privacy')}
                  className={`py-1 text-[11px] font-bold rounded-lg transition-colors ${
                    activeTab === 'privacy'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  Privacy
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('safety')}
                  className={`py-1 text-[11px] font-bold rounded-lg transition-colors ${
                    activeTab === 'safety'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  Safety
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('rights')}
                  className={`py-1 text-[11px] font-bold rounded-lg transition-colors ${
                    activeTab === 'rights'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  Rights
                </button>
              </div>

              {/* Search Within Privacy Policy */}
              <div className="relative mb-4">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter privacy terms..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-800/80 border border-transparent focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-900 text-zinc-900 dark:text-white outline-none transition-all placeholder:text-zinc-400"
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
              <nav className="space-y-1 max-h-[calc(100vh-320px)] overflow-y-auto pr-1">
                {filteredSections.map((sec) => {
                  const Icon = sec.icon;
                  const isActive = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => scrollToSection(sec.id)}
                      className={`w-full flex items-center justify-between text-left px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-200/80 dark:border-emerald-800/80'
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          isActive 
                            ? 'bg-emerald-200/70 dark:bg-emerald-800/60 text-emerald-900 dark:text-emerald-200' 
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                        }`}>
                          {sec.number}
                        </span>
                        <span className="truncate">{sec.shortTitle}</span>
                      </div>
                      <Icon className={`w-3.5 h-3.5 shrink-0 ml-1.5 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-400'}`} />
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
                <span>DPO Desk:</span>
                <a
                  href="mailto:admin@videxnews.com"
                  className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" />
                  admin@videxnews.com
                </a>
              </div>
            </div>

            {/* Quick Link to Terms */}
            {onNavigate && (
              <div className="p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 flex items-center justify-between">
                <span>View Full Terms of Service</span>
                <button
                  type="button"
                  onClick={() => onNavigate('Terms')}
                  className="font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                >
                  Terms <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Right Content Area: Detailed Policy Sections */}
          <div className="flex-1 min-w-0 space-y-8">
            {filteredSections.map((sec) => {
              const Icon = sec.icon;
              return (
                <article
                  key={sec.id}
                  id={sec.id}
                  className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-sm scroll-mt-24 transition-all"
                >
                  {/* Section Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 shrink-0">
                        <Icon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          Section {sec.number}
                        </div>
                        <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white">
                          {sec.title}
                        </h2>
                      </div>
                    </div>

                    {sec.badge && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                        {sec.badge}
                      </span>
                    )}
                  </div>

                  {/* Plain English Summary Callout */}
                  <div className="mb-5 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border-l-4 border-emerald-500 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                    <strong className="text-zinc-900 dark:text-white">Summary: </strong>
                    {sec.summary}
                  </div>

                  {/* Section Body */}
                  <div className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {sec.content}
                  </div>
                </article>
              );
            })}

            {/* Enterprise Security Certifications Strip */}
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-sm text-center">
              <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-4">
                Enterprise Regulatory & Compliance Standards
              </h3>
              <div className="flex flex-wrap justify-center gap-3">
                {[
                  'ISO/IEC 27001 Certified',
                  'SOC 2 Type II Audited',
                  'GDPR (EU/UK) Compliant',
                  'CCPA & CPRA Ready',
                  'COPPA Safe Harbor Protocol',
                  'TLS 1.3 Strict Transport',
                  'End-to-End AES-256 Storage'
                ].map((cert, i) => (
                  <div
                    key={i}
                    className="px-3.5 py-1.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 rounded-xl flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{cert}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Frequently Asked Questions Accordion */}
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                    Privacy & Safety Frequently Asked Questions
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Clear answers to questions asked by viewers, reporters, and media editors.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {faqs.map((faq, index) => {
                  const isOpen = expandedFaq === index;
                  return (
                    <div
                      key={index}
                      className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedFaq(isOpen ? null : index)}
                        className="w-full p-4 text-left flex items-center justify-between gap-4 bg-zinc-50/50 dark:bg-zinc-800/30 hover:bg-zinc-100/50 dark:hover:bg-zinc-800/60 transition-colors"
                      >
                        <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                          {faq.q}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-zinc-500 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-zinc-500 shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="p-4 bg-white dark:bg-zinc-900 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed border-t border-zinc-200/60 dark:border-zinc-800">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Direct Legal & Escalation Notice Footer Box */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
              <div className="space-y-1 text-center sm:text-left">
                <h4 className="text-base sm:text-lg font-bold">Have an urgent privacy request or emergency safety report?</h4>
                <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
                  Our Data Protection Officer and Trust & Safety rapid response team are available 24 hours a day, 7 days a week.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href="mailto:admin@videxnews.com"
                  className="px-5 py-2.5 bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-bold rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
                >
                  <Mail className="w-4 h-4 text-emerald-700" />
                  Contact Privacy Desk
                </a>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
