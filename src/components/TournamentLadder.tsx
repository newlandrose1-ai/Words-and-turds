import React, { useMemo } from 'react';
import { ChevronLeft, Swords, Crown, Check, RotateCcw, Lock, Ruler, Trophy, Sparkles } from 'lucide-react';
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
  bestLengthCm?: number;
  bestScorePts?: number;
  hasGoldAward?: boolean;
  tournamentsWon?: number;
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

interface RoundSectionConfig {
  id: string;
  roundLabel: string;
  stripLabel: string;
  nodes: LadderNode[];
}

export const TournamentLadder: React.FC<TournamentLadderProps> = ({
  mealProfile,
  playerSkinId = 'big_pete',
  defeatedNodeIds,
  selectedNodeId,
  lastBoutBanner,
  bestLengthCm = 0,
  bestScorePts = 0,
  hasGoldAward = false,
  tournamentsWon = 0,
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
  const currentRound = Math.min(4, defeatedNodeIds.length + 1);

  const roundSections: RoundSectionConfig[] = useMemo(
    () => [
      {
        id: 'round-1',
        roundLabel: 'Round 1',
        stripLabel: 'South Food Strip',
        nodes: TOURNAMENT_LADDER_NODES.filter((n) => n.tier === 0)
      },
      {
        id: 'round-2',
        roundLabel: 'Round 2',
        stripLabel: 'Midtown Strip',
        nodes: TOURNAMENT_LADDER_NODES.filter((n) => n.tier === 1)
      },
      {
        id: 'round-3',
        roundLabel: 'Round 3',
        stripLabel: 'North Market',
        nodes: TOURNAMENT_LADDER_NODES.filter((n) => n.tier === 2)
      },
      {
        id: 'round-4',
        roundLabel: 'Round 4',
        stripLabel: 'Crown Plaza Final',
        nodes: TOURNAMENT_LADDER_NODES.filter((n) => n.tier === 3)
      }
    ],
    []
  );

  // Real telemetry values for the compact horizontal soft mint stats bar
  const displayLengthCm = lastBoutBanner ? lastBoutBanner.lengthCm : bestLengthCm;
  const displayPoints = lastBoutBanner ? lastBoutBanner.points : bestScorePts;
  const show24KGold = Boolean(lastBoutBanner?.goldenAscended || hasGoldAward);
  const statusLabel = show24KGold
    ? '24K Gold'
    : tournamentsWon > 0
    ? `${tournamentsWon}x Crown`
    : lastBoutBanner
    ? lastBoutBanner.won
      ? 'Cleared'
      : 'Retry Ready'
    : 'Circuit Open';

  const renderVenueCard = (node: LadderNode) => {
    const meta = STALL_MAP_META[node.id];
    const opp = ALL_COMPETITORS[node.competitorId];
    const isDefeated = defeatedNodeIds.includes(node.id);
    const isAvailable = availableNodeIds.includes(node.id);
    const isSelected = activeNode.id === node.id && isAvailable;
    const isLocked = !isDefeated && !isAvailable;

    const cardSurfaceClass = isDefeated
      ? 'bg-gradient-to-b from-[#dff2e8] to-[#cae6d7] border-[#3d6e52] shadow-[0_6px_14px_rgba(44,107,63,0.14),0_3px_0_#3d6e52]'
      : isSelected
      ? 'venue-cream-card border-[#d96152] ring-4 ring-[#e97767]/32 shadow-[0_12px_26px_rgba(233,119,103,0.34),0_4px_0_#a84234]'
      : isAvailable
      ? 'venue-cream-card border-[#634e41] hover:border-[#d96152] hover:-translate-y-0.5'
      : 'bg-[#ece2d0] border-[#a39281] shadow-[0_3px_8px_rgba(59,44,34,0.08)]';

    return (
      <button
        key={node.id}
        type="button"
        disabled={!isAvailable}
        onClick={() => isAvailable && onSelectNode(node.id)}
        className={`relative z-10 w-full min-h-[82px] text-left rounded-2xl border-2 px-3.5 py-3 sm:px-4 sm:py-3.5 transition-all duration-200 ${cardSurfaceClass} ${
          isAvailable ? 'cursor-pointer active:scale-[0.99]' : 'cursor-default'
        }`}
      >
        {/* Subtle Soft Coral Wash on Active Card */}
        {isSelected && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-r from-[#e97767]/12 via-transparent to-[#f6e59d]/16"
          />
        )}

        {/* Subtle Dirty/Water-Stained Edge Detail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-60"
          style={{
            boxShadow: 'inset 0 -3px 8px rgba(132, 102, 72, 0.14)'
          }}
        />

        <div
          className={`relative flex items-center justify-between gap-3 ${
            isLocked ? 'opacity-65 saturate-75' : ''
          }`}
        >
          {/* Left: Food Venue Icon + Text Block */}
          <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
            <div
              className={`w-12 h-12 sm:w-13 sm:h-13 rounded-2xl border-2 flex items-center justify-center shrink-0 ${
                isDefeated
                  ? 'bg-[#cde8d9] border-[#3d6e52]'
                  : isSelected
                  ? 'bg-[#fde0d4] border-[#d96152] shadow-xs'
                  : isAvailable
                  ? `${meta.tintBg} border-[#6e5849]`
                  : 'bg-[#e1d6c4] border-[#9e8d7c]'
              }`}
            >
              <StallIcon nodeId={node.id} className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="font-display font-bold text-[15px] sm:text-base leading-snug text-[#2b211c] flex items-center gap-1.5 flex-wrap">
                {node.isBoss && (
                  <Crown className="w-4 h-4 text-[#b87b16] fill-[#f6e59d] shrink-0" />
                )}
                <span>{meta.stallName}</span>
              </div>

              <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-xs sm:text-[13px] font-mono text-[#544339] tabular-nums">
                <RivalAvatar competitorId={opp.id} className="w-4 h-4 shrink-0" />
                <span className="font-semibold text-[#3a2d26]">{opp.name}</span>
                <span aria-hidden="true" className="text-[#8a7565]">
                  •
                </span>
                <span className="font-bold text-[#2b211c] whitespace-nowrap">
                  {opp.targetLength} cm
                </span>
              </div>
            </div>
          </div>

          {/* Right: Clear State Indicator */}
          <div className="shrink-0">
            {isDefeated ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#d2ecdd] border border-[#3d6e52] text-xs font-mono font-bold text-[#1f4d34] whitespace-nowrap">
                <Check className="w-3.5 h-3.5 stroke-[3] text-[#21663f]" />
                <span>Cleared</span>
              </span>
            ) : isSelected ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#fde1d6] border border-[#d96152] text-xs font-mono font-extrabold text-[#a8382b] shadow-xs whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 text-[#d96152]" />
                <span>Active</span>
              </span>
            ) : isAvailable ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-[#f5ebd9] border border-[#9e8670] text-xs font-mono font-bold text-[#4e3e34] whitespace-nowrap">
                Open
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#e3d8c6] border border-[#9e8d7c] text-xs font-mono font-semibold text-[#5e4e44] whitespace-nowrap">
                <Lock className="w-3.5 h-3.5" />
                <span>Locked</span>
              </span>
            )}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="max-w-xl lg:max-w-2xl mx-auto w-full space-y-3 pb-2">
      {/* Top Safe Area: Minimal Header + Soft Mint Horizontal Stats Bar */}
      <div className="space-y-2.5">
        <header className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Main Menu"
              className="plaque-btn w-11 h-11 rounded-2xl flex items-center justify-center text-[#2b211c] cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>

            <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-[#2b211c] leading-none whitespace-nowrap">
              Circuit Map
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-display font-bold text-[#52390b] bg-gradient-to-b from-[#fbf0ba] to-[#f2d672] border-2 border-[#a88227] px-3 py-1 rounded-full shadow-[0_2px_8px_rgba(217,164,56,0.28)] tabular-nums whitespace-nowrap">
              <CrownGoldIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Round {currentRound}/4</span>
            </span>

            {defeatedNodeIds.length > 0 && (
              <button
                type="button"
                onClick={onResetLadder}
                title="Restart circuit from Round 1"
                aria-label="Restart circuit from Round 1"
                className="plaque-btn w-10 h-10 rounded-xl text-[#9e372b] cursor-pointer inline-flex items-center justify-center shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </header>

        {/* Compact Horizontal Stats Bar in Soft Mint (Zero Truncation) */}
        <div
          className="rounded-2xl border-2 border-[#4d7560] px-3.5 py-2.5 shadow-[0_4px_12px_rgba(61,110,82,0.12)] flex flex-wrap items-center justify-center sm:justify-between gap-x-3 gap-y-1 text-xs sm:text-sm font-mono font-bold text-[#1f3b2c] tabular-nums"
          style={{
            background:
              'linear-gradient(90deg, #d7eee2 0%, #e4f4ec 52%, #d5ece0 100%)'
          }}
        >
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Ruler className="w-4 h-4 text-[#2b6b4c] shrink-0" />
            <span>{displayLengthCm.toFixed(1)} cm</span>
          </span>

          <span aria-hidden="true" className="text-[#4d7560]/60 font-bold">
            ·
          </span>

          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Trophy className="w-4 h-4 text-[#9a6a12] shrink-0" />
            <span>{displayPoints.toLocaleString()} pts</span>
          </span>

          <span aria-hidden="true" className="text-[#4d7560]/60 font-bold">
            ·
          </span>

          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[#784f0d]">
            <CrownGoldIcon className="w-4 h-4 shrink-0" />
            <span>{statusLabel}</span>
          </span>
        </div>
      </div>

      {/* Main Content: Vertical Food-Court Progression Map (Soft Dusty Mint / Peach Tile + Light Grime) */}
      <section
        aria-label="Food court progression map"
        className="tile-grime-surface relative rounded-3xl border-2 border-[#5a463a] px-3.5 py-4 sm:px-5 sm:py-5 overflow-hidden shadow-[0_14px_32px_rgba(59,44,34,0.15),inset_0_2px_0_rgba(255,255,255,0.65)]"
      >
        {/* Soft Dusty Mint & Peach Ambient Wash + Light Bathroom Grime Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 14% 12%, rgba(246, 197, 175, 0.34) 0%, transparent 50%), radial-gradient(ellipse at 88% 72%, rgba(184, 219, 208, 0.38) 0%, transparent 52%), radial-gradient(ellipse at 50% 42%, rgba(250, 243, 230, 0.3) 0%, transparent 60%)',
            boxShadow: 'inset 0 0 38px rgba(84, 62, 46, 0.16)'
          }}
        />

        <div className="relative z-10 flex flex-col">
          {roundSections.map((section, sectionIdx) => {
            const isRoundCleared = section.nodes.some((n) => defeatedNodeIds.includes(n.id));
            const isRoundActive = section.nodes.some((n) => availableNodeIds.includes(n.id));

            return (
              <React.Fragment key={section.id}>
                {/* Round Section Header + Cards */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`text-xs font-display font-bold px-2.5 py-0.5 rounded-lg border whitespace-nowrap ${
                          isRoundCleared
                            ? 'bg-[#d5ecdf] border-[#3d6e52] text-[#1f4d34]'
                            : isRoundActive
                            ? 'bg-[#fde1d6] border-[#d96152] text-[#a8382b]'
                            : 'bg-[#f4ead7]/90 border-[#9c8773] text-[#544339]'
                        }`}
                      >
                        {section.roundLabel}
                      </span>
                      <span className="text-sm font-display font-bold text-[#2b211c]">
                        {section.stripLabel}
                      </span>
                    </div>

                    {isRoundCleared ? (
                      <span className="text-[11px] font-mono font-bold text-[#21663f] whitespace-nowrap">
                        Cleared
                      </span>
                    ) : isRoundActive ? (
                      <span className="text-[11px] font-mono font-bold text-[#b54032] whitespace-nowrap">
                        Select Stall
                      </span>
                    ) : null}
                  </div>

                  {/* Consistent Full-Width Venue Cards */}
                  <div className="relative flex flex-col gap-3">
                    {section.nodes.map((node) => renderVenueCard(node))}
                  </div>
                </div>

                {/* Single Clean Dashed Path Between Rounds (Never Overlapping Card Text) */}
                {sectionIdx < roundSections.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="flex flex-col items-center justify-center py-2.5"
                  >
                    <svg
                      width="24"
                      height="32"
                      viewBox="0 0 24 32"
                      fill="none"
                      className="overflow-visible"
                    >
                      <defs>
                        <linearGradient
                          id={`circuitDash-${section.id}`}
                          x1="12"
                          y1="0"
                          x2="12"
                          y2="32"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop offset="0%" stopColor="#e07263" />
                          <stop offset="100%" stopColor="#d4a238" />
                        </linearGradient>
                      </defs>
                      <circle cx="12" cy="3" r="3" fill="#e07263" />
                      <line
                        x1="12"
                        y1="6"
                        x2="12"
                        y2="26"
                        stroke={`url(#circuitDash-${section.id})`}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray="5 5"
                      />
                      <circle cx="12" cy="29" r="3" fill="#d4a238" />
                    </svg>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      {/* Primary Action Footer above Bottom Navigation */}
      <div className="plaque-panel rounded-2xl p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center justify-between sm:justify-start gap-3 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#fde0d4] border-2 border-[#d96152] flex items-center justify-center shrink-0">
              <StallIcon nodeId={activeNode.id} className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-mono text-[#a84234] font-bold">
                {activeMeta?.district} · {activeMeta?.stallName}
              </div>
              <div className="text-sm sm:text-base font-display font-bold text-[#2b211c]">
                vs {activeOpponent.name} · {activeOpponent.targetLength} cm target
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
          className="plaque-btn-coral min-h-[54px] sm:px-7 rounded-2xl font-display font-bold tracking-wide text-[#231714] text-lg active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0"
        >
          <Swords className="w-5 h-5" />
          <span>Enter {activeMeta?.stallName}</span>
        </button>
      </div>
    </div>
  );
};
