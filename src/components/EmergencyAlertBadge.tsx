import React from 'react';
import { AlertTriangle, Flame } from 'lucide-react';

interface EmergencyAlertBadgeProps {
  enabled?: boolean;
  severity?: 'critical' | 'warning' | 'info';
  label?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const EmergencyAlertBadge: React.FC<EmergencyAlertBadgeProps> = ({
  enabled = true,
  severity = 'critical',
  label = 'EMERGENCY ALERT',
  className = '',
  size = 'sm',
}) => {
  if (!enabled) return null;

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <span
      className={`inline-flex items-center font-black tracking-wider uppercase rounded-full shadow-md transition-all duration-300 animate-pulse bg-gradient-to-r from-red-600 via-rose-600 to-orange-600 text-white border border-red-300/60 ${sizeClasses[size]} ${className}`}
      title="Active State Emergency Broadcast Alert"
    >
      <span className="relative flex items-center justify-center">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
        <AlertTriangle className={`${iconSizes[size]} text-white relative z-10 shrink-0`} />
      </span>
      <span className="whitespace-nowrap">{label}</span>
    </span>
  );
};
