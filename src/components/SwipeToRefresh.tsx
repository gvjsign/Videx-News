import React, { useState, useRef } from 'react';
import { RefreshCw } from 'lucide-react';

interface SwipeToRefreshProps {
  onRefresh: () => Promise<void> | void;
  children: React.ReactNode;
  enabled?: boolean;
}

export const SwipeToRefresh: React.FC<SwipeToRefreshProps> = ({
  onRefresh,
  children,
  enabled = true,
}) => {
  const [pullDist, setPullDist] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const touchStartY = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const threshold = 70;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!enabled || isRefreshing) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (scrollTop <= 5) {
      touchStartY.current = e.touches[0].clientY;
    } else {
      touchStartY.current = 0;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!enabled || isRefreshing || touchStartY.current === 0) return;
    const currentY = e.touches[0].clientY;
    const diff = currentY - touchStartY.current;
    if (diff > 0) {
      // Apply rubber band damping
      const damped = Math.min(diff * 0.45, 120);
      setPullDist(damped);
    } else {
      setPullDist(0);
    }
  };

  const handleTouchEnd = async () => {
    if (!enabled || isRefreshing || touchStartY.current === 0) return;
    touchStartY.current = 0;
    if (pullDist >= threshold) {
      setIsRefreshing(true);
      setPullDist(50);
      try {
        await onRefresh();
      } catch (err) {
        console.error('Refresh error:', err);
      } finally {
        setIsRefreshing(false);
        setPullDist(0);
      }
    } else {
      setPullDist(0);
    }
  };

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative w-full"
    >
      {/* Pull indicator */}
      {(pullDist > 5 || isRefreshing) && (
        <div
          className="absolute left-0 right-0 flex items-center justify-center z-50 pointer-events-none transition-transform"
          style={{ top: -45, transform: `translateY(${Math.min(pullDist, 60)}px)` }}
        >
          <div className="px-3.5 py-2 rounded-full bg-zinc-900/90 dark:bg-zinc-100/90 text-white dark:text-zinc-950 shadow-xl backdrop-blur-md flex items-center gap-2 border border-white/20 text-xs font-bold">
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-red-500' : ''}`} style={{ transform: !isRefreshing ? `rotate(${Math.min(pullDist * 3, 360)}deg)` : undefined }} />
            <span>{isRefreshing ? 'Refreshing feed...' : pullDist >= threshold ? 'Release to refresh' : 'Pull down to refresh'}</span>
          </div>
        </div>
      )}

      <div style={{ transform: `translateY(${pullDist > 20 && !isRefreshing ? pullDist * 0.3 : isRefreshing ? 45 : 0}px)`, transition: pullDist === 0 ? 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)' : 'none' }}>
        {children}
      </div>
    </div>
  );
};
