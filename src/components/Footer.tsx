import React from 'react';
import {
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  MessageCircle,
  Send,
  ExternalLink,
} from 'lucide-react';
import { Video, ShortVideo } from '../types';
import { VidexLogoIcon } from './Header';

interface FooterProps {
  onPageClick: (page: string) => void;
  onHomeClick?: () => void;
  onOpenSitemap?: () => void;
  videos?: Video[];
  shorts?: ShortVideo[];
  activeCountry?: string;
}

const OUR_PROJECTS = [
  { domain: 'lbcfestates.com', category: 'Real Estate' },
  { domain: 'edux.com', category: 'Educational' },
  { domain: 'znergy.com', category: 'Green Energy' },
  { domain: 'videxnews.com', category: 'Global News' },
  { domain: 'dinex.com', category: 'Food & Accommodation' },
  { domain: 'medix.com', category: 'Medical Services' },
];

const SOCIAL_LINKS = [
  { id: 'social-facebook', label: 'Facebook', icon: Facebook },
  { id: 'social-twitter', label: 'Twitter (X)', icon: Twitter },
  { id: 'social-instagram', label: 'Instagram', icon: Instagram },
  { id: 'social-youtube', label: 'YouTube', icon: Youtube },
  { id: 'social-whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'social-telegram', label: 'Telegram', icon: Send },
];

export const Footer: React.FC<FooterProps> = ({
  onPageClick,
  onHomeClick,
  onOpenSitemap,
  activeCountry,
}) => {
  const [internalCountry, setInternalCountry] = React.useState(() => {
    return activeCountry || localStorage.getItem('videxUserCountry') || 'IN';
  });

  React.useEffect(() => {
    if (activeCountry) {
      setInternalCountry(activeCountry);
    }
  }, [activeCountry]);

  React.useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('videxUserCountry');
      if (saved) setInternalCountry(saved);
    };
    window.addEventListener('countryChange', handleStorageChange);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('countryChange', handleStorageChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const displayCountry = activeCountry || internalCountry || 'IN';

  const renderLink = (label: string, badge?: string) => (
    <li>
      <button
        type="button"
        onClick={() => onPageClick(label)}
        className="group inline-flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition-colors text-left leading-snug cursor-pointer"
      >
        <span className="group-hover:translate-x-0.5 transition-transform duration-150">
          {label}
        </span>
        {badge && (
          <span className="px-1.5 py-0.5 bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 text-[10px] font-bold uppercase tracking-wide rounded leading-none">
            {badge}
          </span>
        )}
      </button>
    </li>
  );

  return (
    <footer
      className="w-full mt-auto pb-16 md:pb-0 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors"
      id="app-global-footer"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-2.5">
        {/* Balanced Responsive 5-Column Footer Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-x-6 gap-y-2 lg:gap-x-8">
          {/* Column 1: Brand Identity & Mission */}
          <div className="col-span-2 md:col-span-4 lg:col-span-4 flex flex-col items-start gap-2 lg:pr-6">
            <button
              type="button"
              onClick={onHomeClick}
              className="flex items-center gap-2.5 select-none group cursor-pointer text-left"
              title="Videx News - Home"
            >
              <VidexLogoIcon className="w-7 h-7 shadow-xs rounded-lg overflow-hidden group-hover:scale-105 transition-transform shrink-0" />
              <div className="inline-flex items-center gap-1.5">
                <span className="text-lg font-black tracking-tight text-[#00008B] dark:text-[#5c7cfa] font-sans leading-none">
                  Videx News
                </span>
                <span
                  className="inline-flex items-center justify-center min-w-[18px] h-4.5 px-1 rounded border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-[9.5px] font-bold uppercase tracking-wider leading-none shrink-0"
                  title={`Videx News Edition: ${displayCountry}`}
                >
                  {displayCountry}
                </span>
              </div>
            </button>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xs">
              Global real-time video journalism and streaming platform.
            </p>
          </div>

          {/* Column 2: Company */}
          <div className="lg:col-span-2 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Company
            </h3>
            <ul className="space-y-1">
              {renderLink('About')}
              {renderLink('Partners')}
              {renderLink('Contact Us')}
              {renderLink('Press')}
              {renderLink('Help')}
            </ul>
          </div>

          {/* Column 3: Creators & Media */}
          <div className="lg:col-span-2 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Creators & Media
            </h3>
            <ul className="space-y-1">
              {renderLink('Creators')}
              {renderLink('Eligibility')}
              {renderLink('How Videx works')}
            </ul>
          </div>

          {/* Column 4: Developers & Tech */}
          <div className="lg:col-span-2 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Developers & Tech
            </h3>
            <ul className="space-y-1">
              {renderLink('Blog')}
              {renderLink('System Status')}
            </ul>
          </div>

          {/* Column 5: Legal & Support */}
          <div className="lg:col-span-2 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Legal & Support
            </h3>
            <ul className="space-y-1">
              {renderLink('Copyright')}
              {renderLink('Privacy Policy')}
              {renderLink('Terms')}
              <li>
                <button
                  type="button"
                  onClick={onOpenSitemap}
                  className="group inline-flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition-colors text-left leading-snug cursor-pointer"
                >
                  <span className="group-hover:translate-x-0.5 transition-transform duration-150">
                    Directory
                  </span>
                  <span className="px-1.5 py-0.5 bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 text-[10px] font-bold uppercase tracking-wide rounded leading-none">
                    New
                  </span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Our Projects Section */}
        <div
          className="mt-3.5 pt-3 border-t border-zinc-200 dark:border-zinc-800"
          id="footer-our-projects"
        >
          <div className="flex items-center gap-3 mb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 shrink-0">
              Our Projects
            </h4>
            <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
            {OUR_PROJECTS.map((project) => (
              <a
                key={project.domain}
                href={`https://${project.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between px-2 py-1 rounded-lg bg-white dark:bg-zinc-900/70 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
                title={`${project.domain} - ${project.category}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-red-600 dark:group-hover:text-red-400 truncate leading-snug transition-colors">
                    {project.domain}
                  </span>
                  <ExternalLink className="w-2.5 h-2.5 text-zinc-400 group-hover:text-red-600 dark:group-hover:text-red-400 shrink-0 transition-colors" />
                </div>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate leading-snug">
                  {project.category}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Bar: Full-width Dark Blue Strip with Aligned Inner Container */}
      <div
        className="w-full bg-[#00008B] dark:bg-blue-950 text-white border-t border-white/10"
        id="footer-bottom-bar"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {SOCIAL_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent('videx_show_toast', {
                        detail: `Opening ${item.label} Broadcast Channel...`,
                      })
                    );
                  }}
                  className="w-6 h-6 rounded-md flex items-center justify-center transition-colors cursor-pointer group hover:bg-white/15 text-white/90 hover:text-white"
                  title={item.label}
                >
                  <Icon className="w-3 h-3 group-hover:scale-110 transition-transform" />
                </button>
              );
            })}
          </div>

          <p className="text-[11px] font-medium text-white/90 text-center sm:text-right leading-tight">
            A project of Geddada Associates © 2026. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

