import React from 'react';
import { ArrowLeft } from 'lucide-react';

export interface BackButtonProps {
  onClick?: () => void;
  className?: string;
  label?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({ onClick, className = "", label }) => {
  return (
    <button
      onClick={onClick || (() => window.history.back())}
      className={`p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition-colors flex items-center gap-1.5 ${className}`}
      aria-label={label || "Go back"}
      id="btn-back"
    >
      <ArrowLeft className="w-5 h-5" />
      {label && <span className="text-sm font-semibold">{label}</span>}
    </button>
  );
};
