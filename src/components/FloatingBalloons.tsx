import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { getAssetUrl } from '../utils';

interface FloatingBalloonsProps {
  heroRef: React.RefObject<HTMLElement | null>;
  cakeRef: React.RefObject<HTMLElement | null>;
  isEnvelopeOpen: boolean;
  scrollContainerRef: React.RefObject<HTMLElement | null>;
}

export const FloatingBalloons: React.FC<FloatingBalloonsProps> = ({ 
  heroRef, 
  cakeRef, 
  isEnvelopeOpen, 
  scrollContainerRef 
}) => {
  const [balloonY, setBalloonY] = useState(0);
  const [maxBalloonY, setMaxBalloonY] = useState(380);

  useEffect(() => {
    const updateLimits = () => {
      if (cakeRef.current && heroRef.current) {
        const heroRect = heroRef.current.getBoundingClientRect();
        const cakeRect = cakeRef.current.getBoundingClientRect();
        const cakeRelativeTop = cakeRect.top - heroRect.top;
        
        const isSm = window.innerWidth >= 640;
        const isMd = window.innerWidth >= 768;
        const baseTop = isMd ? 290 : isSm ? 270 : 250;
        
        const cakeCenter = cakeRelativeTop + cakeRect.height / 2;
        const maxDistance = Math.max(0, cakeCenter - baseTop - 40);
        setMaxBalloonY(maxDistance);
      }
    };

    updateLimits();

    let rafId: number;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const scrollEl = scrollContainerRef.current;
        const currentY = scrollEl && scrollEl.scrollTop > 0 ? scrollEl.scrollTop : window.scrollY;
        setBalloonY(currentY);
      });
    };

    const scrollEl = scrollContainerRef.current;
    if (scrollEl) {
      scrollEl.addEventListener('scroll', handleScroll, { passive: true });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateLimits);
    const timer = setTimeout(updateLimits, 600);

    return () => {
      if (scrollEl) {
        scrollEl.removeEventListener('scroll', handleScroll);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateLimits);
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
    };
  }, [isEnvelopeOpen, cakeRef, heroRef, scrollContainerRef]);

  const effectiveBalloonY = Math.min(balloonY * 0.45, maxBalloonY);

  return (
    <>
      {/* Hidden: Left Birthday Balloons */}
      {/* 
      <motion.div
        className="absolute left-[-16px] sm:left-[-24px] md:left-[-32px] lg:left-[-40px] top-[250px] sm:top-[270px] md:top-[290px] z-20 pointer-events-none w-44 sm:w-56 md:w-64 lg:w-72 select-none"
        animate={{ y: effectiveBalloonY }}
        transition={{ type: 'spring', damping: 22, stiffness: 140, mass: 0.8 }}
      >
        <motion.div
          initial={{ x: -280, opacity: 0, rotate: -12 }}
          animate={{ x: 0, opacity: 1, rotate: 0 }}
          transition={{ duration: 1.2, delay: 0.35, type: 'spring', damping: 14 }}
        >
          <motion.img
            src={getAssetUrl('/balloons-left.webp')}
            alt="Birthday Balloons Left"
            className="w-full h-auto drop-shadow-xl"
            animate={{ y: [0, -12, 0, 10, 0], rotate: [0, 2, 0, -2, 0] }}
            transition={{ repeat: Infinity, duration: 5.2, ease: 'easeInOut' }}
          />
        </motion.div>
      </motion.div>
      */}

      {/* Hidden: Right Birthday Balloons */}
      {/* 
      <motion.div
        className="absolute right-[-16px] sm:right-[-24px] md:right-[-32px] lg:right-[-40px] top-[250px] sm:top-[270px] md:top-[290px] z-20 pointer-events-none w-44 sm:w-56 md:w-64 lg:w-72 select-none"
        animate={{ y: effectiveBalloonY }}
        transition={{ type: 'spring', damping: 22, stiffness: 140, mass: 0.8 }}
      >
        <motion.div
          initial={{ x: 280, opacity: 0, rotate: 12 }}
          animate={{ x: 0, opacity: 1, rotate: 0 }}
          transition={{ duration: 1.2, delay: 0.45, type: 'spring', damping: 14 }}
        >
          <motion.img
            src={getAssetUrl('/balloons-right.webp')}
            alt="Birthday Balloons Right"
            className="w-full h-auto drop-shadow-xl"
            animate={{ y: [0, 10, 0, -12, 0], rotate: [0, -2, 0, 2, 0] }}
            transition={{ repeat: Infinity, duration: 5.6, ease: 'easeInOut' }}
          />
        </motion.div>
      </motion.div>
      */}
    </>
  );
};
