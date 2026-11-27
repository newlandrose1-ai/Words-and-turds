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
    <div className="bg-[#1e1a17] rounded-2xl p-2.5 sm:p-3 border-2 border-[#3a3129] shadow-lg space-y-2">
      {/* Compact 4-Metric Hairline Strip */}
      <div className="grid grid-cols-4 divide-x divide-[#332b24] text-center font-mono tabular-nums py-0.5">
        <div className="px-1">
          <div className="text-[10px] font-sans text-[#a89f91]">Length</div>
          <div className="text-sm sm:text-base font-bold text-[#f3ede2]">
            {lengthCm.toFixed(1)}<span className="text-[10px] text-amber-400 ml-0.5">cm</span>
          </div>
        </div>

        <div className="px-1">
          <div className="text-[10px] font-sans text-[#a89f91]">Mass</div>
          <div className="text-sm sm:text-base font-bold text-[#f3ede2]">
            {Math.round(weightGrams)}<span className="text-[10px] text-lime-400 ml-0.5">g</span>
          </div>
        </div>

        <div className="px-1">
          <div className="text-[10px] font-sans text-[#a89f91]">Quality</div>
          <div className="text-sm sm:text-base font-bold text-[#f3ede2]">
            {Math.round(qualityScore)}%<span className="text-[10px] text-amber-400 ml-0.5">{tierInfo.multiplier}x</span>
          </div>
        </div>

        {isInspecting && measuredScore !== undefined ? (
          <div className="px-1">
            <div className="text-[10px] font-sans text-[#a89f91]">Total Pts</div>
            <div className="text-sm sm:text-base font-bold text-amber-400">
              {measuredScore.toLocaleString()}
            </div>
          </div>
        ) : gameMode === 'PRECISION_SNIP' ? (
          <div className="px-1">
            <div className="text-[10px] font-sans text-[#a89f91]">
              Line {precisionTargetCm.toFixed(0)}cm
            </div>
            <div
              className={`text-sm sm:text-base font-bold ${
                absDiff <= 0.8
                  ? 'text-lime-400'
                  : diffFromTarget > 0
                  ? 'text-rose-400'
                  : 'text-sky-400'
              }`}
            >
              {diffFromTarget >= 0 ? '+' : ''}
              {diffFromTarget.toFixed(1)}
            </div>
          </div>
        ) : (
          <div className="px-1">
            <div className="text-[10px] font-sans text-[#a89f91]">Water Gap</div>
            <div
              className={`text-sm sm:text-base font-bold ${
                waterRemainingCm <= 6 ? 'text-rose-400' : 'text-sky-300'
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
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#161310] border border-[#3a3129]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center font-display font-black text-xl shrink-0 animate-stamp-slam ${
                    isGoldenAscended
                      ? 'bg-amber-400 border-amber-200 text-stone-950'
                      : judgeWon
                      ? 'bg-lime-600 border-lime-400 text-stone-950'
                      : 'bg-rose-900/90 border-rose-500 text-rose-100'
                  }`}
                >
                  {judgeGrade}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-display font-extrabold text-[#f3ede2] truncate">
                    {isGoldenAscended && <CrownGoldIcon className="w-4 h-4 shrink-0" />}
                    <span className="truncate">{judgeHeadline}</span>
                  </div>
                  {judgeSubtext && (
                    <div className="text-[11px] font-mono text-[#a89f91] truncate">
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
                    className="min-h-[38px] px-2.5 rounded-lg bg-[#241f1b] hover:bg-[#302923] border border-[#4a3f35] text-[11px] font-mono font-bold text-amber-300 inline-flex items-center gap-1 cursor-pointer"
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
                    className={`min-h-[38px] px-2.5 rounded-lg border text-[11px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer ${
                      showRuler
                        ? 'bg-sky-900/60 border-sky-500 text-sky-200'
                        : 'bg-[#241f1b] border-[#4a3f35] text-[#a89f91]'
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
            className={`w-full min-h-[54px] px-4 rounded-xl font-display font-extrabold tracking-tight text-white border-2 flex items-center justify-center gap-2 text-base sm:text-lg transition-all select-none cursor-pointer ${
              isFlushing
                ? 'bg-sky-900 border-sky-700 opacity-85'
                : 'bg-sky-700 hover:bg-sky-600 border-sky-400 active:scale-[0.99]'
            }`}
          >
            <WaterFlushIcon className="w-5 h-5" />
            <span>{isFlushing ? 'Flushing...' : 'Flush Down Toilet'}</span>
            <span className="hidden sm:inline text-[11px] bg-black/30 px-2 py-0.5 rounded font-mono">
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
                ? 'bg-[#2a231d] border-[#3a3129] text-stone-600 cursor-not-allowed'
                : isPushing
                ? clampedTension >= 72
                  ? 'bg-rose-700 border-rose-300 text-white scale-[0.99]'
                  : 'bg-amber-500 border-amber-200 text-stone-950 scale-[0.99]'
                : 'bg-amber-700 hover:bg-amber-600 border-amber-400/90 text-[#fff8eb]'
            }`}
          >
            {/* Bottom Strain Fill Gauge */}
            <span
              aria-hidden="true"
              className={`absolute left-0 bottom-0 h-1 transition-all duration-75 ${
                clampedTension >= 72 ? 'bg-rose-300' : isPushing ? 'bg-stone-950/50' : 'bg-amber-300/75'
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

            <span className="text-[11px] font-mono opacity-85 whitespace-nowrap">
              {isPushing ? `${Math.round(clampedTension)}% strain` : 'Hold · Space'}
            </span>
          </button>

          {/* Row 2: 4 Supporting Tactile Controls */}
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {/* FART (Hold to vent & cool) */}
            <button
              type="button"
              disabled={!isPlaying || lengthCm < 1}
              {...bindHoldPointer(onFartStart, onFartEnd, isPlaying && lengthCm >= 1)}
              className={`min-h-[50px] flex flex-col items-center justify-center px-1.5 rounded-xl font-display font-extrabold tracking-tight border-2 active:scale-[0.97] transition-all cursor-pointer select-none touch-none ${
                !isPlaying || lengthCm < 1
                  ? 'bg-[#2a231d] border-[#3a3129] text-stone-600 cursor-not-allowed'
                  : isFarting
                  ? 'bg-lime-500 border-lime-200 text-stone-950'
                  : 'bg-[#3f4d28] hover:bg-[#4c5d30] border-[#657b42] text-lime-100'
              }`}
            >
              <div className="flex items-center gap-1 text-xs sm:text-sm whitespace-nowrap">
                <Wind className="w-3.5 h-3.5" />
                <span>{isFarting ? 'Venting' : 'Fart'}</span>
              </div>
              <span className="text-[10px] font-mono opacity-80 whitespace-nowrap">Hold · F</span>
            </button>

            {/* SMACK */}
            <button
              type="button"
              disabled={!canSmack}
              onClick={onSmackBum}
              title="Risk-reward cheek slap"
              className={`min-h-[50px] flex flex-col items-center justify-center px-1.5 rounded-xl font-display font-extrabold tracking-tight border-2 active:scale-[0.97] transition-all cursor-pointer select-none touch-manipulation ${
                !canSmack
                  ? 'bg-[#2a231d] border-[#3a3129] text-stone-600 cursor-not-allowed'
                  : 'bg-[#7c2d3b] hover:bg-[#933546] border-rose-400/70 text-rose-50'
              }`}
            >
              <div className="flex items-center gap-1 text-xs sm:text-sm whitespace-nowrap">
                <Hand className="w-3.5 h-3.5" />
                <span>Smack</span>
              </div>
              <span className="text-[10px] font-mono text-rose-200 tabular-nums whitespace-nowrap">
                {canSmack
                  ? `+${smackRewardPreview}·${smackDropRiskPct}%`
                  : smackCount > 0
                  ? `+${smackBonusTotal}`
                  : '3cm+'}
              </span>
            </button>

            {/* SPREAD SNIP */}
            <button
              type="button"
              disabled={!isPlaying || lengthCm < 2}
              onClick={onQuickSnipSpread}
              className={`min-h-[50px] flex flex-col items-center justify-center px-1.5 rounded-xl font-display font-extrabold tracking-tight border-2 active:scale-[0.97] transition-all cursor-pointer select-none touch-manipulation ${
                !isPlaying || lengthCm < 2
                  ? 'bg-[#2a231d] border-[#3a3129] text-stone-600 cursor-not-allowed'
                  : isCheekSpread
                  ? 'bg-orange-500 border-orange-300 text-stone-950'
                  : 'bg-[#9a4618] hover:bg-[#b2521d] border-orange-400/70 text-orange-50'
              }`}
            >
              <div className="flex items-center gap-1 text-xs sm:text-sm whitespace-nowrap">
                <ChevronsLeftRight className="w-3.5 h-3.5" />
                <span>Spread</span>
              </div>
              <span className="text-[10px] font-mono opacity-80 hidden sm:inline">Shift</span>
              <span className="text-[10px] font-mono opacity-80 sm:hidden">Quick</span>
            </button>

            {/* CLEAN SNIP */}
            <button
              type="button"
              disabled={!isPlaying || lengthCm < 2}
              onClick={onSnip}
              className={`min-h-[50px] flex flex-col items-center justify-center px-1.5 rounded-xl font-display font-extrabold tracking-tight border-2 active:scale-[0.97] transition-all cursor-pointer select-none touch-manipulation ${
                !isPlaying || lengthCm < 2
                  ? 'bg-[#2a231d] border-[#3a3129] text-stone-600 cursor-not-allowed'
                  : 'bg-[#991b1b] hover:bg-[#b91c1c] border-red-400/80 text-red-50'
              }`}
            >
              <div className="flex items-center gap-1 text-xs sm:text-sm whitespace-nowrap">
                <Scissors className="w-3.5 h-3.5 rotate-90" />
                <span>Snip</span>
              </div>
              <span className="text-[10px] font-mono opacity-80 hidden sm:inline">Enter</span>
              <span className="text-[10px] font-mono opacity-80 sm:hidden">Cut</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
