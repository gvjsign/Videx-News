import React, { useState } from 'react';
import {
  Crown,
  Sparkles,
  X,
  Check,
  ShieldCheck,
  Zap,
  Download,
  Video,
  ArrowRight,
  Flame,
  Radio,
  Lock,
  Unlock,
  CreditCard,
  CheckCircle2
} from 'lucide-react';

interface UpgradeToProModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (section: string) => void;
  onUpgradeSuccess?: () => void;
}

export const UpgradeToProModal: React.FC<UpgradeToProModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onUpgradeSuccess,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('annual');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  if (!isOpen) return null;

  const handleUpgrade = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSubscribed(true);
      try {
        localStorage.setItem('videx_ads_section_locked', 'false');
        localStorage.setItem('videx_pro_membership_active', 'true');
      } catch {}
      window.dispatchEvent(new CustomEvent('videx_ads_lock_toggled'));
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: '🎉 Welcome to Videx Pro! All premium features & ad-free streaming unlocked.',
        })
      );
      if (onUpgradeSuccess) onUpgradeSuccess();
      setTimeout(() => {
        onClose();
      }, 1600);
    }, 1200);
  };

  const handleOpenBilling = () => {
    onClose();
    if (onNavigate) {
      onNavigate('billing');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-zinc-900 border border-amber-500/30 dark:border-amber-500/20 shadow-2xl text-zinc-900 dark:text-white p-5 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative Top Accent Glow */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600 rounded-t-3xl" />
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge & Title */}
        <div className="text-center pt-2 pb-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/80 border border-amber-300 dark:border-amber-700/60 text-amber-800 dark:text-amber-300 text-xs font-black uppercase tracking-wider mb-2.5">
            <Crown className="w-4 h-4 fill-current text-amber-600 dark:text-amber-400" />
            <span>Videx Pro Suite</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-950 dark:text-white">
            Upgrade to Pro
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mt-1">
            Experience unhindered high-velocity news coverage, zero broadcast disruptions, and premium independent reporting tools.
          </p>
        </div>

        {/* Exclusive Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4">
          <div className="p-3.5 rounded-2xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-400/20 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-zinc-950 flex items-center justify-center shrink-0 shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Ad-Free Viewing</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                Enjoy 100% interruption-free news broadcasts, interviews, and video dispatches with zero sponsored popups.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-400/20 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">High-Velocity News Alerts</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                Sub-second flash bulletins directly from verified wire desks before mainstream syndication and television broadcasts.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-blue-500/5 dark:bg-blue-500/10 border border-blue-400/20 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">4K & Multi-Angle Streams</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                Lossless audio and high-definition video playback with multi-camera switcher support during live breaking coverage.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-400/20 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Unlimited Offline Storage</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                Save complete news reels, press conferences, and investigative reports directly for offline reading and playback.
              </p>
            </div>
          </div>
        </div>

        {/* Pricing Selection */}
        <div className="grid grid-cols-2 gap-3 my-4">
          <div
            onClick={() => setSelectedPlan('annual')}
            className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all relative ${
              selectedPlan === 'annual'
                ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 shadow-xs'
                : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/40'
            }`}
          >
            <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-black uppercase tracking-wider">
              Best Value (Save 37%)
            </span>
            <div className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Annual Plan</div>
            <div className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white mt-0.5">
              ₹1,499<span className="text-xs font-semibold text-zinc-400"> / year</span>
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-400 font-medium mt-1">
              ₹124.90/month • Billed annually
            </div>
          </div>

          <div
            onClick={() => setSelectedPlan('monthly')}
            className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
              selectedPlan === 'monthly'
                ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 shadow-xs'
                : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/40'
            }`}
          >
            <div className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Monthly Plan</div>
            <div className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white mt-0.5">
              ₹199<span className="text-xs font-semibold text-zinc-400"> / month</span>
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium mt-1">
              Flexible • Cancel anytime
            </div>
          </div>
        </div>

        {/* Action Button & Footer */}
        <div className="mt-5 space-y-2.5">
          {isSubscribed ? (
            <div className="p-3.5 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-center flex items-center justify-center gap-2 font-black text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>Pro Activated Successfully! Enjoy your ad-free experience.</span>
            </div>
          ) : (
            <button
              onClick={handleUpgrade}
              disabled={isProcessing}
              id="btn-confirm-upgrade-pro"
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-zinc-950 font-black text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg active:scale-[0.99] cursor-pointer disabled:opacity-60"
            >
              {isProcessing ? (
                <span>Activating Pro Membership...</span>
              ) : (
                <>
                  <Crown className="w-5 h-5 fill-current" />
                  <span>Start Pro — {selectedPlan === 'annual' ? '₹1,499 / Year' : '₹199 / Month'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}

          <div className="flex items-center justify-between pt-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Secured with 256-bit encryption
            </span>
            <button
              type="button"
              onClick={handleOpenBilling}
              className="text-amber-600 dark:text-amber-400 hover:underline font-bold cursor-pointer"
            >
              View Billing & Plans Details →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
