import React, { useState } from 'react';
import {
  X,
  Megaphone,
  CheckCircle,
  Tv,
  ShieldCheck,
  Send,
} from 'lucide-react';

interface AdSpaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToSettings?: () => void;
  onNavigateToAdsManager?: () => void;
}

export const AdSpaceModal: React.FC<AdSpaceModalProps> = ({
  isOpen,
  onClose,
  onNavigateToSettings,
  onNavigateToAdsManager,
}) => {
  const [selectedSlot, setSelectedSlot] = useState<'all_adspace' | 'watch_page' | 'district_banner'>('all_adspace');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryCompany, setInquiryCompany] = useState('');
  const [inquiryContact, setInquiryContact] = useState('');
  const [inquiryBudget, setInquiryBudget] = useState('₹10,000 - ₹25,000 / month');
  const [inquiryNotes, setInquiryNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);

    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: `🎉 Ad Space inquiry submitted for ${inquiryCompany || 'your brand'}! Our ad operations team will reach out within 2 hours.`,
      })
    );

    setTimeout(() => {
      setFormSubmitted(false);
      onClose();
    }, 2400);
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200 text-zinc-900 dark:text-zinc-100"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        id="adspace-booking-modal"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-xs shrink-0">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-lg text-zinc-900 dark:text-white leading-tight">
                  Ad Space & Sponsor Portal
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10.5px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  Premium
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Book guaranteed high-impact ad space across Videx News broadcasts & watch pages
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            aria-label="Close Ad Space Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm">
          {formSubmitted ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center shadow-md">
                <CheckCircle className="w-9 h-9" />
              </div>
              <h4 className="font-extrabold text-xl text-zinc-900 dark:text-white">
                Ad Space Booking Request Dispatched!
              </h4>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 max-w-md mx-auto leading-relaxed">
                Thank you for choosing Videx News. Our commercial advertising team will review your creative specifications and connect with CPM campaign pricing.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs font-mono font-bold">
                Reference ID: #AD-{Date.now().toString().slice(-6)}
              </div>
            </div>
          ) : (
            <>
              {/* Unified Ad Space Placement */}
              <div>
                <label
                  htmlFor="select-adspace-placement"
                  className="font-bold text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block mb-2.5"
                >
                  1. Select Ad Space Placement
                </label>
                <div className="p-3.5 rounded-2xl border border-blue-500/50 bg-blue-50/60 dark:bg-blue-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Tv className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-zinc-900 dark:text-white">
                        Unified Broadcast &amp; Channel AdSpace
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-tight">
                        Covers Watch Page side rail and District Channel banners (up to 100 ads per channel, controlled by Channel Management).
                      </div>
                    </div>
                  </div>
                  <select
                    id="select-adspace-placement"
                    value={selectedSlot}
                    onChange={(e) =>
                      setSelectedSlot(e.target.value as 'all_adspace' | 'watch_page' | 'district_banner')
                    }
                    className="sm:w-56 px-3 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-900 dark:text-zinc-100 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shrink-0"
                  >
                    <option value="all_adspace">All Placements (Recommended)</option>
                    <option value="watch_page">Watch Page Right-Side Rail</option>
                    <option value="district_banner">District Channel Banners</option>
                  </select>
                </div>
              </div>

              {/* Inquiry Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <label className="font-bold text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block">
                  2. Advertiser & Campaign Information
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-xs text-zinc-700 dark:text-zinc-300 block mb-1">
                      Representative Name
                    </label>
                    <input
                      type="text"
                      required
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-xs text-zinc-700 dark:text-zinc-300 block mb-1">
                      Brand / Company Name
                    </label>
                    <input
                      type="text"
                      required
                      value={inquiryCompany}
                      onChange={(e) => setInquiryCompany(e.target.value)}
                      placeholder="e.g. AP FiberNet / Real Estate"
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-xs text-zinc-700 dark:text-zinc-300 block mb-1">
                      Phone Number or Email
                    </label>
                    <input
                      type="text"
                      required
                      value={inquiryContact}
                      onChange={(e) => setInquiryContact(e.target.value)}
                      placeholder="contact@company.com or mobile"
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-xs text-zinc-700 dark:text-zinc-300 block mb-1">
                      Estimated Campaign Budget
                    </label>
                    <select
                      value={inquiryBudget}
                      onChange={(e) => setInquiryBudget(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs text-zinc-900 dark:text-zinc-100"
                    >
                      <option value="₹5,000 - ₹10,000 / month">₹5,000 - ₹10,000 / month (Local District)</option>
                      <option value="₹10,000 - ₹25,000 / month">₹10,000 - ₹25,000 / month (Watch Page Top Slot)</option>
                      <option value="₹25,000 - ₹50,000 / month">₹25,000 - ₹50,000 / month (Multi-District Statewide)</option>
                      <option value="₹50,000+ / Custom Enterprise">₹50,000+ / Enterprise & Live Stream Sponsorship</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-xs text-zinc-700 dark:text-zinc-300 block mb-1">
                    Special Campaign Notes / Target Districts (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={inquiryNotes}
                    onChange={(e) => setInquiryNotes(e.target.value)}
                    placeholder="Describe your target audience, preferred districts (e.g. West Godavari), or creative URLs..."
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs text-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-zinc-950 font-black text-xs shadow-md transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Ad Space Request</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        {/* Footer info bar */}
        <div className="px-6 py-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/60 flex items-center justify-between text-[11px] text-zinc-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Guaranteed 100% Verified Regional Ad Inventory</span>
          </div>
          <span className="font-mono">Videx AdOps 2026</span>
        </div>
      </div>
    </div>
  );
};
