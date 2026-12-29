import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { VidexLogoSymbol } from './VidexLogoSymbol';

interface LoadingIntroProps {
  onComplete?: () => void;
  durationMs?: number;
}

const BRAND_PRIMARY = 'Videx';
const BRAND_SECONDARY = 'News';

const SETTLE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const LoadingIntro: React.FC<LoadingIntroProps> = ({
  onComplete,
  durationMs = 2200,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(true);
  const finishedRef = useRef(false);
  const completeTimerRef = useRef<number | null>(null);

  const effectiveDuration = prefersReducedMotion ? 500 : durationMs;
  const exitDuration = prefersReducedMotion ? 0.2 : 0.45;

  const dismiss = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setIsVisible(false);
    if (completeTimerRef.current !== null) {
      window.clearTimeout(completeTimerRef.current);
    }
    completeTimerRef.current = window.setTimeout(() => {
      onComplete?.();
    }, Math.round(exitDuration * 1000) + 40);
  }, [exitDuration, onComplete]);

  useEffect(() => {
    const timer = window.setTimeout(dismiss, effectiveDuration);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      if (completeTimerRef.current !== null) {
        window.clearTimeout(completeTimerRef.current);
      }
    };
  }, [dismiss, effectiveDuration]);

  useEffect(() => {
    if (!isVisible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="videx-loading-intro"
          role="status"
          aria-live="polite"
          aria-label="Loading Videx News"
          onClick={dismiss}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: prefersReducedMotion ? 1 : 1.025,
            transition: { duration: exitDuration, ease: SETTLE_EASE },
          }}
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-white dark:bg-zinc-950 select-none cursor-pointer overflow-hidden"
        >
          {/* Subtle centered brand wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,139,0.055)_0%,rgba(220,38,38,0.025)_38%,transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(59,91,219,0.14)_0%,rgba(220,38,38,0.06)_40%,transparent_72%)]"
          />

          <div className="relative z-10 flex flex-col items-center px-6">
            {/* Logo Symbol */}
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.72, y: 10 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.15 : 0.65, ease: SETTLE_EASE }}
              className="relative mb-6 sm:mb-7 flex items-center justify-center"
            >
              {/* Crisp outer expanding frame */}
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: [0, 0.45, 0], scale: [0.9, 1.24, 1.38] }}
                  transition={{
                    duration: 1.35,
                    delay: 0.2,
                    ease: SETTLE_EASE,
                  }}
                  className="pointer-events-none absolute inset-0 rounded-[26px] border border-[#00008B]/40 dark:border-[#5c7cfa]/45"
                />
              )}

              <div className="w-[76px] h-[76px] sm:w-[92px] sm:h-[92px] rounded-[22px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-[0_18px_45px_-16px_rgba(0,0,139,0.28)] dark:shadow-[0_18px_45px_-16px_rgba(59,91,219,0.45)] p-1.5 flex items-center justify-center overflow-hidden">
                <VidexLogoSymbol
                  className="w-full h-full"
                  size={84}
                  borderColor="#dc2626"
                  borderInset={6}
                  strokeWidth="2.2"
                />
              </div>
            </motion.div>

            {/* Logo Text */}
            <h1
              className="flex items-baseline justify-center gap-2.5 sm:gap-3.5 text-4xl sm:text-6xl font-black tracking-tight leading-none font-['Poppins','Montserrat',sans-serif] overflow-hidden py-1"
              aria-label="Videx News"
            >
              <span className="inline-flex text-[#00008B] dark:text-[#5c7cfa]">
                {BRAND_PRIMARY.split('').map((char, idx) => (
                  <motion.span
                    key={`p-${idx}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 28 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.1 : 0.48,
                      delay: prefersReducedMotion ? 0 : 0.22 + idx * 0.045,
                      ease: SETTLE_EASE,
                    }}
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                ))}
              </span>

              <span className="inline-flex text-red-600 dark:text-red-500">
                {BRAND_SECONDARY.split('').map((char, idx) => (
                  <motion.span
                    key={`s-${idx}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 28 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.1 : 0.48,
                      delay: prefersReducedMotion ? 0 : 0.46 + idx * 0.045,
                      ease: SETTLE_EASE,
                    }}
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                ))}
              </span>
            </h1>

            {/* Loading Progress Hairline */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0.1 : 0.35,
                delay: prefersReducedMotion ? 0 : 0.45,
                ease: SETTLE_EASE,
              }}
              className="mt-8 w-44 sm:w-56 h-[2.5px] rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden"
            >
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: Math.max(0.25, (effectiveDuration - 450) / 1000),
                  delay: prefersReducedMotion ? 0 : 0.35,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#00008B] via-blue-600 to-red-600 dark:from-[#5c7cfa] dark:via-blue-500 dark:to-red-500"
              />
            </motion.div>

            <span className="sr-only">Loading Videx News…</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
