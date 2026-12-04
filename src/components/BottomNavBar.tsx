import React from 'react';
import { Map, UtensilsCrossed, Search, UserRound } from 'lucide-react';
import { PlayerSkinId } from '../types/game';
import { CharacterPortraitCircle } from './GameIcons';

export type BottomNavTab = 'circuit' | 'loadout' | 'inspect' | 'profile';

interface BottomNavBarProps {
  activeTab: BottomNavTab | null;
  dimmed?: boolean;
  activeSkinId?: PlayerSkinId;
  activeSkinName?: string;
  activeMealName?: string;
  onSelectCircuit: () => void;
  onSelectLoadout: () => void;
  onSelectInspect: () => void;
  onSelectProfile: () => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  dimmed = false,
  activeSkinId,
  activeSkinName,
  activeMealName,
  onSelectCircuit,
  onSelectLoadout,
  onSelectInspect,
  onSelectProfile
}) => {
  const items: Array<{
    id: BottomNavTab;
    label: string;
    subtitle: string;
    icon: (isActive: boolean) => React.ReactNode;
    onClick: () => void;
  }> = [
    {
      id: 'circuit',
      label: 'Food Court',
      subtitle: '10 Toilet Stops',
      icon: (isActive) => (
        <Map className="w-[21px] h-[21px]" strokeWidth={isActive ? 2.5 : 2} />
      ),
      onClick: onSelectCircuit
    },
    {
      id: 'loadout',
      label: 'Loadout',
      subtitle: 'Meals & Fighter',
      icon: (isActive) => (
        <UtensilsCrossed className="w-[21px] h-[21px]" strokeWidth={isActive ? 2.5 : 2} />
      ),
      onClick: onSelectLoadout
    },
    {
      id: 'inspect',
      label: 'Inspect',
      subtitle: 'Turd Specimen',
      icon: (isActive) => (
        <Search className="w-[21px] h-[21px]" strokeWidth={isActive ? 2.5 : 2} />
      ),
      onClick: onSelectInspect
    },
    {
      id: 'profile',
      label: 'Profile',
      subtitle: 'Records & Badges',
      icon: (isActive) => (
        <UserRound className="w-[21px] h-[21px]" strokeWidth={isActive ? 2.5 : 2} />
      ),
      onClick: onSelectProfile
    }
  ];

  return (
    <>
      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Primary navigation"
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#faf3e6]/96 backdrop-blur-md border-t-2 border-[#5a463a] shadow-[0_-6px_20px_rgba(59,44,34,0.14)] transition-all duration-200 ${
          dimmed ? 'opacity-60 saturate-75 hover:opacity-95 focus-within:opacity-100' : 'opacity-100'
        }`}
      >
        <div className="max-w-lg mx-auto grid grid-cols-4 items-center h-16 px-2 gap-1.5">
          {items.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[48px] rounded-2xl flex flex-col items-center justify-center gap-0.5 px-1 transition-all cursor-pointer active:scale-95 ${
                  isActive
                    ? 'bg-gradient-to-b from-[#f6a597] to-[#e97767] border-2 border-[#452923] text-[#231714] shadow-[0_3px_12px_rgba(233,119,103,0.34)]'
                    : 'border-2 border-transparent text-[#5c4a40] hover:bg-[#f6e59d]/40 hover:text-[#2b211c]'
                }`}
              >
                <span className={isActive ? 'text-[#231714]' : 'text-[#5c4a40]'}>
                  {item.icon(isActive)}
                </span>
                <span
                  className={`text-[11px] leading-none tracking-tight whitespace-nowrap ${
                    isActive ? 'font-display font-bold text-[#2b211c]' : 'font-semibold'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop 16:9 Left Navigation Sidebar */}
      <aside
        aria-label="Desktop navigation sidebar"
        className="hidden lg:flex flex-col justify-between fixed left-0 top-13 bottom-0 w-56 z-40 bg-[#faf3e6]/96 backdrop-blur-md border-r-2 border-[#5a463a] shadow-[6px_0_22px_rgba(59,44,34,0.12)] p-3.5"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 12% 10%, rgba(166, 134, 96, 0.12) 0%, transparent 36%), radial-gradient(ellipse at 88% 92%, rgba(145, 168, 152, 0.14) 0%, transparent 38%)'
        }}
      >
        <div className="space-y-3">
          <div className="px-1 pt-0.5 pb-2.5 border-b border-[#d6c5ae] space-y-1.5">
            <img
              src="/assets/aistudio/download_48_f6e4bc79.png"
              alt="My Second Asshole"
              className="w-full h-auto max-h-[68px] object-contain mx-auto drop-shadow-[0_3px_6px_rgba(43,33,28,0.16)]"
            />
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8a6d56] text-center">
              Stall Navigation
            </div>
          </div>

          <nav className="flex flex-col gap-2">
            {items.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[54px] px-3 py-2 rounded-2xl flex items-center gap-3 text-left transition-all cursor-pointer active:scale-[0.98] ${
                    isActive
                      ? 'bg-gradient-to-r from-[#f8cfc5] to-[#f4b1a3] border-2 border-[#452923] text-[#231714] shadow-[0_4px_12px_rgba(233,119,103,0.26)]'
                      : 'venue-cream-card border-2 border-[#8c7665]/65 text-[#4a3a31] hover:border-[#d96152] hover:text-[#2b211c]'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      isActive
                        ? 'bg-[#e97767] border-[#452923] text-[#231714]'
                        : 'bg-[#f4ead7] border-[#cbb8a0] text-[#5c4a40]'
                    }`}
                  >
                    {item.icon(isActive)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-display font-bold leading-tight truncate">
                      {item.label}
                    </div>
                    <div className="text-[10.5px] font-mono text-[#6c5548] truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {activeSkinId && activeSkinName && (
          <button
            type="button"
            onClick={onSelectLoadout}
            className="venue-cream-card w-full rounded-2xl border-2 border-[#7a6456]/75 hover:border-[#d96152] p-2.5 text-left flex items-center gap-2.5 transition-all cursor-pointer"
          >
            <CharacterPortraitCircle skinId={activeSkinId} className="w-10 h-10" />
            <div className="min-w-0">
              <div className="text-xs font-display font-bold text-[#2b211c] truncate">
                {activeSkinName}
              </div>
              {activeMealName && (
                <div className="text-[10px] font-mono text-[#5c4a40] truncate">
                  {activeMealName}
                </div>
              )}
            </div>
          </button>
        )}
      </aside>
    </>
  );
};
