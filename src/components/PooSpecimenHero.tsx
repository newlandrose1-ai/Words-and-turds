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

      // Soft pastel grimy bathroom tile specimen chamber backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#e5f1eb');
      bgGrad.addColorStop(0.55, '#d5e6de');
      bgGrad.addColorStop(1, '#c6dbd1');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle pastel ceramic tile grid with faint grime/water stains
      const tileW = isCompact ? 20 : 28;
      const tileH = isCompact ? 14 : 18;
      for (let row = 0, ty = 0; ty < height; row++, ty += tileH) {
        const off = (row % 2) * (tileW * 0.5);
        for (let col = -1, tx = off - tileW; tx < width; col++, tx += tileW) {
          const h = seededRand(row * 31 + col * 17);
          if (h > 0.78) {
            ctx.fillStyle = 'rgba(246, 229, 157, 0.22)';
            ctx.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
          } else if (h < 0.16) {
            ctx.fillStyle = 'rgba(246, 197, 175, 0.16)';
            ctx.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
          }
          ctx.fillStyle = 'rgba(255, 252, 245, 0.35)';
          ctx.fillRect(tx + 1, ty + 1, tileW - 2, 1.2);
        }
      }

      ctx.strokeStyle = 'rgba(76, 94, 86, 0.24)';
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

      // Faint water stain & grime vignette
      const stain1 = ctx.createRadialGradient(width * 0.14, height * 0.18, 4, width * 0.14, height * 0.18, width * 0.32);
      stain1.addColorStop(0, 'rgba(156, 124, 86, 0.15)');
      stain1.addColorStop(1, 'rgba(156, 124, 86, 0)');
      ctx.fillStyle = stain1;
      ctx.fillRect(0, 0, width, height);

      const vignette = ctx.createRadialGradient(width * 0.5, height * 0.5, Math.min(width, height) * 0.28, width * 0.5, height * 0.5, Math.max(width, height) * 0.72);
      vignette.addColorStop(0, 'rgba(255, 250, 240, 0)');
      vignette.addColorStop(1, 'rgba(84, 72, 58, 0.22)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      const grainPattern = getSpecimenGrainPattern(ctx);
      if (grainPattern) {
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, width, height);
      }

      // Small caliber vertical scale on left (0–30 cm)
      if (!isCompact) {
        ctx.strokeStyle = 'rgba(66, 54, 46, 0.5)';
        ctx.fillStyle = 'rgba(43, 33, 28, 0.78)';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        const topPad = 28;
        const botPad = height - 22;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(12, topPad);
        ctx.lineTo(12, botPad);
        ctx.stroke();

        const ticks = 6; // 0, 5, 10, 15, 20, 25, 30 cm
        for (let t = 0; t <= ticks; t++) {
          const ty = topPad + ((botPad - topPad) * t) / ticks;
          const major = t % 2 === 0;
          ctx.beginPath();
          ctx.moveTo(12, ty);
          ctx.lineTo(major ? 22 : 17, ty);
          ctx.stroke();
          if (major) {
            ctx.fillText(`${t * 5} cm`, 25, ty + 3);
          }
        }
      }

      const floatY = isCompact ? 0 : Math.sin(elapsed * 1.85) * 2.5;
      const cx = isCompact ? width * 0.5 : width * 0.48;
      const topY = (isCompact ? 20 : 28) + floatY;
      const botY = (isCompact ? height - 18 : height - 28) + floatY;
      const segCount = isCompact ? 12 : 16;

      // Base caliber radius driven by composed girthScale
      const baseR = (isCompact ? 14 : 26) * Math.min(1.36, Math.max(0.86, p.girthScale));
      const mainId = p.main.id;
      const drinkId = p.drink.id;
      const sideId = p.side.id;
      const colors = p.specimenColors;

      // Soft warm ambient halo & floating floor shadow beneath specimen
      const glow = ctx.createRadialGradient(cx, height * 0.5, baseR * 0.4, cx, height * 0.5, baseR * 3.8);
      if (drinkId === 'chili_cooler' || mainId === 'ghost_burrito') {
        glow.addColorStop(0, 'rgba(233, 119, 103, 0.34)');
      } else if (drinkId === 'blue_slushie') {
        glow.addColorStop(0, 'rgba(56, 189, 248, 0.32)');
      } else if (mainId === 'squid_dog') {
        glow.addColorStop(0, 'rgba(139, 92, 246, 0.3)');
      } else if (mainId === 'rye_braid' || drinkId === 'chia_shake' || sideId === 'pickle_rings') {
        glow.addColorStop(0, 'rgba(130, 179, 118, 0.28)');
      } else {
        glow.addColorStop(0, 'rgba(246, 229, 157, 0.42)');
      }
      glow.addColorStop(1, 'rgba(213, 230, 222, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      if (!isCompact) {
        const floorShadow = ctx.createRadialGradient(cx, height - 12, 4, cx, height - 12, baseR * 1.65);
        floorShadow.addColorStop(0, 'rgba(43, 33, 28, 0.24)');
        floorShadow.addColorStop(1, 'rgba(43, 33, 28, 0)');
        ctx.fillStyle = floorShadow;
        ctx.beginPath();
        ctx.ellipse(cx, height - 12, baseR * 1.55, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Build specimen spine nodes with subtle organic curve + poke jiggle
      const nodes: HeroNode[] = [];
      for (let i = 0; i < segCount; i++) {
        const u = i / (segCount - 1);
        const y = topY + u * (botY - topY);
        const curveX =
          Math.sin(u * Math.PI * 1.45 + elapsed * 1.1) * (isCompact ? 2.5 : 4.5) +
          Math.sin(elapsed * 22 + i * 0.65) * poke * 4.5;

        let taper = 0.84 + Math.sin(u * Math.PI) * 0.25;
        if (u > 0.78) {
          taper *= 1 - (u - 0.78) * 0.88;
        }
        if (mainId === 'chili_mac' || drinkId === 'cheddar_malt') {
          taper *= u > 0.45 ? 1.12 : 0.95;
        } else if (mainId === 'ghost_burrito') {
          taper *= 0.93 + Math.sin(i * 2.5) * 0.08;
        } else if (mainId === 'rye_braid') {
          taper *= 1.04 + Math.sin(i * 1.85) * 0.09;
        }

        nodes.push({
          x: cx + curveX,
          y,
          radius: Math.max(isCompact ? 7 : 11, baseR * taper * (1 + poke * 0.06))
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

        let leftMod = 1 + Math.sin(i * 1.35) * 0.09;
        let rightMod = 1 + Math.sin(i * 1.35 + 0.45) * 0.09;

        if (mainId === 'rye_braid') {
          leftMod = 1.05 + Math.sin(i * 2.05) * 0.14;
          rightMod = 1.05 + Math.sin(i * 2.05 + Math.PI) * 0.14;
        } else if (mainId === 'chili_mac' || mainId === 'double_burger') {
          leftMod = 1.08 + Math.sin(i * 1.65) * 0.13;
          rightMod = 1.08 + Math.cos(i * 1.5) * 0.12;
        } else if (mainId === 'ghost_burrito') {
          leftMod = 0.97 + (i % 2 === 0 ? 0.11 : -0.07);
          rightMod = 0.97 + (i % 2 === 1 ? 0.11 : -0.07);
        } else if (mainId === 'espresso_bun' || mainId === 'squid_dog') {
          leftMod = 0.98 + Math.sin(i * 1.1) * 0.035;
          rightMod = 0.98 + Math.sin(i * 1.1) * 0.035;
        } else if (mainId === 'truffle_melt') {
          leftMod = 1.01 + Math.sin(i * 0.9) * 0.05;
          rightMod = 1.01 + Math.sin(i * 0.9 + 0.3) * 0.05;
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

      const drawCornKernel = (fx: number, fy: number, rot: number, sc: number) => {
        ctx.fillStyle = 'rgba(24, 10, 4, 0.36)';
        ctx.beginPath();
        ctx.ellipse(fx + 0.9 * sc, fy + 1.2 * sc, 4.4 * sc, 3.0 * sc, rot, 0, Math.PI * 2);
        ctx.fill();

        const kernGrad = ctx.createRadialGradient(fx - 1.2 * sc, fy - 1 * sc, 0.4, fx, fy, 4.2 * sc);
        kernGrad.addColorStop(0, '#fef9c3');
        kernGrad.addColorStop(0.5, '#facc15');
        kernGrad.addColorStop(1, '#ca8a04');
        ctx.fillStyle = kernGrad;
        ctx.strokeStyle = '#5c2d0c';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 4.0 * sc, 3.0 * sc, rot, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(fx - 1.0 * sc, fy - 0.9 * sc, 1.0 * sc, 0, Math.PI * 2);
        ctx.fill();
      };

      const drawChiliSkin = (fx: number, fy: number, rot: number, sc: number, alt: boolean) => {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(rot);
        ctx.fillStyle = 'rgba(24, 10, 4, 0.32)';
        ctx.beginPath();
        ctx.ellipse(0.6 * sc, 1.4 * sc, 5.5 * sc, 2.5 * sc, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = alt ? '#ef4444' : '#dc2626';
        ctx.strokeStyle = '#6b1212';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(-5.8 * sc, -1.6 * sc);
        ctx.quadraticCurveTo(0, -5.6 * sc, 6.4 * sc, -1 * sc);
        ctx.quadraticCurveTo(1 * sc, 3.5 * sc, -5.8 * sc, -1.6 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(254, 215, 215, 0.78)';
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(-3 * sc, -1.5 * sc);
        ctx.quadraticCurveTo(0, -3.6 * sc, 3.5 * sc, -1.2 * sc);
        ctx.stroke();
        ctx.restore();
      };

      const drawMacaroniLoop = (fx: number, fy: number, rot: number, sc: number) => {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(rot);
        ctx.strokeStyle = 'rgba(24, 10, 4, 0.34)';
        ctx.lineWidth = 5.4 * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0.8 * sc, 1.0 * sc, 4.4 * sc, 0.2, Math.PI * 1.02);
        ctx.stroke();

        ctx.strokeStyle = '#6e360c';
        ctx.lineWidth = 5.2 * sc;
        ctx.beginPath();
        ctx.arc(0, 0, 4.4 * sc, 0.2, Math.PI * 1.02);
        ctx.stroke();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3.6 * sc;
        ctx.beginPath();
        ctx.arc(0, 0, 4.4 * sc, 0.2, Math.PI * 1.02);
        ctx.stroke();

        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 1.15 * sc;
        ctx.beginPath();
        ctx.arc(-0.4 * sc, -0.4 * sc, 4.4 * sc, 0.35, Math.PI * 0.85);
        ctx.stroke();
        ctx.restore();
      };

      // Cast soft drop shadow onto tiled wall
      ctx.save();
      ctx.translate(isCompact ? 4 : 7, isCompact ? 4 : 7);
      buildPath();
      ctx.fillStyle = 'rgba(43, 33, 28, 0.22)';
      ctx.fill();
      ctx.restore();

      // Spice/heat aura if ghost_burrito or chili_cooler
      if (drinkId === 'chili_cooler' || mainId === 'ghost_burrito') {
        ctx.save();
        buildPath();
        ctx.strokeStyle = drinkId === 'chili_cooler' ? 'rgba(233, 102, 84, 0.5)' : 'rgba(233, 102, 84, 0.32)';
        ctx.lineWidth = isCompact ? 6 : 10;
        ctx.stroke();
        ctx.restore();
      }

      // Sculptural cylindrical body gradient (lit left-to-right + vertical richness)
      const bodyGrad = ctx.createLinearGradient(cx - baseR * 1.15, topY, cx + baseR * 1.25, topY + 24);
      bodyGrad.addColorStop(0, colors[0]);
      bodyGrad.addColorStop(0.52, colors[1]);
      bodyGrad.addColorStop(1, colors[2]);

      ctx.fillStyle = bodyGrad;
      buildPath();
      ctx.fill();

      // Clip internal volume, subsurface scattering, texture, ingredients & wet sheen
      ctx.save();
      buildPath();
      ctx.clip();

      // Subsurface scattering warm translucent rim glow inside left/bottom lobes
      const sssGrad = ctx.createRadialGradient(
        cx - baseR * 0.35,
        (topY + botY) * 0.5,
        baseR * 0.35,
        cx,
        (topY + botY) * 0.5,
        baseR * 2.6
      );
      sssGrad.addColorStop(0, 'rgba(255, 198, 128, 0.24)');
      sssGrad.addColorStop(0.65, 'rgba(218, 118, 56, 0.14)');
      sssGrad.addColorStop(1, 'rgba(110, 44, 16, 0)');
      ctx.fillStyle = sssGrad;
      ctx.fillRect(cx - baseR * 2.5, topY - 20, baseR * 5, botY - topY + 40);

      // Cylindrical ambient shadow on right edge
      ctx.strokeStyle = 'rgba(28, 12, 4, 0.34)';
      ctx.lineWidth = isCompact ? 7 : 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i++) {
        const pt = nodes[i];
        const sx = pt.x + pt.radius * 0.64;
        if (i === 0) ctx.moveTo(sx, pt.y);
        else ctx.lineTo(sx, pt.y);
      }
      ctx.stroke();

      // Organic micro-bump pores & surface mottling for realistic-ish cartoon texture
      for (let i = 0; i < nodes.length; i++) {
        const pt = nodes[i];
        for (let m = 0; m < (isCompact ? 2 : 3); m++) {
          const rA = seededRand(i * 37 + m * 13 + 5);
          const rB = seededRand(i * 59 + m * 23 + 11);
          const mx = pt.x + (rA - 0.5) * pt.radius * 1.3;
          const my = pt.y + (rB - 0.5) * 9;
          const mr = (isCompact ? 1.8 : 2.6) + rB * (isCompact ? 1.4 : 2.4);
          ctx.fillStyle = m % 2 === 0 ? 'rgba(34, 15, 6, 0.18)' : 'rgba(255, 226, 182, 0.14)';
          ctx.beginPath();
          ctx.ellipse(mx, my, mr * 1.25, mr * 0.85, rA * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Horizontal sculptural lobe pinch folds + upper rim highlights
      for (let i = 2; i < nodes.length - 1; i += 2) {
        const pt = nodes[i];
        ctx.strokeStyle = mainId === 'ghost_burrito' ? 'rgba(69, 10, 10, 0.42)' : 'rgba(38, 16, 4, 0.34)';
        ctx.lineWidth = isCompact ? 1.5 : 2.2;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, pt.radius * 0.86, isCompact ? 2.6 : 4.0, 0, 0.12, Math.PI - 0.12);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 232, 198, 0.22)';
        ctx.lineWidth = isCompact ? 1.0 : 1.5;
        ctx.beginPath();
        ctx.ellipse(pt.x - 1, pt.y + 1.8, pt.radius * 0.72, isCompact ? 2.0 : 3.0, 0, 0.25, Math.PI - 0.35);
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
          ctx.arc(rx, ry, isCompact ? 1.9 : 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.arc(rx - 0.6, ry - 0.6, isCompact ? 0.6 : 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (mainId === 'ghost_burrito') {
          ctx.fillStyle = r2 > 0.45 ? '#450a0a' : '#fca5a5';
          ctx.beginPath();
          ctx.ellipse(rx, ry, isCompact ? 2.4 : 3.4, isCompact ? 1.3 : 1.9, r1 * 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (mainId === 'rye_braid') {
          ctx.strokeStyle = 'rgba(163, 230, 53, 0.65)';
          ctx.lineWidth = isCompact ? 1.6 : 2.4;
          ctx.lineCap = 'round';
          const dir = i % 2 === 0 ? 1 : -1;
          ctx.beginPath();
          ctx.moveTo(pt.x - pt.radius * 0.82, pt.y - 4 * dir);
          ctx.quadraticCurveTo(pt.x, pt.y + 4 * dir, pt.x + pt.radius * 0.82, pt.y + 4 * dir);
          ctx.stroke();
        } else if (mainId === 'chili_mac') {
          ctx.fillStyle = r3 > 0.4 ? '#7f1d1d' : 'rgba(253, 224, 71, 0.62)';
          ctx.beginPath();
          ctx.ellipse(rx, ry, isCompact ? 2.8 : 4.0, isCompact ? 1.9 : 2.7, r1 * 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (mainId === 'espresso_bun') {
          ctx.fillStyle = '#090402';
          ctx.beginPath();
          ctx.ellipse(rx, ry, isCompact ? 2.1 : 3.0, isCompact ? 1.4 : 2.0, r2 * 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (mainId === 'double_burger') {
          ctx.fillStyle = r3 > 0.45 ? 'rgba(250, 204, 21, 0.72)' : '#5c2d0c';
          ctx.beginPath();
          ctx.ellipse(rx, ry, isCompact ? 3.2 : 4.6, isCompact ? 1.6 : 2.3, r1 * 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (mainId === 'truffle_melt') {
          ctx.fillStyle = r2 > 0.4 ? '#f5ebe0' : '#292524';
          ctx.beginPath();
          ctx.ellipse(rx, ry, isCompact ? 2.4 : 3.6, isCompact ? 1.2 : 1.8, r1 * 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (mainId === 'squid_dog') {
          ctx.fillStyle = r3 > 0.35 ? '#a3e635' : '#e9d5ff';
          ctx.beginPath();
          ctx.arc(rx, ry, isCompact ? 1.7 : 2.5, 0, Math.PI * 2);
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
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.8)';
          ctx.lineWidth = isCompact ? 1.9 : 2.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pt.x - pt.radius * 0.72, pt.y - 4);
          ctx.bezierCurveTo(pt.x - 4, pt.y + 5, pt.x + 5, pt.y - 5, pt.x + pt.radius * 0.72, pt.y + 4);
          ctx.stroke();
        } else if (drinkId === 'prune_fizz') {
          const floatOffset = ((elapsed * 16 + i * 7) % 14) - 7;
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.88)';
          ctx.fillStyle = 'rgba(224, 242, 254, 0.42)';
          ctx.lineWidth = 1.2;
          const bx = pt.x + (r3 - 0.5) * pt.radius * 1.15;
          const by = pt.y - floatOffset * 0.45;
          ctx.beginPath();
          ctx.arc(bx, by, (isCompact ? 1.7 : 2.5) + r2 * 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (drinkId === 'chia_shake') {
          ctx.fillStyle = r2 > 0.45 ? '#1c1917' : '#d9f99d';
          ctx.beginPath();
          ctx.arc(pt.x + (r3 - 0.5) * pt.radius * 1.15, pt.y + (r1 - 0.5) * 8, isCompact ? 1.4 : 2.0, 0, Math.PI * 2);
          ctx.fill();
        } else if (drinkId === 'cheddar_malt') {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.5)';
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
          ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
          ctx.beginPath();
          ctx.ellipse(
            pt.x + (r3 - 0.5) * pt.radius * 1.05,
            pt.y + (r1 - 0.5) * 8,
            isCompact ? 1.6 : 2.3,
            isCompact ? 1.1 : 1.5,
            r2 * 3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        } else if (drinkId === 'blue_slushie') {
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
          ctx.lineWidth = isCompact ? 1.8 : 2.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pt.x - pt.radius * 0.65, pt.y - 3);
          ctx.quadraticCurveTo(pt.x, pt.y + 3, pt.x + pt.radius * 0.65, pt.y - 2);
          ctx.stroke();
        } else if (drinkId === 'boba_milk_tea') {
          ctx.fillStyle = '#291711';
          ctx.beginPath();
          ctx.arc(pt.x + (r3 - 0.5) * pt.radius * 1.05, pt.y + (r1 - 0.5) * 7, isCompact ? 2.2 : 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 243, 224, 0.55)';
          ctx.beginPath();
          ctx.arc(pt.x + (r3 - 0.5) * pt.radius * 1.05 - 0.8, pt.y + (r1 - 0.5) * 7 - 0.8, 0.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (drinkId === 'garlic_ramen') {
          ctx.fillStyle = r2 > 0.35 ? 'rgba(253, 224, 71, 0.65)' : '#65a30d';
          ctx.beginPath();
          ctx.arc(pt.x + (r3 - 0.5) * pt.radius * 1.1, pt.y + (r1 - 0.5) * 8, isCompact ? 1.8 : 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. DETAILED 3D-SHADED INTERIOR EMBEDDED INGREDIENTS
      for (let i = 1; i < nodes.length - 1; i++) {
        const pt = nodes[i];
        const r1 = seededRand(i * 29 + 3);
        const r2 = seededRand(i * 43 + 13);
        const r3 = seededRand(i * 67 + 23);
        const fx = pt.x + (r1 - 0.5) * pt.radius * 1.15;
        const fy = pt.y + (r2 - 0.5) * 8;
        const sScale = isCompact ? 0.78 : 1.18;

        if (sideId === 'corn_cup') {
          drawCornKernel(fx, fy, r1 * 2, sScale);
          if (i % 4 === 1) drawChiliSkin(pt.x - pt.radius * 0.32, fy + 2, (r3 - 0.5) * 2.2, sScale * 0.85, true);
          if (i % 4 === 3) drawMacaroniLoop(pt.x + pt.radius * 0.28, fy - 1, r2 * 3, sScale * 0.85);
        } else if (sideId === 'chili_crisps') {
          drawChiliSkin(fx, fy, (r3 - 0.5) * 2.4, sScale, r1 > 0.45);
          if (i % 4 === 2) drawCornKernel(pt.x - pt.radius * 0.28, fy + 2, r2 * 2, sScale * 0.88);
          if (i % 4 === 0) drawMacaroniLoop(pt.x + pt.radius * 0.25, fy - 1, r1 * 3, sScale * 0.85);
        } else if (sideId === 'mac_cup') {
          drawMacaroniLoop(fx, fy, r3 * 3, sScale);
          if (i % 4 === 1) drawCornKernel(pt.x - pt.radius * 0.26, fy + 2, r1 * 2, sScale * 0.88);
          if (i % 4 === 3) drawChiliSkin(pt.x + pt.radius * 0.28, fy - 2, (r2 - 0.5) * 2.2, sScale * 0.85, false);
        } else if (sideId === 'oat_seeds') {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate((r3 - 0.5) * 2);
          ctx.fillStyle = r1 > 0.35 ? '#fde68a' : '#bef264';
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.ellipse(0, 0, 4.4 * sScale, 2.0 * sScale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(-2.6 * sScale, 0);
          ctx.lineTo(2.6 * sScale, 0);
          ctx.stroke();
          ctx.restore();
          if (i % 4 === 2) drawCornKernel(pt.x - pt.radius * 0.3, fy + 2, r1 * 2, sScale * 0.82);
        } else if (sideId === 'crumble_tots') {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(r1 * 1.6);
          if (r2 > 0.4) {
            ctx.fillStyle = '#fbbf24';
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 0.95;
            ctx.fillRect(-3.1 * sScale, -2.5 * sScale, 6.2 * sScale, 5.0 * sScale);
            ctx.strokeRect(-3.1 * sScale, -2.5 * sScale, 6.2 * sScale, 5.0 * sScale);
          } else {
            ctx.fillStyle = '#7f1d1d';
            ctx.beginPath();
            ctx.arc(0, 0, 2.6 * sScale, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          if (i % 4 === 1) drawChiliSkin(pt.x + pt.radius * 0.25, fy + 2, (r3 - 0.5) * 2.2, sScale * 0.82, true);
        } else if (sideId === 'popcorn_bucket') {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.fillStyle = '#fef9c3';
          ctx.strokeStyle = '#b45309';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(-1.8 * sScale, 0, 2.5 * sScale, 0, Math.PI * 2);
          ctx.arc(1.8 * sScale, -0.5 * sScale, 2.7 * sScale, 0, Math.PI * 2);
          ctx.arc(0, 1.8 * sScale, 2.3 * sScale, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else if (sideId === 'sesame_fries') {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate((r3 - 0.5) * 1.4);
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#854d0e';
          ctx.lineWidth = 0.85;
          ctx.fillRect(-5.0 * sScale, -1.5 * sScale, 10.0 * sScale, 3.0 * sScale);
          ctx.strokeRect(-5.0 * sScale, -1.5 * sScale, 10.0 * sScale, 3.0 * sScale);
          ctx.restore();
        } else if (sideId === 'pickle_rings') {
          ctx.save();
          ctx.translate(fx, fy);
          if (r2 > 0.45) {
            ctx.fillStyle = '#84cc16';
            ctx.strokeStyle = '#365314';
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.arc(0, 0, 3.4 * sScale, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 2.4 * sScale;
            ctx.beginPath();
            ctx.arc(0, 0, 3.4 * sScale, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }

        if (i % 3 === 0) {
          const sx = pt.x - (r1 - 0.5) * pt.radius * 0.9;
          const sy = pt.y + (r3 - 0.5) * 7;
          ctx.fillStyle = r2 > 0.5 ? '#fde68a' : '#292524';
          ctx.beginPath();
          ctx.ellipse(sx, sy, 1.8 * sScale, 1.0 * sScale, r2 * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Dual-layer Wet Specular Sheen Ribbon + Glossy Moisture Glints
      ctx.strokeStyle =
        drinkId === 'triple_espresso'
          ? 'rgba(253, 230, 138, 0.62)'
          : drinkId === 'chia_shake'
          ? 'rgba(217, 249, 157, 0.46)'
          : drinkId === 'chili_cooler'
          ? 'rgba(254, 202, 202, 0.46)'
          : 'rgba(255, 255, 255, 0.48)';
      ctx.lineWidth = drinkId === 'triple_espresso' ? (isCompact ? 4.4 : 6.6) : isCompact ? 3.2 : 5.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i++) {
        const pt = nodes[i];
        const hx = pt.x - pt.radius * 0.43;
        if (i === 0) ctx.moveTo(hx, pt.y);
        else ctx.lineTo(hx, pt.y);
      }
      ctx.stroke();

      // Crisp inner wet catchlight filament
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = isCompact ? 1.2 : 2.1;
      ctx.beginPath();
      for (let i = 1; i < nodes.length - 1; i++) {
        const pt = nodes[i];
        const hx = pt.x - pt.radius * 0.48;
        if (i === 1) ctx.moveTo(hx, pt.y);
        else if (i % 3 !== 0) ctx.lineTo(hx, pt.y);
        else ctx.moveTo(hx, pt.y);
      }
      ctx.stroke();

      ctx.restore();

      // Crisp exterior ink outline
      ctx.strokeStyle = '#2b211c';
      ctx.lineWidth = isCompact ? 2.4 : 3.2;
      ctx.lineJoin = 'round';
      buildPath();
      ctx.stroke();

      // Protruding Surface Ingredients Sticking Out Along Outer Edges (Hero view)
      if (!isCompact) {
        const scOut = 1.12;
        const rimIndices = [2, 4, 6, 8, 10, 12];
        for (let rIdx = 0; rIdx < rimIndices.length; rIdx++) {
          const ni = Math.min(nodes.length - 2, rimIndices[rIdx]);
          const onLeft = rIdx % 2 === 0;
          const anchor = onLeft ? leftPts[ni] : rightPts[ni];
          const px = anchor.x + (onLeft ? -1.5 : 1.5);
          const py = anchor.y;

          // Little dark pocket crease where the chunk pokes out of the poop's skin
          ctx.fillStyle = 'rgba(43, 33, 28, 0.42)';
          ctx.beginPath();
          ctx.ellipse(anchor.x, py, 3.2, 4.2, 0, 0, Math.PI * 2);
          ctx.fill();

          if (rIdx % 3 === 0) {
            drawCornKernel(px, py, onLeft ? -0.35 : 0.35, scOut);
          } else if (rIdx % 3 === 1) {
            drawChiliSkin(px, py, onLeft ? -0.6 : 0.6, scOut, rIdx % 2 === 0);
          } else {
            drawMacaroniLoop(px, py, onLeft ? 1.1 : -1.1, scOut);
          }
        }
      }

      // Soft Viscous Drips hanging from lower lobes & tip
      const dripNodes = isCompact ? [nodes.length - 1] : [Math.floor(nodes.length * 0.65), Math.floor(nodes.length * 0.8), nodes.length - 1];
      for (let d = 0; d < dripNodes.length; d++) {
        const dn = nodes[dripNodes[d]];
        if (!dn) continue;
        const dripCycle = (elapsed * 0.55 + d * 0.45) % 1;
        const dripLen = (isCompact ? 5 : 8) + dripCycle * (isCompact ? 4 : 6);
        const dx =
          d === dripNodes.length - 1
            ? dn.x + 2
            : d === 0
            ? dn.x - dn.radius * 0.55
            : dn.x + dn.radius * 0.58;
        const dy = dn.y + (d === dripNodes.length - 1 ? dn.radius * 0.92 : 4);
        ctx.fillStyle = colors[1];
        ctx.strokeStyle = '#2b211c';
        ctx.lineWidth = isCompact ? 1.5 : 2;
        ctx.beginPath();
        ctx.moveTo(dx - 3, dy);
        ctx.quadraticCurveTo(dx - 3.5, dy + dripLen * 0.6, dx, dy + dripLen);
        ctx.quadraticCurveTo(dx + 3.5, dy + dripLen * 0.6, dx + 3, dy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.beginPath();
        ctx.arc(dx - 0.8, dy + dripLen * 0.62, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gentle Warm Steam Curls (stronger & spiced on chili_cooler / ghost_burrito)
      if (!isCompact) {
        const isSpicy = drinkId === 'chili_cooler' || mainId === 'ghost_burrito';
        const wispCount = isSpicy ? 4 : 3;
        ctx.save();
        ctx.strokeStyle = isSpicy ? 'rgba(225, 92, 66, 0.7)' : 'rgba(255, 250, 240, 0.68)';
        ctx.lineWidth = isSpicy ? 2.1 : 1.8;
        ctx.lineCap = 'round';
        for (let w = 0; w < wispCount; w++) {
          const idx = Math.min(nodes.length - 1, Math.floor(((w + 1) * nodes.length) / (wispCount + 1)));
          const n = nodes[idx];
          const side = w % 2 === 0 ? -1 : 1;
          const wx = n.x + side * (n.radius + 11);
          const wy = n.y - ((elapsed * 20 + w * 11) % 22);
          ctx.beginPath();
          ctx.moveTo(wx, wy + 11);
          ctx.quadraticCurveTo(wx + side * 6, wy + 4, wx, wy - 6);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Subtle interactive label on hero hover
      if (!isCompact && hovering) {
        ctx.fillStyle = 'rgba(43, 33, 28, 0.72)';
        ctx.font = '700 10px "JetBrains Mono", monospace';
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
