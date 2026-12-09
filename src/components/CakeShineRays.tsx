import React from 'react';
import { motion } from 'motion/react';

interface CakeShineRaysProps {
  isSplit?: boolean;
}

/**
 * Two-layer celestial shine ray effect emanating outward from behind the birthday cake.
 * - Layer 1: Warm golden broad sunburst beams rotating clockwise.
 * - Layer 2: Shimmering god-rays / starburst beams of alternating lengths rotating counter-clockwise for rich depth.
 * - Central luminous aura bloom & twinkling starlight particles.
 * - Expands and blooms with extra brilliance when the cake is split to reveal the age.
 */
export const CakeShineRays: React.FC<CakeShineRaysProps> = ({ isSplit = false }) => {
  // Generate SVG polygon rays for Layer 1 (16 broad radiant beams)
  const layer1Rays = Array.from({ length: 16 }, (_, i) => {
    const angle = (i * 360) / 16;
    const rad = (angle * Math.PI) / 180;
    const halfWidthRad = (6.5 * Math.PI) / 180;
    const r = 180;
    const cx = 200;
    const cy = 200;

    const x1 = cx + Math.cos(rad - halfWidthRad) * r;
    const y1 = cy + Math.sin(rad - halfWidthRad) * r;
    const x2 = cx + Math.cos(rad + halfWidthRad) * r;
    const y2 = cy + Math.sin(rad + halfWidthRad) * r;

    return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
  });

  // Generate SVG rays for Layer 2 (24 sharper, alternating god-rays)
  const layer2Rays = Array.from({ length: 24 }, (_, i) => {
    const angle = (i * 360) / 24;
    const rad = (angle * Math.PI) / 180;
    const halfWidthRad = (3.2 * Math.PI) / 180;
    // Alternating ray reach for realistic sunburst god-ray look
    const r = i % 2 === 0 ? 210 : 160;
    const cx = 200;
    const cy = 200;

    const x1 = cx + Math.cos(rad - halfWidthRad) * r;
    const y1 = cy + Math.sin(rad - halfWidthRad) * r;
    const x2 = cx + Math.cos(rad + halfWidthRad) * r;
    const y2 = cy + Math.sin(rad + halfWidthRad) * r;

    return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
  });

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-visible select-none">
      <motion.div
        className="relative w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] flex items-center justify-center"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{
          opacity: isSplit ? 1 : 0.88,
          scale: isSplit ? 1.25 : 1.0,
        }}
        transition={{
          duration: 0.8,
          ease: 'easeOut',
        }}
      >
        {/* Soft Radial Ambient Glow */}
        <div 
          className="absolute inset-0 rounded-full bg-[radial-gradient(circle,_rgba(254,240,138,0.4)_0%,_rgba(251,191,36,0.15)_35%,_rgba(244,114,182,0.06)_55%,_transparent_72%)] blur-md scale-95"
        />

        {/* LAYER 1: Base Warm Golden Sunburst Beams (Clockwise rotation) */}
        <motion.div
          className="absolute inset-0 w-full h-full flex items-center justify-center"
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: isSplit ? 24 : 36,
            ease: 'linear',
          }}
        >
          <svg
            viewBox="0 0 400 400"
            className="w-full h-full drop-shadow-[0_0_12px_rgba(254,240,138,0.2)]"
          >
            <defs>
              <radialGradient id="cakeRaysLayer1" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF9C4" stopOpacity="0.6" />
                <stop offset="45%" stopColor="#FDE047" stopOpacity="0.3" />
                <stop offset="75%" stopColor="#F59E0B" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>
            {layer1Rays.map((d, idx) => (
              <path key={`l1-${idx}`} d={d} fill="url(#cakeRaysLayer1)" />
            ))}
          </svg>
        </motion.div>

        {/* LAYER 2: Second Layer Shimmering God-Rays (Counter-clockwise rotation & breathing opacity) */}
        <motion.div
          className="absolute inset-0 w-full h-full flex items-center justify-center"
          animate={{
            rotate: -360,
            opacity: isSplit ? [0.6, 0.8, 0.6] : [0.4, 0.6, 0.4],
          }}
          transition={{
            rotate: {
              repeat: Infinity,
              duration: isSplit ? 18 : 28,
              ease: 'linear',
            },
            opacity: {
              repeat: Infinity,
              duration: 3.2,
              ease: 'easeInOut',
            },
          }}
        >
          <svg
            viewBox="0 0 400 400"
            className="w-full h-full drop-shadow-[0_0_16px_rgba(255,255,255,0.4)]"
          >
            <defs>
              <radialGradient id="cakeRaysLayer2" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
                <stop offset="30%" stopColor="#FEF08A" stopOpacity="0.5" />
                <stop offset="60%" stopColor="#FBBF24" stopOpacity="0.2" />
                <stop offset="85%" stopColor="#F472B6" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#F472B6" stopOpacity="0" />
              </radialGradient>
            </defs>
            {layer2Rays.map((d, idx) => (
              <path key={`l2-${idx}`} d={d} fill="url(#cakeRaysLayer2)" />
            ))}
          </svg>
        </motion.div>

        {/* Central Brilliant Core Flash when cake is tapped */}
        {isSplit && (
          <motion.div
            className="absolute w-32 h-32 rounded-full bg-gradient-to-tr from-amber-200 via-white to-pink-200 blur-lg"
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: [0.8, 1.3, 1], opacity: [0, 0.5, 0.2] }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        )}

        {/* Sparkle star accents along shine rays */}
        <div className="absolute inset-0 pointer-events-none">
          {[
            { top: '15%', left: '22%', delay: 0, size: 'w-2 h-2' },
            { top: '20%', right: '18%', delay: 0.6, size: 'w-2.5 h-2.5' },
            { bottom: '16%', left: '25%', delay: 1.2, size: 'w-2 h-2' },
            { bottom: '18%', right: '22%', delay: 1.8, size: 'w-3 h-3' },
            { top: '8%', left: '50%', delay: 0.9, size: 'w-2 h-2' },
            { bottom: '8%', left: '48%', delay: 1.5, size: 'w-2.5 h-2.5' },
          ].map((sp, idx) => (
            <motion.div
              key={idx}
              className={`absolute ${sp.size} bg-white rounded-full shadow-[0_0_8px_#ffffff]`}
              style={{ top: sp.top, left: sp.left, right: sp.right, bottom: sp.bottom }}
              animate={{
                scale: [0.3, 1.2, 0.3],
                opacity: [0.1, 0.5, 0.1],
              }}
              transition={{
                repeat: Infinity,
                duration: 2.4,
                delay: sp.delay,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
};
