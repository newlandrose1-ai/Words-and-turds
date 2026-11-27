import React, { useEffect, useRef, useState } from 'react';
import { ComposedMealProfile } from '../types/game';

interface PooSpecimenHeroProps {
  profile: ComposedMealProfile;
  variant?: 'hero' | 'compact';
  className?: string;
}

const seededRand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

interface HeroNode {
  x: number;
  y: number;
  radius: number;
}

let cachedSpecimenGrain: HTMLCanvasElement | null = null;
function getSpecimenGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (!cachedSpecimenGrain && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 48;
    c.height = 48;
    const g = c.getContext('2d');
    if (g) {
      const img = g.createImageData(48, 48);
      const d = img.data;
      for (let y = 0; y < 48; y++) {
        for (let x = 0; x < 48; x++) {
          const idx = (y * 48 + x) * 4;
          const bayer = ((x & 1) ^ (y & 1)) === 0;
          const n = seededRand(y * 48 + x);
          const v = bayer ? 230 : 20;
          d[idx] = v;
          d[idx + 1] = v - 6;
          d[idx + 2] = v - 14;
          d[idx + 3] = Math.round(7 + n * 10);
        }
      }
      g.putImageData(img, 0, 0);
    }
    cachedSpecimenGrain = c;
  }
  return cachedSpecimenGrain ? ctx.createPattern(cachedSpecimenGrain, 'repeat') : null;
}

export const PooSpecimenHero: React.FC<PooSpecimenHeroProps> = ({
  profile,
  variant = 'hero',
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const profileRef = useRef<ComposedMealProfile>(profile);
  profileRef.current = profile;

  const pokeImpulseRef = useRef<number>(0);
  const [hovering, setHovering] = useState(false);

  const handlePoke = () => {
    pokeImpulseRef.current = 1.0;
  };

  useEffect(() => {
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
      const isCompact = variant === 'compact';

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

      pokeImpulseRef.current *= 0.9;
      const poke = pokeImpulseRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Clean clinical specimen chamber backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#191512');
      bgGrad.addColorStop(0.55, '#151210');
      bgGrad.addColorStop(1, '#100e0c');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const grainPattern = getSpecimenGrainPattern(ctx);
      if (grainPattern) {
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, width, height);
      }

      // Subtle architectural grid lines
      ctx.strokeStyle = 'rgba(255, 248, 235, 0.035)';
      ctx.lineWidth = 1;
      const step = isCompact ? 18 : 22;
      for (let gx = step; gx < width; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = step; gy < height; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Calibrated vertical ruler scale on left (Hero view)
      if (!isCompact) {
        ctx.strokeStyle = 'rgba(168, 159, 145, 0.25)';
        ctx.fillStyle = 'rgba(168, 159, 145, 0.52)';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        const topPad = 24;
        const botPad = height - 22;
        ctx.beginPath();
        ctx.moveTo(16, topPad);
        ctx.lineTo(16, botPad);
        ctx.stroke();

        const ticks = 6;
        for (let t = 0; t <= ticks; t++) {
          const ty = topPad + ((botPad - topPad) * t) / ticks;
          const major = t % 2 === 0;
          ctx.beginPath();
          ctx.moveTo(16, ty);
          ctx.lineTo(major ? 25 : 21, ty);
          ctx.stroke();
          if (major) {
            ctx.fillText(`${t * 5}cm`, 28, ty + 3);
          }
        }
      }

      const cx = isCompact ? width * 0.5 : width * 0.53;
      const topY = isCompact ? 20 : 28;
      const botY = isCompact ? height - 18 : height - 28;
      const segCount = isCompact ? 12 : 16;

      // Base caliber radius driven by composed girthScale
      const baseR = (isCompact ? 14 : 23) * Math.min(1.36, Math.max(0.86, p.girthScale));
      const mainId = p.main.id;
      const drinkId = p.drink.id;
      const sideId = p.side.id;
      const colors = p.specimenColors;

      // Soft ambient pedestal glow beneath specimen
      const glow = ctx.createRadialGradient(cx, height * 0.54, baseR * 0.4, cx, height * 0.54, baseR * 4.2);
      if (drinkId === 'chili_cooler' || mainId === 'ghost_burrito') {
        glow.addColorStop(0, 'rgba(220, 38, 38, 0.22)');
      } else if (mainId === 'rye_braid' || drinkId === 'chia_shake') {
        glow.addColorStop(0, 'rgba(101, 163, 13, 0.18)');
      } else {
        glow.addColorStop(0, 'rgba(217, 119, 6, 0.16)');
      }
      glow.addColorStop(1, 'rgba(20, 17, 15, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Build specimen spine nodes with subtle organic curve + poke jiggle
      const nodes: HeroNode[] = [];
      for (let i = 0; i < segCount; i++) {
        const u = i / (segCount - 1);
        const y = topY + u * (botY - topY);
        const curveX =
          Math.sin(u * Math.PI * 1.45 + elapsed * 1.1) * (isCompact ? 2.5 : 4.5) +
          Math.sin(elapsed * 22 + i * 0.65) * poke * 4.5;

        // Taper near top and tip, plus Main/Drink geometry sculpting
        let taper = 0.84 + Math.sin(u * Math.PI) * 0.24;
        if (u > 0.78) {
          taper *= 1 - (u - 0.78) * 0.9;
        }
        if (mainId === 'chili_mac' || drinkId === 'cheddar_malt') {
          // Heavier slumped lower silhouette
          taper *= u > 0.45 ? 1.12 : 0.95;
        } else if (mainId === 'ghost_burrito') {
          // Narrower jagged taper
          taper *= 0.93 + Math.sin(i * 2.5) * 0.08;
        } else if (mainId === 'rye_braid') {
          // Pronounced braided width oscillation
          taper *= 1.04 + Math.sin(i * 1.85) * 0.09;
        }

        nodes.push({
          x: cx + curveX,
          y,
          radius: Math.max(isCompact ? 7 : 10, baseR * taper * (1 + poke * 0.06))
        });
      }

      // Compute silhouette left/right outer contour points with geometry signature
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

        let leftMod = 1 + Math.sin(i * 1.35) * 0.08;
        let rightMod = 1 + Math.sin(i * 1.35 + 0.4) * 0.08;

        if (mainId === 'rye_braid') {
          // Alternating twisted helix braid ridges
          leftMod = 1.05 + Math.sin(i * 2.05) * 0.14;
          rightMod = 1.05 + Math.sin(i * 2.05 + Math.PI) * 0.14;
        } else if (mainId === 'chili_mac') {
          // Heavy lumpy bulges
          leftMod = 1.08 + Math.sin(i * 1.65) * 0.13;
          rightMod = 1.08 + Math.cos(i * 1.5) * 0.12;
        } else if (mainId === 'ghost_burrito') {
          // Sharper angular seared ridges
          leftMod = 0.97 + (i % 2 === 0 ? 0.11 : -0.07);
          rightMod = 0.97 + (i % 2 === 1 ? 0.11 : -0.07);
        } else if (mainId === 'espresso_bun') {
          // Tight uniform dense cylinder
          leftMod = 0.98 + Math.sin(i * 1.1) * 0.035;
          rightMod = 0.98 + Math.sin(i * 1.1) * 0.035;
        }

        leftPts.push({ x: curr.x + nx * curr.radius * leftMod, y: curr.y + ny * curr.radius * leftMod });
        rightPts.push({ x: curr.x - nx * curr.radius * rightMod, y: curr.y - ny * curr.radius * rightMod });
      }

      const head = nodes[0];
      const tip = nodes[nodes.length - 1];

      const buildPath = () => {
        ctx.beginPath();
        ctx.moveTo(leftPts[0].x, leftPts[0].y);
        ctx.quadraticCurveTo(head.x, head.y - head.radius * 0.92, rightPts[0].x, rightPts[0].y);
        for (let i = 0; i < rightPts.length - 1; i++) {
          const mx = (rightPts[i].x + rightPts[i + 1].x) * 0.5;
          const my = (rightPts[i].y + rightPts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(rightPts[i].x, rightPts[i].y, mx, my);
        }
        const lastR = rightPts[rightPts.length - 1];
        ctx.lineTo(lastR.x, lastR.y);
        ctx.quadraticCurveTo(tip.x, tip.y + tip.radius * 1.05, leftPts[leftPts.length - 1].x, leftPts[leftPts.length - 1].y);
        for (let i = leftPts.length - 1; i > 0; i--) {
          const mx = (leftPts[i].x + leftPts[i - 1].x) * 0.5;
          const my = (leftPts[i].y + leftPts[i - 1].y) * 0.5;
          ctx.quadraticCurveTo(leftPts[i].x, leftPts[i].y, mx, my);
        }
        ctx.closePath();
      };

      // Cast drop shadow behind specimen
      ctx.save();
      ctx.translate(isCompact ? 4 : 7, isCompact ? 4 : 7);
      buildPath();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fill();
      ctx.restore();

      // Spice/heat aura if ghost_burrito or chili_cooler
      if (drinkId === 'chili_cooler' || mainId === 'ghost_burrito') {
        ctx.save();
        buildPath();
        ctx.strokeStyle = drinkId === 'chili_cooler' ? 'rgba(239, 68, 68, 0.48)' : 'rgba(239, 68, 68, 0.28)';
        ctx.lineWidth = isCompact ? 6 : 10;
        ctx.stroke();
        ctx.restore();
      }

      // Base pigment gradient defined by Main
      const bodyGrad = ctx.createLinearGradient(cx - baseR * 1.2, topY, cx + baseR * 1.2, botY);
      bodyGrad.addColorStop(0, colors[0]);
      bodyGrad.addColorStop(0.48, colors[1]);
      bodyGrad.addColorStop(1, colors[2]);

      ctx.fillStyle = bodyGrad;
      buildPath();
      ctx.fill();

      // Clip internal shading, streaks, and starter flakes inside body silhouette
      ctx.save();
      buildPath();
      ctx.clip();

      // Cylindrical ambient shadow on right edge
      ctx.strokeStyle = 'rgba(18, 8, 2, 0.36)';
      ctx.lineWidth = isCompact ? 7 : 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i++) {
        const pt = nodes[i];
        const sx = pt.x + pt.radius * 0.62;
        if (i === 0) ctx.moveTo(sx, pt.y);
        else ctx.lineTo(sx, pt.y);
      }
      ctx.stroke();

      // Horizontal pinch segments
      ctx.strokeStyle = mainId === 'ghost_burrito' ? 'rgba(69, 10, 10, 0.42)' : 'rgba(38, 16, 4, 0.34)';
      ctx.lineWidth = isCompact ? 1.4 : 2;
      for (let i = 2; i < nodes.length - 1; i += 2) {
        const pt = nodes[i];
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, pt.radius * 0.85, isCompact ? 2.5 : 3.8, 0, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }

      // 1. MAIN CORE TEXTURE & GEOMETRY DETAIL
      for (let i = 1; i < nodes.length - 1; i++) {
        const pt = nodes[i];
        const r1 = seededRand(i * 19 + 3);
        const r2 = seededRand(i * 41 + 9);
        const r3 = seededRand(i * 61 + 17);
        const rx = pt.x + (r1 - 0.5) * pt.radius * 1.15;
        const ry = pt.y + (r2 - 0.5) * 8;

        if (mainId === 'oat_brioche') {
          ctx.fillStyle = r3 > 0.45 ? '#e11d48' : '#312e81';
          ctx.beginPath();
          ctx.arc(rx, ry, isCompact ? 1.8 : 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (mainId === 'ghost_burrito') {
          ctx.fillStyle = r2 > 0.45 ? '#450a0a' : '#fca5a5';
          ctx.beginPath();
          ctx.ellipse(rx, ry, isCompact ? 2.2 : 3.2, isCompact ? 1.2 : 1.7, r1 * 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (mainId === 'rye_braid') {
          ctx.strokeStyle = 'rgba(163, 230, 53, 0.65)';
          ctx.lineWidth = isCompact ? 1.6 : 2.3;
          ctx.lineCap = 'round';
          const dir = i % 2 === 0 ? 1 : -1;
          ctx.beginPath();
          ctx.moveTo(pt.x - pt.radius * 0.82, pt.y - 4 * dir);
          ctx.quadraticCurveTo(pt.x, pt.y + 4 * dir, pt.x + pt.radius * 0.82, pt.y + 4 * dir);
          ctx.stroke();
        } else if (mainId === 'chili_mac') {
          ctx.fillStyle = r3 > 0.4 ? '#7f1d1d' : 'rgba(253, 224, 71, 0.55)';
          ctx.beginPath();
          ctx.ellipse(rx, ry, isCompact ? 2.6 : 3.8, isCompact ? 1.8 : 2.6, r1 * 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (mainId === 'espresso_bun') {
          ctx.fillStyle = '#090402';
          ctx.beginPath();
          ctx.ellipse(rx, ry, isCompact ? 2.0 : 2.8, isCompact ? 1.4 : 1.9, r2 * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. DRINK STREAKS, MARBLING & CARBONATION
      for (let i = 0; i < nodes.length - 1; i++) {
        const pt = nodes[i];
        const r1 = seededRand(i * 23 + 5);
        const r2 = seededRand(i * 47 + 11);
        const r3 = seededRand(i * 71 + 19);

        if (drinkId === 'triple_espresso') {
          // Caramel crema tiger streaks
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)';
          ctx.lineWidth = isCompact ? 1.9 : 2.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pt.x - pt.radius * 0.72, pt.y - 4);
          ctx.bezierCurveTo(pt.x - 4, pt.y + 5, pt.x + 5, pt.y - 5, pt.x + pt.radius * 0.72, pt.y + 4);
          ctx.stroke();
        } else if (drinkId === 'prune_fizz') {
          // Rising carbonation fizz bubbles
          const floatOffset = ((elapsed * 16 + i * 7) % 14) - 7;
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
          ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
          ctx.lineWidth = 1.2;
          const bx = pt.x + (r3 - 0.5) * pt.radius * 1.15;
          const by = pt.y - floatOffset * 0.45;
          ctx.beginPath();
          ctx.arc(bx, by, (isCompact ? 1.7 : 2.4) + r2 * 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (drinkId === 'chia_shake') {
          // Contrasting black & pale green chia specks
          ctx.fillStyle = r2 > 0.45 ? '#1c1917' : '#d9f99d';
          ctx.beginPath();
          ctx.arc(pt.x + (r3 - 0.5) * pt.radius * 1.15, pt.y + (r1 - 0.5) * 8, isCompact ? 1.3 : 1.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (drinkId === 'cheddar_malt') {
          // Diagonal golden custard velour ribbons
          ctx.fillStyle = 'rgba(253, 224, 71, 0.46)';
          ctx.beginPath();
          ctx.ellipse(
            pt.x + (r2 - 0.5) * pt.radius * 0.45,
            pt.y,
            pt.radius * 0.65,
            isCompact ? 2.4 : 3.6,
            (r1 - 0.5) * 0.8,
            0,
            Math.PI * 2
          );
          ctx.fill();
        } else if (drinkId === 'chili_cooler') {
          // Suspended spicy pepper seeds
          ctx.fillStyle = 'rgba(254, 240, 138, 0.88)';
          ctx.beginPath();
          ctx.ellipse(
            pt.x + (r3 - 0.5) * pt.radius * 1.05,
            pt.y + (r1 - 0.5) * 8,
            isCompact ? 1.5 : 2.2,
            isCompact ? 1.0 : 1.4,
            r2 * 3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      // 3. STARTER FLAKES, KERNELS & EMBEDDED BITS
      for (let i = 1; i < nodes.length - 1; i++) {
        const pt = nodes[i];
        const r1 = seededRand(i * 29 + 3);
        const r2 = seededRand(i * 43 + 13);
        const r3 = seededRand(i * 67 + 23);
        const fx = pt.x + (r1 - 0.5) * pt.radius * 1.25;
        const fy = pt.y + (r2 - 0.5) * 8;
        const sScale = isCompact ? 0.72 : 1.08;

        if (sideId === 'corn_cup') {
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#a16207';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(fx, fy, 3.6 * sScale, 2.7 * sScale, r1 * 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fef9c3';
          ctx.beginPath();
          ctx.arc(fx - 0.9 * sScale, fy - 0.7 * sScale, 1.0 * sScale, 0, Math.PI * 2);
          ctx.fill();
        } else if (sideId === 'chili_crisps') {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate((r3 - 0.5) * 2.4);
          ctx.fillStyle = r1 > 0.45 ? '#ef4444' : '#dc2626';
          ctx.strokeStyle = '#7f1d1d';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-5.5 * sScale, -1.6 * sScale);
          ctx.quadraticCurveTo(0, -5 * sScale, 6 * sScale, -1 * sScale);
          ctx.quadraticCurveTo(1 * sScale, 3.2 * sScale, -5.5 * sScale, -1.6 * sScale);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else if (sideId === 'mac_cup') {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(r3 * 3);
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3.5 * sScale;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, 4.2 * sScale, 0.2, Math.PI * 0.98);
          ctx.stroke();
          ctx.strokeStyle = '#a16207';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(0, 0, 5.6 * sScale, 0.2, Math.PI * 0.98);
          ctx.stroke();
          ctx.restore();
        } else if (sideId === 'oat_seeds') {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate((r3 - 0.5) * 2);
          ctx.fillStyle = r1 > 0.4 ? '#fde68a' : '#84cc16';
          ctx.strokeStyle = '#65a30d';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.ellipse(0, 0, 4.2 * sScale, 1.9 * sScale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else if (sideId === 'crumble_tots') {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(r1 * 1.6);
          if (r2 > 0.4) {
            ctx.fillStyle = '#fbbf24';
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 0.9;
            ctx.fillRect(-3 * sScale, -2.4 * sScale, 6 * sScale, 4.8 * sScale);
            ctx.strokeRect(-3 * sScale, -2.4 * sScale, 6 * sScale, 4.8 * sScale);
          } else {
            ctx.fillStyle = '#7f1d1d';
            ctx.beginPath();
            ctx.arc(0, 0, 2.5 * sScale, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // Glossy left specular highlight ribbon modulated by Drink
      ctx.strokeStyle =
        drinkId === 'triple_espresso'
          ? 'rgba(253, 230, 138, 0.72)'
          : drinkId === 'chia_shake'
          ? 'rgba(217, 249, 157, 0.55)'
          : drinkId === 'chili_cooler'
          ? 'rgba(254, 202, 202, 0.5)'
          : 'rgba(255, 255, 255, 0.44)';
      ctx.lineWidth = drinkId === 'triple_espresso' ? (isCompact ? 3.8 : 5.5) : isCompact ? 2.6 : 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i++) {
        const pt = nodes[i];
        const hx = pt.x - pt.radius * 0.44;
        if (i === 0) ctx.moveTo(hx, pt.y);
        else ctx.lineTo(hx, pt.y);
      }
      ctx.stroke();

      ctx.restore();

      // Crisp exterior ink outline
      ctx.strokeStyle = colors[2];
      ctx.lineWidth = isCompact ? 2.5 : 3.4;
      ctx.lineJoin = 'round';
      buildPath();
      ctx.stroke();

      // Rising heat wisps for chili_cooler / ghost_burrito
      if ((drinkId === 'chili_cooler' || mainId === 'ghost_burrito') && !isCompact) {
        ctx.save();
        ctx.strokeStyle = drinkId === 'chili_cooler' ? 'rgba(249, 115, 22, 0.78)' : 'rgba(239, 68, 68, 0.55)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        for (let w = 0; w < 4; w++) {
          const idx = Math.min(nodes.length - 1, Math.floor(((w + 1) * nodes.length) / 5));
          const n = nodes[idx];
          const side = w % 2 === 0 ? -1 : 1;
          const wx = n.x + side * (n.radius + 9);
          const wy = n.y - ((elapsed * 22 + w * 11) % 20);
          ctx.beginPath();
          ctx.moveTo(wx, wy + 10);
          ctx.quadraticCurveTo(wx + side * 6, wy + 4, wx, wy - 5);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Subtle interactive label on hero hover
      if (!isCompact && hovering) {
        ctx.fillStyle = 'rgba(243, 237, 226, 0.65)';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('Click to test elasticity', width - 12, height - 10);
      }

      ctx.restore();
      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      running = false;
      cancelAnimationFrame(rafId);
    };
  }, [variant, hovering]);

  return (
    <canvas
      ref={canvasRef}
      onClick={handlePoke}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      aria-label={`Specimen preview: ${profile.name}`}
      className={`block w-full h-full cursor-pointer select-none ${className}`}
    />
  );
};
