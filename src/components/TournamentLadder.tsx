import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Compass,
  Crown,
  Lock,
  MapPin,
  RotateCcw,
  Ruler,
  Sparkles,
  Swords,
  Trophy,
  UtensilsCrossed
} from 'lucide-react';
import { ComposedMealProfile, LadderNode, PlayerSkinId } from '../types/game';
import { ALL_COMPETITORS, TOURNAMENT_LADDER_NODES, composeMealProfile } from '../utils/gameData';
import { sounds } from '../utils/audio';
import {
  CrownGoldIcon,
  MealComponentIcon,
  PlayerSkinAvatar,
  RivalAvatar,
  StallIcon
} from './GameIcons';
import { RotatableSpecimenStage } from './RotatableSpecimenStage';

export interface LastBoutBanner {
  won: boolean;
  lengthCm: number;
  weightGrams: number;
  points: number;
  goldenAscended?: boolean;
  opponentName: string;
  opponentLengthCm: number;
  judgeScore?: number;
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

interface PathSegment {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  d: string;
  state: 'walked' | 'activeBranch' | 'openBranch' | 'locked';
}

function buildCurvedPath(from: { x: number; y: number }, to: { x: number; y: number }): string {
  // Structured mall corridor path with crisp architectural elbow turns
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const midY = from.y + dy * 0.52;
  const r = Math.min(4.5, Math.abs(dx) * 0.28, Math.abs(dy) * 0.25);

  if (Math.abs(dx) < 2) {
    return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
  }

  const signX = dx > 0 ? 1 : -1;
  const signY = dy > 0 ? 1 : -1;

  return [
    `M ${from.x} ${from.y}`,
    `L ${from.x} ${midY - signY * r}`,
    `Q ${from.x} ${midY} ${from.x + signX * r} ${midY}`,
    `L ${to.x - signX * r} ${midY}`,
    `Q ${to.x} ${midY} ${to.x} ${midY + signY * r}`,
    `L ${to.x} ${to.y}`
  ].join(' ');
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

  // Players can tap any toilet stop (open, cleared, or locked) to scout that Challenger's Poo Build
  const [scoutedNodeId, setScoutedNodeId] = useState<string>(activeNode.id);

  useEffect(() => {
    setScoutedNodeId(activeNode.id);
  }, [activeNode.id]);

  const scoutedNode =
    TOURNAMENT_LADDER_NODES.find((n) => n.id === scoutedNodeId) || activeNode;
  const scoutedOpponent = ALL_COMPETITORS[scoutedNode.competitorId];
  const scoutedOppProfile = useMemo(
    () => composeMealProfile(scoutedOpponent.mealSelection),
    [scoutedOpponent.mealSelection]
  );

  const isScoutedDefeated = defeatedNodeIds.includes(scoutedNode.id);
  const isScoutedAvailable = availableNodeIds.includes(scoutedNode.id);
  const isScoutedLocked = !isScoutedDefeated && !isScoutedAvailable;

  // Parent prerequisites for locked-node guidance
  const prerequisiteLabels = useMemo(() => {
    return TOURNAMENT_LADDER_NODES.filter((n) => n.nextIds.includes(scoutedNode.id)).map(
      (n) => n.shortStopLabel
    );
  }, [scoutedNode.id]);

  const currentRound = Math.min(4, defeatedNodeIds.length + 1);
  const clearedCount = defeatedNodeIds.length;
  const openCount = availableNodeIds.length;
  const nextStop = availableNodes.find((node) => node.id === activeNode.id) || availableNodes[0];
  const routeProgress = Math.min(100, (clearedCount / TOURNAMENT_LADDER_NODES.filter((node) => node.tier < 3).length) * 100);

  // Build SVG structured mall corridor routes from Bottom-Left Entry -> Fast Food Strip (Right) -> Midtown -> Final Stands (Left) -> Crown Rotunda
  const pathSegments = useMemo<PathSegment[]>(() => {
    const segs: PathSegment[] = [];
    const entranceOrigin = { x: 20, y: 94.5 };

    for (const r1 of TOURNAMENT_LADDER_NODES.filter((n) => n.tier === 0)) {
      const isR1Walked = defeatedNodeIds[0] === r1.id;
      const isR1Avail = defeatedNodeIds.length === 0 && availableNodeIds.includes(r1.id);
      const isR1Selected = isR1Avail && scoutedNode.id === r1.id;
      segs.push({
        id: `entry->${r1.id}`,
        from: entranceOrigin,
        to: r1.mapPos,
        d: buildCurvedPath(entranceOrigin, r1.mapPos),
        state: isR1Walked
          ? 'walked'
          : isR1Selected
          ? 'activeBranch'
          : isR1Avail
          ? 'openBranch'
          : 'locked'
      });
    }

    const lastDefeatedId = defeatedNodeIds[defeatedNodeIds.length - 1];

    for (const parent of TOURNAMENT_LADDER_NODES) {
      for (const nextId of parent.nextIds) {
        const child = TOURNAMENT_LADDER_NODES.find((n) => n.id === nextId);
        if (!child) continue;

        const parentIdx = defeatedNodeIds.indexOf(parent.id);
        const childIdx = defeatedNodeIds.indexOf(child.id);
        const isWalkedEdge =
          parentIdx !== -1 && childIdx !== -1 && childIdx === parentIdx + 1;
        const isBranchFromCurrent =
          defeatedNodeIds.length > 0 &&
          parent.id === lastDefeatedId &&
          availableNodeIds.includes(child.id);
        const isSelectedBranch = isBranchFromCurrent && scoutedNode.id === child.id;

        segs.push({
          id: `${parent.id}->${child.id}`,
          from: parent.mapPos,
          to: child.mapPos,
          d: buildCurvedPath(parent.mapPos, child.mapPos),
          state: isWalkedEdge
            ? 'walked'
            : isSelectedBranch
            ? 'activeBranch'
            : isBranchFromCurrent
            ? 'openBranch'
            : 'locked'
        });
      }
    }

    return segs;
  }, [availableNodeIds, defeatedNodeIds, scoutedNode.id]);

  // Real telemetry values for horizontal mint bar
  const displayLengthCm = lastBoutBanner ? lastBoutBanner.lengthCm : bestLengthCm;
  const displayPoints = lastBoutBanner ? lastBoutBanner.points : bestScorePts;
  const show24KGold = Boolean(lastBoutBanner?.goldenAscended || hasGoldAward);
  const statusLabel = show24KGold
    ? '24K Gold'
    : tournamentsWon > 0
    ? `${tournamentsWon}x Crown`
    : lastBoutBanner
    ? lastBoutBanner.won
      ? 'Stop Cleared'
      : 'Retry Ready'
    : 'Court Open';

  const handleTapStop = (node: LadderNode) => {
    sounds.playMenuTab();
    setScoutedNodeId(node.id);
    if (availableNodeIds.includes(node.id)) {
      onSelectNode(node.id);
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-3 pb-2">
      {/* Header + Mint Telemetry Bar */}
      <div className="space-y-2.5">
        <header className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Main Menu"
              className="plaque-btn w-11 h-11 rounded-2xl flex items-center justify-center text-[#2b211c] cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>

            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-[#2b211c] leading-none truncate">
                Food Court Map
              </h2>
              <p className="text-[11px] font-mono text-[#5c4a40] truncate mt-0.5">
                Pick a toilet stop path · Every challenger packs a custom poo build
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-display font-bold text-[#52390b] bg-gradient-to-b from-[#fbf0ba] to-[#f2d672] border-2 border-[#a88227] px-3 py-1 rounded-full shadow-[0_2px_8px_rgba(217,164,56,0.28)] tabular-nums whitespace-nowrap">
              <CrownGoldIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Stop {currentRound}/4</span>
            </span>

            {defeatedNodeIds.length > 0 && (
              <button
                type="button"
                onClick={onResetLadder}
                title="Reset Food Court Run"
                aria-label="Reset Food Court Run"
                className="plaque-btn w-10 h-10 rounded-xl text-[#9e372b] cursor-pointer inline-flex items-center justify-center shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </header>

        {/* Compact Horizontal Mint Stats Strip + Optional Last Bout Strip */}
        <div
          className="rounded-2xl border-2 border-[#4d7560] px-3.5 py-2 shadow-[0_4px_12px_rgba(61,110,82,0.12)] flex flex-wrap items-center justify-center sm:justify-between gap-x-3 gap-y-1 text-xs sm:text-sm font-mono font-bold text-[#1f3b2c] tabular-nums"
          style={{
            background: 'linear-gradient(90deg, #d7eee2 0%, #e4f4ec 52%, #d5ece0 100%)'
          }}
        >
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Ruler className="w-4 h-4 text-[#2b6b4c] shrink-0" />
            <span>{displayLengthCm.toFixed(1)} cm</span>
          </span>

          <span aria-hidden="true" className="text-[#4d7560]/60">
            ·
          </span>

          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Trophy className="w-4 h-4 text-[#9a6a12] shrink-0" />
            <span>{displayPoints.toLocaleString()} pts</span>
          </span>

          <span aria-hidden="true" className="text-[#4d7560]/60">
            ·
          </span>

          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[#784f0d]">
            <CrownGoldIcon className="w-4 h-4 shrink-0" />
            <span>{statusLabel}</span>
          </span>

          {lastBoutBanner && (
            <span
              className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-lg border whitespace-nowrap ${
                lastBoutBanner.won
                  ? 'bg-[#cde8d9] border-[#3d6e52] text-[#1d4f35]'
                  : 'bg-[#fad8d3] border-[#c45646] text-[#8f2e22]'
              }`}
            >
              {lastBoutBanner.won ? 'Beat' : 'Fell to'} {lastBoutBanner.opponentName} (
              {lastBoutBanner.judgeScore !== undefined
                ? `${lastBoutBanner.judgeScore}/30`
                : `${lastBoutBanner.opponentLengthCm.toFixed(1)} cm`}
              )
            </span>
          )}
        </div>

        {/* Route brief: make the next decision legible before the player reads the full floorplan. */}
        <div className="venue-cream-card rounded-2xl border-2 border-[#8c7665]/70 px-3 py-2.5 flex flex-wrap items-center gap-2.5 sm:gap-4 text-[11px] font-mono text-[#4a3931]">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-xl bg-[#fde0d4] border-2 border-[#d95848] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-[#a84234]" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider font-bold text-[#8f3828]">Next route decision</div>
              <div className="font-display font-bold text-sm text-[#2b211c] truncate">
                {nextStop ? `${nextStop.shortStopLabel} · ${ALL_COMPETITORS[nextStop.competitorId].name}` : 'Crown route unlocked'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-[#d95848] shadow-[0_0_0_3px_rgba(217,88,72,0.14)]" />
              {openCount} open
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[#256f49]">
              <Check className="w-3.5 h-3.5" />
              {clearedCount} clear
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#ded2bd] overflow-hidden" aria-label={`${Math.round(routeProgress)} percent route progress`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(routeProgress)}>
            <div className="h-full rounded-full bg-gradient-to-r from-[#568473] to-[#e97767] transition-[width] duration-500" style={{ width: `${routeProgress}%` }} />
          </div>
        </div>
      </div>

      {/* DESKTOP 2-COLUMN / MOBILE STACKED: Food Court Floorplan (7 cols) + Challenger Poo Dossier (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT: Stylized Branching Mall Food Court Floorplan */}
        <section
          aria-label="Food court branching toilet map"
          className="lg:col-span-7 relative rounded-3xl border-2 border-[#5a463a] overflow-hidden shadow-[0_14px_32px_rgba(59,44,34,0.16),inset_0_2px_0_rgba(255,255,255,0.7)] bg-[#efe5d4] flex flex-col"
        >
          {/* Directory Header Bar */}
          <div className="relative z-20 flex items-center justify-between gap-2 px-3.5 py-2 bg-[#faf3e6]/96 border-b-2 border-[#cbb79b] text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#2b211c]">
              <Compass className="w-3.5 h-3.5 text-[#a84234]" />
              <span>Westfield Food Court Floorplan · Level 2 Restrooms</span>
            </span>
            <span className="text-[#5c4a40] hidden sm:inline">
              Tap any toilet stop to scout rival build
            </span>
          </div>

          {/* Interactive Architectural Mall Food Court Map Canvas */}
          <div className="relative w-full min-h-[505px] sm:min-h-[580px] flex-1 select-none overflow-hidden">
            {/* Terrazzo Mall Tile Grid + Subtle Wing Floor Tints */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundColor: '#f3ead8',
                backgroundImage:
                  'linear-gradient(to bottom, rgba(246,229,157,0.32) 0%, rgba(246,229,157,0.10) 22%, rgba(217,238,229,0.28) 23%, rgba(217,238,229,0.12) 47%, rgba(253,230,218,0.28) 48%, rgba(253,230,218,0.12) 73%, rgba(235,226,244,0.24) 74%, rgba(235,226,244,0.10) 100%), linear-gradient(to right, rgba(114,90,68,0.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(114,90,68,0.075) 1px, transparent 1px)',
                backgroundSize: '100% 100%, 28px 28px, 28px 28px'
              }}
            />

            {/* Architectural Food Court Floorplan Illustration SVG Layer */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-0"
            >
              {/* Mall Outer Wall & Wing Structure */}
              <path
                d="M 2 2 H 98 V 22 H 84 V 48 H 98 V 98 H 2 Z"
                fill="none"
                stroke="#856e57"
                strokeWidth="0.7"
                strokeOpacity="0.65"
              />
              <rect
                x="84.5"
                y="22.8"
                width="13"
                height="24.4"
                rx="1.2"
                fill="#e5dac7"
                fillOpacity="0.65"
                stroke="#9e8770"
                strokeWidth="0.45"
                strokeDasharray="1.2 1.2"
              />
              <text
                x="91"
                y="34.5"
                textAnchor="middle"
                fontSize="1.8"
                fontWeight="700"
                fontFamily="monospace"
                fill="#7a6452"
                transform="rotate(-90 91 34.5)"
              >
                WESTFIELD ANCHOR WING
              </text>

              {/* Main Concourse Divider Curb Lines */}
              <line x1="2.5" y1="22" x2="83.5" y2="22" stroke="#bfa98e" strokeWidth="0.4" strokeDasharray="1.4 1.4" />
              <line x1="2.5" y1="48" x2="97.5" y2="48" stroke="#bfa98e" strokeWidth="0.4" strokeDasharray="1.4 1.4" />
              <line x1="2.5" y1="73.5" x2="97.5" y2="73.5" stroke="#bfa98e" strokeWidth="0.4" strokeDasharray="1.4 1.4" />

              {/* TOP-LEFT VIP CROWN ROTUNDA SKYLIGHT DOME (Frames Royal Throne at x=28, y=13) */}
              <g>
                <ellipse cx="28" cy="13" rx="20" ry="8.8" fill="#fdf6dc" fillOpacity="0.78" stroke="#c7a040" strokeWidth="0.55" />
                <ellipse cx="28" cy="13" rx="16" ry="6.8" fill="none" stroke="#d8b962" strokeWidth="0.35" strokeDasharray="1.2 1" />
                <line x1="10" y1="13" x2="46" y2="13" stroke="#d8b962" strokeWidth="0.28" strokeOpacity="0.6" />
                <line x1="28" y1="4.2" x2="28" y2="21.8" stroke="#d8b962" strokeWidth="0.28" strokeOpacity="0.6" />
                <circle cx="9.5" cy="13" r="1.9" fill="#b7dec7" stroke="#4f7c61" strokeWidth="0.38" />
                <circle cx="9.5" cy="13" r="0.9" fill="#68a37f" />
                <circle cx="46.5" cy="13" r="1.9" fill="#b7dec7" stroke="#4f7c61" strokeWidth="0.38" />
                <circle cx="46.5" cy="13" r="0.9" fill="#68a37f" />
              </g>

              {/* TOP-RIGHT ATRIUM FOUNTAIN & DINING TERRACE (balances asymmetrical upper-left climax) */}
              <g>
                <rect x="52" y="3.5" width="44" height="17" rx="2.5" fill="#e9f2ed" fillOpacity="0.65" stroke="#759b8d" strokeWidth="0.45" />
                <circle cx="71" cy="12" r="4.6" fill="#d9f0ec" stroke="#5b9188" strokeWidth="0.48" />
                <circle cx="71" cy="12" r="2.8" fill="#b8e2dc" stroke="#5b9188" strokeWidth="0.32" />
                <circle cx="71" cy="12" r="1.05" fill="#ffffff" fillOpacity="0.9" />
                <text x="71" y="18.8" textAnchor="middle" fontSize="1.65" fontWeight="700" fontFamily="monospace" fill="#2f6351">
                  ATRIUM FOUNTAIN TERRACE
                </text>
                {[
                  { cx: 59, cy: 8.5 },
                  { cx: 59, cy: 15.5 },
                  { cx: 83, cy: 15.5 }
                ].map((t, idx) => (
                  <g key={idx}>
                    <circle cx={t.cx - 1.8} cy={t.cy} r="0.5" fill="#c9b49a" />
                    <circle cx={t.cx + 1.8} cy={t.cy} r="0.5" fill="#c9b49a" />
                    <circle cx={t.cx} cy={t.cy} r="1.15" fill="#fffaf0" stroke="#7c6556" strokeWidth="0.3" />
                  </g>
                ))}
              </g>

              {/* NORTH-LEFT FINAL FOOD STANDS STRIP (tightened above R3 at x=13, 34, 55, 76) */}
              {[
                { x: 6, w: 14, label: 'BOBA TEA', awning: '#f7c8dc' },
                { x: 27, w: 14, label: 'DETOX BAR', awning: '#c8ead7' },
                { x: 48, w: 14, label: 'ESPRESSO', awning: '#e2d2c3' },
                { x: 69, w: 14, label: 'WING PIT', awning: '#fad2c7' }
              ].map((kiosk) => (
                <g key={kiosk.label}>
                  <rect
                    x={kiosk.x}
                    y="23.2"
                    width={kiosk.w}
                    height="4.4"
                    rx="0.9"
                    fill="#faf3e6"
                    stroke="#7c6556"
                    strokeWidth="0.45"
                  />
                  <rect x={kiosk.x + 0.4} y="23.5" width={kiosk.w - 0.8} height="1.65" rx="0.4" fill={kiosk.awning} />
                  <text
                    x={kiosk.x + kiosk.w / 2}
                    y="26.8"
                    textAnchor="middle"
                    fontSize="1.7"
                    fontWeight="700"
                    fontFamily="monospace"
                    fill="#5c4a40"
                  >
                    {kiosk.label}
                  </text>
                </g>
              ))}

              {/* MIDTOWN SIDE SHOPFRONTS (Left Pizza Corner, Right Lantern Wok) */}
              <g>
                <rect x="2.5" y="53.5" width="6.5" height="14.5" rx="1" fill="#faf3e6" stroke="#7c6556" strokeWidth="0.45" />
                <rect x="2.9" y="54" width="2.1" height="13.5" rx="0.4" fill="#e6d6f0" />
                <text
                  x="6.9"
                  y="60.8"
                  textAnchor="middle"
                  fontSize="1.75"
                  fontWeight="700"
                  fontFamily="monospace"
                  fill="#524063"
                  transform="rotate(-90 6.9 60.8)"
                >
                  PIZZA PLAZA
                </text>

                <rect x="91" y="53.5" width="6.5" height="14.5" rx="1" fill="#faf3e6" stroke="#7c6556" strokeWidth="0.45" />
                <rect x="95" y="54" width="2.1" height="13.5" rx="0.4" fill="#cde8d9" />
                <text
                  x="93.1"
                  y="60.8"
                  textAnchor="middle"
                  fontSize="1.75"
                  fontWeight="700"
                  fontFamily="monospace"
                  fill="#265445"
                  transform="rotate(90 93.1 60.8)"
                >
                  LANTERN WOK
                </text>
              </g>

              {/* LOWER-RIGHT FAST FOOD MALL STRIP (branches lean right over this strip!) */}
              <g>
                <rect x="34" y="75.2" width="62.5" height="17.8" rx="2" fill="#f7ecda" fillOpacity="0.82" stroke="#b39a7c" strokeWidth="0.45" />
                {[
                  { x: 35.5, w: 14, label: 'BURGERS', awning: '#f6c5af' },
                  { x: 50.5, w: 14, label: 'FRY SHACK', awning: '#fae1b6' },
                  { x: 65.5, w: 14, label: 'TACO ALLEY', awning: '#f6e59d' },
                  { x: 80.5, w: 14.5, label: 'SLUSH BAR', awning: '#cde8ef' }
                ].map((shop) => (
                  <g key={shop.label}>
                    <rect
                      x={shop.x}
                      y="76"
                      width={shop.w}
                      height="3.4"
                      rx="0.6"
                      fill="#fffaf0"
                      stroke="#7c6556"
                      strokeWidth="0.38"
                    />
                    <rect x={shop.x + 0.35} y="76.3" width={shop.w - 0.7} height="1.15" rx="0.3" fill={shop.awning} />
                    <text
                      x={shop.x + shop.w / 2}
                      y="78.8"
                      textAnchor="middle"
                      fontSize="1.45"
                      fontWeight="700"
                      fontFamily="monospace"
                      fill="#5c4a40"
                    >
                      {shop.label}
                    </text>
                  </g>
                ))}
              </g>

              {/* FOOD COURT DINING TABLES IN CONCOURSE OPEN POCKETS (avoiding stops & paths) */}
              {[
                { cx: 14, cy: 76.5 },
                { cx: 24, cy: 82.5 },
                { cx: 40, cy: 52.5 },
                { cx: 66.5, cy: 52.5 },
                { cx: 66.5, cy: 70 },
                { cx: 39, cy: 70 }
              ].map((tbl, idx) => (
                <g key={idx}>
                  <circle cx={tbl.cx - 2.1} cy={tbl.cy} r="0.58" fill="#c9b49a" stroke="#7c6556" strokeWidth="0.2" />
                  <circle cx={tbl.cx + 2.1} cy={tbl.cy} r="0.58" fill="#c9b49a" stroke="#7c6556" strokeWidth="0.2" />
                  <circle cx={tbl.cx} cy={tbl.cy - 1.9} r="0.58" fill="#c9b49a" stroke="#7c6556" strokeWidth="0.2" />
                  <circle cx={tbl.cx} cy={tbl.cy + 1.9} r="0.58" fill="#c9b49a" stroke="#7c6556" strokeWidth="0.2" />
                  <circle cx={tbl.cx} cy={tbl.cy} r="1.35" fill="#fffaf0" stroke="#7c6556" strokeWidth="0.32" />
                  <circle cx={tbl.cx} cy={tbl.cy} r="0.4" fill="#e97767" fillOpacity="0.55" />
                </g>
              ))}

              {/* Tray Return Carts */}
              <rect x="33.5" y="68.8" width="1.6" height="2.6" rx="0.3" fill="#b8dbd0" stroke="#4c6b5f" strokeWidth="0.28" />
              <rect x="70.5" y="68.8" width="1.6" height="2.6" rx="0.3" fill="#b8dbd0" stroke="#4c6b5f" strokeWidth="0.28" />

              {/* Bottom-Left Mall Entrance Escalators & Potted Planters */}
              <g>
                <rect x="4" y="92.5" width="9.5" height="4.4" rx="0.7" fill="#e7dcc8" stroke="#7c6556" strokeWidth="0.4" />
                {[5.6, 7.2, 8.8, 10.4, 12].map((sx) => (
                  <line key={sx} x1={sx} y1="92.9" x2={sx} y2="96.5" stroke="#8e7861" strokeWidth="0.3" />
                ))}
                <text x="8.75" y="91.6" textAnchor="middle" fontSize="1.6" fontWeight="700" fontFamily="monospace" fill="#6e5849">
                  ESCALATORS
                </text>

                <rect x="29.5" y="93" width="4.5" height="2.5" rx="1" fill="#cde5d6" stroke="#4f7c61" strokeWidth="0.32" />
                <circle cx="31" cy="94.2" r="0.75" fill="#68a37f" />
                <circle cx="32.6" cy="94.2" r="0.75" fill="#7ebd95" />
              </g>

              {/* Architectural Compass Rose Top-Right */}
              <g transform="translate(91.5, 9)">
                <circle cx="0" cy="0" r="3.6" fill="#faf3e6" fillOpacity="0.92" stroke="#8e7861" strokeWidth="0.4" />
                <polygon points="0,-2.6 0.75,0 0,-0.4 -0.75,0" fill="#a84234" />
                <polygon points="0,2.6 0.75,0 0,0.4 -0.75,0" fill="#8e7861" />
                <text x="0" y="-4.2" textAnchor="middle" fontSize="1.75" fontWeight="800" fontFamily="monospace" fill="#5c4a40">
                  N
                </text>
              </g>
            </svg>

            {/* Subtle Food Court Wing Callouts */}
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-0">
              <div className="absolute left-2.5 top-[2.5%] px-1.5 py-0.5 rounded bg-[#faf3e6]/85 border border-[#d6be7a] text-[9px] font-mono font-bold uppercase tracking-wider text-[#78540f]">
                VIP Crown Rotunda
              </div>
              <div className="absolute left-2.5 top-[22.5%] px-1.5 py-0.5 rounded bg-[#faf3e6]/85 border border-[#8ab8a6] text-[9px] font-mono font-bold uppercase tracking-wider text-[#265445]">
                Final Food Stands
              </div>
              <div className="absolute left-2.5 top-[48.5%] px-1.5 py-0.5 rounded bg-[#faf3e6]/85 border border-[#d99d91] text-[9px] font-mono font-bold uppercase tracking-wider text-[#8c3b2c]">
                Midtown Promenade
              </div>
              <div className="absolute right-3 top-[72%] px-1.5 py-0.5 rounded bg-[#faf3e6]/88 border border-[#c99b7b] text-[9px] font-mono font-bold uppercase tracking-wider text-[#73422c]">
                Fast Food Mall Strip
              </div>
            </div>

            {/* Branching Concourse Walkways SVG */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
            >
              {pathSegments.map((seg) => {
                if (seg.state === 'walked') {
                  return (
                    <g key={seg.id}>
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="#faf3e6"
                        strokeWidth={3.3}
                        strokeLinecap="round"
                      />
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="#b9e0ca"
                        strokeWidth={2.4}
                        strokeLinecap="round"
                      />
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="#256f49"
                        strokeWidth={1.15}
                        strokeLinecap="round"
                      />
                    </g>
                  );
                }

                if (seg.state === 'activeBranch') {
                  return (
                    <g key={seg.id}>
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="#fffaf0"
                        strokeWidth={3.5}
                        strokeLinecap="round"
                      />
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="#fde0d4"
                        strokeWidth={2.6}
                        strokeLinecap="round"
                      />
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="#d95848"
                        strokeWidth={1.35}
                        strokeDasharray="2.3 1.5"
                        strokeLinecap="round"
                      />
                    </g>
                  );
                }

                if (seg.state === 'openBranch') {
                  return (
                    <g key={seg.id}>
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="#fffaf0"
                        strokeWidth={2.9}
                        strokeLinecap="round"
                      />
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="#f6e7c5"
                        strokeWidth={2.1}
                        strokeLinecap="round"
                      />
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="#c98932"
                        strokeWidth={1.0}
                        strokeDasharray="2 1.8"
                        strokeLinecap="round"
                      />
                    </g>
                  );
                }

                return (
                  <g key={seg.id}>
                    <path
                      d={seg.d}
                      fill="none"
                      stroke="#faf3e6"
                      strokeOpacity={0.7}
                      strokeWidth={1.9}
                      strokeLinecap="round"
                    />
                    <path
                      d={seg.d}
                      fill="none"
                      stroke="#a7947d"
                      strokeOpacity={0.68}
                      strokeWidth={0.85}
                      strokeDasharray="1.4 1.8"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Mall Entry Marker Bottom-Left Launching Right Over Fast-Food Strip */}
            <div
              aria-hidden="true"
              className="absolute bottom-2 left-[20%] -translate-x-1/2 z-20 px-2.5 py-0.5 rounded-full bg-[#faf3e6]/96 border border-[#7c6556] text-[9px] sm:text-[9.5px] font-mono font-bold text-[#4a3931] whitespace-nowrap shadow-xs inline-flex items-center gap-1"
            >
              <MapPin className="w-3 h-3 text-[#d96152]" />
              <span>Mall Entry</span>
            </div>

            {/* 10 Interactive Toilet Stop Pins */}
            {TOURNAMENT_LADDER_NODES.map((node) => {
              const opp = ALL_COMPETITORS[node.competitorId];
              const isDefeated = defeatedNodeIds.includes(node.id);
              const isAvailable = availableNodeIds.includes(node.id);
              const isScouted = scoutedNode.id === node.id;
              const isActiveBranch = activeNode.id === node.id && isAvailable;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleTapStop(node)}
                  aria-pressed={isScouted}
                  style={{
                    left: `${node.mapPos.x}%`,
                    top: `${node.mapPos.y}%`
                  }}
                  aria-label={`${node.toiletStopName} vs ${opp.name} (${opp.poopBuildName})${isScouted ? ', selected' : ''}`}
                  className={`map-stop absolute -translate-x-1/2 -translate-y-1/2 z-20 w-[68px] sm:w-[98px] md:w-[110px] rounded-2xl border-2 px-1 py-1.5 sm:px-2 sm:py-2 text-center transition-all cursor-pointer active:scale-95 ${
                    isDefeated
                      ? isScouted
                        ? 'bg-[#d4eedf] border-[#265c40] ring-3 ring-[#4ba372]/35 shadow-md'
                        : 'bg-[#dff2e8] border-[#3d6e52] shadow-sm'
                      : isActiveBranch
                      ? 'venue-cream-card border-[#d95848] ring-4 ring-[#e97767]/38 shadow-[0_8px_18px_rgba(217,88,72,0.34)] -translate-y-[53%]'
                      : isAvailable
                      ? isScouted
                        ? 'venue-cream-card border-[#c98932] ring-3 ring-[#e5a94c]/35 shadow-md'
                        : 'venue-cream-card border-[#6e5849] hover:border-[#d95848] shadow-sm'
                      : isScouted
                      ? 'bg-[#f4ebdc] border-[#6e5849] ring-3 ring-[#8c7662]/35 shadow-md'
                      : 'bg-[#ebe1cf]/92 border-[#a89784] opacity-80 hover:opacity-100 hover:border-[#6e5849]'
                  }`}
                >
                  {/* Top Icon Pair: Toilet Stop + Challenger Avatar */}
                  <div className="relative flex items-center justify-center mb-1">
                    <div
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-[#5a463a]/70 flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isDefeated ? '#cde8d9' : node.tintHex
                      }}
                    >
                      <StallIcon nodeId={node.id} className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>

                    <div className="absolute -bottom-1 right-1 sm:right-2 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#faf3e6] border border-[#5a463a] flex items-center justify-center shadow-xs">
                      <RivalAvatar competitorId={opp.id} className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>

                    {node.isBoss && (
                      <Crown className="absolute -top-2 -left-0.5 w-4 h-4 text-[#b87b16] fill-[#f6e59d]" />
                    )}
                  </div>

                  {/* Stop Label & Target Length */}
                  <div className="text-[10px] sm:text-[11px] font-display font-bold text-[#2b211c] leading-tight truncate">
                    {node.shortStopLabel}
                  </div>
                  <div className="text-[9.5px] sm:text-[10px] font-mono text-[#5c4a40] tabular-nums truncate">
                    {opp.targetLength} cm
                  </div>

                  {/* Crisp State Pill */}
                  <div className="mt-1 flex justify-center">
                    {isDefeated ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#c5e5d3] border border-[#3d6e52] text-[9px] font-mono font-bold text-[#1d4f35]">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                        <span>Clear</span>
                      </span>
                    ) : isActiveBranch ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#fde0d4] border border-[#d95848] text-[9px] font-mono font-extrabold text-[#9e3124]">
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>Next</span>
                      </span>
                    ) : isAvailable ? (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-[#fcf4ce] border border-[#b5973b] text-[9px] font-mono font-bold text-[#6b5514]">
                        Open
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#dfd3bf] border border-[#9e8d7c] text-[9px] font-mono font-semibold text-[#5e4e44]">
                        <Lock className="w-2.5 h-2.5" />
                        <span className="hidden sm:inline">Locked</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Architectural Directory Map Key */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-[#faf3e6]/95 border-t-2 border-[#cbb79b] text-[10px] font-mono text-[#4a3931]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1.5 font-bold">
                <span className="w-4 h-1 rounded-full bg-[#256f49] inline-block" />
                <span>Cleared Route</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold">
                <span className="w-4 border-t-2 border-dashed border-[#d95848] inline-block" />
                <span>Active Branch</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 border-t-2 border-dashed border-[#c98932] inline-block" />
                <span>Open Choice</span>
              </span>
            </div>
            <span className="text-[#7c6556] font-bold uppercase tracking-wider">
              Level 2 · Restroom Directory
            </span>
          </div>
        </section>

        {/* RIGHT: Challenger Poo Build Scouting Dossier */}
        <aside
          aria-label="Challenger poo build dossier"
          className="lg:col-span-5 venue-cream-card rounded-3xl border-2 border-[#5a463a] p-3.5 sm:p-4 shadow-[0_14px_30px_rgba(59,44,34,0.14)] flex flex-col justify-between gap-3"
        >
          <div className="space-y-3">
            {/* Stop Header & Status */}
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl border-2 border-[#5a463a] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: scoutedNode.tintHex }}
                >
                  <StallIcon nodeId={scoutedNode.id} className="w-7 h-7" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#8f3828] truncate">
                    Stop {scoutedNode.tier + 1} · {scoutedNode.district}
                  </div>
                  <h3 className="text-base sm:text-lg font-display font-bold text-[#2b211c] leading-tight truncate">
                    {scoutedNode.toiletStopName}
                  </h3>
                  <div className="text-[11px] font-mono text-[#5c4a40] truncate">
                    {scoutedNode.arenaName}
                  </div>
                </div>
              </div>

              <span
                className={`px-2.5 py-1 rounded-xl border text-[11px] font-mono font-bold shrink-0 ${
                  isScoutedDefeated
                    ? 'bg-[#d5ecdf] border-[#3d6e52] text-[#1f4d34]'
                    : isScoutedAvailable
                    ? 'bg-[#fde0d4] border-[#d95848] text-[#9e3124]'
                    : 'bg-[#ebe1cf] border-[#9e8d7c] text-[#5e4e44]'
                }`}
              >
                {isScoutedDefeated ? 'Cleared' : isScoutedAvailable ? 'Open Now' : 'Locked'}
              </span>
            </div>

            {/* Challenger Profile Strip */}
            <div className="rounded-2xl bg-[#fffaf0]/92 border-2 border-[#cbb79b] p-2.5 flex items-center gap-2.5">
              <RivalAvatar competitorId={scoutedOpponent.id} className="w-11 h-11 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-display font-bold text-[#2b211c] truncate">
                    {scoutedOpponent.name}
                  </span>
                  <span className="text-[10.5px] font-mono font-bold text-[#6b5514] bg-[#fcf4ce] border border-[#c7ab4e] px-2 py-0.5 rounded-lg shrink-0">
                    {scoutedOppProfile.rpgArchetype}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-[#5c4a40] italic truncate mt-0.5">
                  &ldquo;{scoutedOpponent.dialogue}&rdquo;
                </p>
              </div>
            </div>

            {/* Live Spinning 3D Challenger Poo Build Showcase */}
            <div className="space-y-2">
              <RotatableSpecimenStage
                mealProfile={scoutedOppProfile}
                variant="compact"
                active={true}
                className="w-full h-[185px] sm:h-[205px]"
              />

              {/* Unique Poo Build Name + Trait Brief */}
              <div className="rounded-2xl bg-[#fffaf0]/95 border border-[#cbb79b] px-3 py-2 space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold text-[#8f3828] uppercase tracking-wider">
                    Rival Poo Build
                  </span>
                  <span className="text-sm font-display font-bold text-[#2b211c]">
                    {scoutedOpponent.poopBuildName}
                  </span>
                </div>
                <p className="text-[11.5px] font-mono text-[#4a3931] leading-snug">
                  {scoutedOpponent.poopTraitBrief}
                </p>

                {/* Rival's 3-Course Eaten Tray */}
                <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-[#e5d9c6]">
                  {[
                    { tag: 'Starter', item: scoutedOppProfile.side },
                    { tag: 'Main', item: scoutedOppProfile.main },
                    { tag: 'Drink', item: scoutedOppProfile.drink }
                  ].map(({ tag, item }) => (
                    <div
                      key={tag}
                      className="rounded-xl bg-[#faf3e6] border border-[#d6c4aa] px-1.5 py-1 flex items-center gap-1.5 min-w-0"
                    >
                      <MealComponentIcon itemId={item.id} className="w-4 h-4 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[8.5px] font-mono uppercase text-[#7c6556] font-bold">
                          {tag}
                        </div>
                        <div className="text-[10px] font-display font-bold text-[#2b211c] truncate">
                          {item.shortName}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Challenger Matchup Metrics (Tabular Nums) */}
            <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-center">
              <div className="rounded-xl bg-[#faf3e6] border border-[#cbb79b] px-2 py-1.5">
                <div className="text-[9.5px] text-[#6e5849] uppercase font-bold">Target</div>
                <div className="text-sm font-extrabold text-[#2b211c]">
                  {scoutedOpponent.targetLength} cm
                </div>
              </div>
              <div className="rounded-xl bg-[#faf3e6] border border-[#cbb79b] px-2 py-1.5">
                <div className="text-[9.5px] text-[#6e5849] uppercase font-bold">Pace</div>
                <div className="text-sm font-extrabold text-[#a84234]">
                  {scoutedOpponent.pushSpeed.toFixed(1)} cm/s
                </div>
              </div>
              <div className="rounded-xl bg-[#faf3e6] border border-[#cbb79b] px-2 py-1.5">
                <div className="text-[9.5px] text-[#6e5849] uppercase font-bold">Snap Limit</div>
                <div className="text-sm font-extrabold text-[#2b6b4c]">
                  {scoutedOpponent.tensileLimit} cm
                </div>
              </div>
            </div>

            {isScoutedLocked && prerequisiteLabels.length > 0 && (
              <div className="rounded-xl bg-[#f3ead8] border border-[#b39d82] px-3 py-2 text-[11px] font-mono text-[#5c4a40] flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 shrink-0 text-[#8a6d56]" />
                <span>
                  Unlock by clearing{' '}
                  <strong className="text-[#2b211c]">{prerequisiteLabels.join(' or ')}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons Footer */}
          <div className="space-y-2 pt-1 border-t border-[#dfd1bc]">
            {/* Player Counter-Build Strip */}
            <button
              type="button"
              onClick={onCustomizeFighter}
              className="plaque-btn w-full min-h-[44px] px-3 rounded-xl flex items-center justify-between gap-2 text-xs font-bold text-[#2b211c] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <PlayerSkinAvatar skinId={playerSkinId} className="w-6 h-6 shrink-0" />
                <span className="truncate">
                  Your Build: {mealProfile.rpgArchetype} ({mealProfile.main.shortName})
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-[#a84234] shrink-0">
                <UtensilsCrossed className="w-3.5 h-3.5" />
                <span>Prep Counter-Meal</span>
              </span>
            </button>

            {isScoutedAvailable ? (
              <button
                type="button"
                onClick={() => onFightChallenger(scoutedNode)}
                className="plaque-btn-coral w-full min-h-[54px] px-5 rounded-2xl font-display font-bold tracking-wide text-[#231714] text-lg active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Swords className="w-5 h-5" />
                <span>Enter {scoutedNode.shortStopLabel}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setScoutedNodeId(activeNode.id);
                }}
                className="plaque-btn-butter w-full min-h-[50px] px-5 rounded-2xl font-display font-bold tracking-wide text-[#2b211c] text-base active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Compass className="w-5 h-5" />
                <span>Jump to Open Stop ({activeNode.shortStopLabel})</span>
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
