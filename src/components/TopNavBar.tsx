import React from 'react';
import { Volume2, VolumeX, HelpCircle, Trophy } from 'lucide-react';
import { GameState, PlayerSkinId } from '../types/game';
import { PlayerSkinAvatar, ToiletEmblem } from './GameIcons';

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
  TOURNAMENT_LADDER: 'Circuit Map',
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
    <header className="sticky top-0 z-40 bg-[#161311]/94 backdrop-blur-md border-b border-[#4a4036] shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-5 h-12">
        {/* Left: Brand Wordmark -> Main Menu + Subtle Page Context */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onGoHome}
            title="Main Menu"
            className="flex items-center gap-2 text-base sm:text-xl font-display font-bold tracking-wide text-[#f3ede2] hover:text-amber-400 whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[40px]"
          >
            <ToiletEmblem className="w-6 h-6 shrink-0" />
            <span className="truncate max-w-[150px] sm:max-w-none">My Second Asshole</span>
          </button>

          {!isMainMenu && (
            <span className="hidden sm:inline-flex items-center text-xs font-mono text-[#8c8275] whitespace-nowrap">
              <span className="mr-2 opacity-50">/</span>
              <span className="text-[#cfc5b7]">{pageLabel}</span>
            </span>
          )}
        </div>

        {/* Right: Consistent Utility Strip */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMealProfile}
            aria-label="Meal and Skin Loadout"
            title="Meal & Skin Loadout"
            className={`min-h-[38px] px-2.5 flex items-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              gameState === 'SELECT_DIET'
                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                : 'bg-[#241e19] border-[#3a3129] text-[#e6ddd0] hover:bg-[#2a231d] hover:text-[#f3ede2]'
            }`}
          >
            <PlayerSkinAvatar skinId={activeSkinId} isPushing={isPushing} isFarting={isFarting} className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap hidden sm:inline">Meal &amp; Skin</span>
            <span className="whitespace-nowrap sm:hidden">Loadout</span>
          </button>

          <button
            type="button"
            onClick={onOpenRecords}
            aria-label="Records"
            title="Records & Badges"
            className="min-h-[38px] px-2 sm:px-2.5 flex items-center justify-center gap-1.5 bg-[#241e19] hover:bg-[#2a231d] border border-[#3a3129] text-[#e6ddd0] hover:text-amber-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="hidden sm:inline">Records</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            title={soundEnabled ? 'Mute [M]' : 'Unmute [M]'}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[#a89f91] hover:text-[#f3ede2] hover:bg-[#2a231d] rounded-lg transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-amber-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-stone-500" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            aria-label="Rules and Controls"
            title="Rules & Controls"
            className="min-h-[38px] px-2 sm:px-2.5 bg-[#241e19] hover:bg-[#2a231d] border border-[#3a3129] text-xs font-semibold text-[#d6cfc2] hover:text-[#f3ede2] rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#a89f91]" />
            <span className="hidden sm:inline">Rules</span>
          </button>
        </div>
      </div>
    </header>
  );
};

