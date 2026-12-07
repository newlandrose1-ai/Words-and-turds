import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { ComposedMealProfile, PlayerSkinId } from '../types/game';
import { PLAYER_SKINS, getPlayerSkin } from '../utils/gameData';
import { CharacterPortraitCircle } from './GameIcons';

interface CharacterSelectListProps {
  playerSkinId: PlayerSkinId;
  onSelectPlayerSkin: (skinId: PlayerSkinId) => void;
  mealProfile?: ComposedMealProfile;
}

const UPCOMING_SILHOUETTE_VARIANTS = [
  'mohawk',
  'wide_brim',
  'giant_buns'
] as const;

type SilhouetteVariant = (typeof UPCOMING_SILHOUETTE_VARIANTS)[number];

const MysteryFighterSilhouette: React.FC<{ variant: SilhouetteVariant }> = ({ variant }) => {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-full h-full block" aria-hidden="true">
      <rect width="64" height="64" fill="#e6dcc9" />
      <radialGradient id={`sil-glow-${variant}`} cx="50%" cy="32%" r="60%">
        <stop offset="0%" stopColor="#f5efe2" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#d4c7b0" stopOpacity="0.65" />
      </radialGradient>
      <rect width="64" height="64" fill={`url(#sil-glow-${variant})`} />

      {/* Shoulder Bust */}
      <path d="M12 66c3-11 10-16 20-16s17 5 20 16H12z" fill="#b4a796" />

      {/* Distinct Fighter Head Silhouettes */}
      {variant === 'mohawk' && (
        <g fill="#a99b89">
          <path d="M27 8l5-4 5 4-1 10h-8l-1-10z" />
          <ellipse cx="32" cy="31" rx="12.5" ry="13.5" />
        </g>
      )}
      {variant === 'wide_brim' && (
        <g fill="#a99b89">
          <rect x="12" y="21" width="40" height="4.5" rx="2" />
          <path d="M20 22c1-7 5-10 12-10s11 3 12 10H20z" />
          <ellipse cx="32" cy="33" rx="12" ry="12.5" />
        </g>
      )}
      {variant === 'giant_buns' && (
        <g fill="#a99b89">
          <circle cx="19" cy="20" r="6.5" />
          <circle cx="45" cy="20" r="6.5" />
          <ellipse cx="32" cy="31.5" rx="12.5" ry="13" />
        </g>
      )}

      {/* Subtle Question Mark */}
      <text
        x="32"
        y="37"
        textAnchor="middle"
        fontSize="16"
        fontWeight="900"
        fontFamily="monospace"
        fill="#efe6d6"
        opacity="0.72"
      >
        ?
      </text>
    </svg>
  );
};

export const CharacterSelectList: React.FC<CharacterSelectListProps> = ({
  playerSkinId,
  onSelectPlayerSkin
}) => {
  const activeSkin = getPlayerSkin(playerSkinId);

  return (
    <div
      role="radiogroup"
      aria-label="Pick your fighter roster"
      className="tile-grime-surface relative rounded-3xl border-2 border-[#5c7369] p-3.5 sm:p-4 shadow-[inset_0_3px_12px_rgba(43,33,28,0.12)] overflow-hidden space-y-4"
    >
      {/* Subtle Dusty Mint & Cream Grime Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, transparent 56%, rgba(88, 72, 54, 0.14) 100%), radial-gradient(circle at 86% 16%, rgba(154, 122, 86, 0.11) 0%, transparent 28%)'
        }}
      />

      {/* 1. Arcade Fighting-Game Header */}
      <div className="relative z-10 text-center space-y-1 pt-0.5">
        <h3
          className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight leading-none"
          style={{
            color: '#e97767',
            WebkitTextStroke: '1.5px #2b211c',
            textShadow: '0 3px 0 #2b211c, 0 6px 14px rgba(43, 33, 28, 0.18)'
          }}
        >
          Pick Your Fighter
        </h3>
        <p className="text-[11px] font-mono font-bold text-[#4a3a31]">
          {PLAYER_SKINS.length} Playable Contenders · {UPCOMING_SILHOUETTE_VARIANTS.length} Upcoming Slots
        </p>
      </div>

      {/* 2. P1 Active Fighter Spotlight Card (No Ass Preview — Surprise Reveal in Bout!) */}
      <div className="relative z-10 venue-cream-card rounded-2xl border-2 border-[#4a392e] p-3.5 sm:p-4 shadow-[0_4px_0_#d5c3a6,0_10px_20px_rgba(43,33,28,0.12)]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 min-w-0">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <div className="relative shrink-0">
              <CharacterPortraitCircle
                skinId={activeSkin.id}
                className="w-16 h-16 sm:w-[76px] sm:h-[76px] border-[2.5px] border-[#2b211c]"
              />
              <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.5 rounded-md bg-[#e97767] border-2 border-[#2b211c] text-[10px] font-mono font-black text-[#231714] leading-none shadow-xs">
                P1
              </span>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-baseline gap-2">
                <h4 className="text-lg sm:text-xl font-display font-bold text-[#2b211c] leading-tight">
                  {activeSkin.name}
                </h4>
                <span className="text-[11px] font-mono font-bold text-[#6c5548]">
                  {activeSkin.demographic}
                </span>
              </div>
              <p className="text-xs text-[#4a3a31] leading-relaxed">
                {activeSkin.bio}
              </p>
            </div>
          </div>

          <div className="shrink-0 sm:max-w-[175px] rounded-xl bg-[#f4ead8] border border-[#c7b396] px-3 py-2 flex items-center gap-2 text-[11px] font-mono font-semibold text-[#5c4a40]">
            <Sparkles className="w-4 h-4 text-[#c2633a] shrink-0" />
            <span>Throne surprise revealed when you enter a bout.</span>
          </div>
        </div>
      </div>

      {/* 3. Fighting-Game Arcade Roster Grid (9 Active Challengers + 3 Upcoming Mystery Slots) */}
      <div className="relative z-10 grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-2.5">
        {PLAYER_SKINS.map((skin) => {
          const isSelected = playerSkinId === skin.id;

          return (
            <button
              key={skin.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectPlayerSkin(skin.id)}
              className={`venue-cream-card relative rounded-2xl p-2 sm:p-2.5 text-center transition-all cursor-pointer active:scale-[0.97] flex flex-col items-center justify-between gap-1.5 min-h-[118px] sm:min-h-[126px] ${
                isSelected
                  ? 'border-[2.5px] border-[#d96152] ring-4 ring-[#f6e59d]/90 shadow-[0_0_20px_rgba(233,119,103,0.45),0_4px_0_#a84234] -translate-y-0.5'
                  : 'border-2 border-[#6e5849]/85 hover:border-[#d96152] hover:-translate-y-0.5'
              }`}
            >
              {/* Top Corner Arcade Selection Indicator */}
              {isSelected ? (
                <>
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#2b211c] text-[#f6e59d] text-[9px] font-mono font-black leading-none z-20">
                    P1
                  </span>
                  <span
                    aria-label="Selected"
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#e97767] border border-[#2b211c] text-[#231714] flex items-center justify-center z-20 shadow-xs"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                </>
              ) : (
                <>
                  {(skin.id === 'jen_and_jan' ||
                    skin.id === 'fat_jackson' ||
                    skin.id === 'guy_manson') && (
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#f6e59d] border border-[#5a463a] text-[#2b211c] text-[8.5px] font-mono font-black leading-none z-20">
                      NEW
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full border border-[#bfa98e] bg-[#fffaf0]/85 z-10"
                  />
                </>
              )}

              {/* Clean Character Portrait (No Ass Preview) */}
              <div className="relative mt-1 flex items-center justify-center">
                <CharacterPortraitCircle
                  skinId={skin.id}
                  className={`w-14 h-14 sm:w-16 sm:h-16 transition-transform ${
                    isSelected ? 'scale-105 border-[#2b211c]' : ''
                  }`}
                />
              </div>

              {/* Fighter Name & Demographic */}
              <div className="w-full min-w-0 pt-0.5">
                <div className="text-[12px] sm:text-[13px] font-display font-bold text-[#2b211c] leading-tight truncate">
                  {skin.name}
                </div>
                <div className="text-[9.5px] font-mono font-semibold text-[#6c5548] truncate mt-0.5">
                  {skin.demographic}
                </div>
              </div>
            </button>
          );
        })}

        {/* Upcoming Mystery Challenger Slots */}
        {UPCOMING_SILHOUETTE_VARIANTS.map((variant, idx) => (
          <div
            key={`upcoming-${variant}-${idx}`}
            aria-label="Upcoming fighter slot — Coming Soon"
            className="relative rounded-2xl border-2 border-dashed border-[#b6a389] bg-[#f7efe0]/80 p-2 sm:p-2.5 text-center flex flex-col items-center justify-between gap-1.5 min-h-[120px] sm:min-h-[130px] shadow-[inset_0_2px_6px_rgba(74,57,46,0.08)]"
          >
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-[#8a7760]"
            >
              ?
            </span>

            <div className="mt-1 w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-[#b6a389] opacity-80 shrink-0">
              <MysteryFighterSilhouette variant={variant} />
            </div>

            <div className="w-full min-w-0 pt-0.5">
              <div className="text-[11.5px] font-display font-bold text-[#7c6a56] leading-tight">
                Coming Soon
              </div>
              <div className="text-[9.5px] font-mono text-[#9a8872] truncate mt-0.5">
                Upcoming Skin
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
