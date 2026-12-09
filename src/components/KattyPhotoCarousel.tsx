import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Sparkles, Heart, Pause, Play, Maximize2, X } from 'lucide-react';
import { Language, TRANSLATIONS } from '../translations';
import { getAssetUrl } from '../utils';

export interface PhotoMemory {
  id: string;
  title: string;
  tag: string;
  caption: string;
  src: string;
  accentColor: string;
}

const KATTY_PHOTOS: PhotoMemory[] = [
  {
    id: '1',
    title: "Katty's Royal 5th Portrait",
    tag: "Birthday Princess",
    caption: "Radiant with smiles and her crystal tiara, ready to welcome royal friends to her kingdom!",
    src: "/katty.webp",
    accentColor: "from-purple-500 to-pink-500",
  },
  {
    id: '2',
    title: "Baby Unicorn in the Garden",
    tag: "Enchanted Bloom",
    caption: "Sharing gentle hugs and flower blossoms with her gentlest rainbow-maned unicorn friend.",
    src: "/katty-unicorn.jpg",
    accentColor: "from-pink-500 to-rose-400",
  },
  {
    id: '3',
    title: "Woodland Fairy Tea Party",
    tag: "Fairy Forest",
    caption: "Serving miniature cupcakes and sparkling berry tea with woodland bunnies and fluttering fairies.",
    src: "/katty-tea-party.jpg",
    accentColor: "from-emerald-400 to-teal-500",
  },
  {
    id: '4',
    title: "Sunset Balcony Star Balloons",
    tag: "Castle Terrace",
    caption: "Sending glowing pastel star balloons high above the pastel sunset clouds with joyful laughter.",
    src: "/katty-balloons.jpg",
    accentColor: "from-amber-400 to-orange-500",
  },
  {
    id: '5',
    title: "Star Wand & Magic Bubbles",
    tag: "Magic Spells",
    caption: "Casting the rainbow bubble spell in her sparkly gown, making dreams twinkle in the sky.",
    src: "/katty-wand.jpg",
    accentColor: "from-sky-400 to-indigo-500",
  },
];

interface KattyPhotoCarouselProps {
  lang?: Language;
}

export const KattyPhotoCarousel: React.FC<KattyPhotoCarouselProps> = ({ lang = 'en' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<'left' | 'right'>('right');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const isSwipingRef = useRef<boolean>(false);

  const total = KATTY_PHOTOS.length;

  const goToNext = useCallback(() => {
    setDirection('right');
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    setDirection('left');
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goToIndex = (index: number) => {
    setDirection(index > currentIndex ? 'right' : 'left');
    setCurrentIndex(index);
  };

  // Touch handlers for responsive swiping on mobile devices
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    isSwipingRef.current = true;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSwipingRef.current || touchStartXRef.current === null || touchStartYRef.current === null) return;
    const diffX = e.touches[0].clientX - touchStartXRef.current;
    const diffY = e.touches[0].clientY - touchStartYRef.current;

    // If horizontal swipe is more pronounced than vertical, prevent page scroll jitter
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 10) {
      if (e.cancelable) {
        // Allow gesture handling smoothly
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isSwipingRef.current || touchStartXRef.current === null) return;
    const endX = e.changedTouches[0].clientX;
    const diffX = endX - touchStartXRef.current;
    const threshold = 40; // minimum swipe distance in pixels

    if (diffX < -threshold) {
      goToNext();
    } else if (diffX > threshold) {
      goToPrev();
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
    isSwipingRef.current = false;
  };

  // Mouse drag handler for desktop touch simulation
  const [mouseStartX, setMouseStartX] = useState<number | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    setMouseStartX(e.clientX);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (mouseStartX === null) return;
    const diffX = e.clientX - mouseStartX;
    const threshold = 40;
    if (diffX < -threshold) {
      goToNext();
    } else if (diffX > threshold) {
      goToPrev();
    }
    setMouseStartX(null);
  };

  // Auto-play slideshow (pauses on hover or when user touches)
  useEffect(() => {
    if (!isPlaying || isLightboxOpen) return;
    const timer = setInterval(() => {
      goToNext();
    }, 4500);
    return () => clearInterval(timer);
  }, [isPlaying, isLightboxOpen, goToNext]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const rawPhoto = KATTY_PHOTOS[currentIndex];
  const translatedPhoto = t.photos?.[currentIndex] || rawPhoto;
  const currentPhoto = {
    ...rawPhoto,
    title: translatedPhoto.title,
    tag: translatedPhoto.tag,
    caption: translatedPhoto.caption,
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4 px-2 select-none">
      {/* Section Header */}
      <div className="text-center space-y-1.5">
        <span className="text-[11px] font-bold text-pink-700 bg-white/90 backdrop-blur-sm px-3.5 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1 font-fredoka shadow-sm border border-pink-200/80">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin" style={{ animationDuration: '4s' }} />
          {lang === 'kh' ? 'កម្រងអនុស្សាវរីយ៍ព្រះនាង' : 'Princess Memory Album'}
        </span>
        <h3 className="pacifico-heading text-2xl sm:text-3xl text-purple-900 drop-shadow-sm">
          {t.memoriesTitle}
        </h3>
        <p className="text-xs text-slate-600 font-fredoka">
          {t.memoriesSubtitle}
        </p>
      </div>

      {/* Main Touch-Friendly Carousel Card */}
      <div
        className="relative rounded-3xl p-3 sm:p-4 bg-white/85 backdrop-blur-md shadow-xl border-2 border-white/90 ring-4 ring-pink-100/60 overflow-hidden cursor-grab active:cursor-grabbing transition-shadow"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseEnter={() => setIsPlaying(false)}
        onMouseLeave={() => setIsPlaying(true)}
      >
        {/* Counter Badge & Auto-play Toggle */}
        <div className="h-7 flex items-center justify-between mb-2 px-1 relative z-10">
          <span className="text-[10px] font-bold text-purple-800 bg-purple-50/90 border border-purple-200/80 px-2.5 py-0.5 rounded-full font-fredoka">
            Memory {currentIndex + 1} of {total}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsPlaying(!isPlaying);
              }}
              className="p-1 rounded-full bg-white/80 hover:bg-pink-50 border border-pink-200/60 text-purple-700 transition cursor-pointer"
              title={isPlaying ? "Pause Slideshow" : "Resume Slideshow"}
            >
              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsLightboxOpen(true);
              }}
              className="p-1 rounded-full bg-white/80 hover:bg-pink-50 border border-pink-200/60 text-purple-700 transition cursor-pointer"
              title="Expand Photo"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Animated Photo Frame with Seamless Crossfade Transition (Locks 1:1 Aspect Ratio) */}
        <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-gradient-to-br from-purple-100 via-pink-50 to-amber-50 shadow-inner border border-pink-100">
          <AnimatePresence initial={false}>
            <motion.div
              key={currentPhoto.id}
              className="absolute inset-0 w-full h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
            >
              <img
                src={getAssetUrl(currentPhoto.src)}
                alt={currentPhoto.title}
                className="w-full h-full object-cover select-none pointer-events-none"
                loading="eager"
              />
              {/* Soft romantic vignette overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-purple-950/40 via-transparent to-transparent pointer-events-none" />

              {/* Tag pill over photo */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white pointer-events-none">
                <span className="text-[11px] font-bold bg-white/90 backdrop-blur-md text-purple-900 px-3 py-1 rounded-full shadow-md font-fredoka border border-white/60">
                  {currentPhoto.tag}
                </span>
                <span className="text-[10px] bg-black/40 backdrop-blur-sm text-pink-100 px-2 py-0.5 rounded-full font-fredoka flex items-center gap-1">
                  <Heart className="w-2.5 h-2.5 text-pink-400 fill-pink-400" /> Favorite
                </span>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Left Arrow Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              goToPrev();
            }}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-purple-900 flex items-center justify-center shadow-lg border border-pink-200/80 backdrop-blur-sm transition transform hover:scale-110 active:scale-95 cursor-pointer z-20"
            title="Previous Memory"
            aria-label="Previous Memory"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              goToNext();
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-purple-900 flex items-center justify-center shadow-lg border border-pink-200/80 backdrop-blur-sm transition transform hover:scale-110 active:scale-95 cursor-pointer z-20"
            title="Next Memory"
            aria-label="Next Memory"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Caption & Memory Description with strictly fixed height & layered crossfade to prevent panel size shifting */}
        <div className="mt-2.5 px-2 text-center h-[72px] sm:h-[68px] relative flex flex-col items-center justify-center overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={currentPhoto.id + '-caption'}
              className="w-full flex flex-col items-center justify-center"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <h4 className="font-fredoka text-sm font-bold text-purple-950 truncate max-w-full">
                {currentPhoto.title}
              </h4>
              <p className="text-xs text-slate-600 font-quicksand leading-snug mt-0.5 line-clamp-2 max-w-xs sm:max-w-sm mx-auto">
                {currentPhoto.caption}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Thumbnail Selector with fixed button slot dimensions to prevent any layout recalculation */}
        <div className="mt-2.5 pt-2 border-t border-pink-100/80 flex items-center justify-center gap-2 h-12">
          {KATTY_PHOTOS.map((photo, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={photo.id}
                onClick={() => goToIndex(idx)}
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden cursor-pointer shrink-0 focus:outline-none"
                title={`Go to photo ${idx + 1}`}
              >
                <div
                  className={`w-full h-full rounded-xl overflow-hidden transition-all duration-200 ${
                    isActive
                      ? 'scale-100 ring-2 ring-purple-600 shadow-md opacity-100'
                      : 'scale-90 opacity-50 hover:opacity-85 ring-1 ring-pink-200 hover:scale-95'
                  }`}
                >
                  <img
                    src={getAssetUrl(photo.src)}
                    alt={photo.title}
                    className="w-full h-full object-cover select-none pointer-events-none"
                  />
                  {isActive && (
                    <div className="absolute inset-0 border-2 border-amber-300 rounded-xl pointer-events-none" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Pagination Dots with fixed container height */}
        <div className="flex items-center justify-center gap-1.5 mt-1.5 h-3">
          {KATTY_PHOTOS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => goToIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === currentIndex ? 'w-5 bg-gradient-to-r from-pink-500 to-purple-600' : 'w-1.5 bg-pink-200 hover:bg-pink-300'
              }`}
              title={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Lightbox / Zoom Modal */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-4 select-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsLightboxOpen(false)}
          >
            <motion.div
              className="relative max-w-sm w-full bg-white rounded-3xl p-3 shadow-2xl overflow-hidden border-4 border-amber-300"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setIsLightboxOpen(false)}
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="aspect-square w-full rounded-2xl overflow-hidden">
                <img
                  src={getAssetUrl(currentPhoto.src)}
                  alt={currentPhoto.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3 text-center space-y-1">
                <h4 className="font-fredoka text-base font-bold text-purple-900">{currentPhoto.title}</h4>
                <p className="text-xs text-slate-600 font-quicksand">{currentPhoto.caption}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
