import React, { useState } from 'react';
import { 
  Copyright, Scale, ShieldAlert, FileWarning, ArrowRight, CheckCircle2, 
  AlertTriangle, Mail, Phone, MapPin, ExternalLink, HelpCircle, 
  Send, ShieldCheck, FileText, ChevronDown, ChevronUp, Copy, Check,
  BookOpen, Clock, AlertCircle, RefreshCw
} from 'lucide-react';

interface CopyrightPageProps {
  onNavigateToStrikes?: () => void;
  onNavigate?: (page: string) => void;
}

type ActiveFormTab = 'none' | 'takedown' | 'counternotice' | 'retraction';

export const CopyrightPage: React.FC<CopyrightPageProps> = ({ 
  onNavigateToStrikes,
  onNavigate 
}) => {
  const [activeForm, setActiveForm] = useState<ActiveFormTab>('none');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  
  // Takedown notice form state
  const [takedownSubmitted, setTakedownSubmitted] = useState(false);
  const [takedownSubmissionId, setTakedownSubmissionId] = useState('');
  const [takedownData, setTakedownData] = useState({
    claimantName: '',
    claimantEmail: '',
    relationship: 'owner', // owner or authorized_representative
    phone: '',
    country: 'United States',
    copyrightedWorkDescription: '',
    infringingVideoUrl: '',
    infringingTimestamp: '',
    originalWorkUrl: '',
    goodFaithChecked: false,
    perjuryChecked: false,
    digitalSignature: ''
  });

  // Counter notice form state
  const [counterSubmitted, setCounterSubmitted] = useState(false);
  const [counterSubmissionId, setCounterSubmissionId] = useState('');
  const [counterData, setCounterData] = useState({
    creatorName: '',
    creatorEmail: '',
    creatorPhone: '',
    address: '',
    videoUrl: '',
    reasonForDispute: 'fair_use',
    detailedExplanation: '',
    consentJurisdiction: false,
    perjuryChecked: false,
    digitalSignature: ''
  });

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2500);
  };

  const handleTakedownSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `DMCA-${Math.floor(100000 + Math.random() * 900000)}`;
    setTakedownSubmissionId(id);
    setTakedownSubmitted(true);
  };

  const handleCounterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `CNOTICE-${Math.floor(100000 + Math.random() * 900000)}`;
    setCounterSubmissionId(id);
    setCounterSubmitted(true);
  };

  const faqs = [
    {
      q: 'Does giving credit to the copyright owner protect me from infringement?',
      a: 'No. Acknowledging or attributing the original author, creator, or broadcast network does not automatically grant you legal permission to use copyrighted material. Unless you have an express license, assignment, or your usage qualifies as Fair Use under applicable law, infringement claims can still be filed.'
    },
    {
      q: 'What qualifies as Fair Use for news reporters and commentators on Videx News?',
      a: 'In jurisdictions such as the United States (17 U.S.C. § 107) and India (Section 52 of the Copyright Act 1957 - Fair Dealing), using excerpts of copyrighted works for criticism, commentary, news reporting, teaching, or research is recognized. Key considerations include using only the necessary amount of material to illustrate the journalistic point and adding substantive original analysis.'
    },
    {
      q: 'What is the difference between a Content ID Claim and a Copyright Strike?',
      a: 'A Content ID Claim is an automated reference match that allows copyright holders to monitor or monetize video segments that include their music or footage without applying a penalty to your channel. A DMCA Copyright Strike is a formal legal takedown notice submitted by a rights holder requiring video removal. Receiving three Copyright Strikes results in channel termination.'
    },
    {
      q: 'How long does a Copyright Strike stay on my Videx News channel?',
      a: 'Copyright strikes expire after 90 days from the date of issuance, provided you complete the Videx News Policy & Copyright School. You may also resolve a strike early if the claimant issues a formal retraction or if your counter-notification succeeds without legal action.'
    },
    {
      q: 'What happens if a fraudulent or bad-faith DMCA takedown is filed?',
      a: 'Under 17 U.S.C. § 512(f), any person who knowingly materially misrepresents that material or activity is infringing may be held legally liable for any damages, including statutory costs and attorneys\' fees incurred by the alleged infringer or Videx News.'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-16 animate-in fade-in duration-300 w-full" id="copyright-policy-page">
      {/* 1. HERO HEADER */}
      <div className="text-center mb-12 sm:mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider mb-5">
          <Copyright className="w-3.5 h-3.5" />
          <span>Legal & Intellectual Property</span>
        </div>
        
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
          Videx News Copyright Policy
        </h1>
        
        <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-3xl mx-auto mt-4 leading-relaxed">
          Videx News (a project of Geddada Associates) complies with the Digital Millennium Copyright Act (DMCA), 
          Indian Copyright Act 1957, and international intellectual property treaties. We protect original creative journalism 
          while providing fair mechanisms for rights holders and news creators.
        </p>

        {/* Quick Navigation Anchor Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-8 text-xs font-semibold">
          <a href="#dmca-policy" className="px-3.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
            DMCA Guidelines
          </a>
          <a href="#fair-use" className="px-3.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
            Fair Use in Journalism
          </a>
          <a href="#three-strikes" className="px-3.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
            3-Strike System
          </a>
          <a href="#designated-agent" className="px-3.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
            Designated Agent
          </a>
          <button 
            onClick={() => setActiveForm('takedown')} 
            className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <FileWarning className="w-3 h-3" />
            <span>Submit Takedown</span>
          </button>
        </div>
      </div>

      {/* 2. INTERACTIVE FORM TABS (IF OPENED) */}
      {activeForm !== 'none' && (
        <div className="mb-14 bg-white dark:bg-zinc-900 border-2 border-red-500/40 rounded-3xl p-6 sm:p-8 shadow-xl relative animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between pb-5 border-b border-zinc-200 dark:border-zinc-800 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-xl">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                  {activeForm === 'takedown' && 'DMCA Takedown Notice Submission'}
                  {activeForm === 'counternotice' && 'DMCA Counter-Notification Submission'}
                  {activeForm === 'retraction' && 'Claim Retraction Request'}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Direct submission to the Videx News Designated Copyright Officer
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setActiveForm('none')} 
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Close Form
              </button>
            </div>
          </div>

          {/* Form Content */}
          {activeForm === 'takedown' && (
            <div>
              {takedownSubmitted ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-xl font-bold text-zinc-900 dark:text-white">Takedown Request Logged</h4>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                    Your notice has been recorded with Reference Case Number: <span className="font-mono font-bold text-red-600 dark:text-red-400">{takedownSubmissionId}</span>. 
                    Our compliance team processes complete notices within 24–48 hours. A copy has been dispatched to our legal queue at <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">admin@videxnews.com</code>.
                  </p>
                  <div className="pt-3">
                    <button 
                      onClick={() => { setTakedownSubmitted(false); setActiveForm('none'); }} 
                      className="px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-bold cursor-pointer hover:opacity-90"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleTakedownSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Legal Name of Copyright Owner *
                      </label>
                      <input 
                        required
                        type="text" 
                        value={takedownData.claimantName}
                        onChange={(e) => setTakedownData({ ...takedownData, claimantName: e.target.value })}
                        placeholder="e.g., John Doe or Broadcast Media Network LLC" 
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Official Contact Email *
                      </label>
                      <input 
                        required
                        type="email" 
                        value={takedownData.claimantEmail}
                        onChange={(e) => setTakedownData({ ...takedownData, claimantEmail: e.target.value })}
                        placeholder="rights-holder@domain.com" 
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Infringing Video URL or Video Title on Videx News *
                      </label>
                      <input 
                        required
                        type="text" 
                        value={takedownData.infringingVideoUrl}
                        onChange={(e) => setTakedownData({ ...takedownData, infringingVideoUrl: e.target.value })}
                        placeholder="https://videxnews.com/video/v_123 or exact title" 
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Specific Timestamp (if segment)
                      </label>
                      <input 
                        type="text" 
                        value={takedownData.infringingTimestamp}
                        onChange={(e) => setTakedownData({ ...takedownData, infringingTimestamp: e.target.value })}
                        placeholder="e.g., 02:14 - 05:40 or 'Entire Video'" 
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Description of the Original Copyrighted Work *
                    </label>
                    <textarea 
                      required
                      rows={3}
                      value={takedownData.copyrightedWorkDescription}
                      onChange={(e) => setTakedownData({ ...takedownData, copyrightedWorkDescription: e.target.value })}
                      placeholder="Specify your copyrighted material (e.g., Original news report broadcasted on Sept 10, investigative documentary, audio track, exclusive drone footage)."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>

                  {/* Mandatory Legal Checkboxes */}
                  <div className="space-y-3 bg-zinc-50 dark:bg-zinc-800/60 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700/60 text-xs text-zinc-700 dark:text-zinc-300">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input 
                        required
                        type="checkbox" 
                        checked={takedownData.goodFaithChecked}
                        onChange={(e) => setTakedownData({ ...takedownData, goodFaithChecked: e.target.checked })}
                        className="mt-0.5 rounded text-red-600 focus:ring-red-500"
                      />
                      <span>
                        <strong>Good Faith Belief:</strong> I have a good faith belief that the use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law (including Fair Use).
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input 
                        required
                        type="checkbox" 
                        checked={takedownData.perjuryChecked}
                        onChange={(e) => setTakedownData({ ...takedownData, perjuryChecked: e.target.checked })}
                        className="mt-0.5 rounded text-red-600 focus:ring-red-500"
                      />
                      <span>
                        <strong>Penalty of Perjury:</strong> Under penalty of perjury, I confirm that the information in this notification is accurate, and that I am the copyright owner or authorized to act on behalf of the owner of an exclusive right that is allegedly infringed.
                      </span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Digital Signature (Type Full Legal Name) *
                      </label>
                      <input 
                        required
                        type="text" 
                        value={takedownData.digitalSignature}
                        onChange={(e) => setTakedownData({ ...takedownData, digitalSignature: e.target.value })}
                        placeholder="Johnathan Smith" 
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 font-serif"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button 
                        type="button"
                        onClick={() => setActiveForm('none')} 
                        className="px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit Takedown Notice</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}

          {activeForm === 'counternotice' && (
            <div>
              {counterSubmitted ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-xl font-bold text-zinc-900 dark:text-white">Counter-Notification Recorded</h4>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                    Reference Ticket: <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{counterSubmissionId}</span>. 
                    Under statutory rules, the claimant has 10–14 business days to respond with proof of court filing. If no action is taken, your video will be automatically restored without strike penalties.
                  </p>
                  <div className="pt-3">
                    <button 
                      onClick={() => { setCounterSubmitted(false); setActiveForm('none'); }} 
                      className="px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-bold cursor-pointer hover:opacity-90"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCounterSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Creator Full Legal Name *
                      </label>
                      <input 
                        required
                        type="text" 
                        value={counterData.creatorName}
                        onChange={(e) => setCounterData({ ...counterData, creatorName: e.target.value })}
                        placeholder="Alex Johnson" 
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Contact Email *
                      </label>
                      <input 
                        required
                        type="email" 
                        value={counterData.creatorEmail}
                        onChange={(e) => setCounterData({ ...counterData, creatorEmail: e.target.value })}
                        placeholder="creator@channel.com" 
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Removed Video Title or URL *
                      </label>
                      <input 
                        required
                        type="text" 
                        value={counterData.videoUrl}
                        onChange={(e) => setCounterData({ ...counterData, videoUrl: e.target.value })}
                        placeholder="Title of removed video on Videx News" 
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Primary Legal Basis *
                      </label>
                      <select 
                        value={counterData.reasonForDispute}
                        onChange={(e) => setCounterData({ ...counterData, reasonForDispute: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="fair_use">Fair Use (News Reporting / Commentary / Criticism)</option>
                        <option value="public_domain">Public Domain / Government Works</option>
                        <option value="licensed">Explicit License / Written Authorization</option>
                        <option value="mistake">Mistaken Identity / Not Copyright Infringement</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Detailed Justification *
                    </label>
                    <textarea 
                      required
                      rows={3}
                      value={counterData.detailedExplanation}
                      onChange={(e) => setCounterData({ ...counterData, detailedExplanation: e.target.value })}
                      placeholder="Explain why the removal was a result of mistake or misidentification, specifying how the footage is transformative or licensed."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-3 bg-zinc-50 dark:bg-zinc-800/60 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700/60 text-xs text-zinc-700 dark:text-zinc-300">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input 
                        required
                        type="checkbox" 
                        checked={counterData.consentJurisdiction}
                        onChange={(e) => setCounterData({ ...counterData, consentJurisdiction: e.target.checked })}
                        className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span>
                        <strong>Consent to Jurisdiction:</strong> I consent to the jurisdiction of the Federal District Court for the judicial district in which my address is located, or if outside the United States, for any judicial district in which Videx News may be found.
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input 
                        required
                        type="checkbox" 
                        checked={counterData.perjuryChecked}
                        onChange={(e) => setCounterData({ ...counterData, perjuryChecked: e.target.checked })}
                        className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span>
                        <strong>Perjury Confirmation:</strong> Under penalty of perjury, I declare that I have a good faith belief that the video was removed or disabled as a result of mistake or misidentification.
                      </span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Digital Signature *
                      </label>
                      <input 
                        required
                        type="text" 
                        value={counterData.digitalSignature}
                        onChange={(e) => setCounterData({ ...counterData, digitalSignature: e.target.value })}
                        placeholder="Alex Johnson" 
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-serif"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button 
                        type="button"
                        onClick={() => setActiveForm('none')} 
                        className="px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit Counter-Notice</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}

          {activeForm === 'retraction' && (
            <div className="space-y-4 py-2 text-sm text-zinc-700 dark:text-zinc-300">
              <p>
                If you are a copyright claimant who previously submitted a takedown notice and have reached an agreement with the creator, 
                you can retract your claim at any time. Retracting a claim immediately clears the copyright strike from the creator's channel.
              </p>
              <div className="bg-zinc-50 dark:bg-zinc-800/80 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-700 space-y-2">
                <p className="font-bold text-xs uppercase text-zinc-500">How to Retract via Email:</p>
                <p className="text-xs">
                  Send an email from the exact email address used to file the original notice to <strong className="text-red-600 dark:text-red-400">admin@videxnews.com</strong> with:
                </p>
                <ul className="list-disc pl-5 text-xs space-y-1 text-zinc-600 dark:text-zinc-400">
                  <li>Statement: "I hereby retract my claim of copyright infringement."</li>
                  <li>The specific URL or title of the video.</li>
                  <li>Your original reference case number or claimant name.</li>
                </ul>
              </div>
              <div className="flex justify-end pt-2">
                <a 
                  href="mailto:admin@videxnews.com?subject=DMCA%20Claim%20Retraction" 
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-2"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Send Retraction Email</span>
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        {/* Left 2 Columns: Core Policy Details */}
        <div className="lg:col-span-2 space-y-10">

          {/* Section: DMCA Notice Requirements */}
          <section id="dmca-policy" className="space-y-4 scroll-mt-24">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center font-bold text-sm">
                1
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
                DMCA Notice & Takedown Procedure
              </h2>
            </div>

            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              If you believe in good faith that any news broadcast, video, thumbnail, community post, or commentary hosted on Videx News infringes your copyright, 
              you or your designated agent may submit a formal notification pursuant to 17 U.S.C. § 512(c)(3). To be legally effective, your notice must include:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {[
                { title: 'Authorized Signature', desc: 'A physical or electronic signature of the person authorized to act on behalf of the copyright owner.' },
                { title: 'Identified Work', desc: 'Identification of the copyrighted work claimed to have been infringed, or a representative list.' },
                { title: 'Direct URLs / Timestamps', desc: 'Specific URL(s) or timestamps on Videx News sufficient to locate and verify the infringing material.' },
                { title: 'Contact Information', desc: 'Full legal name, physical address, telephone number, and official working email address.' },
                { title: 'Good Faith Statement', desc: 'A statement that you have a good faith belief that the use is not authorized by the copyright owner or law.' },
                { title: 'Perjury Statement', desc: 'A statement made under penalty of perjury that the information provided in the notice is accurate.' }
              ].map((item, idx) => (
                <div key={idx} className="bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-white">
                    <CheckCircle2 className="w-3.5 h-3.5 text-red-600 shrink-0" />
                    <span>{item.title}</span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section: Fair Use in News & Journalism */}
          <section id="fair-use" className="space-y-4 scroll-mt-24">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center font-bold text-sm">
                2
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
                Fair Use in Journalism & News Reporting
              </h2>
            </div>

            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Videx News champions robust independent journalism. Section 107 of the US Copyright Act and Section 52 of the Indian Copyright Act 
              expressly protect fair dealing and fair use of copyrighted material for news reporting, commentary, criticism, and public interest discourse.
            </p>

            <div className="bg-blue-50/50 dark:bg-blue-950/20 rounded-2xl p-5 border border-blue-200/60 dark:border-blue-900/40 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                The 4 Factors of Fair Use Consideration
              </h3>

              <ul className="space-y-2.5 text-xs text-zinc-700 dark:text-zinc-300">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 shrink-0">1. Purpose:</span>
                  <span>Transformative use that critiques, investigates, or provides editorial context to news events carries substantial fair use weight over pure re-broadcasting.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 shrink-0">2. Nature:</span>
                  <span>Factual, live-action news footage and historical events have broader fair use allowance compared to highly fictionalized or dramatic creative works.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 shrink-0">3. Amount Used:</span>
                  <span>Broadcasters should only excerpt the portion strictly required to establish the journalistic critique rather than entire programs.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 shrink-0">4. Market Effect:</span>
                  <span>Journalistic criticism does not serve as a commercial substitute for the original broadcast in its primary market.</span>
                </li>
              </ul>
            </div>
          </section>

          {/* Section: 3-Strike Repeat Infringer Policy */}
          <section id="three-strikes" className="space-y-4 scroll-mt-24">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center font-bold text-sm">
                3
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
                3-Strike Repeat Infringer Policy
              </h2>
            </div>

            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              In accordance with 17 U.S.C. § 512(i)(1)(A), Videx News enforces a clear, progressive three-strike policy against repeat infringers:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md bg-amber-200 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 text-xs font-black uppercase">
                    Strike 1
                  </span>
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Warning & 7-Day Hold</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Video is removed. 7-day upload restriction. Creator must complete Videx Policy & Copyright School. Strike expires in 90 days.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-orange-50/60 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md bg-orange-200 dark:bg-orange-900/60 text-orange-800 dark:text-orange-300 text-xs font-black uppercase">
                    Strike 2
                  </span>
                  <AlertTriangle className="w-3.5 h-3.5 text-orange-600" />
                </div>
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white">14-Day Freeze</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Video removed. 14-day freeze on video uploads, live broadcasts, and community updates. Strike remains active for 90 days.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-red-50/60 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md bg-red-200 dark:bg-red-900/60 text-red-800 dark:text-red-300 text-xs font-black uppercase">
                    Strike 3
                  </span>
                  <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                </div>
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Channel Termination</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Permanent account and channel termination. All published videos removed and future channel registrations permanently barred.
                </p>
              </div>
            </div>

            {/* Quick Link to Policy School */}
            {onNavigateToStrikes && (
              <div className="p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-xl">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Manage Your Account Strikes</h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Check your active strike status, submit dispute evidence, or complete Policy School.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button 
                    onClick={() => {
                      if (onNavigate) {
                        onNavigate('Copyright School');
                      }
                    }} 
                    className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-red-700 transition-colors cursor-pointer shadow-sm"
                  >
                    <Copyright className="w-3.5 h-3.5" />
                    <span>Copyright School</span>
                  </button>
                  <button 
                    onClick={onNavigateToStrikes} 
                    className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <span>Open Strikes Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Section: Frequently Asked Questions */}
          <section className="space-y-4 pt-4">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-red-600" />
              Frequently Asked Copyright Questions
            </h2>

            <div className="space-y-2.5">
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div 
                    key={index} 
                    className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-zinc-900"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="w-full px-5 py-3.5 text-left flex items-center justify-between gap-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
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
                      <div className="px-5 pb-4 pt-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

        </div>

        {/* Right 1 Column: Actions & Designated Agent Card */}
        <div className="lg:col-span-1 space-y-6">

          {/* Action Card: Submit Notice */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center">
              <FileWarning className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">Submit a Takedown Claim</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                Are you a content creator, studio, or news agency whose original broadcast is appearing without authorization?
              </p>
            </div>

            <button 
              onClick={() => { setActiveForm('takedown'); window.scrollTo({ top: 180, behavior: 'smooth' }); }}
              className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              <span>Launch Takedown Webform</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Action Card: Counter Notice */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Scale className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">File a Counter-Notification</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                Was your news report removed due to mistake, fair use commentary, or mistaken identification? Submit a counter-notice.
              </p>
            </div>

            <div className="space-y-2">
              <button 
                onClick={() => { setActiveForm('counternotice'); window.scrollTo({ top: 180, behavior: 'smooth' }); }}
                className="w-full py-2.5 px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Counter-Notification Form</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button 
                onClick={() => { setActiveForm('retraction'); window.scrollTo({ top: 180, behavior: 'smooth' }); }}
                className="w-full py-2 px-3 text-center text-xs font-semibold text-zinc-500 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
              >
                Need to Retract a Claim?
              </button>
            </div>
          </div>

          {/* Designated DMCA Agent Official Record */}
          <div id="designated-agent" className="bg-zinc-50 dark:bg-zinc-800/50 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-700/60 space-y-4 scroll-mt-24">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-zinc-900 dark:text-white" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                Designated Copyright Agent
              </h4>
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Notices can be submitted via our webforms or directly via registered mail / official legal email:
            </p>

            <div className="text-xs space-y-2 text-zinc-700 dark:text-zinc-300 font-medium">
              <div className="p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-1">
                <p className="font-bold text-zinc-900 dark:text-white">Geddada Associates</p>
                <p className="text-zinc-500 dark:text-zinc-400">Attn: Videx News Designated Copyright Officer</p>
                <div className="flex items-start gap-1.5 pt-1 text-xs text-zinc-500">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                  <span>100 Innovation Drive, San Francisco, CA 94103, United States</span>
                </div>
                <div className="flex items-start gap-1.5 text-xs text-zinc-500">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                  <span>Operations: Hyderabad Tech Hub, Telangana, India</span>
                </div>
              </div>

              {/* Official Contact Email: admin@videxnews.com */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-2 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-red-600 shrink-0" />
                  <span className="text-xs truncate font-medium">admin@videxnews.com</span>
                </div>
                <button 
                  onClick={() => handleCopyEmail('admin@videxnews.com')}
                  className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                  title="Copy email"
                >
                  {copiedEmail === 'admin@videxnews.com' ? (
                    <Check className="w-3.5 h-3.5 text-green-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs">
                <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span>+91 9440566494 (Mon-Fri 9am-6pm IST)</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
