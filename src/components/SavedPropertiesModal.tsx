import React from 'react';
import { X, Building2, MapPin, ExternalLink, Share2, Phone, CheckCircle2, Heart, Trash2 } from 'lucide-react';

export interface SavedProperty {
  id: string;
  title: string;
  type: string;
  price: string;
  location: string;
  district: string;
  specs: string;
  builder: string;
  builderEmail: string;
  phone: string;
  image: string;
  isVerified: boolean;
  postedDate: string;
}

interface SavedPropertiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostNewAd?: () => void;
}

export const INITIAL_SAVED_PROPERTIES: SavedProperty[] = [
  {
    id: 'prop-1',
    title: 'Greenfield Royal Villas - 4 BHK Ultra Luxury Gated Community',
    type: 'Luxury Villa / Gated Community',
    price: '₹1.45 Cr',
    location: 'Bhimavaram Bypass Road',
    district: 'West Godavari',
    specs: '4 Beds • 4 Baths • 3,200 sq.ft • Private Garden & Solar',
    builder: 'Tadepalligudem',
    builderEmail: 'gvksign@gmail.com',
    phone: '+91 98480 22334',
    image: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=600&auto=format&fit=crop&q=80',
    isVerified: true,
    postedDate: 'Today',
  },
  {
    id: 'prop-2',
    title: 'Godavari Commercial Sky Heights - Prime Retail & Office Suites',
    type: 'Commercial Office / Showroom',
    price: '₹85 Lakhs',
    location: 'Collectorate Main Road, Eluru',
    district: 'Eluru / West Godavari',
    specs: '1,850 sq.ft • 2 Car Parks • 100% Power Backup • Central AC',
    builder: 'Tadepalligudem',
    builderEmail: 'gvksign@gmail.com',
    phone: '+91 98480 22334',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80',
    isVerified: true,
    postedDate: 'Yesterday',
  },
];

export const SavedPropertiesModal: React.FC<SavedPropertiesModalProps> = ({
  isOpen,
  onClose,
  onPostNewAd,
}) => {
  const [properties, setProperties] = React.useState<SavedProperty[]>(() => {
    try {
      const saved = localStorage.getItem('videx_saved_properties');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_SAVED_PROPERTIES;
  });

  if (!isOpen) return null;

  const handleRemove = (id: string) => {
    const next = properties.filter((p) => p.id !== id);
    setProperties(next);
    try {
      localStorage.setItem('videx_saved_properties', JSON.stringify(next));
    } catch {}
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: 'Property removed from your saved list.',
      })
    );
  };

  const handleContact = (prop: SavedProperty) => {
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: `📞 Contact request dispatched to Builder ${prop.builder} (${prop.builderEmail})`,
      })
    );
  };

  const handleShare = (prop: SavedProperty) => {
    if (navigator.share) {
      navigator.share({
        title: prop.title,
        text: `${prop.title} by Builder ${prop.builder} (${prop.price}) in ${prop.district}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: '🔗 Property link copied to clipboard!',
        })
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 text-zinc-900 dark:text-zinc-100"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100">
                  Saved Properties ({properties.length})
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  Builder Portfolio
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Shortlisted real estate listings & active builder developments
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Property List */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {properties.length > 0 ? (
            properties.map((prop) => (
              <div
                key={prop.id}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row gap-4"
              >
                <div className="w-full sm:w-44 h-32 rounded-xl overflow-hidden relative shrink-0 bg-zinc-800">
                  <img
                    src={prop.image}
                    alt={prop.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-amber-300 font-bold text-[11px]">
                    {prop.price}
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-base text-zinc-900 dark:text-zinc-100 leading-snug">
                        {prop.title}
                      </h4>
                      <button
                        onClick={() => handleRemove(prop.id)}
                        className="text-zinc-400 hover:text-red-500 p-1 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Remove from saved"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <span>{prop.location}, {prop.district}</span>
                    </p>

                    <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mt-2 bg-zinc-100 dark:bg-zinc-800/60 p-2 rounded-lg">
                      {prop.specs}
                    </p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between flex-wrap gap-2">
                    <div className="text-xs">
                      <span className="text-zinc-400">Builder: </span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        {prop.builder}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleShare(prop)}
                        className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 text-xs font-semibold flex items-center gap-1 cursor-pointer transition"
                        title="Share"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleContact(prop)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer transition active:scale-95"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Contact Builder</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 space-y-3">
              <Building2 className="w-12 h-12 text-zinc-400 mx-auto" />
              <p className="text-base font-bold text-zinc-700 dark:text-zinc-300">
                No saved properties right now
              </p>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                Explore builder projects in your district and tap the heart icon to save listings here.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 flex items-center justify-between">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Certified Builder Listings • Verified RERA Compliant
          </div>

          <div className="flex items-center gap-2">
            {onPostNewAd && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPostNewAd();
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition cursor-pointer active:scale-95"
              >
                Post New Property Ad (Free)
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold text-xs transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
