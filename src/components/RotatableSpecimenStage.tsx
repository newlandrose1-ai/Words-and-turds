import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, RotateCw, Target, UtensilsCrossed, X } from 'lucide-react';
import { ComposedMealProfile, PlayerSkinId, SnipRecord } from '../types/game';
import { CrownGoldIcon, MealComponentIcon } from './GameIcons';

export type InspectIngredientKind =
  | 'corn'
  | 'chili'
  | 'mac'
  | 'oat'
  | 'flax'
  | 'tots'
  | 'popcorn'
  | 'fries'
  | 'pickle';

interface IngredientCalloutMeta {
  kind: InspectIngredientKind;
  chipLabel: string;
  mealItemId: string;
  dishTitle: string;
  statSummary: string;
  accentDot: string;
}

const CALLOUT_BY_KIND: Record<InspectIngredientKind, IngredientCalloutMeta> = {
  corn: {
    kind: 'corn',
    chipLabel: 'Corn',
    mealItemId: 'corn_cup',
    dishTitle: 'Buttered Sweet Corn Cup',
    statSummary: '+22% Grade · +8% Grip · -8% Risk',
    accentDot: '#facc15'
  },
  chili: {
    kind: 'chili',
    chipLabel: 'Chili',
    mealItemId: 'chili_crisps',
    dishTitle: 'Blistered Chili Crisps',
    statSummary: '+14% Rate · +28% Slap · +12% Score',
    accentDot: '#dc2626'
  },
  mac: {
    kind: 'mac',
    chipLabel: 'Macaroni',
    mealItemId: 'mac_cup',
    dishTitle: 'Elbow Mac & Crunch Cup',
    statSummary: '+28% Mass · +22% Slap · +12% Girth',
    accentDot: '#fbbf24'
  },
  oat: {
    kind: 'oat',
    chipLabel: 'Oats & Flax',
    mealItemId: 'oat_seeds',
    dishTitle: 'Toasted Oat & Flax Cluster',
    statSummary: '+26% Grip · -16% Strain · -10% Risk',
    accentDot: '#a3e635'
  },
  flax: {
    kind: 'flax',
    chipLabel: 'Oats & Flax',
    mealItemId: 'oat_seeds',
    dishTitle: 'Toasted Oat & Flax Cluster',
    statSummary: '+26% Grip · -16% Strain · -10% Risk',
    accentDot: '#44403c'
  },
  tots: {
    kind: 'tots',
    chipLabel: 'Bacon Tots',
    mealItemId: 'crumble_tots',
    dishTitle: 'Bacon & Jalapeno Tots',
    statSummary: '+24% Slap · +10% Mass · +6% Score',
    accentDot: '#b91c1c'
  },
  popcorn: {
    kind: 'popcorn',
    chipLabel: 'Popcorn',
    mealItemId: 'popcorn_bucket',
    dishTitle: 'Loaded Popcorn Bucket',
    statSummary: '+16% Grade · +18% Gas Relief · +5% Girth',
    accentDot: '#fef08a'
  },
  fries: {
    kind: 'fries',
    chipLabel: 'Fries',
    mealItemId: 'sesame_fries',
    dishTitle: 'Sesame Scallion Fries',
    statSummary: '+14% Rate · +8% Grip · +5% Score',
    accentDot: '#f59e0b'
  },
  pickle: {
    kind: 'pickle',
    chipLabel: 'Pickles',
    mealItemId: 'pickle_rings',
    dishTitle: 'Dill Pickle & Onion Rings',
    statSummary: '+10% Girth · +10% Mass · +16% Slap',
    accentDot: '#84cc16'
  }
};

function getStarterKind(sideId: string): InspectIngredientKind {
  switch (sideId) {
    case 'chili_crisps':
      return 'chili';
    case 'mac_cup':
      return 'mac';
    case 'oat_seeds':
      return 'oat';
    case 'crumble_tots':
      return 'tots';
    case 'popcorn_bucket':
      return 'popcorn';
    case 'sesame_fries':
      return 'fries';
    case 'pickle_rings':
      return 'pickle';
    case 'corn_cup':
    default:
      return 'corn';
  }
}

interface SurfaceChunk {
  id: number;
  kind: InspectIngredientKind;
  u: number;
  theta: number;
  scale: number;
  tilt: number;
}

interface HitTarget {
  id: number;
  kind: InspectIngredientKind;
  x: number;
  y: number;
  r: number;
}

const seeded = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function buildSurfaceChunks(sideId: string): SurfaceChunk[] {
  const primary = getStarterKind(sideId);
  const secondaryPool: InspectIngredientKind[] = ['corn', 'chili', 'mac', 'oat', 'flax'];
  const count = 26;
  return Array.from({ length: count }, (_, i) => {
    const kind: InspectIngredientKind =
      i % 3 !== 2 ? primary : secondaryPool[i % secondaryPool.length];
    return {
      id: i,
      kind,
      u: 0.1 + (i / (count - 1)) * 0.8 + (seeded(i * 19 + 3) - 0.5) * 0.04,
      theta: (i * 2.39996 + seeded(i * 31 + 7) * 0.45) % (Math.PI * 2),
      scale: 0.92 + seeded(i * 43 + 11) * 0.34,
      tilt: (seeded(i * 59 + 13) - 0.5) * 2.2
    };
  });
}

interface RotatableSpecimenStageProps {
  mealProfile: ComposedMealProfile;
  playerSkinId?: PlayerSkinId;
  variant?: 'fullscreen' | 'embedded' | 'compact';
  active?: boolean;
  latestRecord?: SnipRecord | null;
  onClose?: () => void;
  onOpenFullscreen?: () => void;
  onEditLoadout?: () => void;
  onStartPrecisionTrial?: () => void;
  onSelectStarter?: (sideId: string) => void;
  showMultipliers?: boolean;
  className?: string;
}

export const RotatableSpecimenStage: React.FC<RotatableSpecimenStageProps> = ({
  mealProfile,
  variant = 'embedded',
  active = true,
  latestRecord,
  onClose,
  onOpenFullscreen,
  onEditLoadout,
  onStartPrecisionTrial,
  onSelectStarter,
  showMultipliers = false,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const profileRef = useRef<ComposedMealProfile>(mealProfile);
  profileRef.current = mealProfile;

  const rotationRef = useRef<number>(0.42);
  const velocityRef = useRef<number>(0);
  const pokeRef = useRef<number>(0);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    lastX: number;
    startY: number;
    movedPx: number;
  }>({ active: false, startX: 0, lastX: 0, startY: 0, movedPx: 0 });
  const hitTargetsRef = useRef<HitTarget[]>([]);

  const starterKind: InspectIngredientKind = getStarterKind(mealProfile.side.id);

  const [selectedKind, setSelectedKind] = useState<InspectIngredientKind>(starterKind);
  const [selectedChunkId, setSelectedChunkId] = useState<number | null>(null);
  const [angleDeg, setAngleDeg] = useState<number>(24);

  const selectedKindRef = useRef<InspectIngredientKind>(selectedKind);
  selectedKindRef.current = selectedKind;
  const selectedChunkIdRef = useRef<number | null>(selectedChunkId);
  selectedChunkIdRef.current = selectedChunkId;

  useEffect(() => {
    setSelectedKind(starterKind);
    setSelectedChunkId(null);
  }, [starterKind]);

  useEffect(() => {
    if (active && variant === 'fullscreen') {
      rotationRef.current = 0.42;
      velocityRef.current = 0;
      setAngleDeg(24);
    }
  }, [active, variant]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let running = true;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      if (!running) return;
      const elapsed = (now - startTime) * 0.001;
      const p = profileRef.current;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      if (!dragStateRef.current.active && Math.abs(velocityRef.current) > 0.0004) {
        rotationRef.current += velocityRef.current;
        velocityRef.current *= 0.92;
      }
      pokeRef.current *= 0.9;

      const rot = rotationRef.current;
      const poke = pokeRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // 1. Soft pastel bathroom tile & light grime backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#e8f2ec');
      bgGrad.addColorStop(0.55, '#d9eae1');
      bgGrad.addColorStop(1, '#c8ddd2');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const tileW = 34;
      const tileH = 24;
      for (let row = 0, ty = 0; ty < height; row++, ty += tileH) {
        const off = (row % 2) * (tileW * 0.5);
        for (let col = -1, tx = off - tileW; tx < width; col++, tx += tileW) {
          const hsh = seeded(row * 37 + col * 19);
          if (hsh > 0.8) {
            ctx.fillStyle = 'rgba(246, 229, 157, 0.22)';
            ctx.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
          } else if (hsh < 0.16) {
            ctx.fillStyle = 'rgba(246, 197, 175, 0.16)';
            ctx.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
          }
          ctx.fillStyle = 'rgba(255, 252, 245, 0.35)';
          ctx.fillRect(tx + 1, ty + 1, tileW - 2, 1.3);
        }
      }

      ctx.strokeStyle = 'rgba(84, 70, 58, 0.17)';
      ctx.lineWidth = 1;
      for (let row = 0, gy = 0; gy < height; row++, gy += tileH) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
        const off = (row % 2) * (tileW * 0.5);
        for (let gx = off; gx < width; gx += tileW) {
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx, Math.min(height, gy + tileH));
          ctx.stroke();
        }
      }

      const stainPositions = [
        { x: width * 0.14, y: height * 0.16, r: width * 0.28 },
        { x: width * 0.86, y: height * 0.72, r: width * 0.32 }
      ];
      for (const st of stainPositions) {
        const sg = ctx.createRadialGradient(st.x, st.y, 4, st.x, st.y, st.r);
        sg.addColorStop(0, 'rgba(156, 122, 82, 0.14)');
        sg.addColorStop(1, 'rgba(156, 122, 82, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, width, height);
      }

      const vignette = ctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        Math.min(width, height) * 0.25,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.72
      );
      vignette.addColorStop(0, 'rgba(255, 250, 240, 0)');
      vignette.addColorStop(1, 'rgba(72, 58, 46, 0.22)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      // 2. Massive Centered Turd Geometry
      const isCompactMode = variant === 'compact';
      const isCompactH = height < 520;
      const topY = isCompactMode ? 32 : isCompactH ? 48 : 68;
      const botReserve = isCompactMode
        ? 26
        : variant === 'fullscreen'
        ? isCompactH
          ? 168
          : 206
        : isCompactH
        ? 132
        : 172;
      const botY = height - botReserve;
      const cx = width * (isCompactMode ? 0.5 : showMultipliers ? 0.49 : 0.53);
      const turdHeight = Math.max(96, botY - topY);
      const baseR =
        Math.min(width * (isCompactMode ? 0.16 : 0.21), turdHeight * 0.2) *
        Math.min(1.28, Math.max(0.9, p.girthScale));
      const floatY = Math.sin(elapsed * 1.55) * 3;

      const colors = p.specimenColors;
      const mainId = p.main.id;
      const drinkId = p.drink.id;

      const halo = ctx.createRadialGradient(
        cx,
        (topY + botY) * 0.48,
        baseR * 0.5,
        cx,
        (topY + botY) * 0.48,
        baseR * 3.8
      );
      halo.addColorStop(0, 'rgba(255, 244, 214, 0.55)');
      halo.addColorStop(0.55, 'rgba(246, 197, 175, 0.22)');
      halo.addColorStop(1, 'rgba(217, 234, 225, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      const floorShadow = ctx.createRadialGradient(cx, botY + 18, 8, cx, botY + 18, baseR * 2.1);
      floorShadow.addColorStop(0, 'rgba(43, 33, 28, 0.28)');
      floorShadow.addColorStop(1, 'rgba(43, 33, 28, 0)');
      ctx.fillStyle = floorShadow;
      ctx.beginPath();
      ctx.ellipse(cx, botY + 18, baseR * 1.9, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      const segCount = 22;
      const nodes: Array<{ x: number; y: number; radius: number }> = [];
      for (let i = 0; i < segCount; i++) {
        const u = i / (segCount - 1);
        const y = topY + floatY + u * turdHeight;
        const curveX =
          Math.sin(u * Math.PI * 1.45 + rot) * (baseR * 0.34) +
          Math.cos(u * Math.PI * 0.85 - rot * 0.5) * (baseR * 0.14) +
          Math.sin(elapsed * 22 + i * 0.5) * poke * 6;

        let taper = 0.85 + Math.sin(u * Math.PI) * 0.26;
        if (u > 0.78) taper *= 1 - (u - 0.78) * 0.82;
        if (u < 0.14) taper *= 0.84 + (u / 0.14) * 0.16;
        if (mainId === 'chili_mac' || mainId === 'double_burger' || drinkId === 'cheddar_malt') {
          taper *= u > 0.45 ? 1.1 : 0.96;
        } else if (mainId === 'rye_braid') {
          taper *= 1.03 + Math.sin(i * 1.7 + rot) * 0.08;
        } else if (mainId === 'truffle_melt') {
          taper *= 1.01;
        } else if (mainId === 'squid_dog') {
          taper *= 0.94;
        }

        nodes.push({
          x: cx + curveX,
          y,
          radius: Math.max(16, baseR * taper * (1 + poke * 0.04))
        });
      }

      const leftPts: Array<{ x: number; y: number }> = [];
      const rightPts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < nodes.length; i++) {
        const curr = nodes[i];
        const prev = nodes[Math.max(0, i - 1)];
        const next = nodes[Math.min(nodes.length - 1, i + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        const leftMod = 1 + Math.sin(i * 1.2 + rot * 0.8) * 0.08;
        const rightMod = 1 + Math.sin(i * 1.2 + rot * 0.8 + 0.9) * 0.08;

        leftPts.push({
          x: curr.x + nx * curr.radius * leftMod,
          y: curr.y + ny * curr.radius * leftMod
        });
        rightPts.push({
          x: curr.x - nx * curr.radius * rightMod,
          y: curr.y - ny * curr.radius * rightMod
        });
      }

      const head = nodes[0];
      const tip = nodes[nodes.length - 1];

      const buildTurdPath = () => {
        ctx.beginPath();
        ctx.moveTo(leftPts[0].x, leftPts[0].y);
        ctx.quadraticCurveTo(head.x, head.y - head.radius * 0.88, rightPts[0].x, rightPts[0].y);
        for (let i = 0; i < rightPts.length - 1; i++) {
          const mx = (rightPts[i].x + rightPts[i + 1].x) * 0.5;
          const my = (rightPts[i].y + rightPts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(rightPts[i].x, rightPts[i].y, mx, my);
        }
        const lastR = rightPts[rightPts.length - 1];
        ctx.lineTo(lastR.x, lastR.y);
        ctx.quadraticCurveTo(
          tip.x,
          tip.y + tip.radius * 1.04,
          leftPts[leftPts.length - 1].x,
          leftPts[leftPts.length - 1].y
        );
        for (let i = leftPts.length - 1; i > 0; i--) {
          const mx = (leftPts[i].x + leftPts[i - 1].x) * 0.5;
          const my = (leftPts[i].y + leftPts[i - 1].y) * 0.5;
          ctx.quadraticCurveTo(leftPts[i].x, leftPts[i].y, mx, my);
        }
        ctx.closePath();
      };

      ctx.save();
      ctx.translate(10, 10);
      buildTurdPath();
      ctx.fillStyle = 'rgba(43, 33, 28, 0.22)';
      ctx.fill();
      ctx.restore();

      const bodyGrad = ctx.createLinearGradient(
        cx - baseR * 1.25,
        topY,
        cx + baseR * 1.25,
        topY + 40
      );
      bodyGrad.addColorStop(0, colors[0]);
      bodyGrad.addColorStop(0.5, colors[1]);
      bodyGrad.addColorStop(1, colors[2]);
      ctx.fillStyle = bodyGrad;
      buildTurdPath();
      ctx.fill();

      ctx.save();
      buildTurdPath();
      ctx.clip();

      const sss = ctx.createRadialGradient(
        cx - baseR * 0.35,
        topY + turdHeight * 0.42,
        baseR * 0.4,
        cx,
        topY + turdHeight * 0.45,
        baseR * 2.4
      );
      sss.addColorStop(0, 'rgba(255, 204, 136, 0.28)');
      sss.addColorStop(0.62, 'rgba(218, 114, 58, 0.16)');
      sss.addColorStop(1, 'rgba(110, 44, 16, 0)');
      ctx.fillStyle = sss;
      ctx.fillRect(cx - baseR * 3, topY - 40, baseR * 6, turdHeight + 80);

      ctx.strokeStyle = 'rgba(24, 10, 3, 0.36)';
      ctx.lineWidth = Math.max(14, baseR * 0.48);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i++) {
        const pt = nodes[i];
        const sx = pt.x + pt.radius * 0.68;
        if (i === 0) ctx.moveTo(sx, pt.y);
        else ctx.lineTo(sx, pt.y);
      }
      ctx.stroke();

      for (let i = 0; i < nodes.length; i++) {
        const pt = nodes[i];
        for (let m = 0; m < 4; m++) {
          const theta = (i * 1.7 + m * 1.57 + rot) % (Math.PI * 2);
          const vis = Math.cos(theta);
          if (vis < -0.15) continue;
          const mx = pt.x + Math.sin(theta) * pt.radius * 0.78;
          const my = pt.y + (seeded(i * 29 + m * 7) - 0.5) * 14;
          const mr = (3.0 + seeded(i * 13 + m * 19) * 3.5) * (0.65 + vis * 0.35);
          ctx.fillStyle = m % 2 === 0 ? 'rgba(34, 15, 6, 0.16)' : 'rgba(255, 224, 180, 0.14)';
          ctx.beginPath();
          ctx.ellipse(mx, my, mr * 1.3, mr * 0.85, seeded(i + m) * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = 2; i < nodes.length - 1; i += 2) {
        const pt = nodes[i];
        ctx.strokeStyle = 'rgba(36, 15, 4, 0.34)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, pt.radius * 0.88, 5.2, 0, 0.1, Math.PI - 0.1);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 232, 198, 0.24)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(pt.x - 1, pt.y + 2.2, pt.radius * 0.75, 3.8, 0, 0.25, Math.PI - 0.35);
        ctx.stroke();
      }

      // 3D Main & Drink Signature Interior Streaks / Pearls / Glaze
      for (let i = 1; i < nodes.length - 1; i++) {
        const pt = nodes[i];
        const r1 = seeded(i * 23 + 5);
        const r2 = seeded(i * 47 + 11);
        const r3 = seeded(i * 71 + 19);

        if (mainId === 'double_burger') {
          ctx.fillStyle = r3 > 0.4 ? 'rgba(250, 204, 21, 0.56)' : 'rgba(92, 45, 12, 0.48)';
          ctx.beginPath();
          ctx.ellipse(pt.x + (r1 - 0.5) * pt.radius * 0.7, pt.y, pt.radius * 0.42, 3.6, (r2 - 0.5) * 0.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (mainId === 'truffle_melt') {
          ctx.fillStyle = r2 > 0.45 ? 'rgba(245, 235, 224, 0.62)' : 'rgba(41, 37, 36, 0.55)';
          ctx.beginPath();
          ctx.ellipse(pt.x + (r1 - 0.5) * pt.radius * 0.85, pt.y, 4.2, 2.2, r3 * 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (mainId === 'squid_dog') {
          ctx.fillStyle = r3 > 0.4 ? 'rgba(163, 230, 53, 0.78)' : 'rgba(233, 213, 255, 0.52)';
          ctx.beginPath();
          ctx.arc(pt.x + (r1 - 0.5) * pt.radius * 0.9, pt.y + (r2 - 0.5) * 8, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }

        if (drinkId === 'blue_slushie') {
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.68)';
          ctx.lineWidth = 3.0;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pt.x - pt.radius * 0.65, pt.y - 3);
          ctx.quadraticCurveTo(pt.x, pt.y + 4, pt.x + pt.radius * 0.65, pt.y - 2);
          ctx.stroke();
        } else if (drinkId === 'boba_milk_tea') {
          ctx.fillStyle = '#26140e';
          ctx.beginPath();
          ctx.arc(pt.x + (r3 - 0.5) * pt.radius * 1.0, pt.y + (r1 - 0.5) * 7, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 244, 224, 0.6)';
          ctx.beginPath();
          ctx.arc(pt.x + (r3 - 0.5) * pt.radius * 1.0 - 1, pt.y + (r1 - 0.5) * 7 - 1, 1.0, 0, Math.PI * 2);
          ctx.fill();
        } else if (drinkId === 'garlic_ramen') {
          ctx.fillStyle = r2 > 0.35 ? 'rgba(253, 224, 71, 0.62)' : '#65a30d';
          ctx.beginPath();
          ctx.arc(pt.x + (r3 - 0.5) * pt.radius * 1.05, pt.y + (r1 - 0.5) * 7, 2.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (drinkId === 'prune_fizz') {
          const floatOffset = ((elapsed * 16 + i * 7) % 14) - 7;
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
          ctx.fillStyle = 'rgba(224, 242, 254, 0.38)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(pt.x + (r3 - 0.5) * pt.radius * 1.05, pt.y - floatOffset * 0.45, 2.6 + r2 * 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      ctx.strokeStyle =
        drinkId === 'blue_slushie'
          ? 'rgba(186, 230, 253, 0.58)'
          : drinkId === 'triple_espresso' || drinkId === 'boba_milk_tea'
          ? 'rgba(253, 230, 138, 0.6)'
          : 'rgba(255, 255, 255, 0.48)';
      ctx.lineWidth = Math.max(6, baseR * 0.22);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 1; i < nodes.length - 1; i++) {
        const pt = nodes[i];
        const hx = pt.x - pt.radius * 0.44;
        if (i === 1) ctx.moveTo(hx, pt.y);
        else ctx.lineTo(hx, pt.y);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.84)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 2; i < nodes.length - 2; i++) {
        const pt = nodes[i];
        const hx = pt.x - pt.radius * 0.49;
        if (i === 2) ctx.moveTo(hx, pt.y);
        else if (i % 3 !== 0) ctx.lineTo(hx, pt.y);
        else ctx.moveTo(hx, pt.y);
      }
      ctx.stroke();

      ctx.restore();

      ctx.strokeStyle = '#2b211c';
      ctx.lineWidth = 3.6;
      ctx.lineJoin = 'round';
      buildTurdPath();
      ctx.stroke();

      // 3. Draw 3/4 Rotating Surface & Protruding Ingredients
      const nextHitTargets: HitTarget[] = [];
      const activeKind = selectedKindRef.current;
      const activeChunkId = selectedChunkIdRef.current;

      const interpNode = (u: number) => {
        const f = Math.max(0, Math.min(nodes.length - 1.001, u * (nodes.length - 1)));
        const idx = Math.floor(f);
        const frac = f - idx;
        const a = nodes[idx];
        const b = nodes[idx + 1];
        return {
          x: a.x + (b.x - a.x) * frac,
          y: a.y + (b.y - a.y) * frac,
          radius: a.radius + (b.radius - a.radius) * frac
        };
      };

      const surfaceChunks = buildSurfaceChunks(p.side.id);
      const projected = surfaceChunks.map((chunk) => {
        const rel = chunk.theta + rot;
        const cosZ = Math.cos(rel);
        const sinX = Math.sin(rel);
        return { chunk, cosZ, sinX };
      })
        .filter((item) => item.cosZ > -0.35)
        .sort((a, b) => a.cosZ - b.cosZ);

      for (const { chunk, cosZ, sinX } of projected) {
        const spine = interpNode(chunk.u);
        const isRim = Math.abs(sinX) > 0.7;
        const xOffset = sinX * spine.radius * (isRim ? 0.98 : 0.78);
        const cxPos = spine.x + xOffset;
        const cyPos = spine.y;
        const sc = (baseR / 38) * chunk.scale * (0.82 + Math.max(0, cosZ) * 0.25);
        const isHighlighted =
          activeChunkId !== null ? chunk.id === activeChunkId : chunk.kind === activeKind;

        ctx.fillStyle = 'rgba(34, 15, 6, 0.44)';
        ctx.beginPath();
        ctx.ellipse(
          cxPos + 1.2 * sc,
          cyPos + 1.5 * sc,
          7.2 * sc,
          5.2 * sc,
          chunk.tilt,
          0,
          Math.PI * 2
        );
        ctx.fill();

        if (chunk.kind === 'corn') {
          const kGrad = ctx.createRadialGradient(
            cxPos - 1.8 * sc,
            cyPos - 1.6 * sc,
            0.5,
            cxPos,
            cyPos,
            6.8 * sc
          );
          kGrad.addColorStop(0, '#fef9c3');
          kGrad.addColorStop(0.5, '#facc15');
          kGrad.addColorStop(1, '#ca8a04');
          ctx.fillStyle = kGrad;
          ctx.strokeStyle = '#5c2d0c';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(cxPos, cyPos, 6.4 * sc, 4.9 * sc, chunk.tilt, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.beginPath();
          ctx.arc(cxPos - 1.7 * sc, cyPos - 1.4 * sc, 1.5 * sc, 0, Math.PI * 2);
          ctx.fill();
        } else if (chunk.kind === 'chili') {
          ctx.save();
          ctx.translate(cxPos, cyPos);
          ctx.rotate(chunk.tilt);
          ctx.fillStyle = '#ef4444';
          ctx.strokeStyle = '#6b1212';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-8.5 * sc, -2.4 * sc);
          ctx.quadraticCurveTo(0, -8.2 * sc, 9.2 * sc, -1.2 * sc);
          ctx.quadraticCurveTo(1.5 * sc, 5.2 * sc, -8.5 * sc, -2.4 * sc);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = 'rgba(254, 215, 215, 0.85)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-4.2 * sc, -2.2 * sc);
          ctx.quadraticCurveTo(0, -5.2 * sc, 5.0 * sc, -1.6 * sc);
          ctx.stroke();
          ctx.restore();
        } else if (chunk.kind === 'mac') {
          ctx.save();
          ctx.translate(cxPos, cyPos);
          ctx.rotate(chunk.tilt + sinX * 0.6);
          ctx.strokeStyle = '#6e360c';
          ctx.lineWidth = 7.4 * sc;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, 6.4 * sc, 0.2, Math.PI * 1.05);
          ctx.stroke();

          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 5.2 * sc;
          ctx.beginPath();
          ctx.arc(0, 0, 6.4 * sc, 0.2, Math.PI * 1.05);
          ctx.stroke();

          ctx.strokeStyle = '#fef9c3';
          ctx.lineWidth = 1.6 * sc;
          ctx.beginPath();
          ctx.arc(-0.5 * sc, -0.5 * sc, 6.4 * sc, 0.35, Math.PI * 0.85);
          ctx.stroke();
          ctx.restore();
        } else if (chunk.kind === 'oat') {
          ctx.save();
          ctx.translate(cxPos, cyPos);
          ctx.rotate(chunk.tilt);
          ctx.fillStyle = '#fde68a';
          ctx.strokeStyle = '#6e360c';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.ellipse(0, 0, 7.6 * sc, 3.0 * sc, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = 'rgba(120, 53, 15, 0.58)';
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.moveTo(-4.5 * sc, 0);
          ctx.lineTo(4.5 * sc, 0);
          ctx.stroke();
          ctx.restore();
        } else if (chunk.kind === 'tots') {
          ctx.save();
          ctx.translate(cxPos, cyPos);
          ctx.rotate(chunk.tilt);
          ctx.fillStyle = '#fbbf24';
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 1.35;
          ctx.fillRect(-4.6 * sc, -3.8 * sc, 9.2 * sc, 7.6 * sc);
          ctx.strokeRect(-4.6 * sc, -3.8 * sc, 9.2 * sc, 7.6 * sc);
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.arc(1.8 * sc, -1.2 * sc, 1.8 * sc, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (chunk.kind === 'popcorn') {
          ctx.save();
          ctx.translate(cxPos, cyPos);
          ctx.fillStyle = '#fef9c3';
          ctx.strokeStyle = '#b45309';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(-2.6 * sc, 0.5 * sc, 3.8 * sc, 0, Math.PI * 2);
          ctx.arc(2.6 * sc, -0.5 * sc, 4.1 * sc, 0, Math.PI * 2);
          ctx.arc(0, 2.8 * sc, 3.4 * sc, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else if (chunk.kind === 'fries') {
          ctx.save();
          ctx.translate(cxPos, cyPos);
          ctx.rotate(chunk.tilt);
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 1.25;
          ctx.fillRect(-7.5 * sc, -2.2 * sc, 15.0 * sc, 4.4 * sc);
          ctx.strokeRect(-7.5 * sc, -2.2 * sc, 15.0 * sc, 4.4 * sc);
          ctx.fillStyle = '#1c1917';
          ctx.beginPath();
          ctx.arc(-2.5 * sc, 0, 1.0 * sc, 0, Math.PI * 2);
          ctx.arc(3.0 * sc, -0.5 * sc, 1.0 * sc, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (chunk.kind === 'pickle') {
          ctx.save();
          ctx.translate(cxPos, cyPos);
          ctx.fillStyle = '#84cc16';
          ctx.strokeStyle = '#365314';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, 5.4 * sc, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#d9f99d';
          ctx.beginPath();
          ctx.arc(0, 0, 2.1 * sc, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(cxPos, cyPos);
          ctx.rotate(chunk.tilt);
          ctx.fillStyle = '#292524';
          ctx.strokeStyle = '#0c0a09';
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.ellipse(0, 0, 4.4 * sc, 2.4 * sc, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(253, 230, 138, 0.55)';
          ctx.beginPath();
          ctx.arc(-1.2 * sc, -0.6 * sc, 0.9 * sc, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (isHighlighted && cosZ > 0.1) {
          const pulse = 1 + Math.sin(elapsed * 5.2) * 0.12;
          ctx.strokeStyle = 'rgba(233, 119, 103, 0.88)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(cxPos, cyPos, 11.5 * sc * pulse, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (cosZ > -0.1) {
          nextHitTargets.push({
            id: chunk.id,
            kind: chunk.kind,
            x: cxPos,
            y: cyPos,
            r: Math.max(18, 13 * sc)
          });
        }
      }

      hitTargetsRef.current = nextHitTargets;

      // 4. Viscous Soft Drips + Falling Droplets
      const dripIndices = [
        Math.floor(nodes.length * 0.62),
        Math.floor(nodes.length * 0.82),
        nodes.length - 1
      ];
      for (let d = 0; d < dripIndices.length; d++) {
        const dn = nodes[dripIndices[d]];
        if (!dn) continue;
        const cycle = (elapsed * 0.48 + d * 0.36) % 1;
        const dripLen = 10 + cycle * 9;
        const dx =
          d === dripIndices.length - 1
            ? dn.x + 2
            : d === 0
            ? dn.x - dn.radius * 0.55
            : dn.x + dn.radius * 0.58;
        const dy = dn.y + (d === dripIndices.length - 1 ? dn.radius * 0.94 : 6);

        ctx.fillStyle = colors[1];
        ctx.strokeStyle = '#2b211c';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(dx - 4.2, dy);
        ctx.quadraticCurveTo(dx - 4.8, dy + dripLen * 0.6, dx, dy + dripLen);
        ctx.quadraticCurveTo(dx + 4.8, dy + dripLen * 0.6, dx + 4.2, dy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(dx - 1, dy + dripLen * 0.62, 1.3, 0, Math.PI * 2);
        ctx.fill();

        if (d === dripIndices.length - 1) {
          const dropPhase = (elapsed * 0.62) % 1;
          const dropY = dy + dripLen + 6 + dropPhase * 32;
          const dropAlpha = Math.max(0, 1 - dropPhase * 1.05);
          ctx.save();
          ctx.globalAlpha = dropAlpha;
          ctx.fillStyle = colors[1];
          ctx.strokeStyle = '#2b211c';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(dx, dropY, 3.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // 5. Soft Steam Rising
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.74)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let w = 0; w < 4; w++) {
        const idx = Math.min(nodes.length - 1, Math.floor(((w + 1) * nodes.length) / 5));
        const n = nodes[idx];
        const side = w % 2 === 0 ? -1 : 1;
        const wx = n.x + side * (n.radius + 14);
        const progress = (elapsed * 0.35 + w * 0.27) % 1;
        const wy = n.y - progress * 34;
        ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.75;
        ctx.beginPath();
        ctx.moveTo(wx, wy + 16);
        ctx.quadraticCurveTo(wx + side * 8, wy + 6, wx - side * 2, wy - 10);
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore();
      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      running = false;
      cancelAnimationFrame(rafId);
    };
  }, [active, variant, showMultipliers]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      startY: e.clientY,
      movedPx: 0
    };
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.lastX;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.movedPx = Math.max(
      dragStateRef.current.movedPx,
      Math.hypot(e.clientX - dragStateRef.current.startX, e.clientY - dragStateRef.current.startY)
    );
    const deltaRot = dx * 0.012;
    rotationRef.current += deltaRot;
    velocityRef.current = deltaRot * 0.85;
    const deg = ((Math.round((rotationRef.current * 180) / Math.PI) % 360) + 360) % 360;
    setAngleDeg(deg);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasTap = dragStateRef.current.movedPx < 10;
    dragStateRef.current.active = false;
    if (wasTap) {
      const rect = e.currentTarget.getBoundingClientRect();
      const tapX = e.clientX - rect.left;
      const tapY = e.clientY - rect.top;
      let closest: HitTarget | null = null;
      let bestDist = Infinity;
      for (const t of hitTargetsRef.current) {
        const dist = Math.hypot(tapX - t.x, tapY - t.y);
        if (dist <= t.r + 12 && dist < bestDist) {
          bestDist = dist;
          closest = t;
        }
      }
      if (closest) {
        setSelectedKind(closest.kind);
        setSelectedChunkId(closest.id);
        pokeRef.current = 0.7;
      } else {
        pokeRef.current = 1.0;
      }
    }
  };

  const activeCallout = CALLOUT_BY_KIND[selectedKind];
  const caliberCm = (mealProfile.girthScale * 3.8).toFixed(1);
  const heroSizeCm = (
    latestRecord
      ? latestRecord.lengthCm
      : Math.max(21.5, Math.min(31.5, 25.9 * (mealProfile.tensileStrengthMult * 0.55 + 0.45)))
  ).toFixed(1);
  const heroGrade =
    latestRecord?.goldenAscended
      ? 'S+'
      : latestRecord?.cleanCut
      ? 'A+'
      : mealProfile.qualityGainMult >= 1.12
      ? 'A+'
      : mealProfile.qualityGainMult >= 1.0
      ? 'A'
      : 'B+';
  const heroGripDelta = Math.round((mealProfile.tensileStrengthMult - 1) * 100);
  const heroGripLabel = heroGripDelta >= 0 ? `+${heroGripDelta}%` : `${heroGripDelta}%`;
  const heroRarity = latestRecord?.goldenAscended
    ? '24K Gold'
    : mealProfile.scoreMult >= 1.12
    ? 'Signature'
    : mealProfile.tensileStrengthMult >= 1.08
    ? 'Prime'
    : 'Classic';

  const calloutChips: IngredientCalloutMeta[] = (() => {
    const basePool: InspectIngredientKind[] = ['corn', 'chili', 'mac', 'oat'];
    const ordered: InspectIngredientKind[] = basePool.includes(starterKind)
      ? basePool
      : [starterKind, ...basePool.slice(0, 3)];
    return ordered.map((k) => CALLOUT_BY_KIND[k]);
  })();

  return (
    <div
      className={`relative overflow-hidden bg-[#d9eae1] flex flex-col justify-between select-none ${
        variant === 'embedded'
          ? 'rounded-3xl border-2 border-[#7a6456] shadow-[0_14px_30px_rgba(59,44,34,0.14)]'
          : variant === 'compact'
          ? 'rounded-2xl border-2 border-[#6e5849] shadow-[inset_0_2px_10px_rgba(59,44,34,0.1)]'
          : ''
      } ${className}`}
    >
      {/* Interactive Rotatable 3D Poop Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStateRef.current.active = false;
        }}
        className="absolute inset-0 w-full h-full touch-none cursor-grab active:cursor-grabbing"
      />

      {/* Top Floating Inspection Bar */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-3 sm:px-4 pt-2.5 sm:pt-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-[#faf3e6]/90 border border-[#bfa98e] rounded-full px-3 py-1 shadow-xs">
          <span className="text-[11px] font-display font-bold text-[#2b211c]">
            {variant === 'compact' ? 'Live 3D Build' : '3D Specimen'}
          </span>
          <span className="text-[11px] font-mono font-semibold text-[#6e5849] tabular-nums">
            {angleDeg}° · Drag
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              velocityRef.current = 0.09;
            }}
            aria-label="Rotate specimen 360"
            title="Spin Specimen"
            className="min-w-[36px] min-h-[36px] px-2.5 rounded-full bg-[#faf3e6]/92 hover:bg-[#fffaf0] border border-[#bfa98e] flex items-center justify-center gap-1 text-xs font-bold text-[#3f3027] shadow-xs transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Spin</span>
          </button>

          {variant === 'embedded' && onOpenFullscreen && (
            <button
              type="button"
              onClick={onOpenFullscreen}
              aria-label="Open fullscreen specimen inspector"
              title="Fullscreen Inspect"
              className="min-w-[36px] min-h-[36px] px-2.5 rounded-full bg-[#faf3e6]/92 hover:bg-[#fffaf0] border border-[#bfa98e] flex items-center justify-center gap-1 text-xs font-bold text-[#3f3027] shadow-xs transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Expand</span>
            </button>
          )}

          {variant === 'fullscreen' && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspection mode"
              className="plaque-btn min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#2b211c] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Left Side Soft Pastel Ruler Showing Caliber */}
      {variant !== 'compact' && (
        <aside
          aria-label="Caliber ruler"
          className={`pointer-events-none absolute left-2.5 sm:left-3.5 top-14 ${
            variant === 'fullscreen' ? 'bottom-48' : 'bottom-36'
          } flex flex-col justify-between py-2 px-1.5 rounded-2xl bg-[#faf3e6]/80 border border-[#bfa98e]/85 shadow-xs font-mono tabular-nums text-[10px] font-bold text-[#3f3027] z-10`}
        >
          <div className="text-[9px] text-[#7a5d48] text-center leading-tight">
            CAL
            <span className="block text-[10px] text-[#2b211c]">Ø{caliberCm}</span>
          </div>

          <div className="flex-1 flex flex-col justify-between my-2 border-l-2 border-[#7a6456]/55 pl-1.5">
            {[0, 5, 10, 15, 20, 25, 30].map((cm) => (
              <div key={cm} className="flex items-center gap-1">
                <span
                  className={`block bg-[#6e5849] ${
                    cm % 10 === 0 ? 'w-3 h-[2px]' : 'w-1.5 h-[1.5px] opacity-60'
                  }`}
                />
                {cm % 10 === 0 && <span className="text-[9.5px] leading-none">{cm}</span>}
              </div>
            ))}
          </div>

          <div className="text-[9px] text-[#455e54] text-center">
            {mealProfile.girthScale.toFixed(2)}x
          </div>
        </aside>
      )}

      {/* Top-Right Compact Key Specimen Stats Overlay (Size / Grade / Grip / Rarity) */}
      {variant !== 'compact' && !showMultipliers && (
        <div
          aria-label="Specimen key stats"
          className="pointer-events-none absolute top-14 right-2.5 sm:right-3.5 z-10 flex flex-col items-end gap-1 font-mono tabular-nums"
        >
          <div className="px-2.5 py-1 rounded-xl bg-[#faf3e6]/90 border border-[#bfa98e] shadow-xs text-right">
            <div className="text-[9.5px] uppercase tracking-wider text-[#7c6556] font-bold leading-none">
              Size
            </div>
            <div className="text-sm sm:text-base font-display font-bold text-[#2b211c] leading-tight">
              {heroSizeCm} cm
            </div>
          </div>
          <div className="px-2.5 py-1 rounded-xl bg-[#faf3e6]/88 border border-[#cbb8a0] shadow-xs text-[10.5px] font-bold text-[#4a3a31] flex items-center gap-1.5">
            <span>Grade {heroGrade}</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>Grip {heroGripLabel}</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span className="text-[#355e4f]">{heroRarity}</span>
          </div>
        </div>
      )}

      {/* Optional Right Side Live Multipliers (used in Desktop 16:9 Loadout + Inspect hybrid) */}
      {showMultipliers && variant !== 'compact' && (
        <div
          aria-label="Live Loadout Multipliers"
          className="absolute top-16 right-3 sm:right-4 flex flex-col gap-1.5 pointer-events-none font-mono tabular-nums z-10"
        >
          <div className="px-2.5 py-1 rounded-full bg-[#faf3e6]/92 border border-[#bfa98e] text-[#2b211c] text-[11px] font-bold shadow-xs flex items-center justify-between gap-2.5 min-w-[112px]">
            <span className="text-[#6e5849]">Rate</span>
            <span>{mealProfile.pushSpeedMult.toFixed(2)}x</span>
          </div>
          <div className="px-2.5 py-1 rounded-full bg-[#deefe9]/92 border border-[#7b9a8e] text-[#1f3b2c] text-[11px] font-bold shadow-xs flex items-center justify-between gap-2.5 min-w-[112px]">
            <span className="text-[#355e4f]">Tensile</span>
            <span>{mealProfile.tensileStrengthMult.toFixed(2)}x</span>
          </div>
          <div className="px-2.5 py-1 rounded-full bg-[#ebe4f3]/92 border border-[#9686ab] text-[#2b211c] text-[11px] font-bold shadow-xs flex items-center justify-between gap-2.5 min-w-[112px]">
            <span className="text-[#4f3d66]">Mass</span>
            <span>{mealProfile.bonusWeightMult.toFixed(2)}x</span>
          </div>
          <div className="px-2.5 py-1 rounded-full bg-[#f5eae2]/92 border border-[#bfa190] text-[#2b211c] text-[11px] font-bold shadow-xs flex items-center justify-between gap-2.5 min-w-[112px]">
            <span className="text-[#6d462f]">Score</span>
            <span>{mealProfile.scoreMult.toFixed(2)}x</span>
          </div>
        </div>
      )}

      {/* Compact Variant Caliber Badge */}
      {variant === 'compact' && (
        <div className="relative z-10 flex items-center justify-between gap-2 px-2.5 pb-2 pointer-events-none">
          <span className="px-2 py-0.5 rounded-lg bg-[#faf3e6]/92 border border-[#7c6556] text-[10px] font-mono font-bold text-[#2b211c] tabular-nums shadow-xs">
            Ø{caliberCm} cm · {mealProfile.girthScale.toFixed(2)}x Girth
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-[#f6e59d]/92 border border-[#a88227] text-[10px] font-mono font-bold text-[#4a3912] shadow-xs">
            Tap to poke
          </span>
        </div>
      )}

      {/* Bottom Quiet Cream Overlay: Selected Ingredient Callout + Tappable Ingredient Pills */}
      {variant !== 'compact' && (
        <div
          className={`relative z-10 px-2.5 sm:px-3.5 pb-2.5 sm:pb-3 w-full mx-auto space-y-2 pointer-events-auto ${
            variant === 'fullscreen' ? 'max-w-lg' : 'max-w-full'
          }`}
        >
          <div className="rounded-2xl bg-[#faf3e6]/92 backdrop-blur-sm border border-[#bfa98e] p-2.5 shadow-[0_6px_16px_rgba(59,44,34,0.12)] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#efe3cf] border border-[#bfa98e] flex items-center justify-center shrink-0">
                  <MealComponentIcon itemId={activeCallout.mealItemId} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-[13px] font-display font-bold text-[#2b211c] leading-tight truncate">
                    {activeCallout.dishTitle}
                  </div>
                  <div className="text-[11px] font-mono text-[#355e4f] font-semibold leading-tight truncate">
                    {activeCallout.statSummary}
                  </div>
                </div>
              </div>

              {latestRecord?.goldenAscended && (
                <div className="hidden sm:flex items-center gap-1 text-[10.5px] font-mono font-bold text-[#4a3912] bg-[#f7edc6] border border-[#bfa65a] px-2 py-0.5 rounded-full shrink-0">
                  <CrownGoldIcon className="w-3.5 h-3.5" />
                  <span>{latestRecord.lengthCm.toFixed(1)} cm</span>
                </div>
              )}
            </div>

            {/* Tappable Ingredient Pills */}
            <div className="flex flex-wrap sm:grid sm:grid-cols-4 items-center gap-1.5">
              {calloutChips.map((chip) => {
                const isSel =
                  selectedKind === chip.kind || (chip.kind === 'oat' && selectedKind === 'flax');
                const isEquipped = mealProfile.side.id === chip.mealItemId;
                return (
                  <button
                    key={chip.kind}
                    type="button"
                    onClick={() => {
                      setSelectedKind(chip.kind);
                      setSelectedChunkId(null);
                      pokeRef.current = 0.72;
                      if (onSelectStarter && !isEquipped) {
                        onSelectStarter(chip.mealItemId);
                      }
                    }}
                    title={
                      onSelectStarter
                        ? isEquipped
                          ? `${chip.dishTitle} (Equipped)`
                          : `Tap to equip ${chip.dishTitle}`
                        : chip.dishTitle
                    }
                    className={`min-h-[32px] px-2.5 py-1 rounded-full border text-[11px] font-display font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 truncate ${
                      isEquipped
                        ? 'bg-[#e3efe9] border-[#4d7560] text-[#1f3b2c] shadow-xs ring-1 ring-[#669c87]/50'
                        : isSel
                        ? 'bg-[#f6e59d]/85 border-[#a88227] text-[#2b211c] shadow-xs'
                        : 'bg-[#fffaf0]/90 border-[#cbb8a0] text-[#5c4a40] hover:border-[#8c7665] hover:text-[#2b211c]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full border border-[#2b211c]/35 shrink-0"
                      style={{ backgroundColor: chip.accentDot }}
                    />
                    <span className="truncate">{chip.chipLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fullscreen Modal Action Buttons */}
          {variant === 'fullscreen' && onEditLoadout && onStartPrecisionTrial && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onEditLoadout();
                }}
                className="plaque-btn min-h-[44px] px-3 rounded-xl font-display font-bold text-sm text-[#2b211c] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UtensilsCrossed className="w-4 h-4" />
                <span>Change Meal</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onStartPrecisionTrial();
                }}
                className="plaque-btn-coral min-h-[44px] px-3 rounded-xl font-display font-bold text-sm text-[#231714] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Target className="w-4 h-4" />
                <span>Precision Trial</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
