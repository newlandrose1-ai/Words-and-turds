import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { sounds, triggerHaptic } from '../utils/audio';

interface LaunchSplashScreenProps {
  onEnter: () => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
}

export const LaunchSplashScreen: React.FC<LaunchSplashScreenProps> = ({
  onEnter,
  soundEnabled = true,
  onToggleSound
}) => {
  const [phase, setPhase] = useState<'idle' | 'opening'>('idle');
  const [isHighlighted, setIsHighlighted] = useState(false);
  const triggeredRef = useRef(false);
  const lastHighlightHapticRef = useRef(0);

  const handleHighlight = useCallback(() => {
    if (triggeredRef.current) return;
    setIsHighlighted(true);
    const now = performance.now();
    if (now - lastHighlightHapticRef.current > 420) {
      lastHighlightHapticRef.current = now;
      triggerHaptic([18, 22, 26]);
      sounds.playStallHoverChoir();
    }
  }, []);

  const handleClearHighlight = useCallback(() => {
    if (triggeredRef.current) return;
    setIsHighlighted(false);
  }, []);

  const handleEnter = useCallback(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    setIsHighlighted(true);
    setPhase('opening');
    sounds.playStallOpenChoirAndPlonk();
    triggerHaptic([35, 30, 65, 45, 110]);
    window.setTimeout(() => {
      onEnter();
    }, 1220);
  }, [onEnter]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        handleEnter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleEnter]);

  return (
    <div
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-between overflow-hidden select-none bg-[#476960] ${
        phase === 'opening' ? 'phase-opening' : ''
      }`}
    >
      {/* Atmospheric blurred tile & golden doorway wings for tall/widescreen aspect ratios */}
      <img
        src="/assets/aistudio/download_50_8ed8802f.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -inset-10 w-[calc(100%+80px)] h-[calc(100%+80px)] object-cover blur-2xl opacity-70 brightness-[0.72] saturate-110"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#39554e]/45 via-transparent to-[#273d38]/78"
      />

      {/* Top-right pastel utility audio button */}
      {onToggleSound && (
        <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-30">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSound();
            }}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            title={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="w-11 h-11 rounded-full bg-[#faf3e6]/90 hover:bg-[#fffbf2] border-2 border-[#5a463a] text-[#2b211c] flex items-center justify-center shadow-md cursor-pointer transition-transform active:scale-95"
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-[#7c695d]" />}
          </button>
        </div>
      )}

      {/* Centered 2:3 Bathroom Stall Launch Hero with Interactive Swinging Door & Golden Spill */}
      <div className="relative z-10 flex-1 min-h-0 w-full flex items-center justify-center px-2 pt-2 sm:pt-4">
        <div className="stall-poster-stage">
          <div
            className={`stall-art-plane rounded-2xl sm:rounded-3xl shadow-[0_22px_54px_rgba(20,32,29,0.52)] border border-[#faf3e6]/25 ${
              isHighlighted ? 'is-highlighted' : ''
            }`}
          >
            {/* Base bathroom stall poster */}
            <img
              src="/assets/aistudio/download_50_8ed8802f.png"
              alt="My Second Asshole — Some meals stay with you."
              className="stall-poster-art"
            />

            {/* Golden radiant interior chamber revealed behind the clipped swinging stall door */}
            <div aria-hidden="true" className="stall-door-interior" />

            {/* Clipped interactive swinging stall door layer */}
            <img
              src="/assets/aistudio/download_50_8ed8802f.png"
              alt=""
              aria-hidden="true"
              className="stall-door-layer"
            />

            {/* Breathing / glowing golden gap seam */}
            <div aria-hidden="true" className="stall-door-seam" />

            {/* Conic golden rays spilling outward when hovered/highlighted or swinging open */}
            <div aria-hidden="true" className="stall-light-spill" />

            {/* Primary stall doorway interactive hitbox */}
            <button
              type="button"
              onMouseEnter={handleHighlight}
              onMouseLeave={handleClearHighlight}
              onFocus={handleHighlight}
              onBlur={handleClearHighlight}
              onPointerDown={handleHighlight}
              onClick={handleEnter}
              aria-label="Open glowing bathroom stall door to enter My Second Asshole main menu"
              className="stall-door-trigger"
            />
          </div>
        </div>
      </div>

      {/* Bottom Interactive Stall Prompt CTA (matches soft pastel coral UI cleanly below artwork tagline) */}
      <div className="relative z-20 w-full py-3.5 sm:py-4 px-4 flex items-center justify-center">
        <button
          type="button"
          onMouseEnter={handleHighlight}
          onMouseLeave={handleClearHighlight}
          onFocus={handleHighlight}
          onBlur={handleClearHighlight}
          onPointerDown={handleHighlight}
          onClick={handleEnter}
          className={`plaque-btn-coral inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full font-display font-bold text-base sm:text-lg text-[#231714] shadow-[0_8px_24px_rgba(20,28,25,0.45)] cursor-pointer transition-all ${
            isHighlighted
              ? 'ring-4 ring-[#fae298]/65 shadow-[0_0_28px_rgba(250,226,152,0.7)] scale-[1.03]'
              : 'animate-bounce'
          }`}
        >
          <img
            src="/assets/aistudio/download_49_e5e4ffd5.png"
            alt=""
            aria-hidden="true"
            className="w-6 h-6 rounded-md shrink-0"
          />
          <span>{phase === 'opening' ? 'Entering Stall...' : 'Enter Stall Door'}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* Warm cream-gold light reveal wash seamlessly bridging into existing pastel Main Menu */}
      <div aria-hidden="true" className="stall-reveal-flash" />
    </div>
  );
};
