import React, { useEffect, useRef, useState, useCallback } from 'react';
import { SpriteSheetAnimator } from './SpriteSheetAnimator';
import { getAssetUrl } from '../utils';

interface MagicalFairyFlightProps {
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  unicornRef?: React.RefObject<HTMLElement | null>;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  maxLife: number;
  life: number;
  rotation: number;
  rotSpeed: number;
  type: 'star' | 'orb' | 'diamond' | 'speck';
}

interface Waypoint {
  x: number;
  y: number;
  controlX?: number;
  controlY?: number;
}

export const MagicalFairyFlight: React.FC<MagicalFairyFlightProps> = ({
  scrollContainerRef,
  unicornRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const fairyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  // Keep track of scroll velocity and position for interactive flight response
  const scrollInfoRef = useRef({
    scrollTop: 0,
    lastScrollTop: 0,
    scrollDelta: 0,
    unicornTop: 800,
  });

  const burstParticlesRef = useRef<SparkleParticle[]>([]);

  // Interactive spin & sparkle burst on tap
  const handleFairyTap = useCallback(() => {
    setIsSpinning(true);
    setTimeout(() => setIsSpinning(false), 800);

    // Burst 25 sparkling white stars
    if (fairyRef.current && containerRef.current) {
      const transform = fairyRef.current.style.transform;
      const match = transform.match(/translate3d\(([^p]+)px,\s*([^p]+)px/);
      const fx = match ? parseFloat(match[1]) : containerRef.current.clientWidth * 0.5;
      const fy = match ? parseFloat(match[2]) : containerRef.current.clientHeight * 0.5;

      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4.5 + 1.5;
        burstParticlesRef.current.push({
          x: fx + (Math.random() - 0.5) * 20,
          y: fy + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          size: Math.random() * 6 + 3,
          alpha: 1,
          maxLife: Math.floor(Math.random() * 30 + 40),
          life: 0,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.25,
          type: Math.random() < 0.6 ? 'star' : 'diamond',
        });
      }
    }
  }, []);

  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const particles: SparkleParticle[] = [];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    // Measure viewport and update canvas resolution
    const updateCanvasSize = () => {
      if (!canvas || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      if (ctx) {
        ctx.resetTransform?.();
        ctx.scale(dpr, dpr);
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    // Track scroll events from scroll container and window
    const handleScroll = () => {
      const scrollEl = scrollContainerRef?.current;
      const currentScroll = scrollEl ? scrollEl.scrollTop : window.scrollY;
      const delta = currentScroll - scrollInfoRef.current.lastScrollTop;

      scrollInfoRef.current.scrollTop = currentScroll;
      scrollInfoRef.current.scrollDelta = delta;
      scrollInfoRef.current.lastScrollTop = currentScroll;

      if (unicornRef?.current) {
        if (scrollEl) {
          const unicornRect = unicornRef.current.getBoundingClientRect();
          const containerRect = scrollEl.getBoundingClientRect();
          scrollInfoRef.current.unicornTop = unicornRect.top - containerRect.top + scrollEl.scrollTop;
        } else {
          const unicornRect = unicornRef.current.getBoundingClientRect();
          scrollInfoRef.current.unicornTop = unicornRect.top + window.scrollY;
        }
      }
    };

    const scrollEl = scrollContainerRef?.current;
    if (scrollEl) {
      scrollEl.addEventListener('scroll', handleScroll, { passive: true });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Initial unicorn position check
    handleScroll();
    const initTimer = setTimeout(handleScroll, 400);

    // Helper: Draw 4-point sparkle star in pure white
    const drawWhiteStar = (
      c: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      spikes: number,
      outerRadius: number,
      innerRadius: number
    ) => {
      let rot = (Math.PI / 2) * 3;
      let x = cx;
      let y = cy;
      const step = Math.PI / spikes;

      c.beginPath();
      c.moveTo(cx, cy - outerRadius);
      for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outerRadius;
        y = cy + Math.sin(rot) * outerRadius;
        c.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        c.lineTo(x, y);
        rot += step;
      }
      c.lineTo(cx, cy - outerRadius);
      c.closePath();
      c.fill();
    };

    // State for smooth fairy flight along screen edges
    let posX = 80;
    let posY = 450;
    let velX = 0;
    let velY = 0;
    let currentFacing = 1;
    let currentBank = 0;

    // Edge generator: pick a random waypoint along the screen perimeter
    let currentEdge = 0; // 0: left, 1: bottom, 2: right, 3: top
    let targetX = 60;
    let targetY = 350;
    let timeUntilNextWaypoint = 0;

    const pickNextPerimeterWaypoint = (w: number, h: number, minAllowedY: number) => {
      // Cycle through edges with some randomness (e.g. swooping from left edge -> bottom -> right edge -> top -> crossover)
      const rand = Math.random();
      if (rand < 0.35) {
        // Left perimeter edge
        currentEdge = 0;
        targetX = Math.random() * (w * 0.12) + (w * 0.05);
        targetY = Math.max(minAllowedY + 40, Math.random() * (h * 0.65) + (h * 0.15));
      } else if (rand < 0.68) {
        // Right perimeter edge
        currentEdge = 2;
        targetX = Math.random() * (w * 0.12) + (w * 0.82);
        targetY = Math.max(minAllowedY + 40, Math.random() * (h * 0.65) + (h * 0.15));
      } else if (rand < 0.85) {
        // Bottom perimeter edge
        currentEdge = 1;
        targetX = Math.random() * (w * 0.7) + (w * 0.15);
        targetY = Math.max(minAllowedY + 40, Math.random() * (h * 0.15) + (h * 0.75));
      } else {
        // Top perimeter edge (if scrolled down enough to allow top roaming)
        currentEdge = 3;
        targetX = Math.random() * (w * 0.7) + (w * 0.15);
        targetY = Math.max(minAllowedY + 40, Math.random() * (h * 0.15) + 60);
      }

      timeUntilNextWaypoint = Math.random() * 2200 + 2600; // 2.6 - 4.8 seconds
    };

    // Initialize position
    if (containerRef.current) {
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      pickNextPerimeterWaypoint(w, h, 200);
      posX = targetX;
      posY = targetY;
    }

    // MAIN 60/120fps ANIMATION LOOP
    const render = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      if (!containerRef.current || !fairyRef.current) {
        animId = requestAnimationFrame(render);
        return;
      }

      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;

      // 1. BOUNDARY LOGIC: "she's not flying up exceed that unicorn area"
      // In page coordinates: pageY = scrollTop + screenY >= unicornTop
      // Therefore: screenY >= unicornTop - scrollTop
      const { scrollTop, scrollDelta, unicornTop } = scrollInfoRef.current;
      const minScreenY = unicornTop - scrollTop;

      // Decay scroll delta
      scrollInfoRef.current.scrollDelta *= 0.92;

      // 2. Waypoint progress & steering
      timeUntilNextWaypoint -= dt;
      const distToTarget = Math.hypot(targetX - posX, targetY - posY);

      if (timeUntilNextWaypoint <= 0 || distToTarget < 45) {
        pickNextPerimeterWaypoint(containerWidth, containerHeight, minScreenY);
      }

      // Smooth steering physics towards target perimeter waypoint
      const dirX = targetX - posX;
      const dirY = targetY - posY;
      const angle = Math.atan2(dirY, dirX);
      const baseSpeed = 0.085; // smooth graceful flight

      // Gentle acceleration
      velX += (Math.cos(angle) * 1.8 - velX) * baseSpeed;
      velY += (Math.sin(angle) * 1.8 - velY) * baseSpeed;

      // Dynamic scroll nudge: scrolling down gives fairy a graceful floating swoop
      velY += scrollDelta * 0.035;

      // Apply velocity
      posX += velX * (dt / 16.6);
      posY += velY * (dt / 16.6);

      // Clamp X strictly within screen horizontal bounds
      const minX = 40;
      const maxX = containerWidth - 40;
      if (posX < minX) {
        posX = minX;
        velX *= -0.5;
        timeUntilNextWaypoint = 0; // pick new edge
      } else if (posX > maxX) {
        posX = maxX;
        velX *= -0.5;
        timeUntilNextWaypoint = 0;
      }

      // Clamp Y strictly:
      // - Must not exceed unicorn area: posY >= minScreenY
      // - Must stay on screen: posY <= containerHeight - 50
      const effectiveMinY = Math.max(50, minScreenY);
      const effectiveMaxY = Math.max(effectiveMinY, containerHeight - 50);

      if (posY < effectiveMinY) {
        posY = effectiveMinY;
        velY = Math.max(0, velY);
      } else if (posY > effectiveMaxY) {
        posY = effectiveMaxY;
        velY = Math.min(0, velY);
      }

      // 3. Fairy Facing & Banking Angle
      if (Math.abs(velX) > 0.15) {
        const targetFacing = velX > 0 ? 1 : -1;
        currentFacing += (targetFacing - currentFacing) * 0.12;
      }

      const targetBank = Math.max(-22, Math.min(22, velX * 5 + velY * 2));
      currentBank += (targetBank - currentBank) * 0.1;

      // 4. Update Fairy DOM element
      // If user is way above the unicorn section (scrollTop << unicornTop), the fairy is hidden smoothly
      const isVisible = posY <= containerHeight + 60 && posY >= minScreenY - 60;

      fairyRef.current.style.opacity = isVisible ? '1' : '0';
      fairyRef.current.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0) scaleX(${currentFacing.toFixed(3)}) rotate(${currentBank.toFixed(1)}deg)`;

      // 5. Spawn White Fairy Dust Sparkle Trail
      if (isVisible) {
        const wandOffsetX = currentFacing > 0 ? 24 : -24;
        const wandOffsetY = -18;
        const wandX = posX + wandOffsetX;
        const wandY = posY + wandOffsetY;

        // Spawn 1-2 pure white sparkling fairy dust particles per frame
        const spawnCount = Math.floor(Math.random() * 2) + 1;
        for (let i = 0; i < spawnCount; i++) {
          const typeRand = Math.random();
          const pType: 'star' | 'orb' | 'diamond' | 'speck' =
            typeRand < 0.42 ? 'star' : typeRand < 0.72 ? 'orb' : typeRand < 0.88 ? 'diamond' : 'speck';

          particles.push({
            x: wandX + (Math.random() - 0.5) * 14,
            y: wandY + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 1.0 - (velX * 0.25),
            vy: Math.random() * 1.2 + 0.4, // gently drifting downwards
            size: pType === 'speck' ? Math.random() * 2.2 + 1.2 : Math.random() * 5.2 + 2.8,
            alpha: 1,
            maxLife: Math.floor(Math.random() * 35 + 40),
            life: 0,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.12,
            type: pType,
          });
        }
      }

      // Add any tap burst particles
      if (burstParticlesRef.current.length > 0) {
        particles.push(...burstParticlesRef.current);
        burstParticlesRef.current = [];
      }

      // 6. Render All-White Fairy Dust Particles on Canvas
      if (ctx) {
        ctx.clearRect(0, 0, containerWidth, containerHeight);

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life++;
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.rotSpeed;

          // Twinkle pulse effect
          const lifeFraction = p.life / p.maxLife;
          const baseAlpha = Math.max(0, 1 - lifeFraction);
          const twinkle = 0.8 + 0.2 * Math.sin(p.life * 0.35);
          p.alpha = baseAlpha * twinkle;

          if (p.life >= p.maxLife || p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = p.alpha;

          // ALL PARTICLES WHITE: pure glowing fairy dust
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = '#FFFFFF';
          ctx.shadowBlur = p.size * 2.2;

          if (p.type === 'star') {
            drawWhiteStar(ctx, 0, 0, 4, p.size, p.size * 0.32);
          } else if (p.type === 'orb') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.type === 'diamond') {
            ctx.beginPath();
            ctx.moveTo(0, -p.size);
            ctx.lineTo(p.size * 0.45, 0);
            ctx.lineTo(0, p.size);
            ctx.lineTo(-p.size * 0.45, 0);
            ctx.closePath();
            ctx.fill();
          } else {
            // Tiny glowing speck
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      clearTimeout(initTimer);
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', updateCanvasSize);
      window.removeEventListener('scroll', handleScroll);
      if (scrollEl) {
        scrollEl.removeEventListener('scroll', handleScroll);
      }
    };
  }, [scrollContainerRef, unicornRef]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden select-none"
      style={{ zIndex: 40 }}
    >
      {/* Particle Canvas Trail: All-White Glitter Fairy Dust */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Animated Sprite Sheet Fairy: Translated smoothly along screen perimeter */}
      <div
        ref={fairyRef}
        className="absolute top-0 left-0 -ml-[52px] -mt-[52px] sm:-ml-[64px] sm:-mt-[64px] pointer-events-auto cursor-pointer select-none will-change-transform"
        onClick={handleFairyTap}
        title="Tap the magical fairy!"
      >
        <div
          className={`relative w-28 h-28 sm:w-34 sm:h-34 transition-transform duration-700 ${
            isSpinning ? 'rotate-[360deg] scale-125' : ''
          }`}
        >
          {/* Luminous White Fairy Glow Aura */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/70 via-pink-200/40 to-white/70 blur-xl scale-125 animate-pulse pointer-events-none" />

          {/* Animated 4x3 (12 frames) Sprite Sheet Fairy */}
          <SpriteSheetAnimator
            src={getAssetUrl('/fairy-spritesheet-4x3.webp')}
            columns={4}
            rows={3}
            totalFrames={12}
            fps={14}
            loop={true}
            className="w-full h-full drop-shadow-[0_0_22px_rgba(255,255,255,0.95)] drop-shadow-[0_0_12px_rgba(254,240,138,0.7)]"
          />
        </div>
      </div>
    </div>
  );
};
