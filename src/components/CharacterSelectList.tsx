import React, { useEffect, useState } from 'react';
import { Check, Pause, Play } from 'lucide-react';
import { ComposedMealProfile, PlayerSkinId } from '../types/game';
import { PLAYER_SKINS, getPlayerSkin } from '../utils/gameData';
import { BumSkinPreviewIcon, CharacterPortraitCircle } from './GameIcons';
import {
  CharacterRearSprite,
  EMERGENCE_FRAME_META,
  EmergenceFrame,
  getRearVariantLabel
} from './CharacterRearSprite';

interface CharacterSelectListProps {
  playerSkinId: PlayerSkinId;
  onSelectPlayerSkin: (skinId: PlayerSkinId) => void;
  mealProfile?: ComposedMealProfile;
}

type ShowcaseViewMode = 'rear' | 'closeup' | 'sequence';

const CYCLE_FRAMES: Array<Exclude<EmergenceFrame, 'none'>> = ['tip', 'mid', 'full', 'afterglow'];

export const CharacterSelectList: React.FC<CharacterSelectListProps> = ({
  playerSkinId,
  onSelectPlayerSkin,
  mealProfile
}) => {
  const [rearPose, setRearPose] = useState<'spread' | 'natural'>('spread');
  const [viewMode, setViewMode] = useState<ShowcaseViewMode>('rear');
  const [emergenceFrame, setEmergenceFrame] = useState<EmergenceFrame>('mid');
  const [isPlayingLoop, setIsPlayingLoop] = useState<boolean>(false);

  const activeSkin = getPlayerSkin(playerSkinId);

  useEffect(() => {
    if (!isPlayingLoop) return;
    const timer = window.setInterval(() => {
      setEmergenceFrame((prev) => {
        const idx = CYCLE_FRAMES.indexOf(prev === 'none' ? 'afterglow' : prev);
        return CYCLE_FRAMES[(idx + 1) % CYCLE_FRAMES.length];
      });
    }, 850);
    return () => window.clearInterval(timer);
  }, [isPlayingLoop]);

  return (
    <div
      role="radiogroup"
      aria-label="Character select"
      className="tile-grime-surface relative rounded-3xl border-2 border-[#5c7369] p-3 sm:p-4 shadow-[inset_0_3px_12px_rgba(43,33,28,0.12)] overflow-hidden"
    >
      {/* Faint dusty mint grime vignette overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(88, 72, 54, 0.14) 100%), radial-gradient(circle at 86% 18%, rgba(154, 122, 86, 0.12) 0%, transparent 28%)'
        }}
      />

      <div className="relative z-10 flex flex-col gap-3">
        {/* Centered Soft-Cream Asset Showcase (Rear View, Macro Close-Up, or 4-Frame Sequence Strip) */}
        <div className="venue-cream-card rounded-2xl border-2 border-[#7a6456]/80 p-3 sm:p-3.5 space-y-2.5">
          {/* Header & View Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-mono font-bold text-[#8a5d48]">
                {getRearVariantLabel(activeSkin.id)}
              </div>
              <div className="text-sm font-display font-bold text-[#2b211c] truncate">
                {activeSkin.name} · {activeSkin.skinDifference}
              </div>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#efe4d0] border border-[#bfa98e]">
              {(
                [
                  { id: 'rear', label: 'Behind' },
                  { id: 'closeup', label: 'Close-Up' },
                  { id: 'sequence', label: '4-Frame' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-display font-bold transition-colors cursor-pointer ${
                    viewMode === tab.id
                      ? 'bg-[#e97767] text-[#231714] border border-[#5a322a] shadow-xs'
                      : 'text-[#5c4a40] hover:text-[#2b211c]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {viewMode === 'sequence' ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {EMERGENCE_FRAME_META.map((frameMeta) => {
                const isActive = emergenceFrame === frameMeta.id;
                return (
                  <button
                    key={frameMeta.id}
                    type="button"
                    onClick={() => {
                      setIsPlayingLoop(false);
                      setEmergenceFrame(frameMeta.id);
                    }}
                    className={`rounded-xl border-2 p-2 text-center transition-all cursor-pointer bg-[#faf3e6] ${
                      isActive
                        ? 'border-[#d96152] ring-2 ring-[#e97767]/35 shadow-sm'
                        : 'border-[#d6c4ac] hover:border-[#d96152]'
                    }`}
                  >
                    <div className="tile-grime-surface rounded-lg border border-[#b8c9bf] py-1 flex items-center justify-center overflow-hidden">
                      <CharacterRearSprite
                        skinId={activeSkin.id}
                        pose="spread"
                        viewMode="rear"
                        emergenceFrame={frameMeta.id}
                        mealProfile={mealProfile}
                        className="w-28 h-20"
                      />
                    </div>
                    <div className="mt-1.5 text-[11px] font-display font-bold text-[#2b211c]">
                      {frameMeta.shortLabel}
                    </div>
                    <div className="text-[10px] font-mono text-[#6c5548] leading-tight">
                      {frameMeta.title}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="tile-grime-surface relative flex items-center justify-center rounded-2xl border-2 border-[#7b9488] px-3 py-1.5 shadow-[inset_0_2px_8px_rgba(43,33,28,0.14)] shrink-0 overflow-hidden">
                <CharacterRearSprite
                  skinId={activeSkin.id}
                  pose={rearPose}
                  viewMode={viewMode}
                  emergenceFrame={emergenceFrame}
                  mealProfile={mealProfile}
                  className="w-44 h-32 sm:w-48 sm:h-34"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-2 w-full">
                {/* Frame Scrubber + Play Loop */}
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setIsPlayingLoop((p) => !p)}
                    aria-label={isPlayingLoop ? 'Pause emergence loop' : 'Play emergence loop'}
                    className="min-h-[30px] px-2.5 rounded-lg text-[11px] font-display font-bold bg-[#deefe9] border border-[#5c7369] text-[#1f3b2c] inline-flex items-center gap-1 cursor-pointer"
                  >
                    {isPlayingLoop ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{isPlayingLoop ? 'Pause' : 'Play'}</span>
                  </button>

                  {(
                    [
                      { id: 'none', label: 'Rest' },
                      { id: 'tip', label: '1.Tip' },
                      { id: 'mid', label: '2.Mid' },
                      { id: 'full', label: '3.Full' },
                      { id: 'afterglow', label: '4.Glow' }
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setIsPlayingLoop(false);
                        setEmergenceFrame(f.id);
                      }}
                      className={`min-h-[30px] px-2 rounded-lg text-[10.5px] font-mono font-bold transition-colors cursor-pointer ${
                        emergenceFrame === f.id
                          ? 'bg-[#e97767] text-[#231714] border border-[#5a322a]'
                          : 'bg-[#f4ead7] text-[#5c4a40] border border-[#d6c4ac] hover:text-[#2b211c]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Spread Hands vs Natural Pose (Rear View) */}
                {viewMode === 'rear' && (
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#efe4d0] border border-[#bfa98e]">
                    <button
                      type="button"
                      onClick={() => setRearPose('spread')}
                      className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-display font-bold transition-colors cursor-pointer ${
                        rearPose === 'spread'
                          ? 'bg-[#e97767] text-[#231714] border border-[#5a322a] shadow-xs'
                          : 'text-[#5c4a40] hover:text-[#2b211c]'
                      }`}
                    >
                      Spread Hands
                    </button>
                    <button
                      type="button"
                      onClick={() => setRearPose('natural')}
                      className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-display font-bold transition-colors cursor-pointer ${
                        rearPose === 'natural'
                          ? 'bg-[#e97767] text-[#231714] border border-[#5a322a] shadow-xs'
                          : 'text-[#5c4a40] hover:text-[#2b211c]'
                      }`}
                    >
                      Natural Pose
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Vertical List of Character Select Cards */}
        {PLAYER_SKINS.map((skin) => {
          const isSelected = playerSkinId === skin.id;

          return (
            <button
              key={skin.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectPlayerSkin(skin.id)}
              className={`venue-cream-card w-full rounded-2xl border-2 p-3.5 sm:p-4 text-left transition-all cursor-pointer active:scale-[0.99] flex flex-col gap-2.5 ${
                isSelected
                  ? 'border-[#d96152] ring-4 ring-[#e97767]/30 shadow-[0_10px_22px_rgba(233,119,103,0.28),0_3px_0_#a84234]'
                  : 'border-[#7a6456]/80 hover:border-[#d96152]'
              }`}
            >
              {/* Top Row: Circular Soft-Lit Portrait + Name / Age-Gender + Bio + Checkmark */}
              <div className="flex items-start gap-3.5">
                <CharacterPortraitCircle
                  skinId={skin.id}
                  className="w-16 h-16 sm:w-[72px] sm:h-[72px] mt-0.5"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-display font-bold text-[#2b211c] leading-tight">
                        {skin.name}
                      </h3>
                      <div className="text-xs font-mono font-semibold text-[#6c5548] mt-0.5">
                        {skin.demographic}
                      </div>
                    </div>

                    {isSelected ? (
                      <span
                        aria-label="Selected"
                        className="w-7 h-7 rounded-full bg-[#e97767] border-2 border-[#452923] text-[#231714] flex items-center justify-center shrink-0 shadow-xs"
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="w-6 h-6 rounded-full border-2 border-[#c2b09a] bg-[#fffaf0]/80 shrink-0 mt-0.5"
                      />
                    )}
                  </div>

                  <p className="text-xs sm:text-[13px] text-[#4a3a31] leading-relaxed mt-1.5">
                    {skin.bio}
                  </p>
                </div>
              </div>

              {/* Bottom of Card: Skin Trait Tag with Small Cheek Icon */}
              <div className="pt-2 border-t border-[#ded0b9] flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-xl border text-[11px] font-mono font-bold ${
                    isSelected
                      ? 'bg-[#fde4d8] border-[#d96152]/75 text-[#8a3123]'
                      : 'bg-[#f6ebda] border-[#cbb8a0] text-[#6d462f]'
                  }`}
                >
                  <BumSkinPreviewIcon skinId={skin.id} className="w-8 h-5.5 shrink-0" />
                  <span>{skin.skinDifference}</span>
                </span>

                {isSelected && (
                  <span className="text-[11px] font-display font-bold text-[#b84637] shrink-0 pr-0.5">
                    Active
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
