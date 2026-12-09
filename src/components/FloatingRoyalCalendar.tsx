import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Sparkles, Calendar as CalendarIcon, CheckCircle2, Clock } from 'lucide-react';
import { Language, TRANSLATIONS } from '../translations';
import { getAssetUrl } from '../utils';

interface FloatingRoyalCalendarProps {
  isRevealed: boolean;
  onReveal: () => void;
  playChime?: () => void;
  lang?: Language;
}

export const FloatingRoyalCalendar: React.FC<FloatingRoyalCalendarProps> = ({
  isRevealed,
  onReveal,
  playChime,
  lang = 'en',
}) => {
  const [isOpening, setIsOpening] = useState(false);

  const handleCalendarClick = () => {
    if (!isRevealed) {
      setIsOpening(true);
      if (playChime) playChime();

      // Fairytale colorful confetti burst
      confetti({
        particleCount: 75,
        spread: 85,
        origin: { y: 0.45 },
        colors: ['#F472B6', '#C084FC', '#FBBF24', '#60A5FA', '#34D399'],
      });

      setTimeout(() => {
        setIsOpening(false);
        onReveal();
      }, 500);
    }
  };

  return (
    <div className="relative w-full max-w-md pointer-events-auto select-none my-0">
      {/* Container positioned in the clouds beside the unicorn */}
      <div className="relative flex flex-col items-start pl-1 sm:pl-2">
        
        {/* Floating Interactive RGBA WebP Calendar */}
        <motion.div
          onClick={handleCalendarClick}
          className="relative cursor-pointer group"
          animate={
            isRevealed
              ? { y: [0, -4, 0], rotate: [-1, 1, -1] }
              : { y: [0, -8, 0], rotate: [-2, 2, -2] }
          }
          transition={{
            repeat: Infinity,
            duration: isRevealed ? 4.5 : 3.2,
            ease: 'easeInOut',
          }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          {/* Luminous aura halo around the calendar */}
          <div
            className={`absolute -inset-4 rounded-full blur-2xl transition-opacity duration-700 pointer-events-none ${
              isRevealed
                ? 'bg-gradient-to-r from-pink-300/60 via-amber-200/50 to-purple-300/60 opacity-80'
                : 'bg-gradient-to-r from-amber-300/60 via-pink-300/60 to-purple-400/60 opacity-90 animate-pulse'
            }`}
          />

          {/* Calendar Sprite Box */}
          <div className="relative w-52 sm:w-60 md:w-64 aspect-square flex items-center justify-center">
            <AnimatePresence mode="wait">
              {!isRevealed ? (
                /* Closed Calendar Sprite with Mystery Lock & Tiara */
                <motion.div
                  key="calendar-closed"
                  className="w-full h-full flex flex-col items-center justify-center relative"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{
                    opacity: 1,
                    scale: isOpening ? [1, 1.15, 0.9] : 1,
                    rotateY: isOpening ? 90 : 0,
                  }}
                  exit={{ opacity: 0, scale: 1.1, rotateY: 90 }}
                  transition={{ duration: 0.45, ease: 'easeInOut' }}
                >
                  <img
                    src={getAssetUrl('/calendar-closed.webp')}
                    alt="Touch to open Princess Katty's Birthday Calendar"
                    className="w-full h-full object-contain select-none"
                    draggable={false}
                  />

                  {/* Shimmering "Tap Me" Callout */}
                  <div className="absolute bottom-2 bg-purple-950/85 backdrop-blur-sm text-amber-200 text-xs font-bold px-3 py-1 rounded-full shadow-md font-fredoka border border-amber-300/80 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Tap to Open!</span>
                  </div>
                </motion.div>
              ) : (
                /* Open Calendar Sprite Showing November 11 Date (Enlarged, red pill removed) */
                <motion.div
                  key="calendar-open"
                  className="w-full h-full flex flex-col items-center justify-center relative"
                  initial={{ opacity: 0, scale: 0.85, rotateY: -90 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                >
                  <img
                    src={getAssetUrl('/calendar-open.webp')}
                    alt="November 11 Birthday Date Calendar"
                    className="w-full h-full object-contain select-none"
                    draggable={false}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Revealed Date Banner: Big Date "11 Nov 2026" & Big Time "6pm" */}
        <AnimatePresence>
          {isRevealed && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="mt-1.5 w-full max-w-[280px] sm:max-w-[320px] bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border-2 border-pink-200 text-center relative overflow-hidden ring-4 ring-pink-100/50"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-pink-500 to-purple-600" />
              
              {(() => {
                const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
                return (
                  <>
                    <div className="flex items-center justify-center gap-1.5 text-amber-500 font-bold text-xs uppercase tracking-wider font-fredoka pt-0.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
                      <span>{t.saveTheRoyalDate}</span>
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
                    </div>

                    {/* Big Prominent Date */}
                    <div className="mt-1">
                      <h3 className="font-coiny text-2xl sm:text-3xl text-transparent bg-clip-text bg-gradient-to-r from-purple-800 via-pink-600 to-amber-600 drop-shadow-sm select-none">
                        {t.date}
                      </h3>
                    </div>

                    {/* Big Prominent Time */}
                    <div className="mt-2 flex items-center justify-center">
                      <span className="inline-flex items-center gap-2 bg-pink-100/90 text-pink-700 px-4 py-1.5 rounded-full font-fredoka font-black text-lg sm:text-xl shadow-sm border border-pink-200">
                        <Clock className="w-5 h-5 text-pink-600" />
                        <span>{t.time}</span>
                      </span>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
