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
    <header className="sticky top-0 z-40 bg-[#faf3e6]/94 backdrop-blur-md border-b-2 border-[#5a463a] shadow-[0_4px_16px_rgba(59,44,34,0.14)]">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-5 h-12 sm:h-13">
        {/* Left: Brand Wordmark -> Main Menu + Subtle Page Context */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onGoHome}
            title="Main Menu"
            className="flex items-center gap-2 text-base sm:text-xl font-display font-bold tracking-tight text-[#2b211c] hover:text-[#c94b3c] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[44px]"
          >
            <img
              src="/assets/aistudio/download_49_e5e4ffd5.png"
              alt=""
              aria-hidden="true"
              className="w-7 h-7 rounded-lg shrink-0 shadow-xs"
            />
            <span className="truncate max-w-[148px] sm:max-w-none">My Second Asshole</span>
          </button>

          {!isMainMenu && (
            <span className="hidden sm:inline-flex items-center text-xs font-mono text-[#7c695d] whitespace-nowrap">
              <span className="mr-2 opacity-60">/</span>
              <span className="font-bold text-[#4a3931]">{pageLabel}</span>
            </span>
          )}
        </div>

        {/* Right: Consistent Utility Strip with >= 44px Touch Hitboxes */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMealProfile}
            aria-label="Meal and Skin Loadout"
            title="Meal & Skin Loadout"
            className={`min-h-[40px] px-2.5 flex items-center gap-1.5 rounded-xl border-2 text-xs font-bold transition-colors cursor-pointer ${
              gameState === 'SELECT_DIET'
                ? 'bg-[#f6c5af] border-[#452923] text-[#2b211c] shadow-sm'
                : 'bg-[#fffaf0] border-[#6b5548] text-[#2b211c] hover:bg-[#f6e59d]/60'
            }`}
          >
            <PlayerSkinAvatar skinId={activeSkinId} isPushing={isPushing} isFarting={isFarting} className="w-5 h-5 shrink-0" />
            <span className="whitespace-nowrap hidden sm:inline">Meal &amp; Skin</span>
            <span className="whitespace-nowrap sm:hidden">Loadout</span>
          </button>

          <button
            type="button"
            onClick={onOpenRecords}
            aria-label="Records"
            title="Records & Badges"
            className="min-w-[40px] min-h-[40px] px-2.5 flex items-center justify-center gap-1.5 bg-[#f6e59d]/65 hover:bg-[#f6e59d] border-2 border-[#6b5548] text-[#2b211c] rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-[#a16207] shrink-0" />
            <span className="hidden sm:inline">Records</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            title={soundEnabled ? 'Mute [M]' : 'Unmute [M]'}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center bg-[#deefe9] hover:bg-[#b8dbd0] border-2 border-[#576961] text-[#2b211c] rounded-xl transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#2b211c]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#7c695d]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            aria-label="Rules and Controls"
            title="Rules & Controls"
            className="min-w-[40px] min-h-[40px] px-2.5 bg-[#ebe4f3] hover:bg-[#cdc1db] border-2 border-[#5c516b] text-xs font-bold text-[#2b211c] rounded-xl transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-[#4a3931]" />
            <span className="hidden sm:inline">Rules</span>
          </button>
        </div>
      </div>
    </header>
  );
};
