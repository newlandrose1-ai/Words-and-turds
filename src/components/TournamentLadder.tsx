import React, { useMemo } from 'react';
import { ArrowLeft, Swords, Crown, Check, RotateCcw, MapPin, Lock } from 'lucide-react';
import { ComposedMealProfile, LadderNode, PlayerSkinId } from '../types/game';
import { ALL_COMPETITORS, TOURNAMENT_LADDER_NODES } from '../utils/gameData';
import { StallIcon, MealComponentIcon, RivalAvatar, CrownGoldIcon, PlayerSkinAvatar } from './GameIcons';

export interface LastBoutBanner {
  won: boolean;
  lengthCm: number;
  weightGrams: number;
  points: number;
  goldenAscended?: boolean;
  opponentName: string;
  opponentLengthCm: number;
}

interface TournamentLadderProps {
  mealProfile: ComposedMealProfile;
  playerSkinId?: PlayerSkinId;
  defeatedNodeIds: string[];
  selectedNodeId: string;
  lastBoutBanner?: LastBoutBanner | null;
  onSelectNode: (nodeId: string) => void;
  onFightChallenger: (node: LadderNode) => void;
  onCustomizeFighter: () => void;
  onResetLadder: () => void;
  onBack: () => void;
}

interface StallMapMeta {
  x: number;
  y: number;
  stallName: string;
  district: string;
}

// World Map layout of Fast-Food & Street Stall locations (South Food Row -> Royal Food Court)
const STALL_MAP_META: Record<string, StallMapMeta> = {
  t3_boss: {
    x: 50,
    y: 13,
    stallName: 'Royal Food Court',
    district: 'Crown Plaza'
  },
  t2_fiona: {
    x: 28,
    y: 38,
    stallName: 'Green Smoothie Bar',
    district: 'North Market'
  },
  t2_diablo: {
    x: 72,
    y: 38,
    stallName: 'El Diablo Wing Pit',
    district: 'Scorch Block'
  },
  t1_penny: {
    x: 18,
    y: 63,
    stallName: 'Wok & Noodle Cart',
    district: 'Lantern Alley'
  },
  t1_jax: {
    x: 50,
    y: 63,
    stallName: 'Loaded Fry Shack',
    district: 'Midtown Strip'
  },
  t1_rigatoni: {
    x: 82,
    y: 63,
    stallName: "Nonna's Pizza Stand",
    district: 'Little Corner'
  },
  t0_tony: {
    x: 32,
    y: 86,
    stallName: 'Grease Pit Burgers',
    district: 'South Curb'
  },
  t0_chad: {
    x: 68,
    y: 86,
    stallName: 'Midnight Taco Stand',
    district: 'Neon Lot'
  }
};

export const TournamentLadder: React.FC<TournamentLadderProps> = ({
  mealProfile,
  playerSkinId = 'big_pete',
  defeatedNodeIds,
  selectedNodeId,
  lastBoutBanner,
  onSelectNode,
  onFightChallenger,
  onCustomizeFighter,
  onResetLadder,
  onBack
}) => {
  const availableNodeIds = useMemo(() => {
    if (defeatedNodeIds.length === 0) {
      return TOURNAMENT_LADDER_NODES.filter((n) => n.tier === 0).map((n) => n.id);
    }
    const lastDefeatedId = defeatedNodeIds[defeatedNodeIds.length - 1];
    const lastNode = TOURNAMENT_LADDER_NODES.find((n) => n.id === lastDefeatedId);
    return lastNode ? lastNode.nextIds : [];
  }, [defeatedNodeIds]);

  const availableNodes = useMemo(
    () => TOURNAMENT_LADDER_NODES.filter((n) => availableNodeIds.includes(n.id)),
    [availableNodeIds]
  );

  const activeNode =
    TOURNAMENT_LADDER_NODES.find((n) => n.id === selectedNodeId && availableNodeIds.includes(n.id)) ||
    availableNodes[0] ||
    TOURNAMENT_LADDER_NODES[0];

  const activeOpponent = ALL_COMPETITORS[activeNode.competitorId];
  const activeMeta = STALL_MAP_META[activeNode.id];

  return (
    <div className="max-w-4xl mx-auto w-full space-y-2.5 sm:space-y-3">
      {/* Slim Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="plaque-btn min-h-[38px] px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#f3ede2] rounded-xl transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Main Menu</span>
          </button>
          <div className="min-w-0">
            <h2 className="text-xl sm:text-3xl font-display font-bold tracking-wide text-[#f3ede2] truncate leading-none">
              Circuit Map
            </h2>
            <p className="text-[11px] font-mono text-[#a89f91] truncate mt-0.5">
              {availableNodes.length > 1 ? 'Pick a venue, then enter stall' : 'Next sanctioned venue ready'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {defeatedNodeIds.length > 0 && (
            <button
              type="button"
              onClick={onResetLadder}
              title="Restart circuit from Round 1"
              className="min-h-[36px] px-2.5 text-xs font-semibold text-[#a89f91] hover:text-rose-400 bg-[#1e1a17] border border-[#3a3129] rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
          <span className="text-xs font-mono font-bold text-amber-400 tabular-nums whitespace-nowrap">
            Round {Math.min(4, defeatedNodeIds.length + 1)} / 4
          </span>
        </div>
      </div>

      {/* Zero-Fluff Between-Round Result Strip */}
      {lastBoutBanner && (
        <div
          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs font-mono tabular-nums ${
            lastBoutBanner.won
              ? 'bg-[#20291b] border-lime-700/70 text-lime-200'
              : 'bg-[#2a1919] border-rose-800/80 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            <span>{lastBoutBanner.won ? 'Cleared' : 'Lost'}</span>
            <span className="opacity-50">·</span>
            <span>{lastBoutBanner.lengthCm.toFixed(1)} cm</span>
            <span className="opacity-50">·</span>
            <span>{lastBoutBanner.points.toLocaleString()} pts</span>
            {lastBoutBanner.goldenAscended && (
              <span className="text-amber-300 inline-flex items-center gap-1">
                <span>·</span>
                <CrownGoldIcon className="w-3.5 h-3.5" />
                <span>24K Gold</span>
              </span>
            )}
          </div>
          <span className="text-[11px] opacity-85 truncate">
            {lastBoutBanner.won
              ? availableNodes.length > 1
                ? 'Choose your next stall branch'
                : `Next: ${activeMeta?.stallName}`
              : `${lastBoutBanner.opponentName}: ${lastBoutBanner.opponentLengthCm.toFixed(1)} cm`}
          </span>
        </div>
      )}

      {/* Illustrated Top-Down Fast-Food District Map */}
      <div className="relative h-[370px] sm:h-[430px] w-full rounded-2xl bg-[#191512] border-2 border-[#3a3129] overflow-hidden shadow-xl">
        {/* Illustrated City Streets, Canal River & District Glow */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <radialGradient id="cityGlow" cx="50%" cy="48%" r="60%">
              <stop offset="0%" stopColor="rgba(245, 158, 11, 0.16)" />
              <stop offset="65%" stopColor="rgba(120, 53, 15, 0.06)" />
              <stop offset="100%" stopColor="rgba(12, 10, 9, 0.45)" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="100" height="100" fill="url(#cityGlow)" />

          {/* Urban City Block Pads */}
          <rect x="6" y="74" width="88" height="21" rx="3" fill="#211b16" stroke="#2f2620" strokeWidth="0.4" />
          <rect x="5" y="52" width="90" height="19" rx="3" fill="#211b16" stroke="#2f2620" strokeWidth="0.4" />
          <rect x="14" y="27" width="72" height="19" rx="3" fill="#211b16" stroke="#2f2620" strokeWidth="0.4" />
          <rect x="33" y="4" width="34" height="17" rx="3" fill="#261e16" stroke="#4a3925" strokeWidth="0.45" />

          {/* Midtown Canal / River separating Food Strip from North Market */}
          <path
            d="M 0 50 Q 25 47, 50 50 T 100 49 L 100 53 Q 75 54, 50 53 T 0 54 Z"
            fill="#162836"
            stroke="#244056"
            strokeWidth="0.4"
          />
          {/* Twin Road Bridges over the Canal */}
          <rect x="27" y="46.5" width="7" height="8" rx="1" fill="#3a3129" stroke="#574a3e" strokeWidth="0.4" />
          <rect x="66" y="46.5" width="7" height="8" rx="1" fill="#3a3129" stroke="#574a3e" strokeWidth="0.4" />

          {/* Asphalt Road Network Underlay */}
          {TOURNAMENT_LADDER_NODES.map((node) => {
            const p1 = STALL_MAP_META[node.id];
            if (!p1) return null;
            return node.nextIds.map((nextId) => {
              const p2 = STALL_MAP_META[nextId];
              if (!p2) return null;
              const isClearedPath =
                defeatedNodeIds.includes(node.id) && defeatedNodeIds.includes(nextId);
              const isAvailableBranch =
                defeatedNodeIds.includes(node.id) && availableNodeIds.includes(nextId);
              const isSelectedPreview =
                node.id === activeNode.id && node.nextIds.includes(nextId);

              const mx = (p1.x + p2.x) / 2;
              const my = (p1.y + p2.y) / 2;
              const pathD = `M ${p1.x} ${p1.y} Q ${mx} ${my + 2} ${p2.x} ${p2.y}`;

              return (
                <g key={`${node.id}-${nextId}`}>
                  {/* Asphalt Street Base */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#2a221c"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  {/* Route Highlight Line */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={
                      isClearedPath
                        ? '#84cc16'
                        : isAvailableBranch
                        ? nextId === activeNode.id
                          ? '#f59e0b'
                          : '#fbbf24'
                        : isSelectedPreview
                        ? '#d97706'
                        : '#473c33'
                    }
                    strokeWidth={
                      isClearedPath || isAvailableBranch ? '1.15' : isSelectedPreview ? '0.85' : '0.55'
                    }
                    strokeDasharray={
                      isAvailableBranch || isSelectedPreview ? '2.2 1.4' : undefined
                    }
                    strokeLinecap="round"
                    opacity={isAvailableBranch || isClearedPath ? 1 : 0.7}
                  />
                </g>
              );
            });
          })}
        </svg>

        {/* Subtle District Labels */}
        <div className="absolute left-3 bottom-2 text-[10px] font-mono text-[#7c7267] pointer-events-none">
          South Food Strip
        </div>
        <div className="absolute right-3 top-2 text-[10px] font-mono text-amber-500/70 pointer-events-none">
          Crown Plaza
        </div>

        {/* Fast-Food & Food-Stall Location Pins */}
        {TOURNAMENT_LADDER_NODES.map((node) => {
          const meta = STALL_MAP_META[node.id];
          if (!meta) return null;
          const opp = ALL_COMPETITORS[node.competitorId];
          const isDefeated = defeatedNodeIds.includes(node.id);
          const isAvailable = availableNodeIds.includes(node.id);
          const isSelected = activeNode.id === node.id && isAvailable;

          return (
            <button
              key={node.id}
              type="button"
              disabled={!isAvailable}
              onClick={() => isAvailable && onSelectNode(node.id)}
              style={{ left: `${meta.x}%`, top: `${meta.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group transition-transform ${
                isAvailable ? 'cursor-pointer active:scale-95 z-10' : 'cursor-default z-0'
              }`}
            >
              <div
                className={`w-11 h-11 sm:w-13 sm:h-13 rounded-2xl border-2 flex items-center justify-center relative transition-all ${
                  isDefeated
                    ? 'bg-[#212b1b] border-lime-500 text-lime-200'
                    : isSelected
                    ? 'bg-[#2e2215] border-amber-400 ring-4 ring-amber-500/25 scale-110 shadow-[0_0_20px_rgba(245,158,11,0.4)]'
                    : isAvailable
                    ? 'bg-[#282019] border-amber-500/80 hover:border-amber-300 hover:scale-105'
                    : 'bg-[#1a1613] border-[#3a3129] opacity-65'
                }`}
              >
                <StallIcon
                  nodeId={node.id}
                  className={`w-6 h-6 sm:w-7 sm:h-7 ${isDefeated ? 'opacity-45 grayscale' : ''}`}
                />

                {isDefeated && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-lime-500 text-stone-950 flex items-center justify-center shadow">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                )}

                {!isDefeated && !isAvailable && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#241e19] border border-[#4a3f35] text-[#8c8275] flex items-center justify-center">
                    <Lock className="w-2.5 h-2.5" />
                  </span>
                )}

                {node.isBoss && !isDefeated && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-amber-400">
                    <Crown className="w-4 h-4" />
                  </span>
                )}
              </div>

              <div
                className={`mt-1 px-1.5 py-0.5 rounded-lg border text-center whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'bg-[#2a2015] border-amber-500/80'
                    : isAvailable
                    ? 'bg-[#171310]/95 border-[#4d3f32]'
                    : 'bg-[#14110f]/90 border-[#2e2620]'
                }`}
              >
                <div
                  className={`text-[10px] sm:text-[11px] font-display font-bold leading-tight ${
                    isSelected ? 'text-amber-300' : isAvailable ? 'text-[#f3ede2]' : 'text-[#8c8275]'
                  }`}
                >
                  {meta.stallName}
                </div>
                <div className="text-[9px] font-mono text-[#9d9284] leading-tight flex items-center justify-center gap-1">
                  <RivalAvatar competitorId={opp.id} className="w-3 h-3 shrink-0" />
                  <span>{opp.name}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Explicit Branching Path Selector (shown when 2+ paths are open) */}
      {availableNodes.length > 1 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-mono text-amber-400">
            <MapPin className="w-3.5 h-3.5" />
            <span>Select Branching Venue</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {availableNodes.map((node) => {
              const meta = STALL_MAP_META[node.id];
              const opp = ALL_COMPETITORS[node.competitorId];
              const isSelected = node.id === activeNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onSelectNode(node.id)}
                  className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center gap-2.5 min-h-[56px] ${
                    isSelected
                      ? 'bg-[#2a2117] border-amber-400'
                      : 'bg-[#1e1a17] border-[#3a3129] hover:border-[#635446]'
                  }`}
                >
                  <StallIcon nodeId={node.id} className="w-7 h-7 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs sm:text-sm font-display font-bold truncate ${
                        isSelected ? 'text-amber-300' : 'text-[#f3ede2]'
                      }`}
                    >
                      {meta?.stallName || node.arenaName}
                    </div>
                    <div className="text-[11px] font-mono text-[#a89f91] truncate">
                      {opp.name} · ~{opp.targetLength} cm
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Launch Bar */}
      <div className="plaque-panel rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex items-center justify-between sm:justify-start gap-3 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <StallIcon nodeId={activeNode.id} className="w-8 h-8 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-mono text-amber-400 font-bold truncate">
                {activeMeta?.district || 'Food Stall'} · {activeMeta?.stallName || activeNode.arenaName}
              </div>
              <div className="text-sm sm:text-base font-display font-bold text-[#f3ede2] truncate">
                VS {activeOpponent.name} · ~{activeOpponent.targetLength} cm
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCustomizeFighter}
            title={`Meal & Skin: ${mealProfile.name}`}
            className="plaque-btn min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#f3ede2] inline-flex items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <PlayerSkinAvatar skinId={playerSkinId} className="w-5 h-5 shrink-0" />
            <span className="inline-flex items-center -space-x-1">
              <MealComponentIcon itemId={mealProfile.main.id} className="w-4 h-4 shrink-0" />
              <MealComponentIcon itemId={mealProfile.drink.id} className="w-4 h-4 shrink-0" />
              <MealComponentIcon itemId={mealProfile.side.id} className="w-4 h-4 shrink-0" />
            </span>
            <span>Meal &amp; Skin</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onFightChallenger(activeNode)}
          className="plaque-btn-amber min-h-[48px] sm:px-7 rounded-xl font-display font-bold tracking-wide text-stone-950 text-lg active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0"
        >
          <Swords className="w-4 h-4" />
          <span>Enter Stall</span>
        </button>
      </div>
    </div>
  );
};
