import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { sounds, triggerHaptic } from '../utils/audio';

interface LaunchSplashScreenProps {
  onEnter: () => void;
}

export const LaunchSplashScreen: React.FC<LaunchSplashScreenProps> = ({ onEnter }) => {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const triggeredRef = useRef(false);

  const handleEnter = useCallback(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    setIsTransitioning(true);
    sounds.playPlonkTransition(1.0);
    triggerHaptic([35, 30, 85]);
    window.setTimeout(() => {
      onEnter();
    }, 280);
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
      role="button"
      tabIndex={0}
      aria-label="My Second Asshole launch screen. Tap anywhere to enter main menu."
      onClick={handleEnter}
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-between overflow-hidden cursor-pointer select-none bg-[#4f726a] transition-all duration-300 ${
        isTransitioning ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
      }`}
    >
      {/* Atmospheric blurred tile & golden doorway edge extension for widescreen/tall screens */}
      <img
        src="/assets/aistudio/download_50_8ed8802f.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-65 saturate-110"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#3f5e57]/45 via-transparent to-[#2c443f]/80"
      />

      {/* Centered Key Launch Artwork ('download 50.png') completely unobstructed */}
      <div className="relative z-10 flex-1 min-h-0 w-full flex items-center justify-center px-2 pt-2 sm:pt-4">
        <div className="relative h-full max-h-full flex items-center justify-center">
          <img
            src="/assets/aistudio/download_50_8ed8802f.png"
            alt="My Second Asshole — Some meals stay with you."
            className="max-h-full w-auto max-w-full object-contain rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_rgba(20,32,29,0.5)] border border-[#faf3e6]/25"
          />

          {/* Subtle golden light pulse over the cracked stall doorway */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl sm:rounded-3xl animate-pulse"
            style={{
              background:
                'radial-gradient(ellipse at 67% 45%, rgba(255, 232, 163, 0.16) 0%, transparent 45%)'
            }}
          />
        </div>
      </div>

      {/* Bottom Tap-to-Enter Strip (never overlaps baked-in title/tagline) */}
      <div className="relative z-10 w-full py-3.5 sm:py-4 px-4 flex items-center justify-center">
        <span className="plaque-btn-coral inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full font-display font-bold text-base sm:text-lg text-[#231714] shadow-[0_8px_24px_rgba(20,28,25,0.45)] animate-bounce">
          <img
            src="/assets/aistudio/download_49_e5e4ffd5.png"
            alt=""
            aria-hidden="true"
            className="w-6 h-6 rounded-md shrink-0"
          />
          <span>Tap Anywhere to Enter</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </span>
      </div>

      {/* Water-plonk ripple flash on tap */}
      {isTransitioning && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center"
        >
          <div className="w-44 h-44 rounded-full border-4 border-[#fff6d6]/80 bg-[#f6e59d]/25 animate-ping" />
        </div>
      )}
    </div>
  );
};
