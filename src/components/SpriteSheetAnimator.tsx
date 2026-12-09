import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

export interface SpriteSheetProps {
  /** Sprite sheet image path/URL */
  src: string;
  /** Number of columns in grid */
  columns: number;
  /** Number of rows in grid */
  rows: number;
  /** Total active frames (defaults to columns * rows) */
  totalFrames?: number;
  /** Frame playback speed in frames per second (default: 12) */
  fps?: number;
  /** Loop playback continuously (default: true) */
  loop?: boolean;
  /** Ping-pong playback: plays forward then reverse (default: false) */
  pingPong?: boolean;
  /** Whether to play automatically on mount (default: true) */
  autoplay?: boolean;
  /** Starting frame index (default: 0) */
  startFrame?: number;
  /** CSS class name */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
  /** Callback fired on each frame change */
  onFrameChange?: (frameIndex: number) => void;
  /** Callback fired when a loop completes */
  onLoopComplete?: () => void;
}

export interface SpriteSheetHandle {
  play: () => void;
  pause: () => void;
  goToFrame: (frame: number) => void;
  getCurrentFrame: () => number;
}

/**
 * High-performance, hardware-accelerated Sprite Sheet Component.
 * Supports any N x M grid sprite sheet, custom FPS, ping-pong cycles,
 * and zero React re-render overhead for buttery-smooth animations.
 */
export const SpriteSheetAnimator = forwardRef<SpriteSheetHandle, SpriteSheetProps>(
  (
    {
      src,
      columns,
      rows,
      totalFrames = columns * rows,
      fps = 12,
      loop = true,
      pingPong = false,
      autoplay = true,
      startFrame = 0,
      className = '',
      style = {},
      onFrameChange,
      onLoopComplete
    },
    ref
  ) => {
    const elRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef(startFrame);
    const isPlayingRef = useRef(autoplay);
    const forwardRefState = useRef(true);

    const updateFramePosition = (frameIdx: number) => {
      if (!elRef.current) return;
      const col = frameIdx % columns;
      const row = Math.floor(frameIdx / columns);

      // CSS percentage formula for background-size: (cols * 100)% (rows * 100)%
      const colPercent = columns > 1 ? (col / (columns - 1)) * 100 : 0;
      const rowPercent = rows > 1 ? (row / (rows - 1)) * 100 : 0;

      elRef.current.style.backgroundPosition = `${colPercent.toFixed(4)}% ${rowPercent.toFixed(4)}%`;
      onFrameChange?.(frameIdx);
    };

    useImperativeHandle(ref, () => ({
      play: () => {
        isPlayingRef.current = true;
      },
      pause: () => {
        isPlayingRef.current = false;
      },
      goToFrame: (frame: number) => {
        const clamped = Math.max(0, Math.min(totalFrames - 1, frame));
        frameRef.current = clamped;
        updateFramePosition(clamped);
      },
      getCurrentFrame: () => frameRef.current
    }));

    useEffect(() => {
      let animId: number;
      let lastTime = performance.now();
      const frameInterval = 1000 / fps;

      const tick = (now: number) => {
        const delta = now - lastTime;

        if (isPlayingRef.current && delta >= frameInterval) {
          lastTime = now - (delta % frameInterval);

          let nextFrame = frameRef.current;

          if (pingPong) {
            if (forwardRefState.current) {
              if (nextFrame < totalFrames - 1) {
                nextFrame++;
              } else {
                forwardRefState.current = false;
                nextFrame = Math.max(0, totalFrames - 2);
                onLoopComplete?.();
              }
            } else {
              if (nextFrame > 0) {
                nextFrame--;
              } else {
                forwardRefState.current = true;
                nextFrame = Math.min(totalFrames - 1, 1);
                onLoopComplete?.();
              }
            }
          } else {
            // Standard loop
            if (nextFrame < totalFrames - 1) {
              nextFrame++;
            } else {
              if (loop) {
                nextFrame = 0;
                onLoopComplete?.();
              } else {
                isPlayingRef.current = false;
                onLoopComplete?.();
              }
            }
          }

          frameRef.current = nextFrame;
          updateFramePosition(nextFrame);
        }

        animId = requestAnimationFrame(tick);
      };

      // Set initial frame
      updateFramePosition(frameRef.current);
      animId = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(animId);
      };
    }, [columns, rows, totalFrames, fps, loop, pingPong]);

    return (
      <div
        ref={elRef}
        className={`bg-no-repeat will-change-[background-position] ${className}`}
        style={{
          backgroundImage: `url(${src})`,
          backgroundSize: `${columns * 100}% ${rows * 100}%`,
          ...style
        }}
      />
    );
  }
);

SpriteSheetAnimator.displayName = 'SpriteSheetAnimator';
