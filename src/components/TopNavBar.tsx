import React from 'react';
import { Volume2, VolumeX, HelpCircle, Trophy } from 'lucide-react';
import { GameState, PlayerSkinId } from '../types/game';
import { PlayerSkinAvatar } from './GameIcons';

interface TopNavBarProps {
  gameState: GameState;
  activeSkinId?: PlayerSkinId;
  isPushing?: boolean;
  isFarting?: boolean;
  onGoHome: () => void;
  onOpenMealProfile: () => void;
  onOpenHelp: () => void;
  onOpenRecords: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const PAGE_LABELS: Partial<Record<GameState, string>> = {
  TITLE_MENU: 'Main Menu',
  TOURNAMENT_LADDER: 'Food Court Map',
  SELECT_DIET: 'Meal & Skin',
  PLAYING: 'In Stall',
  ROUND_SUMMARY: 'Results',
  TOURNAMENT_WIN: 'Champion'
};

export const TopNavBar: React.FC<TopNavBarProps> = ({
  gameState,
  activeSkinId = 'big_pete',
  isPushing = false,
  isFarting = false,
  onGoHome,
  onOpenMealProfile,
  onOpenHelp,
  onOpenRecords,
  soundEnabled,
  onToggleSound
}) => {
  const isMainMenu = gameState === 'TITLE_MENU' || gameState === 'LANDING';
  const pageLabel = PAGE_LABELS[gameState] || 'Main Menu';

  return (
    <header className="sticky top-0 z-40 bg-[#faf3e6]/94 backdrop-blur-md border-b border-[#9b8471]/60 shadow-[0_2px_12px_rgba(59,44,34,0.08)]">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 px-2.5 sm:px-5 h-12">
        {/* Left: Small Logo Icon + Wordmark */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onGoHome}
            title="Main Menu"
            className="flex items-center gap-1.5 sm:gap-2 text-[13.5px] sm:text-lg font-display font-bold tracking-tight text-[#2b211c] hover:text-[#b45345] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[40px]"
          >
            <img
              src="/assets/aistudio/download_49_e5e4ffd5.png"
              alt=""
              aria-hidden="true"
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg shrink-0 shadow-xs"
            />
            <span className="truncate max-w-[126px] sm:max-w-none">My Second Asshole</span>
          </button>

          {!isMainMenu && (
            <span className="hidden md:inline-flex items-center text-xs font-mono text-[#7c695d] whitespace-nowrap">
              <span className="mr-2 opacity-60">/</span>
              <span className="font-bold text-[#4a3931]">{pageLabel}</span>
            </span>
          )}
        </div>

        {/* Right: Small Pill Buttons (Meal & Skin | Records | Rules) + Quiet Audio Mute */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMealProfile}
            aria-label="Meal and Skin Loadout"
            title="Meal & Skin Loadout"
            className={`min-h-[32px] sm:min-h-[34px] px-2 sm:px-3 flex items-center gap-1.5 rounded-full border text-[10.5px] sm:text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              gameState === 'SELECT_DIET'
                ? 'bg-[#e8cfc5] border-[#6e5248] text-[#2b211c] shadow-xs'
                : 'bg-[#fffaf0]/90 border-[#bfa98e] text-[#3f3027] hover:bg-[#f4ead8]'
            }`}
          >
            <PlayerSkinAvatar
              skinId={activeSkinId}
              isPushing={isPushing}
              isFarting={isFarting}
              className="w-4 h-4 shrink-0 hidden sm:block"
            />
            <span>Meal &amp; Skin</span>
          </button>

          <button
            type="button"
            onClick={onOpenRecords}
            aria-label="Records"
            title="Records & Badges"
            className="min-h-[32px] sm:min-h-[34px] px-2 sm:px-3 flex items-center justify-center gap-1 bg-[#f5efe0] hover:bg-[#ebe1ca] border border-[#bfa98e] text-[#3f3027] rounded-full text-[10.5px] sm:text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-[#8a6a38] shrink-0 hidden sm:block" />
            <span>Records</span>
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            aria-label="Rules and Controls"
            title="Rules & Controls"
            className="min-h-[32px] sm:min-h-[34px] px-2 sm:px-3 bg-[#eee9f4] hover:bg-[#e1d9ec] border border-[#afa3bf] text-[10.5px] sm:text-xs font-bold text-[#3a3145] rounded-full transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#5a4b6c] shrink-0 hidden sm:block" />
            <span>Rules</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            title={soundEnabled ? 'Mute [M]' : 'Unmute [M]'}
            className="w-8 h-8 sm:w-8.5 sm:h-8.5 flex items-center justify-center bg-[#e3efe9] hover:bg-[#cfe2d9] border border-[#92aba0] text-[#2b211c] rounded-full transition-colors shrink-0 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#2b211c]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#7c695d]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
