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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-[#2b211c]/55 backdrop-blur-xs">
      <div className="plaque-panel rounded-3xl max-w-md w-full p-5 sm:p-6 space-y-4 my-auto text-[#2b211c]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono font-extrabold text-[#b4473a] inline-flex items-center gap-1">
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
            <h2 className="text-3xl font-display font-bold text-[#2b211c]">
              {playerRecord?.totalPoints?.toLocaleString() || 0} pts
            </h2>
          </div>

          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center font-display font-bold text-2xl border-2 shadow-sm ${
              isGoldenAscended
                ? 'bg-[#f6e59d] border-[#594726] text-[#2b211c]'
                : precisionPassed
                ? 'bg-[#b8dbd0] border-[#3d564c] text-[#2b211c]'
                : 'bg-[#f6c5af] border-[#57342c] text-[#2b211c]'
            }`}
          >
            {grade}
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#cbb8a0] border-y-2 border-[#cbb8a0] py-2.5 text-center font-mono tabular-nums text-xs">
          <div>
            <span className="text-[11px] font-sans font-bold text-[#6c594d] block">Target</span>
            <span className="text-sm font-extrabold text-[#2b211c]">{precisionTarget.toFixed(1)} cm</span>
          </div>
          <div>
            <span className="text-[11px] font-sans font-bold text-[#6c594d] block">Yours</span>
            <span className="text-sm font-extrabold text-[#2b211c]">{(playerRecord?.lengthCm || 0).toFixed(1)} cm</span>
          </div>
          <div>
            <span className="text-[11px] font-sans font-bold text-[#6c594d] block">Delta</span>
            <span
              className={`text-sm font-extrabold ${
                precisionPassed ? 'text-[#2c6b3f]' : 'text-[#b4362a]'
              }`}
            >
              ±{precisionError.toFixed(2)} cm
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            className="plaque-btn-coral flex-1 min-h-[48px] px-4 rounded-xl font-display font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer text-base"
          >
            <span>Next Target</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="plaque-btn min-h-[48px] px-4 rounded-xl font-bold text-xs transition-all cursor-pointer"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
