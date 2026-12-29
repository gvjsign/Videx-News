import React, { useState } from 'react';
import { Smartphone, Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'sidebar' | 'banner';
  onOpenModal?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ 
  variant = 'header',
  onOpenModal 
}) => {
  const { isInstallable, isInstalled, triggerInstall } = usePWAInstall();

  // If already running in standalone mode, hide
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const installed = await triggerInstall();
      if (!installed && onOpenModal) {
        onOpenModal();
      }
    } else if (onOpenModal) {
      onOpenModal();
    }
  };

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        id="pwa-sidebar-install-btn"
        onClick={handleClick}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gradient-to-r from-red-600/15 to-emerald-600/15 hover:from-red-600/25 hover:to-emerald-600/25 border border-red-500/20 text-xs font-bold text-zinc-900 dark:text-zinc-100 transition-all cursor-pointer group"
        title="Install Videx News Android App"
      >
        <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
          <Smartphone className="w-4 h-4 text-white" />
        </div>
        <div className="text-left flex-1 min-w-0">
          <div className="font-extrabold text-zinc-900 dark:text-white truncate">Android App</div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">Install & APK</div>
        </div>
        <Download className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
      </button>
    );
  }

  // Header variant
  return (
    <button
      type="button"
      id="pwa-header-install-btn"
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold shadow-sm transition-all active:scale-95 cursor-pointer shrink-0"
      title="Install Android App"
    >
      <Smartphone className="w-3.5 h-3.5 text-white animate-pulse shrink-0" />
      <span className="hidden sm:inline">Android App</span>
      <span className="sm:hidden">App</span>
    </button>
  );
};
