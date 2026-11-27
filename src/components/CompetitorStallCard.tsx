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
    ? 'text-rose-400'
    : isSnipped
    ? 'text-lime-400'
    : isPushing
    ? 'text-amber-400'
    : 'text-[#a89f91]';

  return (
    <div className="p-3 rounded-xl border-2 border-[#3a3129] bg-[#1e1a17]">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <RivalAvatar competitorId={competitor.id} className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <h4 className="text-sm font-display font-bold text-[#f3ede2] truncate leading-tight">
              {competitor.name}
            </h4>
            <div className="text-[11px] font-mono text-[#a89f91] tabular-nums">
              {Math.round(competitor.currentWeight)}g · ~{competitor.targetLength} cm
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-sm font-bold font-mono text-[#f3ede2] tabular-nums">
            {competitor.currentLength.toFixed(1)} cm
          </div>
          <div className={`text-[10px] font-mono font-bold uppercase ${statusColor}`}>
            {statusText}
          </div>
        </div>
      </div>

      <div className="w-full h-2 bg-[#14110f] rounded-full overflow-hidden border border-[#3a3129]">
        <div
          className={`h-full transition-all duration-150 ${
            isSnapped
              ? 'bg-rose-500'
              : isSnipped
              ? 'bg-lime-500'
              : 'bg-amber-500'
          }`}
          style={{ width: `${Math.min(100, (competitor.currentLength / 50) * 100)}%` }}
        />
      </div>
    </div>
  );
};
