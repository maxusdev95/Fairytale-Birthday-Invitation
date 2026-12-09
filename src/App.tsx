import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { MagicalFairyFlight } from './components/MagicalFairyFlight';
import { CakeShineRays } from './components/CakeShineRays';
import { FloatingBalloons } from './components/FloatingBalloons';
import { WaveDivider } from './components/WaveDivider';
import { KattyPhotoCarousel } from './components/KattyPhotoCarousel';
import { KattyWishlist } from './components/KattyWishlist';
import { FloatingRoyalCalendar } from './components/FloatingRoyalCalendar';
import { Language, TRANSLATIONS } from './translations';
import { getAssetUrl } from './utils';
import { 
  MapPin, Volume2, VolumeX, Star, Compass 
} from 'lucide-react';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [isSealDissolved, setIsSealDissolved] = useState(false);
  const [isVideoZooming, setIsVideoZooming] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const envelopeVideoRef = useRef<HTMLVideoElement>(null);
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const sfxAudioRef = useRef<HTMLAudioElement | null>(null);

  // Background Preloader State
  const [isPreloaded, setIsPreloaded] = useState(false);
  const [preloadProgress, setPreloadProgress] = useState(0);

  useEffect(() => {
    const assetsToPreload = [
      getAssetUrl('/Envelope-closed.webp'),
      getAssetUrl('/Envelope_flaps_opening.mp4'),
      getAssetUrl('/calendar-closed.webp'),
      getAssetUrl('/calendar-open.webp'),
      getAssetUrl('/cake.webp'),
      getAssetUrl('/katty.webp'),
      getAssetUrl('/wax-seal.webp'),
      getAssetUrl('/balloons-left.webp'),
      getAssetUrl('/balloons-right.webp'),
      getAssetUrl('/banner.jpeg'),
      getAssetUrl('/second-banner.jpeg'),
      getAssetUrl('/pastel-cloud-bg.jpg'),
      getAssetUrl('/unicorn_video_poster.jpg'),
      getAssetUrl('/katty-balloons.jpg'),
      getAssetUrl('/katty-tea-party.jpg'),
      getAssetUrl('/katty-unicorn.jpg'),
      getAssetUrl('/katty-wand.jpg'),
      getAssetUrl('/gift-box-unicorn.webp'),
      getAssetUrl('/gift-box-butterfly.webp'),
      getAssetUrl('/gift-box-celestial.webp'),
      getAssetUrl('/gift-reward-1.webp'),
      getAssetUrl('/gift-reward-2.webp'),
      getAssetUrl('/gift-reward-3.webp'),
      getAssetUrl('/floating-unicorn-cloud.webp'),
      getAssetUrl('/princess-birthday-music.m4a'),
      getAssetUrl('/magic-wand-sfx.mp3'),
      getAssetUrl('/unicorn_and_fairies.mp4')
    ];

    let loadedCount = 0;
    const total = assetsToPreload.length;

    const updateProgress = () => {
      loadedCount++;
      setPreloadProgress(Math.floor((loadedCount / total) * 100));
      if (loadedCount >= total) {
        setTimeout(() => setIsPreloaded(true), 350);
      }
    };

    assetsToPreload.forEach((src) => {
      if (src.endsWith('.mp4')) {
        const video = document.createElement('video');
        video.src = src;
        video.preload = 'auto';
        video.onloadeddata = updateProgress;
        video.onerror = updateProgress;
        video.load();
      } else {
        const img = new Image();
        img.src = src;
        img.onload = updateProgress;
        img.onerror = updateProgress;
      }
    });

    const fallback = setTimeout(() => {
      setIsPreloaded(true);
    }, 3500);

    return () => clearTimeout(fallback);
  }, []);

  // Cake touch interaction state
  const [isCakeSplit, setIsCakeSplit] = useState(false);

  // Target Party Date: 27 January 2027 at 6:00 PM (6pm)
  const TARGET_DATE_TIMESTAMP = new Date('2027-01-27T18:00:00').getTime();

  const calculateRealTimeLeft = () => {
    const now = Date.now();
    const diff = TARGET_DATE_TIMESTAMP - now;
    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds };
  };

  // Royal Calendar Reveal & Real-Time Countdown State
  // The countdown starts blank until the user touches the calendar
  const [isCalendarRevealed, setIsCalendarRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() => calculateRealTimeLeft());

  // Real-time Countdown timer effect: Only runs after calendar is revealed
  useEffect(() => {
    if (!isCalendarRevealed) return;

    // Immediately calculate exact live timestamp on reveal
    setTimeLeft(calculateRealTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateRealTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [isCalendarRevealed]);


  // Video ref for second background video: auto-plays when scrolled into view, strictly muted with no sound
  const secondBgVideoRef = useRef<HTMLVideoElement>(null);
  
  // Essential refs for layout, scroll boundary, and section positioning
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const cakeRef = useRef<HTMLDivElement>(null);
  const secondBgRef = useRef<HTMLDivElement>(null);

  // Parallax drifting background layer refs
  const parallaxBgRef = useRef<HTMLDivElement>(null);
  const parallaxTextureRef = useRef<HTMLDivElement>(null);
  const parallaxBubblesRef = useRef<HTMLDivElement>(null);

  // Parallax sliding background effect on scroll (noticeably slides up & down with scroll depth)
  useEffect(() => {
    const scrollEl = scrollContainerRef.current;
    if (!scrollEl) return;

    let rafId: number;
    const handleParallaxScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const top = scrollEl.scrollTop;
        if (parallaxBgRef.current) {
          // Background gradient slides up and down (0.22x rate)
          parallaxBgRef.current.style.transform = `translate3d(0, ${-top * 0.22}px, 0)`;
        }
        if (parallaxTextureRef.current) {
          // Cloud texture slides with medium parallax (0.32x rate)
          parallaxTextureRef.current.style.transform = `translate3d(0, ${-top * 0.32}px, 0)`;
        }
        if (parallaxBubblesRef.current) {
          // Iridescent bubbles and stars slide with dynamic depth (0.45x rate)
          parallaxBubblesRef.current.style.transform = `translate3d(0, ${-top * 0.45}px, 0)`;
        }
      });
    };

    scrollEl.addEventListener('scroll', handleParallaxScroll, { passive: true });
    return () => {
      scrollEl.removeEventListener('scroll', handleParallaxScroll);
      cancelAnimationFrame(rafId);
    };
  }, [isEnvelopeOpen]);

  // Background music effect: plays when seal is touched and audio is enabled
  useEffect(() => {
    const audio = bgmAudioRef.current;
    if (!audio) return;
    if (isSealDissolved) {
      if (audioEnabled) {
        audio.volume = 0.55;
        audio.play().catch(err => {
          console.log("BGM playback prevented:", err);
        });
      } else {
        audio.pause();
      }
    }
  }, [isSealDissolved, audioEnabled]);
  
  // Render balloon component for optimized performance
  const BalloonLayer = (
    <FloatingBalloons
      heroRef={heroRef}
      cakeRef={cakeRef}
      isEnvelopeOpen={isEnvelopeOpen}
      scrollContainerRef={scrollContainerRef}
    />
  );

  useEffect(() => {
    const video = secondBgVideoRef.current;
    if (!video) return;

    // Strict no-sound enforcement
    video.muted = true;
    video.volume = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.05, rootMargin: '100px 0px 100px 0px' }
    );

    observer.observe(video);
    return () => {
      observer.disconnect();
    };
  }, [isEnvelopeOpen]);

  // Magic wand SFX player (with web audio fallback)
  const playMagicChime = () => {
    if (!audioEnabled) return;
    if (sfxAudioRef.current) {
      try {
        sfxAudioRef.current.currentTime = 0;
        sfxAudioRef.current.volume = 0.9;
        sfxAudioRef.current.play().catch(() => {});
        return;
      } catch {
        // Fallback to Web Audio
      }
    }
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1046.50, audioCtx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.8);
    } catch (e) {
      console.log('Audio disabled');
    }
  };

  const handleTapSeal = () => {
    if (isSealDissolved || isVideoZooming) return;
    setIsSealDissolved(true);
    
    // Play Magic Wand SFX right after touching seal
    if (audioEnabled && sfxAudioRef.current) {
      sfxAudioRef.current.currentTime = 0;
      sfxAudioRef.current.volume = 0.9;
      sfxAudioRef.current.play().catch((err) => {
        console.log('SFX play error:', err);
      });
    }

    // Play BGM right after touching the seal along with SFX
    if (audioEnabled && bgmAudioRef.current) {
      bgmAudioRef.current.currentTime = 0;
      bgmAudioRef.current.volume = 0.55;
      bgmAudioRef.current.play().catch((err) => {
        console.log('BGM play error:', err);
      });
    }
    
    if (envelopeVideoRef.current) {
      envelopeVideoRef.current.muted = true;
      envelopeVideoRef.current.currentTime = 0;
      envelopeVideoRef.current.play().catch((err) => {
        console.log('Video play error:', err);
      });
    }
  };

  const triggerEnvelopeTransition = () => {
    if (isVideoZooming) return;
    setIsVideoZooming(true);
    confetti({
      particleCount: 160,
      spread: 100,
      origin: { y: 0.5 },
      colors: ['#ff9a9e', '#fecfef', '#a1c4fd', '#c2e9fb', '#fbc531', '#d8b4fe']
    });
    setTimeout(() => {
      setIsEnvelopeOpen(true);
    }, 700);
  };

  const handleVideoTimeUpdate = () => {
    if (!envelopeVideoRef.current || isVideoZooming) return;
    // When video flaps have fully unfolded (~3.2s into 4.0s video), zoom in and fade into the main page
    if (envelopeVideoRef.current.currentTime >= 3.2) {
      triggerEnvelopeTransition();
    }
  };

  const handleVideoEnded = () => {
    if (!isVideoZooming) {
      triggerEnvelopeTransition();
    }
  };

  const handleCakeTouch = () => {
    if (!isCakeSplit) {
      setIsCakeSplit(true);
      playMagicChime();
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.5 },
        colors: ['#ec4899', '#a855f7', '#3b82f6', '#eab308']
      });
    } else {
      setIsCakeSplit(false);
      // Closing the Katty age doesn't need sfx
    }
  };


  return (
    <div data-lang={lang} className="min-h-screen bg-slate-900 text-slate-800 flex flex-col items-center justify-start p-0 md:py-6 font-quicksand relative overflow-x-hidden">
      
      {/* Magic Wand SFX Audio Element */}
      <audio
        ref={sfxAudioRef}
        src={getAssetUrl('/magic-wand-sfx.mp3')}
        preload="auto"
      />

      {/* Background Music Audio Element */}
      <audio
        ref={bgmAudioRef}
        src={getAssetUrl('/princess-birthday-music.m4a')}
        loop
        preload="auto"
      />
      {/* Background Preloader Screen: Preloads everything before enabling envelope tap */}
      <AnimatePresence>
        {!isPreloaded && (
          <motion.div
            className="fixed inset-0 z-[100] bg-gradient-to-br from-pink-200 via-purple-100 to-sky-200 flex flex-col items-center justify-center p-6 text-center select-none"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,_rgba(255,220,235,0.75)_0%,_transparent_60%)] pointer-events-none" />
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative z-10 flex flex-col items-center max-w-sm space-y-4"
            >
              <div className="w-20 h-20 rounded-full bg-white/90 border-2 border-pink-300 shadow-xl flex items-center justify-center animate-bounce">
                <span className="text-3xl">👑</span>
              </div>
              <h2 className="font-coiny text-xl sm:text-2xl text-purple-900 drop-shadow-sm">
                Preloading Princess Katty&apos;s Realm...
              </h2>
              <div className="w-52 h-3.5 bg-white/90 rounded-full overflow-hidden border border-pink-200 shadow-inner">
                <motion.div
                  className="h-full bg-gradient-to-r from-pink-400 via-purple-500 to-amber-400"
                  style={{ width: `${preloadProgress}%` }}
                />
              </div>
              <p className="text-xs font-fredoka text-slate-700 font-bold">
                Loading magical assets ({preloadProgress}%)
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Floating Magical Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-pink-300/40"
            initial={{
              x: Math.random() * 500,
              y: Math.random() * 1800,
              scale: Math.random() * 0.9 + 0.3,
            }}
            animate={{
              y: [null, '-=120', '+=120'],
              x: [null, i % 2 === 0 ? 15 : -15, 0],
              opacity: [0.2, 0.8, 0.2],
            }}
            transition={{
              duration: Math.random() * 5 + 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Star className="w-4 h-4 fill-pink-200/30" />
          </motion.div>
        ))}
      </div>

      {/* Floating Audio & Language Toggle Buttons (Fixed on screen, smaller, visible only on main page) */}
      {isEnvelopeOpen && (
        <div className="fixed top-4 right-4 z-50 flex flex-col items-end gap-2">
          {/* Audio Toggle */}
          <button 
            onClick={() => { setAudioEnabled(!audioEnabled); playMagicChime(); }}
            className="p-2 bg-white/95 backdrop-blur-md rounded-full border border-pink-200 text-pink-600 shadow-lg cursor-pointer hover:bg-pink-50 transition transform hover:scale-105"
            title="Toggle Magic Sound"
            aria-label="Toggle Magic Sound"
          >
            {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Language Toggle: Circular button like audio toggle, toggles between EN and KH */}
          <button 
            onClick={() => {
              setLang(prev => (prev === 'en' ? 'kh' : 'en'));
              playMagicChime();
            }}
            className="w-9 h-9 sm:w-10 sm:h-10 bg-white/95 backdrop-blur-md rounded-full border border-pink-200 text-purple-900 font-bold text-xs shadow-lg cursor-pointer hover:bg-pink-50 transition transform hover:scale-105 flex items-center justify-center select-none font-fredoka"
            title={lang === 'en' ? 'Switch to Khmer (KH)' : 'Switch to English (EN)'}
            aria-label="Toggle Language EN/KH"
          >
            {lang === 'en' ? 'EN' : 'KH'}
          </button>
        </div>
      )}

      {/* Main Vertical Portrait Container */}
      <div 
        data-lang={lang}
        className="w-full max-w-[480px] min-h-screen md:min-h-[920px] bg-white text-slate-800 relative flex flex-col shadow-2xl md:rounded-[36px] md:border-[6px] md:border-pink-200 md:ring-8 md:ring-purple-100 z-10 overflow-hidden"
      >

        {/* ENVELOPE WAX SEAL START OVERLAY */}
        <AnimatePresence>
          {!isEnvelopeOpen && (
            <motion.div 
              className="absolute inset-0 z-50 bg-gradient-to-br from-pink-200 via-purple-100 to-sky-200 flex flex-col items-center justify-center p-4 sm:p-6 text-center select-none overflow-hidden"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
            >
              {/* Soft Dreamy Pastel Ambient Gradients */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,_rgba(255,220,235,0.75)_0%,_transparent_60%)] pointer-events-none" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_75%,_rgba(215,235,255,0.75)_0%,_transparent_60%)] pointer-events-none" />

              {/* Envelope Floating & Wiggling Wrapper */}
              <motion.div
                className="relative w-full max-w-[390px] sm:max-w-[440px] aspect-[9/16] max-h-[88vh] flex items-center justify-center pointer-events-auto"
                animate={
                  isVideoZooming
                    ? { y: 0, rotate: 0 }
                    : {
                        y: [0, -7, 1, -5, 0],
                        rotate: [0, -0.9, 0.8, -0.5, 0],
                      }
                }
                transition={
                  isVideoZooming
                    ? { duration: 0.4, ease: 'easeOut' }
                    : {
                        y: {
                          duration: 4.6,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        },
                        rotate: {
                          duration: 5.4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        },
                      }
                }
              >
                {/* Envelope Container (Square corners, less-blurred darker drop shadow, zoom-in & fade animation) */}
                <motion.div 
                  className="relative w-full h-full rounded-none overflow-hidden shadow-[0_18px_24px_rgba(0,0,0,0.55),0_8px_12px_rgba(0,0,0,0.38)] bg-pink-50 flex items-center justify-center cursor-pointer group"
                  onClick={handleTapSeal}
                  initial={{ y: 25, opacity: 0, scale: 0.92 }}
                  animate={
                    isVideoZooming
                      ? { scale: 1.6, opacity: 0, filter: 'blur(10px)' }
                      : { y: 0, opacity: 1, scale: 1, filter: 'blur(0px)' }
                  }
                  transition={{
                    duration: isVideoZooming ? 0.75 : 0.6,
                    ease: isVideoZooming ? [0.22, 1, 0.36, 1] : 'easeOut',
                  }}
                >
                  {/* Envelope Opening MP4 Video */}
                  <video
                    ref={envelopeVideoRef}
                    src={getAssetUrl('/Envelope_flaps_opening.mp4')}
                    poster={getAssetUrl('/Envelope-closed.webp')}
                    playsInline
                    preload="auto"
                    muted={false}
                    onTimeUpdate={handleVideoTimeUpdate}
                    onEnded={handleVideoEnded}
                    className="w-full h-full object-cover block select-none pointer-events-none rounded-none"
                  />

                  {/* Closed Envelope Image: Visible initially until seal is touched, then hidden to reveal video */}
                  {!isSealDissolved && (
                    <img
                      src={getAssetUrl('/Envelope-closed.webp')}
                      alt="Royal Birthday Envelope"
                      className="absolute inset-0 w-full h-full object-cover block select-none pointer-events-none z-10 rounded-none"
                      referrerPolicy="no-referrer"
                    />
                  )}

                  {/* Wax Seal Overlay (Drop shadow & light sweep effect, dissolves when tapped) */}
                  <AnimatePresence>
                    {!isSealDissolved && (
                      <motion.div 
                        className="absolute top-[47%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-auto"
                        initial={{ opacity: 1, scale: 1 }}
                        exit={{
                          opacity: 0,
                          scale: 1.25,
                          filter: 'blur(10px)',
                          transition: { duration: 0.45, ease: 'easeOut' }
                        }}
                      >
                        <motion.button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTapSeal();
                          }}
                          className="relative group cursor-pointer focus:outline-none"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          aria-label="Touch wax seal to open invitation"
                        >
                          {/* Wax Seal with Rich Drop Shadow and Masked Light Sweep Effect */}
                          <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center filter drop-shadow-[0_8px_8px_rgba(0,0,0,0.65)] drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                            <img 
                              src={getAssetUrl('/wax-seal.webp')} 
                              alt="Royal Wax Seal" 
                              className="w-full h-full object-contain block select-none pointer-events-none"
                              referrerPolicy="no-referrer"
                            />

                            {/* Dynamic Light Sweep Sheen passing across the golden wax seal */}
                            <div 
                              className="absolute inset-0 pointer-events-none overflow-hidden"
                              style={{
                                maskImage: `url('${getAssetUrl('/wax-seal.webp')}')`,
                                WebkitMaskImage: `url('${getAssetUrl('/wax-seal.webp')}')`,
                                maskSize: "contain",
                                WebkitMaskSize: "contain",
                                maskRepeat: "no-repeat",
                                WebkitMaskRepeat: "no-repeat",
                                maskPosition: "center",
                                WebkitMaskPosition: "center",
                              }}
                            >
                              <motion.div
                                className="w-[200%] h-full bg-gradient-to-r from-transparent via-white/80 to-transparent -skew-x-25"
                                animate={{
                                  x: ['-120%', '120%'],
                                }}
                                transition={{
                                  repeat: Infinity,
                                  repeatDelay: 2.2,
                                  duration: 1.3,
                                  ease: 'easeInOut',
                                }}
                              />
                            </div>
                          </div>
                        </motion.button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CONTINUOUS SCROLLING INVITATION CONTENT */}
        {isEnvelopeOpen && (
          <motion.div 
            ref={scrollContainerRef}
            className="flex flex-col h-full overflow-y-auto relative z-10 custom-scrollbar scroll-smooth flex-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            {/* PARALLAX SLIDING PASTEL CLOUD BACKGROUND LAYERS (Slides smoothly up/down as we scroll) */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0">
              {/* Layer 1: Base Dreamy Pastel Cloudscape Gradient */}
              <div 
                ref={parallaxBgRef}
                className="absolute -top-[45%] -bottom-[45%] left-0 right-0 pastel-cloud-benchmark-bg will-change-transform"
              />

              {/* Layer 2: Ambient Watercolor Cloudscape Texture */}
              <div 
                ref={parallaxTextureRef}
                className="absolute -top-[50%] -bottom-[50%] left-0 right-0 bg-cover bg-top opacity-35 mix-blend-soft-light will-change-transform"
                style={{ backgroundImage: `url('${getAssetUrl('/pastel-cloud-bg.jpg')}')` }}
              />

              {/* Layer 3: Floating Iridescent Soap Bubbles with organic drifting movement (No emoji stars) */}
              <div 
                ref={parallaxBubblesRef}
                className="absolute -top-[45%] -bottom-[45%] left-0 right-0 will-change-transform pointer-events-none"
              >
                {[
                  { top: '6%', left: '8%', size: 'w-14 h-14', delay: 0, duration: 6.2, xRange: [0, 26, -18, 14, 0], yRange: [0, -45, -80, -35, 0] },
                  { top: '14%', right: '10%', size: 'w-20 h-20', delay: 0.8, duration: 7.5, xRange: [0, -30, 22, -15, 0], yRange: [0, -55, -95, -40, 0] },
                  { top: '22%', left: '12%', size: 'w-10 h-10', delay: 1.4, duration: 5.4, xRange: [0, 18, -25, 20, 0], yRange: [0, -35, -65, -30, 0] },
                  { top: '31%', right: '6%', size: 'w-16 h-16', delay: 0.4, duration: 6.8, xRange: [0, -28, 18, -12, 0], yRange: [0, -50, -85, -35, 0] },
                  { top: '42%', left: '6%', size: 'w-12 h-12', delay: 1.8, duration: 5.8, xRange: [0, 24, -20, 16, 0], yRange: [0, -40, -75, -30, 0] },
                  { top: '51%', right: '12%', size: 'w-18 h-18', delay: 1.1, duration: 7.2, xRange: [0, -25, 28, -16, 0], yRange: [0, -60, -90, -45, 0] },
                  { top: '62%', left: '10%', size: 'w-14 h-14', delay: 0.6, duration: 6.5, xRange: [0, 22, -26, 15, 0], yRange: [0, -45, -80, -35, 0] },
                  { top: '72%', right: '8%', size: 'w-12 h-12', delay: 1.6, duration: 5.6, xRange: [0, -20, 22, -14, 0], yRange: [0, -40, -70, -30, 0] },
                  { top: '83%', left: '7%', size: 'w-20 h-20', delay: 0.2, duration: 8.0, xRange: [0, 28, -24, 18, 0], yRange: [0, -55, -100, -45, 0] },
                  { top: '92%', right: '11%', size: 'w-11 h-11', delay: 1.3, duration: 5.2, xRange: [0, -18, 20, -12, 0], yRange: [0, -35, -60, -25, 0] },
                  { top: '27%', left: '42%', size: 'w-8 h-8', delay: 2.1, duration: 4.8, xRange: [0, 16, -14, 10, 0], yRange: [0, -28, -50, -22, 0] },
                  { top: '66%', right: '38%', size: 'w-9 h-9', delay: 1.9, duration: 5.0, xRange: [0, -15, 18, -12, 0], yRange: [0, -30, -55, -25, 0] },
                ].map((b, i) => (
                  <motion.div
                    key={i}
                    className={`absolute ${b.size} iridescent-bubble opacity-80`}
                    style={{
                      top: b.top,
                      left: b.left,
                      right: b.right,
                    }}
                    animate={{
                      x: b.xRange,
                      y: b.yRange,
                      scale: [1, 1.12, 0.94, 1.06, 1],
                      rotate: [0, 10, -8, 6, 0],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: b.duration,
                      delay: b.delay,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Sticky Viewport Fairy Flight Overlay: Roams along screen edges when reaching unicorn area and below, clamped so she never exceeds the unicorn area */}
            <MagicalFairyFlight
              scrollContainerRef={scrollContainerRef}
              unicornRef={secondBgRef}
            />
            
            {/* 1. HERO SECTION: First Background Banner, Castle Artwork, Katty photo circle, Title (no 5th), and Cake Age Reveal */}
            <div ref={heroRef} className="relative w-full overflow-hidden">
              
              {/* First Background Image Banner (Anchored from top, loop smooth zoom in and out without exceeding screen) */}
              <div 
                className="absolute top-0 left-0 right-0 w-full pointer-events-none overflow-hidden"
                style={{
                  maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 32%, rgba(0,0,0,0) 48%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 32%, rgba(0,0,0,0) 48%)',
                }}
              >
                <motion.img 
                  src={getAssetUrl('/banner.jpeg')} 
                  alt="Katty's Castle Birthday Party Banner" 
                  className="w-full h-auto block select-none object-top origin-top will-change-transform"
                  animate={{
                    scale: [1, 1.055, 1],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 11,
                    ease: "easeInOut",
                  }}
                />
              </div>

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


              {/* Balloon Layer Component (Isolated scroll-updates for performance) */}
              {BalloonLayer}

              {/* Elements on First Background */}
              <div className="relative z-10 flex flex-col items-center pt-4 pb-3 px-4 text-center">

                {/* Katty Photo Big Circle - Moved down so the photo does not cover the castle! */}
                <motion.div 
                  className="relative z-20 mt-48 sm:mt-56 mx-auto w-48 h-48 sm:w-56 sm:h-56 rounded-full p-1 bg-gradient-to-b from-pink-300 via-purple-300 to-transparent"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.8, type: 'spring' }}
                >
                  <div className="w-full h-full rounded-full overflow-hidden bg-white relative">
                    <img 
                      src={getAssetUrl('/katty.webp')} 
                      alt="Princess Katty" 
                      className="w-full h-full object-cover"
                    />
                    {/* Bottom half fade gradient mask overlay inside circular container */}
                    <div className="absolute inset-0 bg-gradient-to-t from-white via-white/30 to-transparent pointer-events-none" />
                  </div>
                </motion.div>

                {/* Pop up title & Name: occasionally fade, reveal, blur */}
                <motion.div 
                  className="relative z-15 mt-2 px-3 w-full overflow-visible space-y-1"
                  animate={{
                    opacity: [1, 1, 0.45, 0.95, 1],
                    filter: ['blur(0px)', 'blur(0px)', 'blur(3.5px)', 'blur(0.5px)', 'blur(0px)'],
                    scale: [1, 1, 0.985, 1.015, 1],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 8.5,
                    ease: 'easeInOut',
                    times: [0, 0.65, 0.78, 0.9, 1],
                  }}
                >
                  <div>
                    <p className="text-xs uppercase tracking-wider font-extrabold text-pink-600 bg-white/95 px-4 py-1.5 rounded-full shadow-xs inline-block font-fredoka border border-pink-100">
                      {t.invitedTo}
                    </p>
                  </div>

                  {/* Katty's Birthday Party as big header */}
                  <div className="overflow-visible py-0.5">
                    <h1 className="pacifico-heading text-4xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 drop-shadow-sm select-none leading-tight">
                      {t.birthdayParty}
                    </h1>
                  </div>
                </motion.div>

                {/* Cake Interaction: Tightened space to header */}
                <div 
                  ref={cakeRef}
                  className="relative z-10 mt-1 mb-0 w-full flex items-center justify-center min-h-[270px] sm:min-h-[310px] cursor-pointer select-none overflow-visible" 
                  onClick={handleCakeTouch}
                >
                  {/* Two-layer Background Shine Ray Effect centered behind the cake */}
                  <CakeShineRays isSplit={isCakeSplit} />
                  
                  {/* Left Cake / Normal Cake when not split - Enlarged per user request */}
                  <motion.div
                    className="relative"
                    initial={{ y: 80, opacity: 0 }}
                    animate={{ 
                      y: 0, 
                      opacity: 1, 
                      x: isCakeSplit ? -105 : 0,
                      scale: isCakeSplit ? 0.78 : [1, 1.05, 1] 
                    }}
                    transition={{ 
                      y: { duration: 0.8, type: 'spring', damping: 12 },
                      opacity: { duration: 0.6 },
                      x: { duration: 0.6, type: 'spring' },
                      scale: isCakeSplit ? { duration: 0.3 } : { repeat: Infinity, duration: 2.2, ease: 'easeInOut', delay: 0.8 }
                    }}
                  >
                    <img 
                      src={getAssetUrl('/cake.webp')} 
                      alt="Katty's Birthday Cake" 
                      className="w-64 h-64 sm:w-72 sm:h-72 md:w-80 md:h-80 object-contain mx-auto drop-shadow-xl"
                    />
                  </motion.div>

                  {/* Center 5th Pop Up (Reveals the Age, ample padding so text never cuts off) */}
                  <AnimatePresence>
                    {isCakeSplit && (
                      <motion.div
                        className="absolute z-30 flex flex-col items-center justify-center pointer-events-none overflow-visible px-4 py-2"
                        initial={{ scale: 0, opacity: 0, rotate: -15 }}
                        animate={{ scale: 1, opacity: 1, rotate: 0 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: 'spring', damping: 10, stiffness: 200 }}
                      >
                        <span className="pacifico-heading text-6xl sm:text-7xl text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-600 to-amber-500 drop-shadow-md select-none">
                          {t.ageNumber}
                        </span>
                        <span className="text-xs font-bold text-purple-900 bg-white/95 px-3.5 py-1 rounded-full shadow-md font-fredoka border border-pink-200 mt-1 whitespace-nowrap">
                          {t.turningAge}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Right Cake when split - Enlarged */}
                  {isCakeSplit && (
                    <motion.div
                      className="absolute"
                      initial={{ scale: 0, opacity: 0, x: 0 }}
                      animate={{ scale: 0.78, opacity: 1, x: 105 }}
                      transition={{ duration: 0.6, type: 'spring' }}
                    >
                      <img 
                        src={getAssetUrl('/cake.webp')} 
                        alt="Katty's Birthday Cake" 
                        className="w-64 h-64 sm:w-72 sm:h-72 md:w-80 md:h-80 object-contain mx-auto drop-shadow-xl"
                      />
                    </motion.div>
                  )}
                </div>

                {/* Prompt: Tap to reveal magic / age - moved up towards cake */}
                <div className="-mt-3 mb-1">
                  <span className="text-xs font-bold text-purple-800 bg-white/90 backdrop-blur-sm px-4 py-1.5 rounded-full shadow-sm font-fredoka border border-pink-100 inline-block animate-pulse">
                    {t.tapCakeMagic}
                  </span>
                </div>

              </div>
            </div>

            {/* 2. SECOND BACKGROUND CONTINUES DIRECTLY: Scaled to fit horizontal screen, seamlessly transparent over parallax clouds */}
            <div ref={secondBgRef} className="relative w-full overflow-hidden">
              
              {/* Second Background: Replaced with Unicorn and Fairies on Clouds video. Autoplays when scrolled into view, no sound, no controls */}
              <div className="absolute top-0 left-0 right-0 w-full pointer-events-none overflow-hidden">
                <motion.video 
                  ref={secondBgVideoRef}
                  src={getAssetUrl('/unicorn_and_fairies.mp4')}
                  poster={getAssetUrl('/unicorn_video_poster.jpg')}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  controls={false}
                  controlsList="nodownload nofullscreen noremoteplayback"
                  className="w-full h-auto block select-none object-cover pointer-events-none"
                  style={{
                    maskImage: 'linear-gradient(to bottom, transparent 0%, black 14%, black 65%, transparent 98%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 14%, black 65%, transparent 98%)',
                  }}
                  initial={{ filter: 'blur(20px)', opacity: 0.6 }}
                  whileInView={{ filter: 'blur(0px)', opacity: 1 }}
                  viewport={{ once: false, amount: "some", margin: "80px 0px" }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                >
                  <source src={getAssetUrl('/unicorn_and_fairies.mp4')} type="video/mp4" />
                </motion.video>
                {/* Ultra-soft gradual multi-stop cloud mist transition at bottom of video across Area 2 */}
                <div 
                  className="absolute bottom-0 left-0 right-0 h-64 pointer-events-none"
                  style={{
                    background: 'linear-gradient(to bottom, transparent 0%, rgba(252, 231, 243, 0.3) 35%, rgba(254, 215, 170, 0.4) 65%, transparent 100%)',
                  }}
                />
              </div>

              {/* Content sitting directly on Second Background */}
              <div className="relative z-10 p-5 sm:p-6 pb-16">

                {/* COUNTDOWN TIMER SECTION: Sits directly below the cake, right at the top of second background */}
                <motion.div 
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: "some", margin: "80px 0px" }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="w-full pt-1"
                >
                  <div className="backdrop-blur-md bg-white/80 border border-white/80 shadow-xl rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-white/90 via-pink-50/80 to-purple-50/80">
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="bg-white/90 backdrop-blur-sm border border-pink-200/80 rounded-2xl p-2.5 shadow-sm">
                        <span className="block text-lg sm:text-xl font-black text-purple-700 font-fredoka">
                          {isCalendarRevealed ? timeLeft.days : '--'}
                        </span>
                        <span className="text-[10px] uppercase text-slate-500 font-semibold font-fredoka">{t.days}</span>
                      </div>
                      <div className="bg-white/90 backdrop-blur-sm border border-pink-200/80 rounded-2xl p-2.5 shadow-sm">
                        <span className="block text-lg sm:text-xl font-black text-purple-700 font-fredoka">
                          {isCalendarRevealed ? timeLeft.hours : '--'}
                        </span>
                        <span className="text-[10px] uppercase text-slate-500 font-semibold font-fredoka">{t.hours}</span>
                      </div>
                      <div className="bg-white/90 backdrop-blur-sm border border-pink-200/80 rounded-2xl p-2.5 shadow-sm">
                        <span className="block text-lg sm:text-xl font-black text-purple-700 font-fredoka">
                          {isCalendarRevealed ? timeLeft.minutes : '--'}
                        </span>
                        <span className="text-[10px] uppercase text-slate-500 font-semibold font-fredoka">{t.mins}</span>
                      </div>
                      <div className="bg-white/90 backdrop-blur-sm border border-pink-200/80 rounded-2xl p-2.5 shadow-sm">
                        <span className="block text-lg sm:text-xl font-black text-purple-700 font-fredoka">
                          {isCalendarRevealed ? timeLeft.seconds : '--'}
                        </span>
                        <span className="text-[10px] uppercase text-slate-500 font-semibold font-fredoka">{t.secs}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* FLOATING CUTE RGBA WEBP CALENDAR: Positioned in the clouds to the left of the unicorn */}
                <div className="absolute left-2 sm:left-5 md:left-8 top-[180px] sm:top-[200px] z-30 pointer-events-auto">
                  <FloatingRoyalCalendar
                    isRevealed={isCalendarRevealed}
                    onReveal={() => setIsCalendarRevealed(true)}
                    playChime={playMagicChime}
                    lang={lang}
                  />
                </div>

                {/* REMAINING SECTIONS: Ample top padding so revealed calendar date panel never overlaps A Royal Welcome */}
                <div className="pt-[560px] sm:pt-[590px] space-y-9">

                  {/* SECTION A: WELCOME NOTE & STORY (Written directly on background, no negative margin) */}
                <motion.div 
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: "some", margin: "80px 0px" }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="text-center space-y-4 px-2"
                >
                  <h3 className="pacifico-heading text-2xl sm:text-3xl text-purple-900 select-none">
                    {t.royalWelcomeTitle}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-quicksand max-w-md mx-auto">
                    {t.royalWelcomeBody}
                  </p>
                </motion.div>

                {/* Wave Divider before Royal Timeline */}
                <WaveDivider />

                {/* SECTION C: DRESS CODE (REPLACED TIMELINE AS REQUESTED) */}
                <motion.div 
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: "some", margin: "80px 0px" }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="space-y-4 text-center relative max-w-md mx-auto"
                >
                  {/* Floating Sleeping Unicorn on Cloud */}
                  <motion.div
                    className="flex justify-center -mb-2 pointer-events-none select-none"
                    animate={{
                      y: [0, -9, 0],
                      rotate: [-0.6, 0.6, -0.6],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 4.5,
                      ease: "easeInOut",
                    }}
                  >
                    <img
                      src={getAssetUrl('/floating-unicorn-cloud.webp')}
                      alt="Dreamy Unicorn on Cloud"
                      className="w-48 sm:w-56 h-auto object-contain filter drop-shadow-[0_12px_24px_rgba(236,72,153,0.22)]"
                      referrerPolicy="no-referrer"
                    />
                  </motion.div>

                  <div className="space-y-3">
                    <h3 className="pacifico-heading text-2xl sm:text-3xl text-purple-900 drop-shadow-sm">
                      {t.dressCodeTitle}
                    </h3>

                    <div className="backdrop-blur-md bg-gradient-to-br from-pink-100/90 via-purple-50/80 to-white/90 border-2 border-pink-200/90 rounded-3xl p-5 sm:p-6 shadow-[0_10px_25px_rgba(244,114,182,0.18)] relative overflow-hidden">
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-pink-400 via-purple-400 to-amber-400" />
                      
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-12 h-12 rounded-2xl bg-white/90 border border-pink-200 shadow-sm flex items-center justify-center text-2xl">
                          👑
                        </div>
                        
                        <h4 className="font-fredoka text-lg sm:text-xl font-bold text-purple-950 tracking-tight">
                          {t.dressCodeHeadline}
                        </h4>
                        
                        <p className="text-xs sm:text-sm text-slate-600 font-quicksand leading-relaxed max-w-xs">
                          {t.dressCodeDesc}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
                
                <WaveDivider />

                {/* SECTION: KATTY'S FAVORITE PHOTOS CAROUSEL (TOUCH-FRIENDLY SLIDER) */}
                <motion.div 
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: "some", margin: "80px 0px" }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="w-full"
                >
                  <KattyPhotoCarousel lang={lang} />
                </motion.div>

                <WaveDivider flip />

                {/* SECTION: KATTY'S WISHLIST (SCRATCH TO REVEAL GIFT BOXES) */}
                <motion.div 
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: "some", margin: "80px 0px" }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="w-full"
                >
                  <KattyWishlist playChime={playMagicChime} lang={lang} />
                </motion.div>

                <WaveDivider />

                {/* SECTION D: VENUE & LOCATION */}
                <motion.div 
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: "some", margin: "80px 0px" }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="text-center space-y-4 max-w-md mx-auto"
                >
                  <div className="space-y-1.5">
                    <h3 className="pacifico-heading text-2xl sm:text-3xl text-purple-900 drop-shadow-sm">
                      {t.mapTitle}
                    </h3>
                    <div className="flex flex-col items-center justify-center gap-0.5">
                      <div className="flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-purple-950 font-fredoka">
                        <MapPin className="w-4 h-4 text-pink-600 shrink-0" />
                        <span>{t.venueName}</span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-600 font-quicksand">
                        {t.venueAddress}
                      </p>
                    </div>
                  </div>

                  {/* Beautiful Royal Gradient Border & Shadow Frame */}
                  <div className="relative p-2 rounded-3xl bg-gradient-to-tr from-pink-300 via-purple-300 to-amber-200 shadow-[0_16px_36px_rgba(236,72,153,0.22)] ring-4 ring-pink-100/80">
                    <div className="w-full h-56 rounded-[20px] overflow-hidden border-2 border-white/90 relative shadow-inner">
                      <iframe
                        title="Venue Google Map"
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.215621447087!2d-73.98513842393321!3d40.75889497138682!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25855c6480299%3A0x55194ec5a8ae0df7!2sTimes%20Square!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen={true}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-2 pt-1">
                    <p className="font-fredoka text-xs font-semibold text-purple-950">
                      {t.valetParking}
                    </p>
                    <a 
                      href="https://maps.google.com/?q=Times+Square+New+York" 
                      target="_blank" 
                      rel="noreferrer"
                      className="bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md hover:shadow-lg transition flex items-center gap-1.5 font-fredoka hover:scale-105 transform duration-200"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      {t.openInMaps}
                    </a>
                  </div>
                </motion.div>

                </div>

              </div>
            </div>

          </motion.div>
        )}

      </div>
    </div>
  );
}
