import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight } from 'lucide-react';
import { SnipRecord } from '../types/game';
import { sounds } from '../utils/audio';
import { CrownGoldIcon } from './GameIcons';

interface ScoreRevealCardModalProps {
  playerRecord: SnipRecord | null;
  onRetry: () => void;
  onMainMenu: () => void;
}

export const ScoreRevealCardModal: React.FC<ScoreRevealCardModalProps> = ({
  playerRecord,
  onRetry,
  onMainMenu
}) => {
  const precisionTarget = playerRecord?.precisionTargetCm ?? 26;
  const precisionError =
    playerRecord?.precisionErrorCm ?? Math.abs((playerRecord?.lengthCm || 0) - precisionTarget);
  const precisionPassed = Boolean(playerRecord?.precisionPassed) && !playerRecord?.snapped;
  const isGoldenAscended = Boolean(playerRecord?.goldenAscended);

  let grade = 'C';
  if (playerRecord?.snapped) grade = 'F';
  else if (isGoldenAscended || precisionError <= 0.3) grade = 'S+';
  else if (precisionError <= 0.8) grade = 'A+';
  else if (precisionError <= 1.8) grade = 'A';
  else if (precisionPassed) grade = 'B';

  useEffect(() => {
    if (isGoldenAscended) {
      sounds.playTranscendentChoir();
    } else if (precisionPassed) {
      sounds.playFanfare();
    }
    if (precisionPassed || isGoldenAscended) {
      try {
        confetti({
          particleCount: isGoldenAscended ? 110 : 70,
          spread: 75,
          origin: { y: 0.6 }
        });
      } catch {
        // ignore
      }
    }
  }, [precisionPassed, isGoldenAscended]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#1e1a17] rounded-2xl max-w-md w-full p-4 sm:p-5 shadow-2xl border-2 border-[#3a3129] space-y-4 my-auto text-[#f3ede2]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-amber-400 font-bold inline-flex items-center gap-1">
              {playerRecord?.snapped ? (
                'Snapped'
              ) : isGoldenAscended ? (
                <>
                  <CrownGoldIcon className="w-3.5 h-3.5" />
                  <span>24K Gold Top 10%</span>
                </>
              ) : precisionPassed ? (
                'Target Cleared'
              ) : (
                'Missed'
              )}
            </div>
            <h2 className="text-2xl font-display font-black">
              {playerRecord?.totalPoints?.toLocaleString() || 0} pts
            </h2>
          </div>

          <div
            className={`w-14 h-14 rounded-xl flex items-center justify-center font-display font-black text-2xl border-2 ${
              isGoldenAscended
                ? 'bg-amber-400 border-amber-200 text-stone-950'
                : precisionPassed
                ? 'bg-lime-600 border-lime-400 text-stone-950'
                : 'bg-[#2a231d] border-[#4a3f35] text-[#f3ede2]'
            }`}
          >
            {grade}
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#332b24] border-y border-[#332b24] py-2.5 text-center font-mono tabular-nums text-xs">
          <div>
            <span className="text-[10px] font-sans text-[#a89f91] block">Target</span>
            <span className="text-sm font-bold">{precisionTarget.toFixed(1)} cm</span>
          </div>
          <div>
            <span className="text-[10px] font-sans text-[#a89f91] block">Yours</span>
            <span className="text-sm font-bold">{(playerRecord?.lengthCm || 0).toFixed(1)} cm</span>
          </div>
          <div>
            <span className="text-[10px] font-sans text-[#a89f91] block">Delta</span>
            <span
              className={`text-sm font-bold ${
                precisionPassed ? 'text-lime-400' : 'text-rose-400'
              }`}
            >
              ±{precisionError.toFixed(2)} cm
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="flex-1 min-h-[46px] px-4 rounded-xl font-display font-extrabold bg-amber-500 hover:bg-amber-400 text-stone-950 flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-sm"
          >
            <span>Next Target</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="min-h-[46px] px-4 rounded-xl font-semibold bg-[#2a231d] hover:bg-[#352c24] border border-[#4a3f35] text-[#f3ede2] text-xs transition-colors cursor-pointer"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
