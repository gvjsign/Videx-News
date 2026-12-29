import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { VidexLogoSymbol } from './VidexLogoSymbol';
import { 
  getGreetingForDate, 
} from '../utils/yearlyGreetings';

interface SplashIntroProps {
  onSignIn?: () => void;
  onContinueAsGuest?: () => void;
  onPlayIntroAnimation?: (date?: Date) => void;
}

export const SplashIntro: React.FC<SplashIntroProps> = () => {
  const videxLetters = useMemo(() => 'VIDEX'.split(''), []);
  const newsLetters = useMemo(() => 'NEWS'.split(''), []);
  const selectedDate = useMemo(() => new Date(), []);
  const activeGreeting = useMemo(() => getGreetingForDate(selectedDate), [selectedDate]);

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-br from-blue-50/80 via-white to-red-50/70 dark:from-zinc-950 dark:via-zinc-900 dark:to-blue-950/40 flex flex-col items-center justify-center overflow-hidden select-none font-roboto">
      {/* Rich Ambient Aura Background Gradients */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        <div className="absolute w-[700px] h-[700px] bg-blue-600/15 rounded-full blur-[160px]" />
        <div className="absolute w-[600px] h-[600px] bg-red-600/15 rounded-full blur-[150px]" />
        <div className="absolute w-[400px] h-[400px] bg-amber-500/10 rounded-full blur-[100px]" />
      </div>

      {/* Main Content Stage */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 py-8 max-w-4xl mx-auto w-full text-center">
        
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

        {/* Brand Mark */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-zinc-100 border border-zinc-200 p-2 shadow-2xl">
             <VidexLogoSymbol className="w-full h-full" borderColor="#dc2626" borderInset={4} strokeWidth="2.5" />
          </div>
        </motion.div>

        {/* Animated Brand Title */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-x-6 mb-10 select-none">
          <div className="flex items-center">
            {videxLetters.map((char, index) => (
              <motion.span
                key={`splash-videx-${index}`}
                initial={{ opacity: 0, y: 35, scale: 0.7 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.15 + index * 0.06, type: 'spring', stiffness: 300, damping: 20 }}
                className="text-6xl sm:text-8xl md:text-9xl font-black tracking-tighter text-zinc-900 inline-block drop-shadow-sm mx-0.5"
              >
                {char}
              </motion.span>
            ))}
          </div>

          <div className="flex items-center">
            {newsLetters.map((char, index) => (
              <motion.span
                key={`splash-news-${index}`}
                initial={{ opacity: 0, y: 35, scale: 0.7 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.45 + index * 0.06, type: 'spring', stiffness: 300, damping: 20 }}
                className="text-6xl sm:text-8xl md:text-9xl font-black tracking-tighter text-red-600 inline-block drop-shadow-md mx-0.5"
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
          transition={{ duration: 0.6, delay: 0.3 }}
          className={`w-full max-w-4xl sm:max-w-5xl mb-10 p-8 sm:p-12 rounded-3xl bg-gradient-to-br ${activeGreeting.bgGradient} text-white shadow-2xl border border-white/10 relative overflow-hidden backdrop-blur-md text-center`}
        >
          <div className="relative z-10 flex flex-col items-center gap-3">
            <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight tracking-tight">
              {activeGreeting.title}
            </h3>
            <p className="text-sm sm:text-lg text-white/90 font-medium leading-relaxed max-w-lg mx-auto">
              {activeGreeting.greeting}
            </p>
          </div>
        </motion.div>


      </div>
    </div>
  );
};
