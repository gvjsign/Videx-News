import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Lightbulb, SlidersHorizontal, EyeOff, Lock, ShieldCheck } from 'lucide-react';

interface AdTipsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AD_PRIVACY_TIPS = [
  {
    icon: SlidersHorizontal,
    title: 'Block Unwanted Topics & Keywords',
    description:
      'Open Sponsored Ad Settings to block entire ad categories or add negative keywords so irrelevant promotions never appear.',
  },
  {
    icon: EyeOff,
    title: 'Use Session-Scoped Go Ad-Free',
    description:
      'Turn on the Go Ad-Free toggle in Sponsored Ad Settings to hide AdSpace banners and ad mockups for your current session.',
  },
  {
    icon: Lock,
    title: 'Review Browser & Cookie Privacy',
    description:
      'Disable third-party tracking cookies and enable Privacy Sandbox or Do Not Track controls in your browser settings to limit cross-site profiling.',
  },
  {
    icon: ShieldCheck,
    title: 'Inspect Destination URLs Safely',
    description:
      'Hover over Ad Info to see why an ad appears, and check the advertiser domain before following external links or scanning QR codes.',
  },
];

export const AdTipsModal: React.FC<AdTipsModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      id="adspace-ad-tips-backdrop"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div
        id="adspace-ad-tips-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ad-tips-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden text-zinc-900 dark:text-zinc-100 animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Lightbulb className="w-4 h-4" />
            </div>
            <div>
              <h3 id="ad-tips-modal-title" className="text-sm font-bold text-zinc-900 dark:text-white leading-tight">
                Ad Tips &amp; Privacy Controls
              </h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Manage your digital ad preferences safely
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-close-ad-tips-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Close Ad Tips modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tips List */}
        <div className="p-4 space-y-2.5 max-h-[65vh] overflow-y-auto">
          {AD_PRIVACY_TIPS.map((tip) => {
            const Icon = tip.icon;
            return (
              <div
                key={tip.title}
                className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 flex items-start gap-3"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white">
                    {tip.title}
                  </h4>
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed mt-0.5">
                    {tip.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-bold transition-colors cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
