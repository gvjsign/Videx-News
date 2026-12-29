import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  FileWarning,
  Copyright,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  ExternalLink,
  Scissors,
  VolumeX,
  RefreshCw,
  Send,
  Download,
  Plus,
  Play,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Award,
  BookOpen,
  Info,
  Filter,
  Search,
  RotateCcw,
  Check,
  X,
  Mail,
  Scale,
  EyeOff,
  Eye,
  DollarSign,
  Music,
  FileText,
  Sparkles,
} from 'lucide-react';
import { Video, VideoStrike, StrikeType, StrikeStatus } from '../types';
import { formatStrikeDate } from '../utils/dateUtils';

interface VideoStrikesPageProps {
  videos?: Video[];
  onSelectVideo?: (video: Video) => void;
  onNavigateToTab?: (tab: string) => void;
  initialShowPolicySchool?: boolean;
}

export const VideoStrikesPage: React.FC<VideoStrikesPageProps> = ({
  videos = [],
  onSelectVideo,
  onNavigateToTab,
  initialShowPolicySchool = false,
}) => {
  // Toast notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Initial Strikes & Claims State
  const [strikes, setStrikes] = useState<VideoStrike[]>([
    {
      id: 'strike-cp-101',
      videoId: 'v-investigation-1',
      videoTitle: 'Live Investigation: Silicon Valley Robotics Expo Keynote',
      videoThumbnail:
        'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=500&auto=format&fit=crop&q=80',
      videoDuration: '14:20',
      strikeType: 'copyright',
      severity: 'strike_1',
      status: 'active',
      claimant: 'Apex Global Media Rights LLC',
      claimantContact: 'dmca-notices@apexmedia.corp',
      claimedWork: 'Robotics Future Tech Keynote Audio Track #4',
      claimedSegment: {
        start: '04:15',
        end: '05:42',
        startSeconds: 255,
        endSeconds: 342,
      },
      reason: 'Unauthorized use of copyrighted sound recording and broadcast stream segment.',
      details:
        'A formal DMCA takedown notification was submitted by the copyright owner. Your video has been removed from public view and a copyright strike has been applied to your channel.',
      issuedDate: '2026-08-12',
      expiresDate: '2026-11-10',
      daysRemaining: 72,
      impactOnChannel: 'Upload restrictions active (1 of 3 strikes). Live streaming disabled for 7 days.',
      impactOnMonetization: 'ineligible',
      visibility: 'blocked_globally',
    },
    {
      id: 'strike-cg-201',
      videoId: 'v-breaking-2',
      videoTitle: 'Breaking Analysis: High-Speed Downtown Police Pursuit & Crash',
      videoThumbnail:
        'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=500&auto=format&fit=crop&q=80',
      videoDuration: '08:45',
      strikeType: 'guidelines',
      severity: 'warning',
      status: 'active',
      claimant: 'Videx Safety & Trust System',
      policyViolated: 'Violent & Graphic Content Policy',
      reason: 'Raw unedited collision footage without sufficient journalistic context or age gate.',
      details:
        'Your content violated Videx Community Guidelines on graphic footage. Because this is your first offense, you received a warning. Completing Policy School will allow this warning to expire.',
      issuedDate: '2026-07-28',
      expiresDate: '2026-10-26',
      daysRemaining: 57,
      impactOnChannel: 'No penalty strike applied (Warning status). Future violations will result in Strike 1.',
      impactOnMonetization: 'ineligible',
      visibility: 'blocked_partially',
    },
    {
      id: 'claim-cid-301',
      videoId: 'v-tech-weekly',
      videoTitle: 'Weekly Tech Roundup: Quantum Computing Breakthroughs & AI Tools',
      videoThumbnail:
        'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop&q=80',
      videoDuration: '18:10',
      strikeType: 'content_id',
      severity: 'content_claim',
      status: 'active',
      claimant: 'ElectroBeats Audio Publishing Ltd.',
      claimantContact: 'licensing@electrobeats.audio',
      claimedWork: 'Cyberpunk Synthwave Ambience (Instrumental)',
      claimedSegment: {
        start: '01:05',
        end: '02:30',
        startSeconds: 65,
        endSeconds: 150,
      },
      reason: 'Automated Content ID audio match in background music.',
      details:
        'The copyright holder allows your video to remain public, but ad revenue from this video is being shared or redirected to the claimant.',
      issuedDate: '2026-08-01',
      impactOnChannel: 'No strike on your channel. Public visibility is unaffected.',
      impactOnMonetization: 'shared_with_claimant',
      visibility: 'public',
    },
    {
      id: 'strike-res-401',
      videoId: 'v-documentary-old',
      videoTitle: 'Deep Dive: Renewable Energy Grid Transition & Grid Battery Storage',
      videoThumbnail:
        'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=500&auto=format&fit=crop&q=80',
      videoDuration: '22:30',
      strikeType: 'copyright',
      severity: 'strike_1',
      status: 'resolved',
      claimant: 'Solaris Visionary Films',
      claimedWork: 'Solar Farm Aerial Drone Montage',
      reason: 'Claimant retracted DMCA claim after fair use journalistic review.',
      details:
        'Dispute submitted under Fair Use for News & Educational Reporting was approved. The strike was removed and full monetization was restored to your video.',
      issuedDate: '2026-04-10',
      impactOnChannel: 'Strike removed. Channel in full good standing.',
      impactOnMonetization: 'monetized',
      visibility: 'public',
    },
  ]);

  // Filter state
  const [filterType, setFilterType] = useState<'all' | 'copyright' | 'guidelines' | 'content_id' | 'resolved'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Strike for Modal / Dispute / Appeal
  const [selectedStrike, setSelectedStrike] = useState<VideoStrike | null>(null);
  const [activeModalAction, setActiveModalAction] = useState<
    'details' | 'dispute' | 'counter_notice' | 'trim' | 'mute' | 'retract' | null
  >(null);

  // Form State for Dispute / Appeal
  const [appealReasonType, setAppealReasonType] = useState<string>('fair_use');
  const [appealStatement, setAppealStatement] = useState<string>('');
  const [appealConsentTerms, setAppealConsentTerms] = useState<boolean>(false);
  const [isSubmittingAppeal, setIsSubmittingAppeal] = useState<boolean>(false);

  // Replacement Track for Mute / Replace
  const [selectedReplacementTrack, setSelectedReplacementTrack] = useState<string>('Videx Royalty-Free Tech Horizon (Free)');

  // Policy / Copyright School State
  const [showPolicySchool, setShowPolicySchool] = useState<boolean>(initialShowPolicySchool);
  const [schoolQuestionIdx, setSchoolQuestionIdx] = useState<number>(0);
  const [schoolAnswers, setSchoolAnswers] = useState<Record<number, number>>({});
  const [schoolCompleted, setSchoolCompleted] = useState<boolean>(false);

  React.useEffect(() => {
    if (initialShowPolicySchool) {
      setShowPolicySchool(true);
      setSchoolQuestionIdx(0);
      setSchoolAnswers({});
      setSchoolCompleted(false);
    }
  }, [initialShowPolicySchool]);

  // Quiz Questions
  const QUIZ_QUESTIONS = [
    {
      question: 'Which of the following is an example of protected Fair Use under copyright law?',
      options: [
        'Uploading a complete copyrighted movie because you included a link in description',
        'Using a 15-second clip of a televised speech to criticize and report news commentary on it',
        'Downloading a popular song and playing it as full background music in a gaming video',
        'Claiming "No copyright infringement intended" in your video description',
      ],
      correct: 1,
      explanation:
        'Fair use permits limited use of copyrighted material for transformative purposes such as criticism, commentary, news reporting, and scholarship.',
    },
    {
      question: 'What happens when a channel receives its FIRST Community Guidelines strike (not warning)?',
      options: [
        'The channel is immediately terminated forever',
        'Uploads, live streams, and community posts are frozen for 1 week; strike expires in 90 days',
        'Nothing happens and the strike disappears in 24 hours',
        'All past subscriber counts are reset to zero',
      ],
      correct: 1,
      explanation:
        'The 1st strike freezes uploading, live streaming, and publishing for 1 week, and the strike remains on the channel for 90 days.',
    },
    {
      question: 'What is the key difference between a Content ID claim and a Copyright Strike?',
      options: [
        'There is no difference; both result in channel suspension',
        'A Content ID claim does NOT give your channel a penalty strike; it only manages monetization or viewing rules',
        'Content ID claims are always illegal',
        'Copyright strikes only apply to live streams',
      ],
      correct: 1,
      explanation:
        'Content ID claims are automated system matches that usually claim ad revenue without applying a punitive strike to your channel standing.',
    },
    {
      question: 'How many active strikes within a 90-day period will result in permanent channel termination?',
      options: ['1 strike', '2 strikes', '3 strikes', '10 strikes'],
      correct: 2,
      explanation:
        'Receiving 3 active strikes within any rolling 90-day window results in channel termination and removal of all videos.',
    },
  ];

  // Simulation: Add Mock Strike to test features
  const handleSimulateStrike = (type: StrikeType) => {
    const newId = `strike-${Date.now()}`;
    const randomVideo = videos.length > 0 ? videos[Math.floor(Math.random() * videos.length)] : null;
    const title = randomVideo ? randomVideo.title : 'Global Climate Summit 2026 Special Broadcast';
    const thumb = randomVideo ? randomVideo.thumbnailUrl : 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=500&auto=format&fit=crop&q=80';

    let newStrike: VideoStrike;
    if (type === 'copyright') {
      newStrike = {
        id: newId,
        videoId: randomVideo?.id || 'v-simulated-1',
        videoTitle: title,
        videoThumbnail: thumb,
        videoDuration: '11:35',
        strikeType: 'copyright',
        severity: 'strike_1',
        status: 'active',
        claimant: 'Universal Broadcast Network DMCA Team',
        claimantContact: 'claims@universal-network.media',
        claimedWork: 'Live Summit Feed Broadcast Segment 03',
        claimedSegment: {
          start: '02:20',
          end: '03:45',
          startSeconds: 140,
          endSeconds: 225,
        },
        reason: 'DMCA Takedown notice received for uncredited broadcast rebroadcast.',
        details:
          'A formal copyright complaint was filed. The video is currently blocked and 1 copyright strike is active on your channel.',
        issuedDate: '2026-08-30',
        expiresDate: '2026-11-28',
        daysRemaining: 90,
        impactOnChannel: 'Upload restrictions active. Strike expires in 90 days.',
        impactOnMonetization: 'ineligible',
        visibility: 'blocked_globally',
      };
    } else if (type === 'guidelines') {
      newStrike = {
        id: newId,
        videoId: randomVideo?.id || 'v-simulated-2',
        videoTitle: title,
        videoThumbnail: thumb,
        videoDuration: '09:50',
        strikeType: 'guidelines',
        severity: 'strike_1',
        status: 'active',
        claimant: 'Videx Community Standards Review Team',
        policyViolated: 'Misinformation & Medical Claims Policy',
        reason: 'Unverified medical claims regarding unapproved health treatments.',
        details:
          'Our review team determined this video violates Videx Community Standards. 1 Community Guidelines strike has been issued.',
        issuedDate: '2026-08-30',
        expiresDate: '2026-11-28',
        daysRemaining: 90,
        impactOnChannel: '1 week upload suspension. Strike expires in 90 days.',
        impactOnMonetization: 'ineligible',
        visibility: 'blocked_globally',
      };
    } else {
      newStrike = {
        id: newId,
        videoId: randomVideo?.id || 'v-simulated-3',
        videoTitle: title,
        videoThumbnail: thumb,
        videoDuration: '15:20',
        strikeType: 'content_id',
        severity: 'content_claim',
        status: 'active',
        claimant: 'SoundCloud Masters Licensing',
        claimantContact: 'contentid@sc-masters.com',
        claimedWork: 'Electronic Pulse Wave (Original Mix)',
        claimedSegment: {
          start: '00:45',
          end: '02:10',
          startSeconds: 45,
          endSeconds: 130,
        },
        reason: 'Automated audio match in soundtrack.',
        details: 'Ad revenue is currently shared with the rights owner. Your channel is not penalized.',
        issuedDate: '2026-08-30',
        impactOnChannel: 'No channel penalty strike.',
        impactOnMonetization: 'shared_with_claimant',
        visibility: 'public',
      };
    }

    setStrikes([newStrike, ...strikes]);
    showToast(`Simulated ${type.replace('_', ' ').toUpperCase()} strike added to your dashboard.`);
  };

  // Submit Dispute / Appeal
  const handleSubmitAppeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStrike || !appealStatement.trim()) return;

    setIsSubmittingAppeal(true);
    setTimeout(() => {
      setIsSubmittingAppeal(false);
      setStrikes(
        strikes.map((s) =>
          s.id === selectedStrike.id
            ? {
                ...s,
                status: 'in_appeal',
                appealDetails: {
                  appealedDate: '2026-08-30',
                  appealReason: appealStatement,
                  status: 'pending',
                  responseMessage: 'Your appeal has been forwarded to the claimant. They have 30 days to respond.',
                },
              }
            : s
        )
      );
      setActiveModalAction(null);
      setSelectedStrike(null);
      setAppealStatement('');
      setAppealConsentTerms(false);
      showToast('Dispute / Appeal submitted successfully! Review period initiated (up to 30 days).');
    }, 1500);
  };

  // Trim Out Claimed Segment
  const handleTrimSegment = (strikeId: string) => {
    setStrikes(
      strikes.map((s) =>
        s.id === strikeId
          ? {
              ...s,
              status: 'trimmed',
              impactOnMonetization: 'monetized',
              visibility: 'public',
              details: 'Claimed segment was trimmed out using Videx Smart Editor. Claim and strike resolved!',
            }
          : s
      )
    );
    setActiveModalAction(null);
    setSelectedStrike(null);
    showToast('Claimed video segment successfully trimmed! Strike resolved and video restored.');
  };

  // Mute Claimed Audio
  const handleMuteAudio = (strikeId: string) => {
    setStrikes(
      strikes.map((s) =>
        s.id === strikeId
          ? {
              ...s,
              status: 'resolved',
              impactOnMonetization: 'monetized',
              visibility: 'public',
              details: `Claimed audio was muted and replaced with "${selectedReplacementTrack}". Strike resolved!`,
            }
          : s
      )
    );
    setActiveModalAction(null);
    setSelectedStrike(null);
    showToast('Audio replaced with royalty-free track! Claim resolved and 100% monetization restored.');
  };

  // Retract Strike simulation
  const handleRequestRetraction = (strikeId: string) => {
    showToast('Formal retraction request email sent to claimant copyright team.');
    setActiveModalAction(null);
    setSelectedStrike(null);
  };

  // Filtered Strikes
  const filteredStrikes = useMemo(() => {
    return strikes.filter((s) => {
      if (filterType === 'copyright' && s.strikeType !== 'copyright') return false;
      if (filterType === 'guidelines' && s.strikeType !== 'guidelines') return false;
      if (filterType === 'content_id' && s.strikeType !== 'content_id') return false;
      if (filterType === 'resolved' && s.status !== 'resolved' && s.status !== 'trimmed' && s.status !== 'expired')
        return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          s.videoTitle.toLowerCase().includes(q) ||
          s.claimant.toLowerCase().includes(q) ||
          s.reason.toLowerCase().includes(q) ||
          (s.claimedWork && s.claimedWork.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [strikes, filterType, searchQuery]);

  // Statistics
  const copyrightStrikesCount = strikes.filter(
    (s) => s.strikeType === 'copyright' && s.status === 'active' && s.severity !== 'warning'
  ).length;
  const guidelinesStrikesCount = strikes.filter(
    (s) => s.strikeType === 'guidelines' && s.status === 'active' && s.severity !== 'warning'
  ).length;
  const warningsCount = strikes.filter((s) => s.severity === 'warning' && s.status === 'active').length;
  const contentIdClaimsCount = strikes.filter((s) => s.strikeType === 'content_id' && s.status === 'active').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300 w-full" id="video-strikes-page">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-2xl flex items-center gap-3 text-sm font-bold border border-zinc-700/50 animate-in slide-in-from-bottom-5">
          <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <Check className="w-4 h-4" />
          </div>
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}




        {/* Channel Health Status Meters (3-Strike System Visualizers) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 pt-6 border-t border-zinc-800">
          {/* Copyright Strikes Meter */}
          <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Copyright className="w-4 h-4 text-red-400" />
                <span className="text-sm font-bold text-zinc-200">Copyright Strikes</span>
              </div>
              <span
                className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                  copyrightStrikesCount === 0
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : copyrightStrikesCount === 1
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                {copyrightStrikesCount} of 3 Strikes
              </span>
            </div>

            {/* 3 Step Bar */}
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((step) => {
                const isTriggered = copyrightStrikesCount >= step;
                return (
                  <div key={step} className="space-y-1">
                    <div
                      className={`h-2.5 rounded-full transition-colors ${
                        isTriggered ? 'bg-red-500 shadow-sm shadow-red-500/50' : 'bg-zinc-800'
                      }`}
                    />
                    <span className="text-xs text-zinc-500 block text-center font-semibold">
                      {step === 1 ? '1-Wk Freeze' : step === 2 ? '2-Wk Freeze' : 'Termination'}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-zinc-400 leading-normal">
              {copyrightStrikesCount === 0
                ? 'Your channel has 0 copyright strikes. Keep creating original content or using licensed assets.'
                : '1 active strike. Uploads may be delayed. Strikes automatically expire after 90 days or if counter-notification succeeds.'}
            </p>
          </div>

          {/* Community Guidelines Strikes Meter */}
          <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-bold text-zinc-200">Community Guidelines Strikes</span>
              </div>
              <span
                className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                  warningsCount > 0
                    ? 'bg-amber-500/20 text-amber-400'
                    : guidelinesStrikesCount === 0
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                {warningsCount > 0
                  ? '1 Warning (No Strike)'
                  : `${guidelinesStrikesCount} of 3 Strikes`}
              </span>
            </div>

            {/* 3 Step Bar + Warning */}
            <div className="grid grid-cols-4 gap-2">
              {['Warning', 'Strike 1', 'Strike 2', 'Strike 3'].map((step, idx) => {
                const isWarningActive = idx === 0 && warningsCount > 0;
                const isStrikeActive = idx > 0 && guidelinesStrikesCount >= idx;
                return (
                  <div key={step} className="space-y-1">
                    <div
                      className={`h-2.5 rounded-full transition-colors ${
                        isWarningActive
                          ? 'bg-amber-400 shadow-sm shadow-amber-400/50'
                          : isStrikeActive
                          ? 'bg-red-500 shadow-sm shadow-red-500/50'
                          : 'bg-zinc-800'
                      }`}
                    />
                    <span className="text-xs text-zinc-500 block text-center font-semibold">{step}</span>
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-zinc-400 leading-normal">
              {warningsCount > 0
                ? 'You have 1 initial warning. Complete the Policy Training School to allow this warning to expire in 90 days.'
                : guidelinesStrikesCount === 0
                ? 'Your channel complies with all Community Guidelines and safety policies.'
                : '1 active strike. Refrain from policy breaches to avoid further channel penalties.'}
            </p>
          </div>
        </div>

      {/* FILTER TABS & SEARCH BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Sub-Filters */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'all', label: `All Notices (${strikes.length})`, icon: Filter },
            {
              id: 'copyright',
              label: `Copyright Strikes (${strikes.filter((s) => s.strikeType === 'copyright').length})`,
              icon: Copyright,
            },
            {
              id: 'guidelines',
              label: `Guidelines (${strikes.filter((s) => s.strikeType === 'guidelines').length})`,
              icon: AlertTriangle,
            },
            {
              id: 'content_id',
              label: `Content ID Claims (${strikes.filter((s) => s.strikeType === 'content_id').length})`,
              icon: Music,
            },
            {
              id: 'resolved',
              label: `Resolved & Trimmed (${
                strikes.filter(
                  (s) => s.status === 'resolved' || s.status === 'trimmed' || s.status === 'expired'
                ).length
              })`,
              icon: CheckCircle2,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = filterType === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterType(tab.id as any)}
                id={`filter-strikes-${tab.id}`}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-sm font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md'
                    : 'bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title, claimant, or work..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>
      </div>

      {/* STRIKES & CLAIMS LIST */}
      <div className="space-y-4">
        {filteredStrikes.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">No Strikes or Claims Found</h3>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">
              {searchQuery
                ? 'No matching claims for your search query.'
                : 'Your channel is clear of active notices in this filter category!'}
            </p>
          </div>
        ) : (
          filteredStrikes.map((strike) => {
            const isResolved =
              strike.status === 'resolved' || strike.status === 'trimmed' || strike.status === 'expired';
            const isInAppeal = strike.status === 'in_appeal' || strike.status === 'counter_notice_pending';

            return (
              <div
                key={strike.id}
                className={`p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border transition-all ${
                  isResolved
                    ? 'border-zinc-200 dark:border-zinc-800 opacity-90'
                    : strike.strikeType === 'copyright'
                    ? 'border-red-200 dark:border-red-900/40 hover:border-red-300'
                    : strike.strikeType === 'guidelines'
                    ? 'border-amber-200 dark:border-amber-900/40 hover:border-amber-300'
                    : 'border-blue-200 dark:border-blue-900/40 hover:border-blue-300'
                } shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6`}
                id={`strike-card-${strike.id}`}
              >
                {/* Left Section: Thumbnail & Video Info */}
                <div className="flex items-start gap-4 min-w-0">
                  <div className="relative shrink-0">
                    <img
                      src={strike.videoThumbnail}
                      alt=""
                      className="w-24 h-16 sm:w-36 sm:h-22 rounded-2xl object-cover ring-1 ring-zinc-200 dark:ring-zinc-800"
                    />
                    <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/80 text-xs font-bold text-white">
                      {strike.videoDuration}
                    </span>
                    {/* Status corner badge */}
                    <div className="absolute top-1.5 left-1.5">
                      {strike.strikeType === 'copyright' ? (
                        <span className="p-1 rounded-lg bg-red-600 text-white flex items-center shadow-md">
                          <Copyright className="w-3 h-3" />
                        </span>
                      ) : strike.strikeType === 'guidelines' ? (
                        <span className="p-1 rounded-lg bg-amber-500 text-white flex items-center shadow-md">
                          <AlertTriangle className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="p-1 rounded-lg bg-blue-600 text-white flex items-center shadow-md">
                          <Music className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                          isResolved
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                            : isInAppeal
                            ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400'
                            : strike.strikeType === 'copyright'
                            ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400'
                            : strike.strikeType === 'guidelines'
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                            : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400'
                        }`}
                      >
                        {isResolved
                          ? 'Resolved & Restored'
                          : isInAppeal
                          ? 'Appeal Under Review'
                          : strike.strikeType === 'copyright'
                          ? 'DMCA Copyright Strike'
                          : strike.strikeType === 'guidelines'
                          ? strike.severity === 'warning'
                            ? 'Guidelines Warning'
                            : 'Guidelines Strike'
                          : 'Content ID Monetization Claim'}
                      </span>

                      {strike.daysRemaining && !isResolved && (
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 font-medium" title={strike.expiresDate ? `Expires on ${formatStrikeDate(strike.expiresDate)}` : undefined}>
                          <Clock className="w-3 h-3 text-zinc-400" />
                          <span>
                            Expires in {strike.daysRemaining} days
                            {strike.expiresDate && ` (${formatStrikeDate(strike.expiresDate)})`}
                          </span>
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-white line-clamp-1">
                      {strike.videoTitle}
                    </h4>

                    <div className="text-xs text-zinc-600 dark:text-zinc-400 flex items-center gap-4 flex-wrap">
                      <span>
                        Claimant: <strong className="text-zinc-800 dark:text-zinc-200">{strike.claimant}</strong>
                      </span>
                      {strike.claimedSegment && (
                        <span className="flex items-center gap-1 text-red-600 dark:text-red-400 font-semibold">
                          <Scissors className="w-3 h-3" />
                          <span>Segment: {strike.claimedSegment.start} - {strike.claimedSegment.end}</span>
                        </span>
                      )}
                      <span>
                        Issued: <strong className="text-zinc-800 dark:text-zinc-200">{formatStrikeDate(strike.issuedDate)}</strong>
                      </span>
                      {strike.appealDetails?.appealedDate && (
                        <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                          Appealed: {formatStrikeDate(strike.appealDetails.appealedDate)}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      {strike.details}
                    </p>
                  </div>
                </div>

                {/* Right Section: Impact Badges & Action Buttons */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-zinc-100 dark:border-zinc-800">
                  {/* Status & Impact Indicators */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                        strike.visibility === 'public'
                          ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                          : 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                      }`}
                    >
                      {strike.visibility === 'public' ? (
                        <Eye className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {strike.visibility === 'public'
                          ? 'Public View'
                          : strike.visibility === 'blocked_partially'
                          ? 'Restricted'
                          : 'Blocked Globally'}
                      </span>
                    </span>

                    <span
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                        strike.impactOnMonetization === 'monetized'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                          : strike.impactOnMonetization === 'shared_with_claimant'
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>
                        {strike.impactOnMonetization === 'monetized'
                          ? 'Monetized'
                          : strike.impactOnMonetization === 'shared_with_claimant'
                          ? 'Revenue Shared'
                          : 'Ineligible'}
                      </span>
                    </span>
                  </div>

                  {/* Resolution Action Buttons */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => {
                        setSelectedStrike(strike);
                        setActiveModalAction('details');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-sm font-bold text-zinc-900 dark:text-white transition-colors"
                      id={`btn-view-details-${strike.id}`}
                    >
                      View Details
                    </button>

                    {!isResolved && !isInAppeal && (
                      <button
                        onClick={() => {
                          setSelectedStrike(strike);
                          setActiveModalAction(strike.strikeType === 'copyright' ? 'counter_notice' : 'dispute');
                        }}
                        className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-sm active:scale-95 transition-all flex items-center gap-1.5"
                        id={`btn-action-dispute-${strike.id}`}
                      >
                        <Scale className="w-3.5 h-3.5" />
                        <span>{strike.strikeType === 'copyright' ? 'File Counter-Notice' : 'Dispute Claim'}</span>
                      </button>
                    )}

                    {strike.claimedSegment && !isResolved && (
                      <button
                        onClick={() => {
                          setSelectedStrike(strike);
                          setActiveModalAction('trim');
                        }}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm active:scale-95 transition-all flex items-center gap-1.5"
                        title="Trim out claimed segment to instantly resolve strike"
                      >
                        <Scissors className="w-3.5 h-3.5" />
                        <span>Trim Segment</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* POLICY SCHOOL MODAL / QUIZ */}
      {showPolicySchool && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center font-black">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                    Videx Copyright & Policy School
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Complete all 4 questions to expire any initial Community Guidelines warning in 90 days.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPolicySchool(false)}
                className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!schoolCompleted ? (
              <div className="space-y-6">
                {/* Progress bar */}
                <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
                  <span>Question {schoolQuestionIdx + 1} of {QUIZ_QUESTIONS.length}</span>
                  <span>{Math.round(((schoolQuestionIdx + 1) / QUIZ_QUESTIONS.length) * 100)}% Complete</span>
                </div>
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-500 h-full transition-all duration-300"
                    style={{ width: `${((schoolQuestionIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                  />
                </div>

                {/* Question */}
                <div className="space-y-4">
                  <h4 className="text-base font-bold text-zinc-900 dark:text-white">
                    {QUIZ_QUESTIONS[schoolQuestionIdx].question}
                  </h4>

                  <div className="space-y-2.5">
                    {QUIZ_QUESTIONS[schoolQuestionIdx].options.map((opt, oIdx) => {
                      const isSelected = schoolAnswers[schoolQuestionIdx] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          onClick={() => setSchoolAnswers({ ...schoolAnswers, [schoolQuestionIdx]: oIdx })}
                          className={`w-full text-left p-4 rounded-2xl border text-sm sm:text-sm font-semibold transition-all ${
                            isSelected
                              ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-zinc-900 dark:text-white shadow-xs'
                              : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                                isSelected
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300'
                              }`}
                            >
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span>{opt}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quiz Navigation */}
                <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    disabled={schoolQuestionIdx === 0}
                    onClick={() => setSchoolQuestionIdx(schoolQuestionIdx - 1)}
                    className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-bold text-zinc-600 dark:text-zinc-300 disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {schoolQuestionIdx < QUIZ_QUESTIONS.length - 1 ? (
                    <button
                      disabled={schoolAnswers[schoolQuestionIdx] === undefined}
                      onClick={() => setSchoolQuestionIdx(schoolQuestionIdx + 1)}
                      className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold disabled:opacity-40"
                    >
                      Next Question
                    </button>
                  ) : (
                    <button
                      disabled={schoolAnswers[schoolQuestionIdx] === undefined}
                      onClick={() => {
                        setSchoolCompleted(true);
                        showToast('Policy School completed! Guidelines warning will expire in 90 days.');
                      }}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Submit Answers & Finish</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Completion Screen */
              <div className="text-center space-y-4 py-6">
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center mx-auto">
                  <Award className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                  Congratulations! Policy School Passed
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
                  You scored 100% on Fair Use & Community Standards. Your channel standing has been updated. Warnings on your account will now automatically expire in 90 days.
                </p>
                <div className="pt-4">
                  <button
                    onClick={() => setShowPolicySchool(false)}
                    className="px-6 py-2.5 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-sm"
                  >
                    Return to Strikes Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STRIKE DETAIL & ACTION MODAL */}
      {selectedStrike && activeModalAction && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white ${
                    selectedStrike.strikeType === 'copyright'
                      ? 'bg-red-600'
                      : selectedStrike.strikeType === 'guidelines'
                      ? 'bg-amber-500'
                      : 'bg-blue-600'
                  }`}
                >
                  {selectedStrike.strikeType === 'copyright' ? (
                    <Copyright className="w-5 h-5" />
                  ) : selectedStrike.strikeType === 'guidelines' ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <Music className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                    {activeModalAction === 'details'
                      ? 'Strike & Claim Breakdown'
                      : activeModalAction === 'counter_notice'
                      ? 'File DMCA Counter-Notification'
                      : activeModalAction === 'dispute'
                      ? 'Dispute Guidelines / Content Claim'
                      : activeModalAction === 'trim'
                      ? 'Smart Video Trim & Remove Segment'
                      : 'Replace / Mute Claimed Audio'}
                  </h3>
                  <span className="text-xs text-zinc-500 block truncate max-w-xs sm:max-w-md">
                    {selectedStrike.videoTitle}
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedStrike(null);
                  setActiveModalAction(null);
                }}
                className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* MODAL VIEW 1: FULL DETAILS */}
            {activeModalAction === 'details' && (
              <div className="space-y-6 text-xs sm:text-sm">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 space-y-1">
                    <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider block">Date Issued</span>
                    <div className="text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-white">
                      {formatStrikeDate(selectedStrike.issuedDate)}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 space-y-1">
                    <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider block">Auto Expiration</span>
                    <div className="text-xs sm:text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                      {selectedStrike.expiresDate ? formatStrikeDate(selectedStrike.expiresDate) : 'Not Applicable'}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 space-y-1">
                    <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider block">Time Left</span>
                    <div className="text-xs sm:text-sm font-extrabold text-zinc-800 dark:text-zinc-200">
                      {selectedStrike.daysRemaining ? `${selectedStrike.daysRemaining} Days` : 'Cleared'}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 space-y-1">
                    <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider block">Appeal Standing</span>
                    <div className="text-xs sm:text-sm font-extrabold text-indigo-600 dark:text-indigo-400 truncate">
                      {selectedStrike.appealDetails?.appealedDate
                        ? formatStrikeDate(selectedStrike.appealDetails.appealedDate)
                        : selectedStrike.status === 'resolved'
                        ? 'Resolved'
                        : 'Eligible'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 space-y-1">
                    <span className="text-zinc-400 font-medium text-xs">Claimant / Rights Holder</span>
                    <div className="font-bold text-zinc-900 dark:text-white">{selectedStrike.claimant}</div>
                    {selectedStrike.claimantContact && (
                      <div className="text-xs text-zinc-500">{selectedStrike.claimantContact}</div>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 space-y-1">
                    <span className="text-zinc-400 font-medium text-xs">Claimed Work / Track</span>
                    <div className="font-bold text-zinc-900 dark:text-white">
                      {selectedStrike.claimedWork || selectedStrike.policyViolated || 'News broadcast segment'}
                    </div>
                    {selectedStrike.claimedSegment && (
                      <div className="text-xs text-red-500 font-bold">
                        Timestamp: {selectedStrike.claimedSegment.start} - {selectedStrike.claimedSegment.end}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-zinc-900 dark:text-white">Formal Notice Description</h4>
                  <p className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-300 leading-relaxed text-xs">
                    {selectedStrike.details}
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 dark:border-amber-900/30 bg-amber-50/50 dark:bg-amber-950/20 space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-400">
                    <Info className="w-4 h-4" />
                    <span>Channel & Monetization Impact</span>
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-400 leading-normal">
                    {selectedStrike.impactOnChannel}
                  </p>
                </div>

                {/* Available Action Buttons */}
                <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  {selectedStrike.claimedSegment && (
                    <button
                      onClick={() => setActiveModalAction('trim')}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-1.5 shadow-sm"
                    >
                      <Scissors className="w-3.5 h-3.5" />
                      <span>Trim Claimed Segment</span>
                    </button>
                  )}

                  {selectedStrike.strikeType === 'content_id' && (
                    <button
                      onClick={() => setActiveModalAction('mute')}
                      className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center gap-1.5"
                    >
                      <Music className="w-3.5 h-3.5" />
                      <span>Replace Music Track</span>
                    </button>
                  )}

                  <button
                    onClick={() =>
                      setActiveModalAction(
                        selectedStrike.strikeType === 'copyright' ? 'counter_notice' : 'dispute'
                      )
                    }
                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center gap-1.5"
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>{selectedStrike.strikeType === 'copyright' ? 'Counter-Notice' : 'Dispute'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* MODAL VIEW 2: APPEAL / DISPUTE / COUNTER-NOTICE FORM */}
            {(activeModalAction === 'dispute' || activeModalAction === 'counter_notice') && (
              <form onSubmit={handleSubmitAppeal} className="space-y-4 text-xs sm:text-sm">
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 space-y-2">
                  <label className="font-bold text-zinc-900 dark:text-white block">
                    Reason for Dispute / Counter-Notification:
                  </label>
                  <select
                    value={appealReasonType}
                    onChange={(e) => setAppealReasonType(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white text-xs font-semibold outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="fair_use">Fair Use — Transformative News Commentary & Reporting</option>
                    <option value="licensed">I have explicit license / written permission from rights holder</option>
                    <option value="public_domain">The content is in the Public Domain / Government Broadcast</option>
                    <option value="misidentification">Misidentification — Content ID falsely matched unrelated audio</option>
                    <option value="original">I am the sole original creator and rights owner</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-zinc-900 dark:text-white block">
                    Detailed Legal Statement & Explanation:
                  </label>
                  <textarea
                    rows={4}
                    value={appealStatement}
                    onChange={(e) => setAppealStatement(e.target.value)}
                    placeholder="Provide specific justification explaining your journalistic usage, transformation of the material, or license key numbers..."
                    className="w-full p-3.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-red-500 resize-none"
                    required
                  />
                </div>

                <label className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appealConsentTerms}
                    onChange={(e) => setAppealConsentTerms(e.target.checked)}
                    className="mt-0.5 rounded text-red-600 focus:ring-red-500"
                    required
                  />
                  <span className="text-xs text-zinc-600 dark:text-zinc-400 leading-normal">
                    I state under penalty of perjury that I have a good faith belief that the material was removed or disabled as a result of mistake or misidentification.
                  </span>
                </label>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setActiveModalAction('details')}
                    className="px-4 py-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-white text-sm font-bold"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingAppeal || !appealStatement.trim() || !appealConsentTerms}
                    className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-red-600/20 disabled:opacity-40"
                  >
                    {isSubmittingAppeal ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span>Submit Formal Appeal</span>
                  </button>
                </div>
              </form>
            )}

            {/* MODAL VIEW 3: TRIM SEGMENT TOOL */}
            {activeModalAction === 'trim' && (
              <div className="space-y-6 text-xs sm:text-sm">
                <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-400">
                    <Scissors className="w-4 h-4" />
                    <span>Smart Video Trim</span>
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-300 text-xs leading-relaxed">
                    Videx will automatically cut out the claimed timestamp segment (
                    <strong>{selectedStrike.claimedSegment?.start}</strong> to{' '}
                    <strong>{selectedStrike.claimedSegment?.end}</strong>) without altering your video URL, view count, or comments. Once processed, the claim will be resolved automatically!
                  </p>
                </div>

                {/* Timeline visualizer */}
                <div className="space-y-2 p-4 rounded-2xl bg-zinc-900 text-white">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>00:00</span>
                    <span className="text-red-400 font-bold">
                      Claimed: {selectedStrike.claimedSegment?.start} - {selectedStrike.claimedSegment?.end}
                    </span>
                    <span>{selectedStrike.videoDuration}</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-6 rounded-lg overflow-hidden flex relative">
                    <div className="bg-emerald-600 h-full w-[35%]" title="Safe footage" />
                    <div className="bg-red-600 h-full w-[20%] flex items-center justify-center text-xs font-bold text-white">
                      Cut
                    </div>
                    <div className="bg-emerald-600 h-full w-[45%]" title="Safe footage" />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setActiveModalAction('details')}
                    className="px-4 py-2 rounded-xl text-zinc-500 font-bold text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTrimSegment(selectedStrike.id)}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/25"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm Trim & Resolve Strike</span>
                  </button>
                </div>
              </div>
            )}

            {/* MODAL VIEW 4: REPLACE AUDIO TRACK */}
            {activeModalAction === 'mute' && (
              <div className="space-y-6 text-xs sm:text-sm">
                <div className="space-y-2">
                  <label className="font-bold text-zinc-900 dark:text-white block">
                    Select Replacement Cleared Track:
                  </label>
                  <div className="space-y-2">
                    {[
                      'Videx Royalty-Free Tech Horizon (Free & Cleared)',
                      'Acoustic Evening News Ambient (Cleared for Commercial Use)',
                      'Cybernetic Pulse Beat 120BPM (Videx Free Music)',
                      'Silent Mute (Cut background audio during segment)',
                    ].map((track) => (
                      <button
                        key={track}
                        onClick={() => setSelectedReplacementTrack(track)}
                        className={`w-full text-left p-3.5 rounded-2xl border text-sm font-semibold flex items-center justify-between transition-all ${
                          selectedReplacementTrack === track
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-zinc-900 dark:text-white'
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Music className="w-4 h-4 text-blue-500" />
                          <span>{track}</span>
                        </div>
                        {selectedReplacementTrack === track && <Check className="w-4 h-4 text-blue-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setActiveModalAction('details')}
                    className="px-4 py-2 rounded-xl text-zinc-500 font-bold text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMuteAudio(selectedStrike.id)}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-600/25"
                  >
                    <Check className="w-4 h-4" />
                    <span>Apply Audio & Clear Claim</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
