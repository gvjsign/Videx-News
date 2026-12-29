import React, { useState } from 'react';
import { Building2, MapPin, CheckCircle2, Phone, Mail, Calendar, ShieldCheck, Sparkles, ArrowRight, X, ExternalLink } from 'lucide-react';
import { BackButton } from './BackButton';

interface RealEstateProjectPageProps {
  onBack: () => void;
}

export const RealEstateProjectPage: React.FC<RealEstateProjectPageProps> = ({ onBack }) => {
  const [inquirySent, setInquirySent] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', message: '' });

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySent(true);
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: '🎉 Site visit enquiry successfully submitted to project sales team!',
      })
    );
  };

  const amenities = [
    '50,000 sq.ft Clubhouse & Spa',
    'Rooftop Infinity Swimming Pool',
    'AI-Powered Smart Home Automation',
    '3-Tier 24/7 Biometric Security',
    'Private Landscaped Gardens & Lawns',
    'Indoor Badminton & Squash Courts',
    'Dedicated EV Charging Bays',
    'RERA Approved & Clear Title',
  ];

  const galleryImages = [
    'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=80',
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 animate-in fade-in duration-300 w-full space-y-12">
      <BackButton onClick={onBack} />

      {/* Hero Header Section */}
      <div className="relative rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-2xl text-white">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&auto=format&fit=crop&q=80"
            alt="Luxury Sky Suites"
            className="w-full h-full object-cover opacity-40 brightness-75 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />
        </div>

        <div className="relative z-10 p-6 sm:p-12 md:p-16 space-y-6 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/90 text-zinc-950 text-xs font-black uppercase tracking-wider">
            <Building2 className="w-4 h-4" />
            <span>Featured Luxury Real Estate Project</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Luxury 3BHK Smart Villas & Sky Suites
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-300 font-semibold">
            <span className="flex items-center gap-1.5 text-amber-300">
              <MapPin className="w-4 h-4" />
              Hyderabad Financial District
            </span>
            <span>•</span>
            <span className="px-2.5 py-1 rounded bg-white/10 text-white font-mono text-xs">
              RERA No: TS/RERA/HYD/2026/8892
            </span>
          </div>

          <p className="text-lg sm:text-xl font-bold text-amber-400">
            Starting ₹1.85 Cr onwards • 2,450 - 4,200 sq.ft
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#inquiry-form"
              className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-extrabold text-sm rounded-xl transition-all shadow-lg active:scale-95 flex items-center gap-2"
            >
              <span>Book Site Visit</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <div className="flex items-center gap-2 px-4 py-3 bg-black/60 backdrop-blur-md rounded-xl text-xs font-bold text-white border border-white/10">
              <Phone className="w-4 h-4 text-amber-400" />
              <span>+91 98480 22334</span>
            </div>
          </div>
        </div>
      </div>

      {/* Project Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            01
          </div>
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Prime Financial District</h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Strategically located near major tech hubs, international schools, financial centers, and Outer Ring Road (ORR) access.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            02
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Smart Living & Vastu</h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            100% Vastu compliant architecture with integrated smart home voice automation, climate control, and high-speed fiber optics.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            03
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white">World-Class Amenities</h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Experience resort-style living with an Olympic-size pool, landscaped amphitheater, sports arenas, and 24/7 concierge.
          </p>
        </div>
      </div>

      {/* Amenities Section */}
      <div className="p-8 sm:p-10 rounded-3xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-6">
        <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
          Project Amenities & Specifications
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {amenities.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-2xs">
              <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0" />
              <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Photo Gallery */}
      <div className="space-y-6">
        <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
          Project Gallery
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {galleryImages.map((imgUrl, i) => (
            <div key={i} className="aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shadow-sm group">
              <img
                src={imgUrl}
                alt={`Project Gallery ${i + 1}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Enquiry Form Section */}
      <div id="inquiry-form" className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-zinc-900 to-zinc-950 text-white border border-zinc-800 shadow-2xl max-w-3xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5" />
            <span>Schedule Private Tour</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Enquire With Project Sales Team
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            Fill out your details below to receive brochures, floor plans, and priority site visit slots.
          </p>
        </div>

        {inquirySent ? (
          <div className="p-6 rounded-2xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 font-bold text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-400" />
            <p className="text-base">Enquiry Submitted Successfully!</p>
            <p className="text-xs text-emerald-400/80">Our senior property consultant will get in touch with you within 2 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmitInquiry} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="West Godavari"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98480 22334"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">Email Address</label>
              <input
                type="email"
                required
                placeholder="gvksign@gmail.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">Preferred Date / Message</label>
              <textarea
                rows={3}
                placeholder="I would like to schedule a site visit this weekend..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:ring-2 focus:ring-amber-500 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-extrabold text-sm rounded-xl transition-all shadow-lg active:scale-95 cursor-pointer"
            >
              Submit Site Visit Enquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
