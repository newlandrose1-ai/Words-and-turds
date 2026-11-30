import React, { useMemo, useRef, useState, useLayoutEffect, useCallback } from 'react';
import { ArrowLeft, Swords, Crown, Check, RotateCcw, Lock, Sparkles } from 'lucide-react';
import { ComposedMealProfile, LadderNode, PlayerSkinId } from '../types/game';
import { ALL_COMPETITORS, TOURNAMENT_LADDER_NODES } from '../utils/gameData';
import { StallIcon, RivalAvatar, CrownGoldIcon, PlayerSkinAvatar, MealComponentIcon } from './GameIcons';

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
  stallName: string;
  district: string;
  tintBg: string;
}

const STALL_MAP_META: Record<string, StallMapMeta> = {
  t0_tony: {
    stallName: 'Grease Pit Burgers',
    district: 'South Curb',
    tintBg: 'bg-[#fde8dd]'
  },
  t0_chad: {
    stallName: 'Midnight Taco Stand',
    district: 'Neon Lot',
    tintBg: 'bg-[#fcf4ce]'
  },
  t1_penny: {
    stallName: 'Wok & Noodle Cart',
    district: 'Lantern Alley',
    tintBg: 'bg-[#fde8dd]'
  },
  t1_jax: {
    stallName: 'Loaded Fry Shack',
    district: 'Midtown Strip',
    tintBg: 'bg-[#fcf4ce]'
  },
  t1_rigatoni: {
    stallName: "Nonna's Pizza Stand",
    district: 'Little Corner',
    tintBg: 'bg-[#ebe4f3]'
  },
  t2_fiona: {
    stallName: 'Green Smoothie Bar',
    district: 'North Market',
    tintBg: 'bg-[#deefe9]'
  },
  t2_diablo: {
    stallName: 'El Diablo Wing Pit',
    district: 'Scorch Block',
    tintBg: 'bg-[#fad8d3]'
  },
  t3_boss: {
    stallName: 'Royal Food Court',
    district: 'Crown Plaza',
    tintBg: 'bg-[#f6e59d]'
  }
};

interface CardPoint {
  x: number;
  y: number;
}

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
  const boardRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [boardSize, setBoardSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [cardCenters, setCardCenters] = useState<Record<string, CardPoint>>({});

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
  const currentRound = Math.min(4, defeatedNodeIds.length + 1);

  const tier0Nodes = useMemo(() => TOURNAMENT_LADDER_NODES.filter((n) => n.tier === 0), []);
  const tier1Nodes = useMemo(() => TOURNAMENT_LADDER_NODES.filter((n) => n.tier === 1), []);
  const tier2Nodes = useMemo(() => TOURNAMENT_LADDER_NODES.filter((n) => n.tier === 2), []);
  const tier3Nodes = useMemo(() => TOURNAMENT_LADDER_NODES.filter((n) => n.tier === 3), []);

  const measureConnections = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const bRect = board.getBoundingClientRect();
    const nextCenters: Record<string, CardPoint> = {};

    for (const node of TOURNAMENT_LADDER_NODES) {
      const el = cardRefs.current[node.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      nextCenters[node.id] = {
        x: r.left - bRect.left + r.width / 2,
        y: r.top - bRect.top + r.height / 2
      };
    }

    setBoardSize({ w: bRect.width, h: bRect.height });
    setCardCenters(nextCenters);
  }, []);

  useLayoutEffect(() => {
    measureConnections();
    const board = boardRef.current;
    if (!board || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(() => measureConnections());
    obs.observe(board);
    window.addEventListener('resize', measureConnections);
    return () => {
      obs.disconnect();
      window.removeEventListener('resize', measureConnections);
    };
  }, [measureConnections, activeNode.id, defeatedNodeIds.length]);

  const renderVenueCard = (node: LadderNode, compactTier1: boolean = false) => {
    const meta = STALL_MAP_META[node.id];
    const opp = ALL_COMPETITORS[node.competitorId];
    const isDefeated = defeatedNodeIds.includes(node.id);
    const isAvailable = availableNodeIds.includes(node.id);
    const isSelected = activeNode.id === node.id && isAvailable;
    const isLocked = !isDefeated && !isAvailable;

    // Flex sizing makes the selected card genuinely larger on 2-card tiers
    const flexGrowthClass = compactTier1
      ? isSelected
        ? 'scale-[1.05] z-20'
        : isAvailable
        ? 'z-10'
        : 'z-0'
      : node.isBoss
      ? isSelected
        ? 'max-w-[270px] sm:max-w-[300px] scale-[1.03] z-20'
        : 'max-w-[240px] sm:max-w-[265px] z-10'
      : isSelected
      ? 'flex-[1.2] scale-[1.03] z-20'
      : 'flex-[0.92] z-10';

    const cardSurfaceStyle = isDefeated
      ? 'bg-gradient-to-b from-[#e4f3eb] to-[#cfe5d8] border-[#3d6e52] shadow-[0_6px_14px_rgba(44,107,63,0.16),0_3px_0_#3d6e52]'
      : isSelected
      ? 'venue-cream-card border-[#d96152] ring-4 ring-[#e97767]/40 shadow-[0_14px_30px_rgba(233,119,103,0.44),0_4px_0_#a84234]'
      : isAvailable
      ? 'venue-cream-card border-[#5a463a] hover:border-[#d96152] hover:-translate-y-0.5'
      : 'bg-[#f1e7d5]/85 border-[#9f8b79] opacity-82 shadow-[0_4px_10px_rgba(59,44,34,0.08)]';

    return (
      <button
        key={node.id}
        ref={(el) => {
          cardRefs.current[node.id] = el;
        }}
        type="button"
        disabled={!isAvailable}
        onClick={() => isAvailable && onSelectNode(node.id)}
        className={`relative text-left rounded-2xl sm:rounded-3xl border-2 transition-all duration-200 min-w-0 ${flexGrowthClass} ${cardSurfaceStyle} ${
          compactTier1 ? 'p-2 sm:p-3' : isSelected ? 'p-3 sm:p-4' : 'p-2.5 sm:p-3.5'
        } ${isAvailable ? 'cursor-pointer active:scale-[0.98]' : 'cursor-default'}`}
      >
        {/* Subtle Soft Coral Top Glow Wash for Selected Card */}
        {isSelected && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#e97767]/16 via-transparent to-[#f6e59d]/18"
          />
        )}

        <div className="relative flex flex-col gap-1.5">
          {/* Row 1: Food Icon + Lock / Unlock / Cleared State */}
          <div className="flex items-start justify-between gap-1.5">
            <div
              className={`rounded-xl sm:rounded-2xl border-2 flex items-center justify-center shrink-0 ${
                compactTier1
                  ? 'w-9 h-9 sm:w-11 sm:h-11'
                  : isSelected
                  ? 'w-11 h-11 sm:w-13 sm:h-13'
                  : 'w-10 h-10 sm:w-11 sm:h-11'
              } ${
                isDefeated
                  ? 'bg-[#d4ebdd] border-[#3d6e52]'
                  : isSelected
                  ? 'bg-[#fde0d4] border-[#d96152] shadow-sm'
                  : isAvailable
                  ? `${meta.tintBg} border-[#6e5849]`
                  : 'bg-[#e7dcc9] border-[#a89582]'
              }`}
            >
              <StallIcon
                nodeId={node.id}
                className={`${
                  compactTier1
                    ? 'w-5 h-5 sm:w-6 sm:h-6'
                    : isSelected
                    ? 'w-7 h-7 sm:w-8 sm:h-8'
                    : 'w-6 h-6 sm:w-7 sm:h-7'
                } ${isDefeated || isLocked ? 'opacity-75' : ''}`}
              />
            </div>

            {/* Explicit State Indicator (Icon + Short Label, never hue-only) */}
            {isDefeated ? (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold text-[#214f35] shrink-0 pt-0.5">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                {!compactTier1 && <span>Cleared</span>}
              </span>
            ) : isSelected ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-extrabold text-[#b4362a] shrink-0 pt-0.5">
                <Sparkles className="w-3 h-3 text-[#d96152]" />
                <span>{compactTier1 ? 'Active' : 'Selected'}</span>
              </span>
            ) : isAvailable ? (
              <span className="text-[10px] font-mono font-bold text-[#4a6a5c] shrink-0 pt-0.5">
                Open
              </span>
            ) : (
              <span
                className="inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold text-[#6e5d52] shrink-0 pt-0.5"
                title="Locked — clear previous stall"
              >
                <Lock className="w-3 h-3" />
                {!compactTier1 && <span>Locked</span>}
              </span>
            )}
          </div>

          {/* Row 2: Venue Name + Crown for Boss */}
          <div className="min-w-0">
            <div
              className={`font-display font-bold leading-tight text-[#2b211c] flex items-center gap-1 ${
                compactTier1
                  ? 'text-[11px] sm:text-sm'
                  : isSelected
                  ? 'text-sm sm:text-base'
                  : 'text-xs sm:text-sm'
              } ${isLocked ? 'text-[#5c4a40]' : ''}`}
            >
              {node.isBoss && <Crown className="w-3.5 h-3.5 text-[#b87b16] fill-[#f6e59d] shrink-0" />}
              <span className="line-clamp-2">{meta.stallName}</span>
            </div>

            {/* Row 3: Competitor Name + Target Size */}
            <div
              className={`mt-0.5 font-mono tabular-nums flex items-center gap-1 min-w-0 ${
                compactTier1 ? 'text-[9.5px] sm:text-[11px]' : 'text-[11px] sm:text-xs'
              } ${isLocked ? 'text-[#736156]' : 'text-[#5c4a40]'}`}
            >
              <RivalAvatar competitorId={opp.id} className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate font-semibold">{opp.name}</span>
              <span aria-hidden="true" className="opacity-60">
                ·
              </span>
              <span className="font-bold text-[#2b211c] shrink-0">{opp.targetLength}cm</span>
            </div>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="max-w-3xl mx-auto w-full space-y-2.5 sm:space-y-3">
      {/* Clean Top Header: “Circuit Map • Round 1/4” with Soft Gold Accent */}
      <header className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Main Menu"
            className="plaque-btn min-h-[42px] px-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#2b211c] rounded-xl cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Menu</span>
          </button>

          <div className="min-w-0 flex items-center gap-2 flex-wrap">
            <h2 className="text-lg sm:text-2xl font-display font-bold tracking-tight text-[#2b211c] leading-none whitespace-nowrap">
              Circuit Map
            </h2>
            <span aria-hidden="true" className="text-[#9e8670] font-bold">
              •
            </span>
            <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-display font-bold text-[#52390b] bg-gradient-to-b from-[#fbf0ba] to-[#f2d672] border-2 border-[#a88227] px-2.5 py-0.5 rounded-xl shadow-[0_2px_8px_rgba(217,164,56,0.28)] tabular-nums whitespace-nowrap">
              <CrownGoldIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Round {currentRound}/4</span>
            </span>
          </div>
        </div>

        {defeatedNodeIds.length > 0 && (
          <button
            type="button"
            onClick={onResetLadder}
            title="Restart circuit from Round 1"
            className="plaque-btn min-h-[40px] px-2.5 text-xs font-bold text-[#9e372b] rounded-xl cursor-pointer inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </header>

      {/* Between-Round Result Strip */}
      {lastBoutBanner && (
        <div
          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border-2 text-xs font-mono tabular-nums shadow-sm ${
            lastBoutBanner.won
              ? 'bg-[#d5ecdf] border-[#426b54] text-[#1f3b2c]'
              : 'bg-[#fad8d3] border-[#8c3f36] text-[#451d18]'
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            <span>{lastBoutBanner.won ? 'Cleared' : 'Lost'}</span>
            <span className="opacity-50">·</span>
            <span>{lastBoutBanner.lengthCm.toFixed(1)} cm</span>
            <span className="opacity-50">·</span>
            <span>{lastBoutBanner.points.toLocaleString()} pts</span>
            {lastBoutBanner.goldenAscended && (
              <span className="text-[#8a5d10] inline-flex items-center gap-1">
                <span>·</span>
                <CrownGoldIcon className="w-3.5 h-3.5" />
                <span>24K Gold</span>
              </span>
            )}
          </div>
          <span className="text-[11px] font-semibold truncate">
            {lastBoutBanner.won
              ? availableNodes.length > 1
                ? 'Pick next stall'
                : `Next: ${activeMeta?.stallName}`
              : `${lastBoutBanner.opponentName}: ${lastBoutBanner.opponentLengthCm.toFixed(1)} cm`}
          </span>
        </div>
      )}

      {/* Center: Stylized Food-Court Map Layout with Subtle Tile & Grime + Connected Cream Cards */}
      <div
        ref={boardRef}
        className="tile-grime-surface relative rounded-3xl border-2 border-[#5a463a] p-3 sm:p-5 overflow-hidden shadow-[0_14px_34px_rgba(59,44,34,0.18),inset_0_2px_0_rgba(255,255,255,0.6)]"
      >
        {/* Soft Outer Corner Vignette & Subtle Food-Court Canal Ribbon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl"
          style={{
            boxShadow: 'inset 0 0 38px rgba(84, 62, 46, 0.2)'
          }}
        />

        {/* Pastel Blue Canal Divider behind Mid-to-North Walkways */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
        >
          <path
            d="M 0 54 Q 25 51, 50 54 T 100 53 L 100 59 Q 75 60, 50 59 T 0 60 Z"
            fill="#b6dde8"
            stroke="#6597a6"
            strokeWidth="0.4"
          />
          <rect x="26" y="51.5" width="9" height="9.5" rx="1.2" fill="#efe2cb" stroke="#7a6250" strokeWidth="0.45" />
          <rect x="65" y="51.5" width="9" height="9.5" rx="1.2" fill="#efe2cb" stroke="#7a6250" strokeWidth="0.45" />
        </svg>

        {/* Dynamic SVG Route Connectors linking exact card centers */}
        {boardSize.w > 0 && boardSize.h > 0 && (
          <svg
            aria-hidden="true"
            width={boardSize.w}
            height={boardSize.h}
            viewBox={`0 0 ${boardSize.w} ${boardSize.h}`}
            className="pointer-events-none absolute inset-0 w-full h-full z-0"
          >
            {TOURNAMENT_LADDER_NODES.map((node) => {
              const p1 = cardCenters[node.id];
              if (!p1) return null;
              return node.nextIds.map((nextId) => {
                const p2 = cardCenters[nextId];
                if (!p2) return null;

                const isClearedPath =
                  defeatedNodeIds.includes(node.id) && defeatedNodeIds.includes(nextId);
                const isAvailableBranch =
                  defeatedNodeIds.includes(node.id) && availableNodeIds.includes(nextId);
                const isFromActive =
                  node.id === activeNode.id && availableNodeIds.includes(node.id);

                const midY = (p1.y + p2.y) / 2;
                const d = `M ${p1.x} ${p1.y} C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${p2.y}`;

                return (
                  <g key={`${node.id}->${nextId}`}>
                    {/* Warm Cream Walkway Roadbed */}
                    <path
                      d={d}
                      fill="none"
                      stroke="#ebd8be"
                      strokeWidth={isFromActive || isAvailableBranch ? 10 : 8}
                      strokeLinecap="round"
                      opacity={0.92}
                    />
                    {/* Walkway Edge Outline */}
                    <path
                      d={d}
                      fill="none"
                      stroke={
                        isClearedPath
                          ? '#2c7a4b'
                          : isAvailableBranch || isFromActive
                          ? '#d96152'
                          : '#9b8674'
                      }
                      strokeWidth={isClearedPath || isAvailableBranch || isFromActive ? 3.2 : 2.2}
                      strokeDasharray={isClearedPath ? undefined : '6 5'}
                      strokeLinecap="round"
                      opacity={isClearedPath || isAvailableBranch || isFromActive ? 0.95 : 0.6}
                    />
                  </g>
                );
              });
            })}
          </svg>
        )}

        {/* Tiered Food-Court Map Rows (Round 1 -> Round 4 Finale) */}
        <div className="relative z-10 space-y-4 sm:space-y-5">
          {/* Tier 0: Round 1 — South Food Strip (Grease Pit Burgers & Midnight Taco Stand) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#5c4a40] px-1">
              <span>Round 1 · South Food Strip</span>
              <span className="text-[#a84234]">Pick Starting Stall</span>
            </div>
            <div className="flex items-stretch gap-2.5 sm:gap-4">
              {tier0Nodes.map((node) => renderVenueCard(node, false))}
            </div>
          </div>

          {/* Tier 1: Round 2 — Midtown Strip */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono font-bold text-[#5c4a40] px-1">
              Round 2 · Midtown Strip
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3 items-stretch">
              {tier1Nodes.map((node) => renderVenueCard(node, true))}
            </div>
          </div>

          {/* Tier 2: Round 3 — North Market (Green Smoothie Bar & El Diablo Wing Pit) */}
          <div className="space-y-1.5 pt-1">
            <div className="text-[11px] font-mono font-bold text-[#4a6258] px-1">
              Round 3 · North Market
            </div>
            <div className="flex items-stretch gap-2.5 sm:gap-4">
              {tier2Nodes.map((node) => renderVenueCard(node, false))}
            </div>
          </div>

          {/* Tier 3: Round 4 — Crown Plaza Grand Final */}
          <div className="space-y-1.5">
            <div className="text-center text-[11px] font-mono font-bold text-[#7a5a18]">
              Final · Crown Plaza
            </div>
            <div className="flex justify-center">
              {tier3Nodes.map((node) => renderVenueCard(node, false))}
            </div>
          </div>
        </div>
      </div>

      {/* Launch Selected Stall Bar */}
      <div className="plaque-panel rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex items-center justify-between sm:justify-start gap-2.5 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <StallIcon nodeId={activeNode.id} className="w-8 h-8 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-[#a84234] font-bold truncate">
                {activeMeta?.district} · {activeMeta?.stallName}
              </div>
              <div className="text-sm sm:text-base font-display font-bold text-[#2b211c] truncate">
                vs {activeOpponent.name} · ~{activeOpponent.targetLength} cm
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCustomizeFighter}
            title={`Meal & Skin: ${mealProfile.name}`}
            className="hidden sm:inline-flex plaque-btn min-h-[42px] px-3 rounded-xl text-xs font-bold text-[#2b211c] items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <PlayerSkinAvatar skinId={playerSkinId} className="w-5 h-5 shrink-0" />
            <span className="inline-flex items-center -space-x-1">
              <MealComponentIcon itemId={mealProfile.main.id} className="w-4 h-4 shrink-0" />
              <MealComponentIcon itemId={mealProfile.drink.id} className="w-4 h-4 shrink-0" />
              <MealComponentIcon itemId={mealProfile.side.id} className="w-4 h-4 shrink-0" />
            </span>
            <span>Loadout</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onFightChallenger(activeNode)}
          className="plaque-btn-coral min-h-[52px] sm:px-7 rounded-xl font-display font-bold tracking-wide text-[#231714] text-lg active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0"
        >
          <Swords className="w-5 h-5" />
          <span>Enter {activeMeta?.stallName}</span>
        </button>
      </div>
    </div>
  );
};
