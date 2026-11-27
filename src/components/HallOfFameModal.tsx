import React, { useState } from 'react';
import { X, Trophy, Trash2 } from 'lucide-react';
import { SnipRecord } from '../types/game';
import { QUALITY_ACHIEVEMENTS } from '../utils/gameData';
import { QualityTierIcon, AchievementIcon, CrownGoldIcon, MealIcon } from './GameIcons';

interface HallOfFameModalProps {
  isOpen: boolean;
  onClose: () => void;
  bestRecords: SnipRecord[];
  tournamentsWon: number;
  unlockedAchievementIds?: string[];
  onClearRecords: () => void;
}

export const HallOfFameModal: React.FC<HallOfFameModalProps> = ({
  isOpen,
  onClose,
  bestRecords,
  tournamentsWon,
  unlockedAchievementIds = [],
  onClearRecords
}) => {
  const [activeTab, setActiveTab] = useState<'records' | 'achievements'>('records');
  const [confirmingClear, setConfirmingClear] = useState<boolean>(false);

  if (!isOpen) return null;

  const longestLog = bestRecords.length
    ? Math.max(...bestRecords.map((r) => r.lengthCm))
    : 0;
  const heaviestLog = bestRecords.length
    ? Math.max(...bestRecords.map((r) => r.weightGrams))
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#1e1a17] rounded-2xl max-w-lg w-full p-4 sm:p-5 shadow-2xl border-2 border-[#3a3129] text-[#f3ede2] space-y-3 my-auto">
        <div className="flex items-center justify-between pb-2 border-b border-[#332b24]">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-display font-extrabold">Records</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close records"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#a89f91] hover:text-[#f3ede2] rounded-lg hover:bg-[#2a231d] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#332b24] text-center font-mono tabular-nums py-1">
          <div>
            <span className="text-[10px] font-sans text-[#a89f91] block">Longest</span>
            <span className="text-base font-bold text-amber-400">{longestLog.toFixed(1)} cm</span>
          </div>
          <div>
            <span className="text-[10px] font-sans text-[#a89f91] block">Heaviest</span>
            <span className="text-base font-bold text-lime-400">{Math.round(heaviestLog)} g</span>
          </div>
          <div>
            <span className="text-[10px] font-sans text-[#a89f91] block">Titles</span>
            <span className="text-base font-bold text-[#f3ede2]">{tournamentsWon}</span>
          </div>
        </div>

        <div className="flex border-b border-[#332b24] gap-4 text-xs font-mono font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('records')}
            className={`pb-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'records'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-[#a89f91] hover:text-[#f3ede2]'
            }`}
          >
            Runs ({bestRecords.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('achievements')}
            className={`pb-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'achievements'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-[#a89f91] hover:text-[#f3ede2]'
            }`}
          >
            Badges ({unlockedAchievementIds.length}/{QUALITY_ACHIEVEMENTS.length})
          </button>
        </div>

        {activeTab === 'records' && (
          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            {bestRecords.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#a89f91]">
                No runs logged yet.
              </div>
            ) : (
              bestRecords.slice(0, 10).map((rec, i) => {
                return (
                  <div
                    key={i}
                    className="flex items-center justify-between px-3 py-2 bg-[#161310] border border-[#332b24] rounded-xl text-xs font-mono tabular-nums"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[#8c8275]">#{i + 1}</span>
                      {(rec.mealMainId || rec.dietId) && (
                        <MealIcon
                          mealId={rec.mealMainId || rec.dietId || 'oat_brioche'}
                          className="w-4 h-4 shrink-0"
                        />
                      )}
                      <span className="font-bold text-[#f3ede2]">{rec.lengthCm.toFixed(1)} cm</span>
                      <span className="text-[#a89f91]">{Math.round(rec.weightGrams)}g</span>
                      <QualityTierIcon tier={rec.qualityTier || 'smooth'} className="w-4 h-4 shrink-0" />
                      {rec.goldenAscended && (
                        <CrownGoldIcon className="w-4 h-4 shrink-0" />
                      )}
                    </div>
                    <div className="font-bold text-amber-400 shrink-0">{rec.totalPoints} pts</div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            {QUALITY_ACHIEVEMENTS.map((ach) => {
              const isUnlocked = unlockedAchievementIds.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`px-3 py-2 rounded-xl border flex items-center gap-2.5 text-xs ${
                    isUnlocked
                      ? 'bg-[#22291c] border-lime-700/60'
                      : 'bg-[#161310] border-[#332b24] opacity-50'
                  }`}
                >
                  <AchievementIcon id={ach.id} className="w-6 h-6 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[#f3ede2]">{ach.name}</div>
                    <div className="text-[11px] text-[#a89f91]">{ach.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="pt-2 border-t border-[#332b24] flex items-center justify-between gap-2">
          {bestRecords.length > 0 && !confirmingClear && (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer min-h-[38px] px-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
          {bestRecords.length > 0 && confirmingClear && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearRecords();
                  setConfirmingClear(false);
                }}
                className="min-h-[36px] px-3 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="min-h-[36px] px-2.5 rounded-lg bg-[#2a231d] border border-[#4a3f35] text-[#cfc5b7] text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setConfirmingClear(false);
              onClose();
            }}
            className="ml-auto min-h-[40px] px-5 rounded-xl font-bold bg-[#2a231d] hover:bg-[#352c24] border border-[#4a3f35] text-[#f3ede2] text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
