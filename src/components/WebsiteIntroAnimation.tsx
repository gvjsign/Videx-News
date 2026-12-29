import React, { useEffect, useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { VidexLogoSymbol } from './VidexLogoSymbol';
import { 
  getGreetingForDate, 
} from '../utils/yearlyGreetings';

interface WebsiteIntroAnimationProps {
  onComplete: () => void;
  user?: any;
  initialDate?: Date;
  durationSeconds?: number;
}

export const WebsiteIntroAnimation: React.FC<WebsiteIntroAnimationProps> = ({ 
  onComplete, 
  initialDate,
  durationSeconds = 8,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [selectedDate] = useState<Date>(initialDate || new Date());

  const activeGreeting = useMemo(() => {
    return getGreetingForDate(selectedDate);
  }, [selectedDate]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      handleFinish();
    }, durationSeconds * 1000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [durationSeconds]);

  const handleFinish = () => {
    setIsVisible(false);
    setTimeout(() => {
      onComplete();
    }, 500);
  };

  const videxLetters = useMemo(() => 'VIDEX'.split(''), []);
  const newsLetters = useMemo(() => 'NEWS'.split(''), []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="smart-login-intro-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ 
            opacity: 0, 
            scale: 1.05, 
            filter: 'blur(12px)',
            transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
          }}
          className="fixed inset-0 z-[99999] bg-gradient-to-br from-blue-50/80 via-white to-red-50/70 dark:from-zinc-950 dark:via-zinc-900 dark:to-blue-950/40 flex flex-col items-center justify-center overflow-hidden select-none pointer-events-none font-roboto"
        >
          {/* Rich Ambient Aura Background Gradients */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
            <div className="absolute w-[700px] h-[700px] bg-blue-600/15 rounded-full blur-[160px]" />
            <div className="absolute w-[600px] h-[600px] bg-red-600/15 rounded-full blur-[150px]" />
            <div className="absolute w-[400px] h-[400px] bg-amber-500/10 rounded-full blur-[100px]" />
          </div>

          {/* Center Main Stage */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center w-full max-w-4xl px-4">
            
            {/* Live Date and Time Section in Red with Enhanced Background */}
            <motion.div
              initial={{ opacity: 0, y: -15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mb-6 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-red-600/15 via-rose-500/10 to-red-600/15 border-2 border-red-500/40 text-red-700 dark:text-red-400 font-extrabold text-xs sm:text-sm tracking-[0.15em] uppercase shadow-md backdrop-blur-sm flex items-center gap-3"
            >
              <span className="w-3 h-3 rounded-full bg-red-600 animate-ping shrink-0 shadow-md shadow-red-600/60" />
              <span>{selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase()} • {selectedDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}</span>
            </motion.div>

            {/* Animated Logo Container */}
            <div className="relative flex items-center justify-center mb-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-20 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl p-2 bg-zinc-100 border border-zinc-200 shadow-2xl flex items-center justify-center overflow-hidden"
              >
                <div className="w-full h-full rounded-xl overflow-hidden">
                  <VidexLogoSymbol className="w-full h-full" borderColor="#dc2626" borderInset={4} strokeWidth="2.5" />
                </div>
              </motion.div>
            </div>

            {/* Logo Text */}
            <div className="flex items-center gap-3 sm:gap-4 mb-8 select-none">
              <div className="flex items-center">
                {videxLetters.map((char, index) => (
                  <motion.span
                    key={`videx-${index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 + index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-zinc-900 inline-block drop-shadow-sm mx-0.5"
                  >
                    {char}
                  </motion.span>
                ))}
              </div>

              <div className="flex items-center">
                {newsLetters.map((char, index) => (
                  <motion.span
                    key={`news-${index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.45 + index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-red-600 inline-block drop-shadow-md mx-0.5"
                  >
                    {char}
                  </motion.span>
                ))}
              </div>
            </div>

            {/* Greeting Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className={`w-full max-w-4xl sm:max-w-5xl p-8 sm:p-12 rounded-3xl bg-gradient-to-br ${activeGreeting.bgGradient} text-white shadow-2xl border border-white/10 relative overflow-hidden backdrop-blur-md`}
            >
              <div className="relative z-10 flex flex-col items-center">
                <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight drop-shadow-md leading-tight mb-2">
                  {activeGreeting.title}
                </h2>

                <p className="text-sm sm:text-base text-white/90 font-medium max-w-lg leading-relaxed">
                  {activeGreeting.greeting}
                </p>
              </div>
            </motion.div>


          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
