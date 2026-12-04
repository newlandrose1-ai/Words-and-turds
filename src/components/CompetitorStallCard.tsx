import React from 'react';
import { Competitor } from '../types/game';
import { composeMealProfile } from '../utils/gameData';
import { MealComponentIcon, RivalAvatar } from './GameIcons';

interface CompetitorStallCardProps {
  competitor: Competitor;
}

export const CompetitorStallCard: React.FC<CompetitorStallCardProps> = ({
  competitor
}) => {
  const isPushing = competitor.status === 'pushing';
  const isSnipped = competitor.status === 'snipped';
  const isSnapped = competitor.status === 'snapped';
  const oppProfile = composeMealProfile(competitor.mealSelection);

  const statusText = isSnapped
    ? 'Snapped'
    : isSnipped
    ? 'Snipped'
    : isPushing
    ? 'Straining'
    : 'Ready';

  const statusColor = isSnapped
    ? 'text-[#b4362a]'
    : isSnipped
    ? 'text-[#366a3e]'
    : isPushing
    ? 'text-[#9e5316]'
    : 'text-[#6c594d]';

  const barBgColor = isSnapped
    ? '#e97767'
    : isSnipped
    ? '#74b583'
    : oppProfile.specimenColors[1] || '#e5a94c';

  return (
    <div className="plaque-panel p-3 rounded-2xl space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <RivalAvatar competitorId={competitor.id} className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <h4 className="text-sm font-display font-bold text-[#2b211c] truncate leading-tight">
              {competitor.name}
            </h4>
            <div className="text-[11px] font-mono text-[#8f3828] font-bold truncate">
              {competitor.poopBuildName}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-sm font-extrabold font-mono text-[#2b211c] tabular-nums">
            {competitor.currentLength.toFixed(1)} cm
          </div>
          <div className={`text-[10px] font-mono font-extrabold uppercase ${statusColor}`}>
            {statusText}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono text-[#6c594d] tabular-nums">
        <span className="inline-flex items-center -space-x-1">
          <MealComponentIcon itemId={competitor.mealSelection.sideId} className="w-4 h-4" />
          <MealComponentIcon itemId={competitor.mealSelection.mainId} className="w-4 h-4" />
          <MealComponentIcon itemId={competitor.mealSelection.drinkId} className="w-4 h-4" />
        </span>
        <span>
          {Math.round(competitor.currentWeight)}g · ~{competitor.targetLength} cm
        </span>
      </div>

      <div className="w-full h-2.5 bg-[#e5d8c2] rounded-full overflow-hidden border border-[#7c6656]">
        <div
          className="h-full transition-all duration-150"
          style={{
            width: `${Math.min(100, (competitor.currentLength / 50) * 100)}%`,
            backgroundColor: barBgColor
          }}
        />
      </div>
    </div>
  );
};
