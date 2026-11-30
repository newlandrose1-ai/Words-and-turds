import React from 'react';
import { Competitor } from '../types/game';
import { RivalAvatar } from './GameIcons';

interface CompetitorStallCardProps {
  competitor: Competitor;
}

export const CompetitorStallCard: React.FC<CompetitorStallCardProps> = ({
  competitor
}) => {
  const isPushing = competitor.status === 'pushing';
  const isSnipped = competitor.status === 'snipped';
  const isSnapped = competitor.status === 'snapped';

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

  return (
    <div className="plaque-panel p-3 rounded-2xl">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <RivalAvatar competitorId={competitor.id} className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <h4 className="text-sm font-display font-bold text-[#2b211c] truncate leading-tight">
              {competitor.name}
            </h4>
            <div className="text-[11px] font-mono text-[#6c594d] tabular-nums">
              {Math.round(competitor.currentWeight)}g · ~{competitor.targetLength} cm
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

      <div className="w-full h-2.5 bg-[#e5d8c2] rounded-full overflow-hidden border border-[#7c6656]">
        <div
          className={`h-full transition-all duration-150 ${
            isSnapped
              ? 'bg-[#e97767]'
              : isSnipped
              ? 'bg-[#74b583]'
              : 'bg-[#e5a94c]'
          }`}
          style={{ width: `${Math.min(100, (competitor.currentLength / 50) * 100)}%` }}
        />
      </div>
    </div>
  );
};
