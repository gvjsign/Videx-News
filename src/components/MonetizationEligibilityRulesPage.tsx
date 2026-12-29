import React, { useState } from 'react';
import {
  DollarSign,
  CheckCircle2,
  ShieldCheck,
  Award,
  Lock,
  CreditCard,
  Film,
  Sparkles,
  Users,
  Check,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { BackButton } from './BackButton';
import { Video, Channel } from '../types';

interface MonetizationEligibilityRulesPageProps {
  onBack: () => void;
  onNavigate?: (section: string) => void;
  currentUser?: any;
  currentUserRole?: string;
  channels?: Channel[];
  videos?: Video[];
}

export const MonetizationEligibilityRulesPage: React.FC<MonetizationEligibilityRulesPageProps> = ({
  onBack,
  onNavigate,
  currentUser,
  channels = [],
}) => {
  const [appliedStatus, setAppliedStatus] = useState<boolean>(() => {
    return localStorage.getItem('videx_monetization_applied') === 'true';
  });
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [legalName, setLegalName] = useState(currentUser?.name || currentUser?.displayName || 'Chief Editor');
  const [payoutMethod, setPayoutMethod] = useState<'bank' | 'upi' | 'adsense'>('bank');
  const [accountNumber, setAccountNumber] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleApply = () => {
    setShowApplyModal(true);
  };

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms) return;
    setIsSubmitting(true);
    setTimeout(() => {
      localStorage.setItem('videx_monetization_applied', 'true');
      setAppliedStatus(true);
      setIsSubmitting(false);
      setShowApplyModal(false);
    }, 600);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 animate-in fade-in duration-200 w-full" id="monetization-eligibility-page">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between mb-5">
        <BackButton onClick={onBack} />
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Partner Program Policy 2026
        </span>
      </div>

      {/* Main Title */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold shadow-xs">
              <DollarSign className="w-4 h-4" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
              Apply to Monitisation & Rules
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            Official partner application and verification requirements for creators and citizen journalists to earn on Videx News.
          </p>
        </div>

        <div>
          {appliedStatus ? (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Applied to Monitisation • Under Review</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (onNavigate) {
                  onNavigate('monetization');
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
            >
              <span>Go to Monitisation & Payouts</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Apply to Monitisation Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-base text-zinc-900 dark:text-white">
                  Apply to Monitisation
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  Legal Full Name / Creator Entity
                </label>
                <input
                  type="text"
                  required
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. John Doe / Videx News Media Ltd."
                />
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  Preferred Payout Channel
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'bank', label: 'Direct Bank' },
                    { id: 'upi', label: 'UPI / Fast' },
                    { id: 'adsense', label: 'Google AdSense' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPayoutMethod(p.id as any)}
                      className={`py-2 px-2.5 rounded-xl border font-bold text-center transition-all ${
                        payoutMethod === p.id
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                          : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {payoutMethod === 'upi' ? 'UPI ID (e.g. yourname@okhdfcbank)' : payoutMethod === 'adsense' ? 'AdSense Publisher ID (pub-xxxxxxxxxxxx)' : 'Bank Account / IBAN / IFSC'}
                </label>
                <input
                  type="text"
                  required
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500"
                  placeholder={payoutMethod === 'upi' ? 'creator@upi' : payoutMethod === 'adsense' ? 'pub-1234567890' : 'Account # or IFSC'}
                />
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200/80 dark:border-zinc-700 text-[11px] space-y-1 text-zinc-600 dark:text-zinc-400">
                <div className="font-bold text-zinc-800 dark:text-zinc-200">Revenue Distribution Guarantee:</div>
                <p>• Video Watch Ads: 55% Net Revenue to Creator</p>
                <p>• Shorts Feed Ad Pool: 45% Net Revenue to Creator</p>
                <p>• Memberships & Super Thanks: 70% to Creator</p>
              </div>

              <label className="flex items-start gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  required
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-[11.5px] text-zinc-600 dark:text-zinc-300 leading-tight">
                  I confirm my content is original, complies with Community Guidelines, and I agree to the Videx News Creator Partner Terms.
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-4 py-2 rounded-xl text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!agreedToTerms || isSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold transition-colors cursor-pointer shadow-xs"
                >
                  {isSubmitting ? 'Submitting...' : 'Confirm & Apply to Monitisation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Status Summary Card */}
      <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl mb-6 shadow-xs">
        <div className="flex items-center justify-between text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-3">
          <span>Your Channel Status</span>
          <span className="text-emerald-600 dark:text-emerald-400">✓ All Thresholds Met</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-100 dark:border-zinc-700/60">
            <span className="text-zinc-400 block text-[11px]">Subscribers</span>
            <span className="font-extrabold text-sm text-zinc-900 dark:text-white">1,240</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold ml-1 text-[11px]">/ 1,000</span>
          </div>
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-100 dark:border-zinc-700/60">
            <span className="text-zinc-400 block text-[11px]">Watch Hours</span>
            <span className="font-extrabold text-sm text-zinc-900 dark:text-white">4,180</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold ml-1 text-[11px]">/ 4,000</span>
          </div>
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-100 dark:border-zinc-700/60">
            <span className="text-zinc-400 block text-[11px]">Strikes</span>
            <span className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">0 Active</span>
            <span className="text-zinc-400 block text-[10px]">Good Standing</span>
          </div>
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-100 dark:border-zinc-700/60">
            <span className="text-zinc-400 block text-[11px]">2FA Security</span>
            <span className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">Enabled</span>
            <span className="text-zinc-400 block text-[10px]">Verified Google</span>
          </div>
        </div>
      </div>

      {/* 2 Clear Threshold Tiers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {/* Tier 1 */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-extrabold text-[11px]">
                Tier 1 • Fan Funding
              </span>
              <span className="text-xs font-bold text-zinc-500">70% to User</span>
            </div>
            <h3 className="font-bold text-base text-zinc-900 dark:text-white mb-2">Audience Support</h3>
            <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 mb-3">
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span><strong>500 Subscribers</strong></span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span><strong>3 Public Uploads</strong> in last 90 days</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span><strong>3,000 Watch Hours</strong> OR 3M Shorts views</span>
              </li>
            </ul>
          </div>
          <p className="text-[11px] text-zinc-500 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            Unlocks Channel Memberships, Super Thanks, and Live Super Chats.
          </p>
        </div>

        {/* Tier 2 */}
        <div className="p-5 bg-white dark:bg-zinc-900 border-2 border-emerald-500/80 rounded-2xl flex flex-col justify-between relative shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-extrabold text-[11px]">
                Tier 2 • Full Partner
              </span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Ad Revenue</span>
            </div>
            <h3 className="font-bold text-base text-zinc-900 dark:text-white mb-2">Video Ad Sharing</h3>
            <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 mb-3">
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span><strong>1,000 Subscribers</strong></span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span><strong>4,000 Watch Hours</strong> (Last 12 months)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span><strong>0 Active Guidelines Strikes</strong></span>
              </li>
            </ul>
          </div>
          <p className="text-[11px] text-zinc-500 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            Unlocks Watch Page Video Ads (55% Revenue Share).
          </p>
        </div>
      </div>

      {/* 4 Core Rules Checklist */}
      <div className="p-5 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl mb-6">
        <h3 className="font-bold text-sm text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>4 Non-Negotiable User Rules</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200/80 dark:border-zinc-700">
            <h4 className="font-bold text-zinc-900 dark:text-white mb-0.5">1. Original & Authentic Content</h4>
            <p className="text-zinc-500 leading-normal">Must be original journalism or transformative commentary. Re-uploaded TV broadcasts or AI spam are ineligible.</p>
          </div>
          <div className="p-3 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200/80 dark:border-zinc-700">
            <h4 className="font-bold text-zinc-900 dark:text-white mb-0.5">2. Zero Community & Copyright Strikes</h4>
            <p className="text-zinc-500 leading-normal">Your channel must have 0 active strikes. Any pending copyright dispute must be resolved prior to applying.</p>
          </div>
          <div className="p-3 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200/80 dark:border-zinc-700">
            <h4 className="font-bold text-zinc-900 dark:text-white mb-0.5">3. 2-Step Verification (2FA)</h4>
            <p className="text-zinc-500 leading-normal">Mandatory Google 2FA security must be enabled to prevent hijacking and unauthorized payout changes.</p>
          </div>
          <div className="p-3 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200/80 dark:border-zinc-700">
            <h4 className="font-bold text-zinc-900 dark:text-white mb-0.5">4. Linked Payout Account</h4>
            <p className="text-zinc-500 leading-normal">Active Google AdSense or direct bank details required for monthly deposits (minimum threshold: $100 / ₹1,000).</p>
          </div>
        </div>
      </div>

      {/* Revenue Splits & Payout Quick Bar */}
      <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl mb-6 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4 flex-wrap font-semibold text-zinc-800 dark:text-zinc-200">
          <span>Video Ads: <strong className="text-emerald-700 dark:text-emerald-300">55% to User</strong></span>
          <span>•</span>
          <span>Shorts Feed: <strong className="text-emerald-700 dark:text-emerald-300">45% to User</strong></span>
          <span>•</span>
          <span>Memberships: <strong className="text-emerald-700 dark:text-emerald-300">70% to User</strong></span>
        </div>
        <div className="text-zinc-500 dark:text-zinc-400 font-medium text-[11px]">
          Payouts on 21st monthly via Bank / UPI
        </div>
      </div>

      {/* Quick Action Navigation Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate?.('monetization')}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Monetization Settings</span>
          </button>
          <button
            onClick={() => onNavigate?.('studio')}
            className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            <span>Creator Studio</span>
          </button>
        </div>

        <button
          onClick={() => onNavigate?.('Copyright School')}
          className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
        >
          Copyright School & Guidelines →
        </button>
      </div>
    </div>
  );
};
