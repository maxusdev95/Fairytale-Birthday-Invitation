import React from 'react';

interface WaveDividerProps {
  className?: string;
  fillColor?: string;
  flip?: boolean;
}

/**
 * Decorative SVG cloud/wave divider with soft pastel gradients and starry accents.
 */
export const WaveDivider: React.FC<WaveDividerProps> = ({ 
  className = "h-14", 
  fillColor,
  flip = false
}) => {
  const gradientId = React.useId();

  return (
    <div className={`relative -mx-5 sm:-mx-6 w-[calc(100%+2.5rem)] sm:w-[calc(100%+3rem)] max-w-none ${className} overflow-hidden pointer-events-none select-none my-3 ${flip ? 'rotate-180' : ''}`}>
      <svg
        viewBox="0 0 1440 140"
        className="w-full h-full block"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={`waveGrad-${gradientId}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0.75" />
            <stop offset="35%" stopColor="#FBCFE8" stopOpacity="0.8" />
            <stop offset="65%" stopColor="#FED7AA" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id={`waveBackGrad-${gradientId}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#FEF08A" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FCE7F3" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        {/* Background secondary cloud wave */}
        <path
          d="M0,45 C240,90 480,15 720,55 C960,95 1200,30 1440,65 L1440,140 L0,140 Z"
          fill={fillColor || `url(#waveBackGrad-${gradientId})`}
        />

        {/* Foreground primary cloud wave */}
        <path
          d="M0,75 C200,30 420,105 680,60 C940,15 1180,85 1440,40 L1440,140 L0,140 Z"
          fill={fillColor || `url(#waveGrad-${gradientId})`}
        />
      </svg>
    </div>
  );
};
