import React, { useState } from 'react';
import { X, Trophy, Trash2 } from 'lucide-react';
import { PlayerSkin, SnipRecord } from '../types/game';
import { QUALITY_ACHIEVEMENTS } from '../utils/gameData';
import { QualityTierIcon, AchievementIcon, CrownGoldIcon, MealIcon, PlayerSkinAvatar } from './GameIcons';

interface HallOfFameModalProps {
  isOpen: boolean;
  onClose: () => void;
  bestRecords: SnipRecord[];
  tournamentsWon: number;
  unlockedAchievementIds?: string[];
  onClearRecords: () => void;
  activeSkin?: PlayerSkin;
  onEditLoadout?: () => void;
}

export const HallOfFameModal: React.FC<HallOfFameModalProps> = ({
  isOpen,
  onClose,
  bestRecords,
  tournamentsWon,
  unlockedAchievementIds = [],
  onClearRecords,
  activeSkin,
  onEditLoadout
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
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-2 sm:p-4 bg-[#2b211c]/55 backdrop-blur-xs">
      <div className="plaque-panel rounded-3xl max-w-lg w-full p-5 text-[#2b211c] space-y-3.5 my-auto max-h-[90vh] overflow-y-auto animate-panel-pop">
        <div className="flex items-center justify-between pb-2 border-b-2 border-[#cbb8a0]">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#b45309]" />
            <h3 className="text-xl font-display font-bold">Profile &amp; Records</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close records"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#5c4a40] hover:text-[#2b211c] rounded-xl hover:bg-[#f6c5af]/40 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {activeSkin && (
          <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#fde8dd]/80 border-2 border-[#c99681]">
            <div className="flex items-center gap-2.5 min-w-0">
              <PlayerSkinAvatar skinId={activeSkin.id} className="w-11 h-11 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-display font-bold text-[#2b211c] truncate">
                  {activeSkin.name}
                </div>
                <div className="text-[11px] font-mono text-[#5c4a40] truncate">
                  {activeSkin.demographic} · {activeSkin.skinDifference}
                </div>
              </div>
            </div>
            {onEditLoadout && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditLoadout();
                }}
                className="plaque-btn-butter min-h-[38px] px-3 rounded-xl text-xs font-bold text-[#2b211c] shrink-0 cursor-pointer"
              >
                Switch
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-3 divide-x divide-[#cbb8a0] text-center font-mono tabular-nums py-1.5 bg-[#fffaf0]/80 rounded-2xl border border-[#d6c5ae]">
          <div>
            <span className="text-[11px] font-sans font-bold text-[#6c594d] block">Longest</span>
            <span className="text-base font-extrabold text-[#b4473a]">{longestLog.toFixed(1)} cm</span>
          </div>
          <div>
            <span className="text-[11px] font-sans font-bold text-[#6c594d] block">Heaviest</span>
            <span className="text-base font-extrabold text-[#2c6b3f]">{Math.round(heaviestLog)} g</span>
          </div>
          <div>
            <span className="text-[11px] font-sans font-bold text-[#6c594d] block">Titles</span>
            <span className="text-base font-extrabold text-[#2b211c]">{tournamentsWon}</span>
          </div>
        </div>

        <div className="flex border-b-2 border-[#cbb8a0] gap-4 text-xs font-mono font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('records')}
            className={`min-h-[40px] pb-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'records'
                ? 'border-[#d96152] text-[#b4473a]'
                : 'border-transparent text-[#6c594d] hover:text-[#2b211c]'
            }`}
          >
            Runs ({bestRecords.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('achievements')}
            className={`min-h-[40px] pb-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'achievements'
                ? 'border-[#d96152] text-[#b4473a]'
                : 'border-transparent text-[#6c594d] hover:text-[#2b211c]'
            }`}
          >
            Badges ({unlockedAchievementIds.length}/{QUALITY_ACHIEVEMENTS.length})
          </button>
        </div>

        {activeTab === 'records' && (
          <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
            {bestRecords.length === 0 ? (
              <div className="py-6 text-center text-xs font-semibold text-[#6c594d]">
                No runs logged yet.
              </div>
            ) : (
              bestRecords.slice(0, 10).map((rec, i) => {
                return (
                  <div
                    key={i}
                    className="flex items-center justify-between px-3 py-2.5 bg-[#fffaf0] border-2 border-[#cbb8a0] rounded-2xl text-xs font-mono tabular-nums"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[#7c695d] font-bold">#{i + 1}</span>
                      {(rec.mealMainId || rec.dietId) && (
                        <MealIcon
                          mealId={rec.mealMainId || rec.dietId || 'oat_brioche'}
                          className="w-4 h-4 shrink-0"
                        />
                      )}
                      <span className="font-extrabold text-[#2b211c]">{rec.lengthCm.toFixed(1)} cm</span>
                      <span className="text-[#6c594d]">{Math.round(rec.weightGrams)}g</span>
                      <QualityTierIcon tier={rec.qualityTier || 'smooth'} className="w-4 h-4 shrink-0" />
                      {rec.goldenAscended && (
                        <CrownGoldIcon className="w-4 h-4 shrink-0" />
                      )}
                    </div>
                    <div className="font-extrabold text-[#b4473a] shrink-0">{rec.totalPoints} pts</div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
            {QUALITY_ACHIEVEMENTS.map((ach) => {
              const isUnlocked = unlockedAchievementIds.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`px-3 py-2.5 rounded-2xl border-2 flex items-center gap-2.5 text-xs ${
                    isUnlocked
                      ? 'bg-[#deefe9] border-[#5d8776]'
                      : 'bg-[#fffaf0] border-[#d6c5ae] opacity-60'
                  }`}
                >
                  <AchievementIcon id={ach.id} className="w-6 h-6 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[#2b211c]">{ach.name}</div>
                    <div className="text-[11px] text-[#5c4a40]">{ach.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="pt-2 border-t-2 border-[#cbb8a0] flex items-center justify-between gap-2">
          {bestRecords.length > 0 && !confirmingClear && (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="text-xs font-bold text-[#b4362a] hover:text-[#8f261c] flex items-center gap-1 cursor-pointer min-h-[44px] px-2"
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
                className="min-h-[40px] px-3 rounded-xl bg-[#e97767] hover:bg-[#d96152] border-2 border-[#452923] text-[#2b211c] text-xs font-extrabold cursor-pointer"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="plaque-btn min-h-[40px] px-2.5 rounded-xl text-xs font-bold cursor-pointer"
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
            className="plaque-btn ml-auto min-h-[44px] px-5 rounded-xl font-bold text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
