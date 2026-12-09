import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Language, TRANSLATIONS } from '../translations';
import { getAssetUrl } from '../utils';

interface WishItem {
  id: string;
  name: string;
  boxImage: string;
  rewardImage: string;
}

const WISH_ITEMS: WishItem[] = [
  {
    id: '1',
    name: "Unicorn Toy Plush",
    boxImage: "/gift-box-unicorn.webp",
    rewardImage: "/gift-reward-1.webp",
  },
  {
    id: '2',
    name: "Coloring Pencil Sets",
    boxImage: "/gift-box-butterfly.webp",
    rewardImage: "/gift-reward-2.webp",
  },
  {
    id: '3',
    name: "Princess Doll",
    boxImage: "/gift-box-celestial.webp",
    rewardImage: "/gift-reward-3.webp",
  },
];

interface ScratchBoxProps {
  item: WishItem;
  displayName: string;
  index: number;
  isRevealed: boolean;
  onReveal: (id: string) => void;
  playChime?: () => void;
}

const ScratchBox: React.FC<ScratchBoxProps> = ({ item, displayName, index, isRevealed, onReveal, playChime }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const initialSolidPixelsRef = useRef<number>(0);

  // Initialize or redraw canvas with transparent 3D gift box image
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const width = rect.width || 140;
    const height = rect.height || 140;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Completely transparent canvas (no container, no background fill)
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = getAssetUrl(item.boxImage);
    img.onload = () => {
      ctx.clearRect(0, 0, width, height);
      // Draw gift box directly on canvas
      ctx.drawImage(img, 0, 0, width, height);

      // Measure solid pixels of the gift box for accurate scratch-off percentage
      try {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let solidCount = 0;
        const data = imgData.data;
        for (let i = 3; i < data.length; i += 16) {
          if (data[i] > 30) {
            solidCount++;
          }
        }
        initialSolidPixelsRef.current = solidCount || 1;
      } catch {
        initialSolidPixelsRef.current = 1000;
      }
    };
  }, [item.boxImage]);

  useEffect(() => {
    if (!isRevealed) {
      initCanvas();
    }
  }, [isRevealed, initCanvas]);

  const checkScratchPercentage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      let remainingSolid = 0;
      for (let i = 3; i < data.length; i += 16) {
        if (data[i] > 30) {
          remainingSolid++;
        }
      }

      const initial = initialSolidPixelsRef.current || 1;
      const scratchedRatio = 1 - (remainingSolid / initial);

      // Trigger reveal when 80% is scratched (only 20% left)
      if (scratchedRatio >= 0.80 && !isRevealed) {
        onReveal(item.id);
        if (playChime) playChime();
        confetti({
          particleCount: 55,
          spread: 75,
          origin: { y: 0.62 },
          colors: ['#F472B6', '#C084FC', '#FBBF24', '#34D399', '#60A5FA'],
        });
      }
    } catch {
      // Fallback
    }
  }, [isRevealed, item.id, onReveal, playChime]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const x = (clientX - rect.left) * (canvas.width / rect.width / dpr);
    const y = (clientY - rect.top) * (canvas.height / rect.height / dpr);

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 32;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    if (lastPointRef.current) {
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    lastPointRef.current = { x, y };
  };

  // Touch listener with non-passive handling to prevent screen scroll while scratching
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (isRevealed) return;
      e.preventDefault();
      isDrawingRef.current = true;
      const touch = e.touches[0];
      lastPointRef.current = null;
      scratchAt(touch.clientX, touch.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDrawingRef.current || isRevealed) return;
      e.preventDefault();
      const touch = e.touches[0];
      scratchAt(touch.clientX, touch.clientY);
      checkScratchPercentage();
    };

    const handleTouchEnd = () => {
      isDrawingRef.current = false;
      lastPointRef.current = null;
      checkScratchPercentage();
    };

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd);

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isRevealed, checkScratchPercentage]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isRevealed) return;
    isDrawingRef.current = true;
    lastPointRef.current = null;
    scratchAt(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawingRef.current || isRevealed) return;
    scratchAt(e.clientX, e.clientY);
    checkScratchPercentage();
  };

  const handleMouseUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
    checkScratchPercentage();
  };

  return (
    <div className="flex flex-col items-center w-full select-none py-1">
      {/* Box container directly on background (1.5x size, no container box) */}
      <motion.div
        className="relative w-full aspect-square flex items-center justify-center transform scale-[1.35] sm:scale-[1.45] origin-center z-10"
        animate={{
          y: isRevealed ? [0, -4, 0] : [0, -6, 0],
        }}
        transition={{
          repeat: Infinity,
          duration: 3 + index * 0.4,
          ease: 'easeInOut',
        }}
      >
        {/* REVEALED WISHLIST ITEM (COMPLETELY INVISIBLE UNTIL REVEALED) */}
        <AnimatePresence>
          {isRevealed && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="absolute inset-0 flex items-center justify-center p-1"
            >
              <img
                src={getAssetUrl(item.rewardImage)}
                alt={item.name}
                className="w-full h-full object-contain pointer-events-none select-none filter drop-shadow-[0_10px_16px_rgba(0,0,0,0.18)]"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* SCRATCH CANVAS (GIFT BOX DIRECTLY ON BACKGROUND, NO CONTAINER) */}
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={`absolute inset-0 w-full h-full cursor-pointer touch-none transition-opacity duration-700 filter drop-shadow-[0_12px_20px_rgba(0,0,0,0.22)] ${
            isRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          style={{ touchAction: 'none' }}
        />
      </motion.div>

      {/* TEXTBOX SHOWING REWARD NAME AFTER REVEALING */}
      <div className="mt-7 sm:mt-9 min-h-[38px] flex items-center justify-center w-full px-0.5 z-20">
        <AnimatePresence>
          {isRevealed && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="w-full bg-white/95 backdrop-blur-md border border-pink-200 rounded-xl py-1.5 px-1 text-center shadow-md ring-2 ring-pink-100/70"
            >
              <span className="font-fredoka font-bold text-[11px] sm:text-xs text-purple-900 leading-tight block">
                {displayName}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

interface KattyWishlistProps {
  playChime?: () => void;
  lang?: Language;
}

export const KattyWishlist: React.FC<KattyWishlistProps> = ({ playChime, lang = 'en' }) => {
  const [revealedItems, setRevealedItems] = useState<{ [key: string]: boolean }>({
    '1': false,
    '2': false,
    '3': false,
  });

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const handleReveal = (id: string) => {
    setRevealedItems(prev => ({ ...prev, [id]: true }));
  };

  return (
    <div className="w-full max-w-md mx-auto px-1 py-4 select-none">
      {/* Katty's Wishlist Header Text & Scratch to Reveal Text */}
      <div className="text-center space-y-1 mb-5">
        <h3 className="pacifico-heading text-2xl sm:text-3xl text-purple-900 drop-shadow-sm">
          {t.wishlistTitle}
        </h3>
        <p className="text-xs text-slate-700 font-fredoka">
          {t.wishlistSubtitle}
        </p>
      </div>

      {/* Three Gift Boxes in a Row directly on the background (1.5x size) */}
      <div className="grid grid-cols-3 gap-3.5 sm:gap-5 items-start justify-center px-1">
        {WISH_ITEMS.map((item, index) => (
          <ScratchBox
            key={item.id}
            item={item}
            displayName={t.wishItems[item.id as keyof typeof t.wishItems] || item.name}
            index={index}
            isRevealed={revealedItems[item.id]}
            onReveal={handleReveal}
            playChime={playChime}
          />
        ))}
      </div>
    </div>
  );
};
