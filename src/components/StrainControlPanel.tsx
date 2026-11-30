import React from 'react';
import { Scissors, Zap, ChevronsLeftRight, Wind, Hand, ZoomIn, Ruler } from 'lucide-react';
import { GameMode, PoopExpression, PoopQualityTier } from '../types/game';
import { QUALITY_TIERS } from '../utils/gameData';
import { WaterFlushIcon, CrownGoldIcon } from './GameIcons';

interface StrainControlPanelProps {
  gameMode: GameMode;
  lengthCm: number;
  weightGrams: number;
  waterRemainingCm: number;
  precisionTargetCm?: number;
  qualityScore: number;
  qualityTier: PoopQualityTier;
  tension?: number;
  isPushing: boolean;
  isFarting: boolean;
  isPlaying: boolean;
  isCheekSpread: boolean;
  awaitingFlush?: boolean;
  isFlushing?: boolean;
  isInspecting?: boolean;
  inspectZoom?: number;
  showRuler?: boolean;
  onCycleInspectZoom?: () => void;
  onToggleRuler?: () => void;
  judgeGrade?: string;
  judgeHeadline?: string;
  judgeSubtext?: string;
  judgeWon?: boolean;
  measuredScore?: number;
  isGoldenAscended?: boolean;
  expression: PoopExpression;
  smackCount?: number;
  smackBonusTotal?: number;
  smackDropRiskPct?: number;
  smackRewardPreview?: number;
  onPushStart: () => void;
  onPushEnd: () => void;
  onFartStart: () => void;
  onFartEnd: () => void;
  onSnip: () => void;
  onQuickSnipSpread: () => void;
  onSmackBum?: () => void;
  onFlush?: () => void;
  onToggleCheekSpread?: () => void;
}

export const StrainControlPanel: React.FC<StrainControlPanelProps> = ({
  gameMode,
  lengthCm,
  weightGrams,
  waterRemainingCm,
  precisionTargetCm = 26,
  qualityScore,
  qualityTier,
  tension = 0,
  isPushing,
  isFarting,
  isPlaying,
  isCheekSpread,
  awaitingFlush = false,
  isFlushing = false,
  isInspecting = false,
  inspectZoom = 1.35,
  showRuler = true,
  onCycleInspectZoom,
  onToggleRuler,
  judgeGrade = 'A',
  judgeHeadline = 'Specimen Ready',
  judgeSubtext = '',
  judgeWon = true,
  measuredScore,
  isGoldenAscended = false,
  smackCount = 0,
  smackBonusTotal = 0,
  smackDropRiskPct = 25,
  smackRewardPreview = 200,
  onPushStart,
  onPushEnd,
  onFartStart,
  onFartEnd,
  onSnip,
  onQuickSnipSpread,
  onSmackBum,
  onFlush
}) => {
  const canSmack = isPlaying && lengthCm >= 3;
  const tierInfo = QUALITY_TIERS[qualityTier];
  const diffFromTarget = lengthCm - precisionTargetCm;
  const absDiff = Math.abs(diffFromTarget);
  const clampedTension = Math.max(0, Math.min(100, tension));

  const bindHoldPointer = (onStart: () => void, onEnd: () => void, enabled: boolean) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!enabled) return;
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
      onStart();
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      onEnd();
    },
    onPointerCancel: () => onEnd(),
    onContextMenu: (e: React.MouseEvent<HTMLButtonElement>) => e.preventDefault()
  });

  return (
    <div className="plaque-panel rounded-2xl p-2.5 sm:p-3 space-y-2">
      {/* Compact 4-Metric Hairline Strip */}
      <div className="grid grid-cols-4 divide-x divide-[#cbb89e] text-center font-mono tabular-nums py-0.5">
        <div className="px-1">
          <div className="text-[10px] font-sans font-semibold text-[#5c4a40]">Length</div>
          <div className="text-sm sm:text-base font-bold text-[#2b211c]">
            {lengthCm.toFixed(1)}<span className="text-[10px] text-[#a84234] ml-0.5">cm</span>
          </div>
        </div>

        <div className="px-1">
          <div className="text-[10px] font-sans font-semibold text-[#5c4a40]">Mass</div>
          <div className="text-sm sm:text-base font-bold text-[#2b211c]">
            {Math.round(weightGrams)}<span className="text-[10px] text-[#2c6b3f] ml-0.5">g</span>
          </div>
        </div>

        <div className="px-1">
          <div className="text-[10px] font-sans font-semibold text-[#5c4a40]">Quality</div>
          <div className="text-sm sm:text-base font-bold text-[#2b211c]">
            {Math.round(qualityScore)}%<span className="text-[10px] text-[#9a5316] ml-0.5">{tierInfo.multiplier}x</span>
          </div>
        </div>

        {isInspecting && measuredScore !== undefined ? (
          <div className="px-1">
            <div className="text-[10px] font-sans font-semibold text-[#5c4a40]">Total Pts</div>
            <div className="text-sm sm:text-base font-bold text-[#a84234]">
              {measuredScore.toLocaleString()}
            </div>
          </div>
        ) : gameMode === 'PRECISION_SNIP' ? (
          <div className="px-1">
            <div className="text-[10px] font-sans font-semibold text-[#5c4a40]">
              Line {precisionTargetCm.toFixed(0)}cm
            </div>
            <div
              className={`text-sm sm:text-base font-bold ${
                absDiff <= 0.8
                  ? 'text-[#2c6b3f]'
                  : diffFromTarget > 0
                  ? 'text-[#b4362a]'
                  : 'text-[#1d5c7a]'
              }`}
            >
              {diffFromTarget >= 0 ? '+' : ''}
              {diffFromTarget.toFixed(1)}
            </div>
          </div>
        ) : (
          <div className="px-1">
            <div className="text-[10px] font-sans font-semibold text-[#5c4a40]">Water Gap</div>
            <div
              className={`text-sm sm:text-base font-bold ${
                waterRemainingCm <= 6 ? 'text-[#b4362a]' : 'text-[#1d5c7a]'
              }`}
            >
              {Math.max(0, waterRemainingCm).toFixed(1)}<span className="text-[10px] ml-0.5">cm</span>
            </div>
          </div>
        )}
      </div>

      {/* Tactile Arcade Deck OR Specimen Inspection + Flush Lever */}
      {awaitingFlush || isFlushing ? (
        <div className="space-y-2 animate-panel-pop">
          {isInspecting && !isFlushing && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#efe2cb] border-2 border-[#6e5849]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center font-display font-black text-xl shrink-0 animate-stamp-slam ${
                    isGoldenAscended
                      ? 'bg-[#f6e59d] border-[#594726] text-[#2b211c]'
                      : judgeWon
                      ? 'bg-[#b8dbd0] border-[#2d5744] text-[#173024]'
                      : 'bg-[#f3b3a8] border-[#6e2a23] text-[#3d1612]'
                  }`}
                >
                  {judgeGrade}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-display font-extrabold text-[#2b211c] truncate">
                    {isGoldenAscended && <CrownGoldIcon className="w-4 h-4 shrink-0" />}
                    <span className="truncate">{judgeHeadline}</span>
                  </div>
                  {judgeSubtext && (
                    <div className="text-[11px] font-mono text-[#5c4a40] truncate">
                      {judgeSubtext}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {onCycleInspectZoom && (
                  <button
                    type="button"
                    onClick={onCycleInspectZoom}
                    className="plaque-btn min-h-[38px] px-2.5 rounded-lg text-[11px] font-mono font-bold text-[#2b211c] inline-flex items-center gap-1 cursor-pointer"
                    title="Cycle camera zoom"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>{inspectZoom.toFixed(1)}x</span>
                  </button>
                )}
                {onToggleRuler && (
                  <button
                    type="button"
                    onClick={onToggleRuler}
                    className={`min-h-[38px] px-2.5 rounded-lg border-2 text-[11px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer ${
                      showRuler
                        ? 'bg-[#b8e0ed] border-[#315d6e] text-[#15313d]'
                        : 'bg-[#faf3e6] border-[#6e5849] text-[#5c4a40]'
                    }`}
                    title="Toggle caliper ruler"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Caliper</span>
                  </button>
                )}
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={isFlushing}
            onClick={onFlush}
            className={`w-full min-h-[54px] px-4 rounded-xl font-display font-extrabold tracking-tight text-[#142733] border-2 flex items-center justify-center gap-2 text-base sm:text-lg transition-all select-none cursor-pointer shadow-[0_3px_0_#2b556b] ${
              isFlushing
                ? 'bg-[#a4d2e3] border-[#2b556b] opacity-85'
                : 'bg-[#88cbe2] hover:bg-[#99d5e9] border-[#2b556b] active:translate-y-[1px]'
            }`}
          >
            <WaterFlushIcon className="w-5 h-5" />
            <span>{isFlushing ? 'Flushing...' : 'Flush Down Toilet'}</span>
            <span className="hidden sm:inline text-[11px] bg-white/45 border border-[#2b556b]/30 px-2 py-0.5 rounded font-mono">
              Enter
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Row 1: Primary Full-Width Thumb Pad — Tap & Hold to Push Poo */}
          <button
            type="button"
            disabled={!isPlaying}
            {...bindHoldPointer(onPushStart, onPushEnd, isPlaying)}
            className={`relative overflow-hidden w-full min-h-[62px] sm:min-h-[58px] px-4 rounded-xl font-display font-extrabold tracking-tight border-2 transition-transform cursor-pointer select-none touch-none flex items-center justify-between gap-3 ${
              !isPlaying
                ? 'bg-[#e5d9c5] border-[#a3907c] text-[#7a695c] cursor-not-allowed'
                : isPushing
                ? clampedTension >= 72
                  ? 'bg-[#e36c5e] border-[#452923] text-[#231714] scale-[0.99] shadow-[inset_0_2px_6px_rgba(84,26,20,0.28)]'
                  : 'bg-[#f5b487] border-[#452923] text-[#231714] scale-[0.99] shadow-[inset_0_2px_6px_rgba(120,62,28,0.22)]'
                : 'plaque-btn-coral text-[#231714]'
            }`}
          >
            {/* Bottom Strain Fill Gauge */}
            <span
              aria-hidden="true"
              className={`absolute left-0 bottom-0 h-1.5 transition-all duration-75 ${
                clampedTension >= 72 ? 'bg-[#8f261e]' : isPushing ? 'bg-[#452923]/65' : 'bg-[#452923]/35'
              }`}
              style={{ width: `${clampedTension}%` }}
            />

            <span className="flex items-center gap-2 text-base sm:text-lg whitespace-nowrap">
              <Zap className={`w-5 h-5 ${isPushing ? 'fill-current' : ''}`} />
              <span>
                {isPushing
                  ? clampedTension >= 75
                    ? 'Straining — Release!'
                    : 'Pushing Poo...'
                  : 'Hold to Push Poo'}
              </span>
            </span>

            <span className="text-[11px] font-mono font-bold opacity-90 whitespace-nowrap">
              {isPushing ? `${Math.round(clampedTension)}% strain` : 'Hold · Space'}
            </span>
          </button>

          {/* Row 2: 4 Supporting Tactile Controls */}
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {/* FART (Hold to vent & cool) — Dusty Mint */}
            <button
              type="button"
              disabled={!isPlaying || lengthCm < 1}
              {...bindHoldPointer(onFartStart, onFartEnd, isPlaying && lengthCm >= 1)}
              className={`min-h-[52px] flex flex-col items-center justify-center px-1.5 rounded-xl font-display font-extrabold tracking-tight border-2 active:scale-[0.97] transition-all cursor-pointer select-none touch-none ${
                !isPlaying || lengthCm < 1
                  ? 'bg-[#e5d9c5] border-[#a3907c] text-[#7a695c] cursor-not-allowed'
                  : isFarting
                  ? 'bg-[#94d4be] border-[#254d3f] text-[#142e25] shadow-inner'
                  : 'bg-[#cde6dd] hover:bg-[#bee0d4] border-[#3d6658] text-[#1a382e] shadow-[0_2px_0_#3d6658]'
              }`}
            >
              <div className="flex items-center gap-1 text-xs sm:text-sm whitespace-nowrap">
                <Wind className="w-3.5 h-3.5" />
                <span>{isFarting ? 'Venting' : 'Fart'}</span>
              </div>
              <span className="text-[10px] font-mono font-bold opacity-85 whitespace-nowrap">Hold · F</span>
            </button>

            {/* SMACK — Soft Peach */}
            <button
              type="button"
              disabled={!canSmack}
              onClick={onSmackBum}
              title="Risk-reward cheek slap"
              className={`min-h-[52px] flex flex-col items-center justify-center px-1.5 rounded-xl font-display font-extrabold tracking-tight border-2 active:scale-[0.97] transition-all cursor-pointer select-none touch-manipulation ${
                !canSmack
                  ? 'bg-[#e5d9c5] border-[#a3907c] text-[#7a695c] cursor-not-allowed'
                  : 'bg-[#f6c5af] hover:bg-[#f9d1bf] border-[#663b2d] text-[#2b1812] shadow-[0_2px_0_#663b2d]'
              }`}
            >
              <div className="flex items-center gap-1 text-xs sm:text-sm whitespace-nowrap">
                <Hand className="w-3.5 h-3.5" />
                <span>Smack</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-[#4a261c] tabular-nums whitespace-nowrap">
                {canSmack
                  ? `+${smackRewardPreview}·${smackDropRiskPct}%`
                  : smackCount > 0
                  ? `+${smackBonusTotal}`
                  : '3cm+'}
              </span>
            </button>

            {/* SPREAD SNIP — Pale Butter Yellow */}
            <button
              type="button"
              disabled={!isPlaying || lengthCm < 2}
              onClick={onQuickSnipSpread}
              className={`min-h-[52px] flex flex-col items-center justify-center px-1.5 rounded-xl font-display font-extrabold tracking-tight border-2 active:scale-[0.97] transition-all cursor-pointer select-none touch-manipulation ${
                !isPlaying || lengthCm < 2
                  ? 'bg-[#e5d9c5] border-[#a3907c] text-[#7a695c] cursor-not-allowed'
                  : isCheekSpread
                  ? 'bg-[#edd26b] border-[#594726] text-[#2b211c]'
                  : 'bg-[#f6e59d] hover:bg-[#f9ecae] border-[#594726] text-[#2b211c] shadow-[0_2px_0_#594726]'
              }`}
            >
              <div className="flex items-center gap-1 text-xs sm:text-sm whitespace-nowrap">
                <ChevronsLeftRight className="w-3.5 h-3.5" />
                <span>Spread</span>
              </div>
              <span className="text-[10px] font-mono font-bold opacity-85 hidden sm:inline">Shift</span>
              <span className="text-[10px] font-mono font-bold opacity-85 sm:hidden">Quick</span>
            </button>

            {/* CLEAN SNIP — Soft Coral Accent */}
            <button
              type="button"
              disabled={!isPlaying || lengthCm < 2}
              onClick={onSnip}
              className={`min-h-[52px] flex flex-col items-center justify-center px-1.5 rounded-xl font-display font-extrabold tracking-tight border-2 active:scale-[0.97] transition-all cursor-pointer select-none touch-manipulation ${
                !isPlaying || lengthCm < 2
                  ? 'bg-[#e5d9c5] border-[#a3907c] text-[#7a695c] cursor-not-allowed'
                  : 'bg-[#f09285] hover:bg-[#f5a195] border-[#452923] text-[#231714] shadow-[0_2px_0_#452923]'
              }`}
            >
              <div className="flex items-center gap-1 text-xs sm:text-sm whitespace-nowrap">
                <Scissors className="w-3.5 h-3.5 rotate-90" />
                <span>Snip</span>
              </div>
              <span className="text-[10px] font-mono font-bold opacity-85 hidden sm:inline">Enter</span>
              <span className="text-[10px] font-mono font-bold opacity-85 sm:hidden">Cut</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
