import React, { useEffect, useRef, useState } from 'react';
import { MealCategory } from '../types/game';

export interface IsometricMealSpriteCanvasProps {
  itemId: string;
  category?: MealCategory;
  size?: number;
  interactive?: boolean;
  showPedestal?: boolean;
  spinSpeed?: number;
  biteStage?: number;
  biteBurstTick?: number;
  selectBurstTick?: number;
  eatingLabel?: string;
  className?: string;
}

const DRINK_IDS = new Set([
  'prune_fizz',
  'triple_espresso',
  'chili_cooler',
  'chia_shake',
  'cheddar_malt',
  'blue_slushie',
  'boba_milk_tea',
  'garlic_ramen'
]);

function getItemCrumbColors(itemId: string): string[] {
  switch (itemId) {
    case 'ghost_burrito':
    case 'chili_crisps':
    case 'chili_cooler':
      return ['#f26a5a', '#fde047', '#f5deb3', '#991b1b'];
    case 'double_burger':
    case 'chili_mac':
    case 'mac_cup':
      return ['#fde047', '#eab676', '#8f4f30', '#86efac'];
    case 'squid_dog':
      return ['#a3e635', '#7858a6', '#f7dec0', '#4d7c0f'];
    case 'blue_slushie':
      return ['#e0f2fe', '#7dd3fc', '#38bdf8', '#fda4af'];
    case 'prune_fizz':
      return ['#e9d5ff', '#b88ed1', '#fde047', '#38bdf8'];
    case 'chia_shake':
    case 'pickle_rings':
      return ['#bef264', '#65a30d', '#f5c058', '#faf3e6'];
    case 'triple_espresso':
    case 'espresso_bun':
    case 'boba_milk_tea':
      return ['#f3d2a6', '#b87638', '#574238', '#fffaf0'];
    case 'popcorn_bucket':
    case 'corn_cup':
    case 'sesame_fries':
    default:
      return ['#fef08a', '#f5be41', '#e97767', '#faf3e6'];
  }
}

interface BiteParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
  isStar: boolean;
  isDroplet?: boolean;
  rot?: number;
  spin?: number;
}

const INK = '#2b211c';
const INK_SOFT = '#594235';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface DrawCmd {
  depth: number;
  draw: () => void;
}

function rotateY(p: Vec3, yaw: number): Vec3 {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return {
    x: p.x * c - p.z * s,
    y: p.y,
    z: p.x * s + p.z * c
  };
}

function projectIso(
  p: Vec3,
  cx: number,
  cy: number,
  scale: number,
  yaw: number,
  tilt = 0.5
): { sx: number; sy: number; depth: number } {
  const r = rotateY(p, yaw);
  return {
    sx: cx + r.x * scale,
    sy: cy + r.z * scale * tilt - r.y * scale,
    depth: r.z
  };
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ sx: number; sy: number }>,
  fill: string,
  stroke = INK,
  lineWidth = 1.6
) {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].sx, pts[0].sy);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].sx, pts[i].sy);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawIsoPrism(
  ctx: CanvasRenderingContext2D,
  cmds: DrawCmd[],
  cx: number,
  cy: number,
  scale: number,
  yaw: number,
  offset: Vec3,
  halfSize: Vec3,
  colors: { top: string; left: string; right: string; highlight?: string },
  lineWidth = 1.5
) {
  const { x: ox, y: oy, z: oz } = offset;
  const { x: hx, y: hy, z: hz } = halfSize;

  const corners: Vec3[] = [
    { x: ox - hx, y: oy - hy, z: oz - hz }, // 0: b-l-back
    { x: ox + hx, y: oy - hy, z: oz - hz }, // 1: b-r-back
    { x: ox + hx, y: oy - hy, z: oz + hz }, // 2: b-r-front
    { x: ox - hx, y: oy - hy, z: oz + hz }, // 3: b-l-front
    { x: ox - hx, y: oy + hy, z: oz - hz }, // 4: t-l-back
    { x: ox + hx, y: oy + hy, z: oz - hz }, // 5: t-r-back
    { x: ox + hx, y: oy + hy, z: oz + hz }, // 6: t-r-front
    { x: ox - hx, y: oy + hy, z: oz + hz } // 7: t-l-front
  ];

  const proj = corners.map((c) => projectIso(c, cx, cy, scale, yaw));
  const faces = [
    { idx: [4, 5, 6, 7], color: colors.top, isTop: true }, // top (+y)
    { idx: [3, 2, 6, 7], color: colors.right, isTop: false }, // front (+z)
    { idx: [1, 2, 6, 5], color: colors.right, isTop: false }, // right (+x)
    { idx: [0, 3, 7, 4], color: colors.left, isTop: false }, // left (-x)
    { idx: [0, 1, 5, 4], color: colors.left, isTop: false } // back (-z)
  ];

  faces.forEach((f) => {
    const p2 = f.idx.map((i) => proj[i]);
    // Back-face culling for side faces
    if (!f.isTop) {
      const avgDepth = p2.reduce((acc, q) => acc + q.depth, 0) / p2.length;
      if (avgDepth < rotateY(offset, yaw).z - 0.01) return;
    }
    const depth = p2.reduce((acc, q) => acc + q.depth, 0) / p2.length + (f.isTop ? 0.08 : 0);
    cmds.push({
      depth,
      draw: () => {
        drawPolygon(ctx, p2, f.color, INK, lineWidth);
        if (f.isTop && colors.highlight) {
          const midX = (p2[0].sx + p2[2].sx) * 0.5;
          const midY = (p2[0].sy + p2[2].sy) * 0.5;
          ctx.fillStyle = colors.highlight;
          ctx.beginPath();
          ctx.ellipse(midX - scale * 0.05, midY - scale * 0.03, Math.max(1.5, hx * scale * 0.38), Math.max(1, hz * scale * 0.2), -0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  });
}

function drawIsoCylinder(
  ctx: CanvasRenderingContext2D,
  cmds: DrawCmd[],
  cx: number,
  cy: number,
  scale: number,
  yaw: number,
  center: Vec3,
  rBottom: number,
  rTop: number,
  height: number,
  colors: {
    bodyLight: string;
    bodyDark: string;
    top: string;
    rim?: string;
    stripe?: string;
  },
  lineWidth = 1.6
) {
  const botCenter = projectIso({ x: center.x, y: center.y, z: center.z }, cx, cy, scale, yaw);
  const topCenter = projectIso({ x: center.x, y: center.y + height, z: center.z }, cx, cy, scale, yaw);
  const depth = botCenter.depth;

  cmds.push({
    depth,
    draw: () => {
      const rxB = rBottom * scale;
      const ryB = rBottom * scale * 0.5;
      const rxT = rTop * scale;
      const ryT = rTop * scale * 0.5;

      // Side shell with soft cel gradient
      const grad = ctx.createLinearGradient(
        botCenter.sx - Math.max(rxB, rxT),
        topCenter.sy,
        botCenter.sx + Math.max(rxB, rxT),
        topCenter.sy
      );
      grad.addColorStop(0, colors.bodyLight);
      grad.addColorStop(0.55, colors.bodyLight);
      grad.addColorStop(1, colors.bodyDark);

      ctx.beginPath();
      ctx.moveTo(topCenter.sx - rxT, topCenter.sy);
      ctx.lineTo(botCenter.sx - rxB, botCenter.sy);
      ctx.ellipse(botCenter.sx, botCenter.sy, rxB, ryB, 0, Math.PI, 0, true);
      ctx.lineTo(topCenter.sx + rxT, topCenter.sy);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Optional rotating vertical stripes clipped to cylinder side
      if (colors.stripe) {
        ctx.save();
        ctx.clip();
        const stripeCount = 6;
        for (let i = 0; i < stripeCount; i++) {
          const a = yaw + (i * Math.PI * 2) / stripeCount;
          if (Math.sin(a) > -0.1) {
            const xB = botCenter.sx + Math.cos(a) * rxB * 0.92;
            const xT = topCenter.sx + Math.cos(a) * rxT * 0.92;
            ctx.beginPath();
            ctx.moveTo(xT, topCenter.sy);
            ctx.lineTo(xB, botCenter.sy + ryB);
            ctx.strokeStyle = colors.stripe;
            ctx.lineWidth = Math.max(2, scale * rTop * 0.24 * Math.max(0.35, Math.sin(a)));
            ctx.stroke();
          }
        }
        ctx.restore();
        // Redraw contour after clip
        ctx.beginPath();
        ctx.moveTo(topCenter.sx - rxT, topCenter.sy);
        ctx.lineTo(botCenter.sx - rxB, botCenter.sy);
        ctx.ellipse(botCenter.sx, botCenter.sy, rxB, ryB, 0, Math.PI, 0, true);
        ctx.lineTo(topCenter.sx + rxT, topCenter.sy);
        ctx.strokeStyle = INK;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }

      // Soft glossy vertical specular band
      ctx.beginPath();
      ctx.moveTo(topCenter.sx - rxT * 0.5, topCenter.sy + ryT * 0.5);
      ctx.lineTo(botCenter.sx - rxB * 0.45, botCenter.sy + ryB * 0.2);
      ctx.strokeStyle = 'rgba(255,255,255,0.48)';
      ctx.lineWidth = Math.max(1.5, scale * 0.06);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Top face
      ctx.beginPath();
      ctx.ellipse(topCenter.sx, topCenter.sy, rxT, ryT, 0, 0, Math.PI * 2);
      ctx.fillStyle = colors.top;
      ctx.fill();
      ctx.strokeStyle = colors.rim || INK;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  });
}

function drawIsoSphere(
  ctx: CanvasRenderingContext2D,
  cmds: DrawCmd[],
  cx: number,
  cy: number,
  scale: number,
  yaw: number,
  pos: Vec3,
  radius: number,
  lightHex: string,
  darkHex: string,
  lineWidth = 1.25,
  squashY = 1
) {
  const p = projectIso(pos, cx, cy, scale, yaw);
  const r = Math.max(1.8, radius * scale);
  cmds.push({
    depth: p.depth + radius * 0.3,
    draw: () => {
      const grad = ctx.createRadialGradient(
        p.sx - r * 0.3,
        p.sy - r * 0.34 * squashY,
        r * 0.1,
        p.sx,
        p.sy,
        r
      );
      grad.addColorStop(0, '#fffdf9');
      grad.addColorStop(0.28, lightHex);
      grad.addColorStop(1, darkHex);
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy, r, r * squashY, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      if (lineWidth > 0) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    }
  });
}

function drawIsoEllipsoidRing(
  ctx: CanvasRenderingContext2D,
  cmds: DrawCmd[],
  cx: number,
  cy: number,
  scale: number,
  yaw: number,
  pos: Vec3,
  radius: number,
  outerHex: string,
  innerHex: string,
  lineWidth = 1.4
) {
  const p = projectIso(pos, cx, cy, scale, yaw);
  const rx = Math.max(3, radius * scale);
  const ry = Math.max(1.8, rx * 0.56);
  cmds.push({
    depth: p.depth + 0.05,
    draw: () => {
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = outerHex;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy, rx * 0.45, ry * 0.45, 0, 0, Math.PI * 2);
      ctx.fillStyle = innerHex;
      ctx.fill();
      ctx.strokeStyle = INK_SOFT;
      ctx.lineWidth = lineWidth * 0.7;
      ctx.stroke();
    }
  });
}

function drawSteamPuffs(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  elapsed: number,
  topOffsetY: number,
  tint = 'rgba(255, 250, 240, 0.72)'
) {
  for (let i = 0; i < 3; i++) {
    const phase = (elapsed * 0.65 + i * 0.34) % 1;
    const x = cx + Math.sin(phase * 5 + i * 2.1) * scale * 0.12 + (i - 1) * scale * 0.14;
    const y = cy - topOffsetY * scale - phase * scale * 0.38;
    const r = Math.max(1.5, scale * (0.045 + phase * 0.05));
    ctx.save();
    ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.78;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFloatingSparkles(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  elapsed: number,
  color = '#bae6fd'
) {
  for (let i = 0; i < 4; i++) {
    const phase = (elapsed * 0.8 + i * 0.25) % 1;
    const x = cx + (i - 1.5) * scale * 0.18 + Math.cos(phase * 6 + i) * scale * 0.05;
    const y = cy - scale * 0.32 - phase * scale * 0.35;
    const r = Math.max(1.2, scale * 0.038 * (1 - phase * 0.35));
    ctx.save();
    ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.9;
    ctx.fillStyle = color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawIsoPlate(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  yaw: number,
  rimColor = '#d6c4ab',
  plateColor = '#faf3e6'
) {
  // Floor ambient shadow
  ctx.save();
  ctx.fillStyle = 'rgba(72, 54, 42, 0.18)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + scale * 0.1, scale * 0.72, scale * 0.37, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Isometric ceramic tray/plate disc
  const bot = projectIso({ x: 0, y: -0.04, z: 0 }, cx, cy, scale, yaw);
  const top = projectIso({ x: 0, y: 0.02, z: 0 }, cx, cy, scale, yaw);
  const rx = scale * 0.68;
  const ry = rx * 0.5;

  ctx.beginPath();
  ctx.ellipse(bot.sx, bot.sy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = rimColor;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(top.sx, top.sy, rx * 0.96, ry * 0.94, 0, 0, Math.PI * 2);
  ctx.fillStyle = plateColor;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(top.sx, top.sy, rx * 0.72, ry * 0.68, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(138, 114, 96, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function renderMealIsoModel(
  ctx: CanvasRenderingContext2D,
  itemId: string,
  cx: number,
  cy: number,
  scale: number,
  yaw: number,
  elapsed: number,
  showPedestal: boolean
) {
  const cmds: DrawCmd[] = [];
  const lw = Math.max(1.2, scale * 0.028);

  if (showPedestal) {
    const isDrink = DRINK_IDS.has(itemId);
    drawIsoPlate(
      ctx,
      cx,
      cy + scale * 0.25,
      scale,
      yaw,
      isDrink ? '#b8d4c8' : '#dccab2',
      isDrink ? '#eef7f3' : '#fdf7ec'
    );
  }

  const baseY = -0.16;

  switch (itemId) {
    // =========================================================================
    // STARTERS (8)
    // =========================================================================
    case 'corn_cup': {
      drawIsoCylinder(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY, z: 0 },
        0.26,
        0.34,
        0.44,
        {
          bodyLight: '#fff8e7',
          bodyDark: '#e4d5ba',
          top: '#f8d24a',
          stripe: '#e97767'
        },
        lw
      );
      // Heaped sweet corn kernels pyramid
      for (let layer = 0; layer < 2; layer++) {
        const count = layer === 0 ? 7 : 3;
        const r = layer === 0 ? 0.17 : 0.07;
        const y = baseY + 0.45 + layer * 0.1;
        for (let i = 0; i < count; i++) {
          const a = (i * Math.PI * 2) / count + layer * 0.4;
          drawIsoSphere(
            ctx,
            cmds,
            cx,
            cy,
            scale,
            yaw,
            { x: Math.cos(a) * r, y, z: Math.sin(a) * r },
            0.095,
            '#fef08a',
            '#d99b16',
            lw * 0.72,
            0.9
          );
        }
      }
      // Butter pat on top
      drawIsoPrism(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY + 0.62, z: 0 },
        { x: 0.09, y: 0.035, z: 0.09 },
        { top: '#fff6b3', left: '#f3d267', right: '#fae389' },
        lw * 0.8
      );
      break;
    }

    case 'chili_crisps': {
      // Wax boat base
      drawIsoPrism(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY + 0.12, z: 0 },
        { x: 0.42, y: 0.11, z: 0.25 },
        { top: '#fde8dd', left: '#d9b5a3', right: '#f5ccb8' },
        lw
      );
      // Blistered chili pods & golden seeds
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        const x = Math.cos(a) * 0.22;
        const z = Math.sin(a) * 0.11;
        drawIsoSphere(
          ctx,
          cmds,
          cx,
          cy,
          scale,
          yaw,
          { x, y: baseY + 0.26 + (i % 2) * 0.06, z },
          0.1,
          '#f26a5a',
          '#a62922',
          lw * 0.75,
          0.8
        );
      }
      drawIsoSphere(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0.04, y: baseY + 0.35, z: 0 },
        0.11,
        '#fb8c79',
        '#c2382b',
        lw * 0.78,
        0.85
      );
      drawIsoSphere(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: -0.09, y: baseY + 0.33, z: 0.05 },
        0.045,
        '#fef08a',
        '#d99b16',
        lw * 0.55
      );
      break;
    }

    case 'mac_cup': {
      drawIsoCylinder(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY, z: 0 },
        0.27,
        0.34,
        0.38,
        {
          bodyLight: '#d9eae1',
          bodyDark: '#a3c4b3',
          top: '#f6cf6b'
        },
        lw
      );
      // Plump creamy macaroni loops on top
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6 + 0.3;
        const r = i === 5 ? 0.03 : 0.16;
        drawIsoEllipsoidRing(
          ctx,
          cmds,
          cx,
          cy,
          scale,
          yaw,
          { x: Math.cos(a) * r, y: baseY + 0.42 + (i % 2) * 0.06, z: Math.sin(a) * r },
          0.11,
          '#fde047',
          '#d97706',
          lw * 0.75
        );
      }
      // Herbs
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0.06, y: baseY + 0.5, z: 0.06 }, 0.04, '#84cc16', '#3f6212', lw * 0.5);
      break;
    }

    case 'oat_seeds': {
      // Folded lavender bakery cone / tray
      drawIsoPrism(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY + 0.14, z: 0 },
        { x: 0.34, y: 0.12, z: 0.3 },
        { top: '#f5efe6', left: '#cbbbe0', right: '#e2d7f0' },
        lw
      );
      // Crunchy oat & flax clusters
      const clusterPts: Array<[number, number, number, boolean]> = [
        [-0.14, 0.28, -0.06, false],
        [0.14, 0.29, -0.05, false],
        [0.02, 0.31, 0.12, false],
        [-0.04, 0.37, -0.01, false],
        [0.09, 0.35, 0.03, true],
        [-0.1, 0.32, 0.1, true]
      ];
      clusterPts.forEach(([x, y, z, isFlax]) => {
        drawIsoSphere(
          ctx,
          cmds,
          cx,
          cy,
          scale,
          yaw,
          { x, y: baseY + y, z },
          isFlax ? 0.065 : 0.115,
          isFlax ? '#78716c' : '#f7dfb1',
          isFlax ? '#292524' : '#b88642',
          lw * 0.72,
          0.86
        );
      });
      break;
    }

    case 'crumble_tots': {
      // Tray
      drawIsoPrism(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY + 0.1, z: 0 },
        { x: 0.4, y: 0.09, z: 0.28 },
        { top: '#fcf4ce', left: '#e3b09c', right: '#f5ccb8' },
        lw
      );
      // Golden potato tot cubes
      const tots: Vec3[] = [
        { x: -0.17, y: baseY + 0.25, z: -0.05 },
        { x: 0.04, y: baseY + 0.25, z: 0.08 },
        { x: 0.19, y: baseY + 0.25, z: -0.06 },
        { x: -0.04, y: baseY + 0.37, z: -0.02 }
      ];
      tots.forEach((t) => {
        drawIsoPrism(
          ctx,
          cmds,
          cx,
          cy,
          scale,
          yaw,
          t,
          { x: 0.1, y: 0.07, z: 0.075 },
          { top: '#fde68a', left: '#c97e2a', right: '#f3b74f' },
          lw * 0.75
        );
      });
      // Bacon crumble & jalapeno ring
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0.1, y: baseY + 0.42, z: 0.04 }, 0.055, '#e87968', '#8f2920', lw * 0.6);
      drawIsoEllipsoidRing(ctx, cmds, cx, cy, scale, yaw, { x: -0.1, y: baseY + 0.43, z: 0.04 }, 0.08, '#84cc16', '#f7fee7', lw * 0.6);
      break;
    }

    case 'popcorn_bucket': {
      drawIsoCylinder(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY, z: 0 },
        0.25,
        0.35,
        0.46,
        {
          bodyLight: '#fff8ec',
          bodyDark: '#e4d3bc',
          top: '#fce99f',
          stripe: '#e97767'
        },
        lw
      );
      // Fluffy butter popcorn dome puffs
      const puffs: Array<[number, number, number, number]> = [
        [0, 0.56, 0, 0.15],
        [-0.17, 0.49, 0.07, 0.12],
        [0.16, 0.5, 0.08, 0.12],
        [-0.08, 0.51, -0.16, 0.12],
        [0.12, 0.49, -0.14, 0.11],
        [0.05, 0.64, -0.02, 0.11]
      ];
      puffs.forEach(([x, y, z, r]) => {
        drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x, y: baseY + y, z }, r, '#fef9c3', '#e5b83b', lw * 0.72);
      });
      break;
    }

    case 'sesame_fries': {
      // Coral fry carton
      drawIsoPrism(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY + 0.18, z: 0 },
        { x: 0.28, y: 0.18, z: 0.16 },
        { top: '#b83f32', left: '#cb5649', right: '#e97767' },
        lw
      );
      // Shoestring fries bristling upward
      for (let i = 0; i < 6; i++) {
        const x = -0.19 + i * 0.076;
        const z = (i % 2 === 0 ? -0.04 : 0.04);
        const h = 0.19 + (i % 3) * 0.05;
        drawIsoPrism(
          ctx,
          cmds,
          cx,
          cy,
          scale,
          yaw,
          { x, y: baseY + 0.36 + h * 0.45, z },
          { x: 0.036, y: h, z: 0.036 },
          { top: '#fef08a', left: '#d49022', right: '#f5be41' },
          lw * 0.65
        );
      }
      // Scallion ring accent
      drawIsoEllipsoidRing(ctx, cmds, cx, cy, scale, yaw, { x: 0.05, y: baseY + 0.55, z: 0.06 }, 0.07, '#84cc16', '#ecfccb', lw * 0.55);
      break;
    }

    case 'pickle_rings': {
      // Mint diner basket
      drawIsoPrism(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY + 0.1, z: 0 },
        { x: 0.4, y: 0.09, z: 0.28 },
        { top: '#faf3e6', left: '#9cc2b2', right: '#b8dacb' },
        lw
      );
      // Golden battered onion rings
      drawIsoEllipsoidRing(ctx, cmds, cx, cy, scale, yaw, { x: -0.1, y: baseY + 0.25, z: 0.02 }, 0.18, '#f5c058', '#faf3e6', lw * 0.85);
      drawIsoEllipsoidRing(ctx, cmds, cx, cy, scale, yaw, { x: 0.11, y: baseY + 0.33, z: -0.03 }, 0.17, '#f8cc70', '#faf3e6', lw * 0.85);
      // Tangy green pickle coins
      drawIsoCylinder(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: -0.03, y: baseY + 0.34, z: 0.08 },
        0.13,
        0.13,
        0.06,
        { bodyLight: '#65a30d', bodyDark: '#3f6212', top: '#bef264' },
        lw * 0.72
      );
      break;
    }

    // =========================================================================
    // MAINS (8)
    // =========================================================================
    case 'oat_brioche': {
      drawIsoCylinder(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY, z: 0 },
        0.34,
        0.36,
        0.24,
        { bodyLight: '#eab676', bodyDark: '#b86c2f', top: '#f5cb8e' },
        lw
      );
      drawIsoSphere(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY + 0.29, z: 0 },
        0.34,
        '#f4c27f',
        '#c2702f',
        lw,
        0.58
      );
      // Berry jewels & oat flakes
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0.12, y: baseY + 0.43, z: 0.09 }, 0.068, '#f43f5e', '#9f1239', lw * 0.65);
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: -0.1, y: baseY + 0.44, z: -0.07 }, 0.062, '#6366f1', '#312e81', lw * 0.65);
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: -0.03, y: baseY + 0.47, z: 0.08 }, { x: 0.06, y: 0.015, z: 0.03 }, { top: '#fef3c7', left: '#e5c07b', right: '#fde68a' }, lw * 0.5);
      break;
    }

    case 'ghost_burrito': {
      // Foil-wrapped chunky cylinder / burrito block tilted in isometric view
      drawIsoPrism(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: -0.12, y: baseY + 0.2, z: 0 },
        { x: 0.24, y: 0.16, z: 0.17 },
        { top: '#e7e5e4', left: '#a8a29e', right: '#d6d3d1', highlight: '#ffffff' },
        lw
      );
      drawIsoPrism(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0.15, y: baseY + 0.2, z: 0 },
        { x: 0.19, y: 0.15, z: 0.16 },
        { top: '#f5deb3', left: '#c99e63', right: '#e6c38d' },
        lw
      );
      // Charred crimson chili filling popping out
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0.34, y: baseY + 0.22, z: 0.03 }, 0.11, '#ef4444', '#991b1b', lw * 0.72);
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0.33, y: baseY + 0.26, z: -0.05 }, 0.065, '#facc15', '#ca8a04', lw * 0.6);
      break;
    }

    case 'rye_braid': {
      // Three braided dough segments woven down the length
      const braids: Array<[number, number, string, string]> = [
        [-0.2, 0.04, '#9a6842', '#5b371e'],
        [0, -0.04, '#b88358', '#6e4527'],
        [0.2, 0.04, '#8c5a37', '#4d2c15']
      ];
      braids.forEach(([x, z, lHex, dHex]) => {
        drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x, y: baseY + 0.2, z }, 0.21, lHex, dHex, lw, 0.68);
      });
      // Green herb ribbons & flax flecks
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: -0.08, y: baseY + 0.33, z: 0.03 }, { x: 0.14, y: 0.025, z: 0.045 }, { top: '#a3e635', left: '#4d7c0f', right: '#65a30d' }, lw * 0.55);
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0.11, y: baseY + 0.32, z: -0.02 }, { x: 0.12, y: 0.025, z: 0.045 }, { top: '#a3e635', left: '#4d7c0f', right: '#65a30d' }, lw * 0.55);
      break;
    }

    case 'chili_mac': {
      // Bread bowl base
      drawIsoCylinder(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY, z: 0 },
        0.34,
        0.4,
        0.29,
        { bodyLight: '#c68346', bodyDark: '#824b1d', top: '#eab308' },
        lw
      );
      // Molten cheddar + chili dome
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.3, z: 0 }, 0.28, '#fde047', '#ca8a04', lw * 0.85, 0.52);
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0.1, y: baseY + 0.39, z: 0.06 }, 0.09, '#b91c1c', '#6b1414', lw * 0.65);
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: -0.09, y: baseY + 0.4, z: -0.05 }, 0.085, '#991b1b', '#520f0f', lw * 0.65);
      break;
    }

    case 'espresso_bun': {
      // Dark toasted brisket sub roll
      drawIsoPrism(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY + 0.12, z: 0 },
        { x: 0.42, y: 0.1, z: 0.18 },
        { top: '#574238', left: '#291f1a', right: '#3d2e27' },
        lw
      );
      // Smoked brisket layers
      drawIsoPrism(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY + 0.24, z: 0.02 },
        { x: 0.36, y: 0.065, z: 0.15 },
        { top: '#9a4f2b', left: '#522512', right: '#75371b' },
        lw * 0.85
      );
      // Top dark rye lid
      drawIsoPrism(
        ctx,
        cmds,
        cx,
        cy,
        scale,
        yaw,
        { x: 0, y: baseY + 0.35, z: -0.02 },
        { x: 0.4, y: 0.075, z: 0.16 },
        { top: '#684e42', left: '#342721', right: '#4a3830', highlight: 'rgba(255,235,205,0.22)' },
        lw
      );
      break;
    }

    case 'double_burger': {
      // Bottom bun
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY, z: 0 }, 0.34, 0.35, 0.1, { bodyLight: '#f0b673', bodyDark: '#c27e38', top: '#f5cb90' }, lw);
      // Patty 1
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.1, z: 0 }, 0.36, 0.36, 0.09, { bodyLight: '#7c4328', bodyDark: '#4a2413', top: '#8f4f30' }, lw);
      // Melted cheddar slice
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.21, z: 0 }, { x: 0.31, y: 0.025, z: 0.31 }, { top: '#fde047', left: '#d97706', right: '#f59e0b' }, lw * 0.75);
      // Patty 2
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.23, z: 0 }, 0.35, 0.35, 0.085, { bodyLight: '#7c4328', bodyDark: '#4a2413', top: '#8f4f30' }, lw);
      // Lettuce frill
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.31, z: 0 }, 0.37, 0.37, 0.05, { bodyLight: '#86efac', bodyDark: '#4ade80', top: '#bbf7d0' }, lw * 0.75);
      // Sesame crown bun
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.38, z: 0 }, 0.35, '#f7c886', '#c67d34', lw, 0.56);
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0.1, y: baseY + 0.53, z: 0.09 }, 0.032, '#fffbeb', '#fde68a', lw * 0.45);
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: -0.11, y: baseY + 0.53, z: -0.05 }, 0.032, '#fffbeb', '#fde68a', lw * 0.45);
      break;
    }

    case 'truffle_melt': {
      // Bottom toasted brioche
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.08, z: 0 }, { x: 0.37, y: 0.065, z: 0.29 }, { top: '#b8947b', left: '#7d5f4c', right: '#9c7a64' }, lw);
      // Gooey ivory gruyere + mushroom slice edge
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.17, z: 0 }, { x: 0.39, y: 0.045, z: 0.31 }, { top: '#fff7e6', left: '#dfd0b8', right: '#f5e8d0' }, lw * 0.8);
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0.24, y: baseY + 0.19, z: 0.16 }, 0.08, '#786256', '#3d2f28', lw * 0.65, 0.65);
      // Top pressed panini lid
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.27, z: 0 }, { x: 0.37, y: 0.075, z: 0.29 }, { top: '#c6a288', left: '#856550', right: '#a6826c', highlight: 'rgba(255,250,240,0.35)' }, lw);
      // Butter pat
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.36, z: 0 }, { x: 0.11, y: 0.028, z: 0.11 }, { top: '#fef08a', left: '#d9b543', right: '#f6d860' }, lw * 0.6);
      break;
    }

    case 'squid_dog': {
      // Soft cream hot dog bun boat
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.12, z: 0 }, { x: 0.44, y: 0.1, z: 0.19 }, { top: '#f7dec0', left: '#c9a173', right: '#e3be92' }, lw);
      // Midnight charcoal-violet frankfurter
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.24, z: 0 }, { x: 0.47, y: 0.075, z: 0.095 }, { top: '#59427d', left: '#27193d', right: '#3e2b5c', highlight: '#9378bf' }, lw);
      // Neon-lime relish dollop line
      for (let i = -2; i <= 2; i++) {
        drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: i * 0.14, y: baseY + 0.33, z: (i % 2) * 0.03 }, 0.055, '#bef264', '#65a30d', lw * 0.55);
      }
      break;
    }

    // =========================================================================
    // DRINKS (8)
    // =========================================================================
    case 'prune_fizz': {
      // Plum glass soda bottle
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY, z: 0 }, 0.23, 0.23, 0.44, { bodyLight: '#9f6fb8', bodyDark: '#5b2b75', top: '#b88ed1' }, lw);
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.44, z: 0 }, 0.11, 0.09, 0.2, { bodyLight: '#b88ed1', bodyDark: '#6b388a', top: '#38bdf8', rim: INK }, lw);
      // Citrus wheel
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0.16, y: baseY + 0.56, z: 0 }, 0.09, '#fde047', '#eab308', lw * 0.65);
      break;
    }

    case 'triple_espresso': {
      // Saucer
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY, z: 0 }, 0.38, 0.42, 0.05, { bodyLight: '#faf3e6', bodyDark: '#d6c6b2', top: '#fffaf0' }, lw * 0.9);
      // Porcelain mug
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.05, z: 0 }, 0.25, 0.29, 0.4, { bodyLight: '#fffaf0', bodyDark: '#ddd0bd', top: '#b87638' }, lw);
      // Mug handle ear
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0.31, y: baseY + 0.25, z: 0 }, { x: 0.06, y: 0.11, z: 0.04 }, { top: '#fffaf0', left: '#d6c6b2', right: '#ede2d1' }, lw * 0.85);
      // Latte crema heart/rosette
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.45, z: 0 }, 0.12, '#fef3c7', '#d99b52', lw * 0.45, 0.45);
      break;
    }

    case 'chili_cooler': {
      // Crimson-coral tonic bottle
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY, z: 0 }, 0.24, 0.21, 0.48, { bodyLight: '#fb8577', bodyDark: '#c23a2c', top: '#fda49a' }, lw);
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.48, z: 0 }, 0.1, 0.1, 0.14, { bodyLight: '#e7d7c1', bodyDark: '#b39a7d', top: '#84cc16' }, lw);
      // Suspended chili pepper cube
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: -0.14, y: baseY + 0.59, z: 0.06 }, 0.075, '#a3e635', '#4d7c0f', lw * 0.65);
      break;
    }

    case 'chia_shake': {
      // Mason jar body
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY, z: 0 }, 0.27, 0.27, 0.46, { bodyLight: '#a3d977', bodyDark: '#639b3d', top: '#c8ec9b' }, lw);
      // Metal lid ring
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.46, z: 0 }, 0.24, 0.24, 0.07, { bodyLight: '#e5e7eb', bodyDark: '#9ca3af', top: '#d9f2b4' }, lw * 0.9);
      // Lavender bendy straw
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0.08, y: baseY + 0.64, z: 0.04 }, { x: 0.032, y: 0.18, z: 0.032 }, { top: '#e9d5ff', left: '#a855f7', right: '#c084fc' }, lw * 0.7);
      // Visible chia specks
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: -0.1, y: baseY + 0.26, z: 0.22 }, 0.032, '#44403c', '#1c1917', 0);
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0.11, y: baseY + 0.34, z: 0.21 }, 0.03, '#44403c', '#1c1917', 0);
      break;
    }

    case 'cheddar_malt': {
      // Tall fluted diner glass
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY, z: 0 }, 0.18, 0.29, 0.48, { bodyLight: '#fae49c', bodyDark: '#cfa144', top: '#fffbeb' }, lw);
      // Whipped cream peak
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.5, z: 0 }, 0.22, '#fffdf7', '#eddcc2', lw * 0.85, 0.85);
      // Cherry on top
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.69, z: 0 }, 0.075, '#f43f5e', '#9f1239', lw * 0.7);
      // Coral straw
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0.14, y: baseY + 0.65, z: -0.04 }, { x: 0.028, y: 0.18, z: 0.028 }, { top: '#fda4af', left: '#e11d48', right: '#fb7185' }, lw * 0.65);
      break;
    }

    case 'blue_slushie': {
      // Frosted cup
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY, z: 0 }, 0.22, 0.29, 0.44, { bodyLight: '#7dd3fc', bodyDark: '#0284c7', top: '#bae6fd' }, lw);
      // Icy blue dome peak
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.46, z: 0 }, 0.26, '#e0f2fe', '#38bdf8', lw * 0.9, 0.95);
      // Spoon straw
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0.09, y: baseY + 0.66, z: 0.05 }, { x: 0.032, y: 0.2, z: 0.032 }, { top: '#fda4af', left: '#dc2626', right: '#f87171' }, lw * 0.65);
      break;
    }

    case 'boba_milk_tea': {
      // Creamy caramel cup
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY, z: 0 }, 0.22, 0.29, 0.48, { bodyLight: '#f3d2a6', bodyDark: '#c28b4d', top: '#fffaf0', rim: INK }, lw);
      // Dark glossy tapioca boba pearls peeking around the base
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: Math.cos(a) * 0.19, y: baseY + 0.08 + (i % 2) * 0.04, z: Math.sin(a) * 0.19 }, 0.055, '#574238', '#1c120d', lw * 0.55);
      }
      // Fat boba straw
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0.05, y: baseY + 0.6, z: 0 }, { x: 0.045, y: 0.19, z: 0.045 }, { top: '#d9eae1', left: '#4f856e', right: '#7fb59d' }, lw * 0.75);
      break;
    }

    case 'garlic_ramen':
    default: {
      // Rich broth paper cup
      drawIsoCylinder(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY, z: 0 }, 0.25, 0.34, 0.42, { bodyLight: '#faf3e6', bodyDark: '#d6c6ae', top: '#f5c049', stripe: '#b45309' }, lw);
      // Roasted garlic cloves + naruto swirl + green onion discs floating
      drawIsoSphere(ctx, cmds, cx, cy, scale, yaw, { x: -0.1, y: baseY + 0.45, z: 0.06 }, 0.075, '#fef3c7', '#d9b568', lw * 0.65);
      drawIsoEllipsoidRing(ctx, cmds, cx, cy, scale, yaw, { x: 0.1, y: baseY + 0.44, z: -0.04 }, 0.09, '#fff1f2', '#f43f5e', lw * 0.65);
      drawIsoEllipsoidRing(ctx, cmds, cx, cy, scale, yaw, { x: -0.02, y: baseY + 0.45, z: -0.1 }, 0.06, '#84cc16', '#ecfccb', lw * 0.5);
      // Pair of chopsticks resting across top
      drawIsoPrism(ctx, cmds, cx, cy, scale, yaw, { x: 0, y: baseY + 0.49, z: 0.08 }, { x: 0.42, y: 0.018, z: 0.022 }, { top: '#deb887', left: '#9c6e3c', right: '#bd8a52' }, lw * 0.55);
      break;
    }
  }

  // Depth sort back-to-front so rotating 3D components overlap accurately
  cmds.sort((a, b) => a.depth - b.depth);
  for (let i = 0; i < cmds.length; i++) {
    cmds[i].draw();
  }

  // Ambient steam / fizz overlays based on dish temperature
  const hotItems = new Set([
    'ghost_burrito',
    'double_burger',
    'truffle_melt',
    'chili_mac',
    'espresso_bun',
    'triple_espresso',
    'garlic_ramen',
    'sesame_fries',
    'crumble_tots',
    'mac_cup'
  ]);
  const fizzyItems = new Set(['prune_fizz', 'chili_cooler', 'blue_slushie', 'chia_shake']);

  if (hotItems.has(itemId)) {
    drawSteamPuffs(ctx, cx, cy, scale, elapsed, 0.34);
  } else if (fizzyItems.has(itemId)) {
    drawFloatingSparkles(
      ctx,
      cx,
      cy,
      scale,
      elapsed,
      itemId === 'blue_slushie' ? '#e0f2fe' : itemId === 'chili_cooler' ? '#fecdd3' : '#d9f99d'
    );
  }
}

function applyBiteCutoutMask(
  foodCtx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  biteStage: number,
  isDrink: boolean
) {
  if (biteStage <= 0) return;

  foodCtx.save();
  foodCtx.globalCompositeOperation = 'destination-out';

  if (isDrink) {
    // Progressive vertical gulp-down erase from top to bottom
    const cutBottomY =
      biteStage === 1
        ? cy - scale * 0.22
        : biteStage === 2
        ? cy - scale * 0.02
        : cy + scale * 0.12;
    foodCtx.fillStyle = '#000';
    foodCtx.fillRect(0, 0, foodCtx.canvas.width, cutBottomY);
    // Scalloped foam/liquid meniscus wave along the cut edge
    const teeth = 5;
    for (let i = -teeth; i <= teeth; i++) {
      foodCtx.beginPath();
      foodCtx.arc(
        cx + i * scale * 0.09,
        cutBottomY + (i % 2 === 0 ? 2 : -1),
        scale * 0.055,
        0,
        Math.PI * 2
      );
      foodCtx.fill();
    }
    foodCtx.restore();
    return;
  }

  // Scalloped cartoon jaw-bite cutouts carved progressively across food
  const carveScallopedArc = (bx: number, by: number, rad: number) => {
    foodCtx.fillStyle = '#000';
    foodCtx.beginPath();
    foodCtx.arc(bx, by, rad, 0, Math.PI * 2);
    foodCtx.fill();
    const lobes = 7;
    for (let i = 0; i < lobes; i++) {
      const a = (i * Math.PI * 2) / lobes;
      foodCtx.beginPath();
      foodCtx.arc(
        bx + Math.cos(a) * rad * 0.85,
        by + Math.sin(a) * rad * 0.85,
        rad * 0.34,
        0,
        Math.PI * 2
      );
      foodCtx.fill();
    }
  };

  if (biteStage >= 1) {
    carveScallopedArc(cx + scale * 0.24, cy - scale * 0.24, scale * 0.27);
  }
  if (biteStage >= 2) {
    carveScallopedArc(cx - scale * 0.02, cy - scale * 0.3, scale * 0.31);
    carveScallopedArc(cx + scale * 0.25, cy + scale * 0.02, scale * 0.23);
  }
  if (biteStage >= 3) {
    carveScallopedArc(cx - scale * 0.22, cy - scale * 0.04, scale * 0.28);
    carveScallopedArc(cx + scale * 0.08, cy + scale * 0.14, scale * 0.24);
  }

  foodCtx.restore();
}

function drawRemainingCrumbsOnPlate(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  itemId: string
) {
  const colors = getItemCrumbColors(itemId);
  const isDrink = DRINK_IDS.has(itemId);

  // Glossy leftover sauce smears / foam rings so the finished plate looks freshly devoured
  ctx.save();
  ctx.globalAlpha = isDrink ? 0.55 : 0.68;
  ctx.strokeStyle = isDrink ? colors[1] : colors[0];
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2.5, scale * 0.055);
  ctx.beginPath();
  ctx.moveTo(cx - scale * 0.24, cy + scale * 0.2);
  ctx.quadraticCurveTo(cx - scale * 0.02, cy + scale * 0.31, cx + scale * 0.2, cy + scale * 0.22);
  ctx.stroke();

  ctx.strokeStyle = colors[2] ?? colors[0];
  ctx.lineWidth = Math.max(1.8, scale * 0.036);
  ctx.beginPath();
  ctx.moveTo(cx - scale * 0.14, cy + scale * 0.15);
  ctx.quadraticCurveTo(cx + scale * 0.06, cy + scale * 0.19, cx + scale * 0.22, cy + scale * 0.26);
  ctx.stroke();
  ctx.restore();

  const spots: Array<[number, number, number]> = [
    [-0.22, 0.22, 0.044],
    [0.18, 0.24, 0.038],
    [-0.04, 0.28, 0.034],
    [0.08, 0.19, 0.03],
    [-0.14, 0.17, 0.028],
    [0.26, 0.2, 0.026]
  ];
  spots.forEach(([ox, oy, r], idx) => {
    ctx.save();
    ctx.fillStyle = colors[idx % colors.length];
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(0.9, scale * 0.016);
    ctx.beginPath();
    ctx.ellipse(
      cx + ox * scale,
      cy + oy * scale,
      r * scale * (isDrink ? 1.5 : 1.08),
      r * scale * (isDrink ? 0.72 : 0.85),
      0.2,
      0,
      Math.PI * 2
    );
    ctx.fill();
    if (!isDrink) ctx.stroke();
    ctx.restore();
  });
}

function drawChompJawFlash(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  impact: number,
  isDrink: boolean
) {
  if (impact <= 0.04) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, impact * 1.25);

  if (isDrink) {
    // Bold double suction/slurp shockwave rings + ice-fizz splash crescents
    const ringGrow = (1 - impact) * 0.34;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = Math.max(2.4, scale * 0.055);
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy - scale * 0.1,
      scale * (0.36 + ringGrow),
      scale * (0.17 + ringGrow * 0.48),
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = Math.max(1.6, scale * 0.03);
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy - scale * 0.11,
      scale * (0.24 + ringGrow * 0.75),
      scale * (0.1 + ringGrow * 0.35),
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    // Radial splash lines
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = Math.max(1.5, scale * 0.028);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.3;
      const r0 = scale * (0.3 + ringGrow * 0.5);
      const r1 = r0 + scale * 0.12 * impact;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy - scale * 0.1 + Math.sin(ang) * r0 * 0.55);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy - scale * 0.1 + Math.sin(ang) * r1 * 0.55);
      ctx.stroke();
    }
  } else {
    const centerY = cy - scale * 0.06;

    // 1. Spiky warm-butter + coral crunch starburst behind jaws
    const spikes = 10;
    const outerR = scale * (0.44 + (1 - impact) * 0.12);
    const innerR = scale * 0.22;
    ctx.fillStyle = impact > 0.55 ? '#f59e0b' : '#fb7185';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.5, scale * 0.025);
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i / (spikes * 2)) * Math.PI * 2 - Math.PI * 0.5;
      const rad = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(ang) * rad;
      const py = centerY + Math.sin(ang) * rad * 0.76;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Curved aggressive upper & lower cartoon tooth arches with pointed corner canines
    const snapGap = (1 - impact) * scale * 0.24 + scale * 0.015;
    const teethOffsets = [-2, -1, 0, 1, 2];
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.5, scale * 0.028);

    for (const dir of [-1, 1] as const) {
      for (const idx of teethOffsets) {
        const tx = cx + idx * scale * 0.105;
        const archLift = Math.abs(idx) * scale * 0.014;
        const ty = centerY + dir * (snapGap - archLift);
        const tw = scale * 0.092;
        const th = Math.abs(idx) === 2 ? scale * 0.125 : scale * 0.095;

        ctx.beginPath();
        if (Math.abs(idx) === 2) {
          // Pointed corner canines
          const tipY = ty - dir * th * 0.62;
          const baseY = ty + dir * th * 0.45;
          ctx.moveTo(tx - tw * 0.5, baseY);
          ctx.lineTo(tx + tw * 0.5, baseY);
          ctx.lineTo(tx + (idx < 0 ? 0.1 : -0.1) * tw, tipY);
          ctx.closePath();
        } else {
          ctx.roundRect(tx - tw * 0.5, ty - th * 0.5, tw, th, scale * 0.025);
        }
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export const IsometricMealSpriteCanvas: React.FC<IsometricMealSpriteCanvasProps> = ({
  itemId,
  size = 76,
  interactive = false,
  showPedestal = true,
  spinSpeed = 0.9,
  biteStage = 0,
  biteBurstTick = 0,
  selectBurstTick = 0,
  eatingLabel,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);

  const itemIdRef = useRef(itemId);
  itemIdRef.current = itemId;
  const biteStageRef = useRef(biteStage);
  biteStageRef.current = biteStage;
  const eatingLabelRef = useRef(eatingLabel);
  eatingLabelRef.current = eatingLabel;

  const particlesRef = useRef<BiteParticle[]>([]);
  const chompImpactRef = useRef(0);
  const selectPulseRef = useRef(0);
  const labelTimerRef = useRef(0);

  const yawRef = useRef(0.55);
  const dragVelRef = useRef(0);
  const draggingRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (selectBurstTick <= 0) return;
    selectPulseRef.current = 1;
    dragVelRef.current = 2.6;
    const colors = getItemCrumbColors(itemIdRef.current);
    const burst: BiteParticle[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const spd = size * (0.42 + (i % 3) * 0.2);
      burst.push({
        x: size * 0.5,
        y: size * 0.48,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.72 - size * 0.25,
        r: Math.max(1.8, size * 0.022),
        color: i % 2 === 0 ? '#fffdf5' : colors[i % colors.length],
        life: 0,
        maxLife: 0.36 + (i % 2) * 0.1,
        isStar: true
      });
    }
    particlesRef.current = [...particlesRef.current.slice(-12), ...burst];
  }, [selectBurstTick, size]);

  useEffect(() => {
    if (biteBurstTick <= 0) return;
    chompImpactRef.current = 1;
    labelTimerRef.current = 0.62;
    const colors = getItemCrumbColors(itemIdRef.current);
    const isDrink = DRINK_IDS.has(itemIdRef.current);
    const nextParticles: BiteParticle[] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.36;
      const isDroplet = isDrink ? i % 2 === 0 : i >= 16;
      const spd = size * (0.72 + Math.random() * 1.25);
      nextParticles.push({
        x: size * 0.5 + (Math.random() - 0.5) * size * 0.2,
        y: size * 0.44 + (Math.random() - 0.5) * size * 0.18,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - size * (isDroplet ? 0.62 : 0.52),
        r: Math.max(2.2, size * (isDroplet ? 0.028 + Math.random() * 0.02 : 0.03 + Math.random() * 0.032)),
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.44 + Math.random() * 0.28,
        isStar: i % 5 === 0,
        isDroplet,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 14
      });
    }
    particlesRef.current = [...particlesRef.current.slice(-18), ...nextParticles];
  }, [biteBurstTick, size]);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setIsVisible(entries[0].isIntersecting);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!offscreenRef.current && typeof document !== 'undefined') {
      offscreenRef.current = document.createElement('canvas');
    }

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;
      const elapsed = (now - startTime) * 0.001;

      if (!draggingRef.current.active) {
        yawRef.current += (spinSpeed + dragVelRef.current) * dt;
        dragVelRef.current *= Math.pow(0.08, dt);
      }

      if (chompImpactRef.current > 0) {
        chompImpactRef.current = Math.max(0, chompImpactRef.current - dt * 3.1);
      }
      if (selectPulseRef.current > 0) {
        selectPulseRef.current = Math.max(0, selectPulseRef.current - dt * 2.5);
      }
      if (labelTimerRef.current > 0) {
        labelTimerRef.current = Math.max(0, labelTimerRef.current - dt);
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = size;
      const h = size;
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const currentStage = biteStageRef.current;
      const currentItemId = itemIdRef.current;
      const isDrink = DRINK_IDS.has(currentItemId);
      const impact = chompImpactRef.current;
      const selectPulse = selectPulseRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Gentle vertical levitation bob + spring selection lift + aggressive chomp tremor
      const bobY = currentStage >= 4 ? 0 : Math.sin(elapsed * 2.2) * (size * 0.018);
      const springLift = Math.sin(selectPulse * Math.PI) * (size * 0.048);
      const scale = size * 0.54;
      const cx = w * 0.5 + (impact > 0.12 ? Math.sin(elapsed * 68) * impact * 4.5 : 0);
      const cy = h * 0.54 + bobY - springLift + (impact > 0.18 ? Math.cos(elapsed * 58) * impact * 1.8 : 0);

      // Soft selection glow halo ring behind dish
      if (selectPulse > 0.02) {
        ctx.save();
        const radius = scale * (0.45 + (1 - selectPulse) * 0.42);
        const glowGrad = ctx.createRadialGradient(cx, cy, radius * 0.18, cx, cy, radius);
        glowGrad.addColorStop(0, isDrink ? 'rgba(186, 230, 253, 0.55)' : 'rgba(252, 244, 206, 0.62)');
        glowGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.globalAlpha = selectPulse;
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 1. Always render intact plate pedestal underneath
      if (showPedestal) {
        drawIsoPlate(
          ctx,
          cx,
          cy + scale * 0.25 + springLift * 0.45,
          scale,
          yawRef.current,
          isDrink ? '#b8d4c8' : '#dccab2',
          isDrink ? '#eef7f3' : '#fdf7ec'
        );
      }

      // 2. Render rotating meal (with bite cutouts / liquid drain when being eaten)
      const selectPopScale = 1 + Math.sin(selectPulse * Math.PI) * 0.14;
      if (currentStage >= 4) {
        ctx.save();
        const sx = 1 + impact * 0.16;
        const sy = 1 - impact * 0.14;
        ctx.translate(cx, cy);
        ctx.scale(sx, sy);
        ctx.translate(-cx, -cy);
        drawRemainingCrumbsOnPlate(ctx, cx, cy, scale, currentItemId);
        ctx.restore();
      } else if (currentStage > 0 && offscreenRef.current) {
        const off = offscreenRef.current;
        if (off.width !== targetW || off.height !== targetH) {
          off.width = targetW;
          off.height = targetH;
        }
        const offCtx = off.getContext('2d');
        if (offCtx) {
          offCtx.save();
          offCtx.setTransform(1, 0, 0, 1, 0, 0);
          offCtx.clearRect(0, 0, targetW, targetH);
          offCtx.scale(dpr, dpr);
          renderMealIsoModel(offCtx, currentItemId, cx, cy, scale, yawRef.current, elapsed, false);
          applyBiteCutoutMask(offCtx, cx, cy, scale, currentStage, isDrink);
          offCtx.restore();

          // Composite with aggressive squash & stretch recoil
          ctx.save();
          const sx = 1 + impact * 0.24;
          const sy = 1 - impact * 0.2;
          ctx.translate(cx, cy);
          ctx.scale(sx, sy);
          ctx.translate(-cx, -cy);
          ctx.drawImage(off, 0, 0, w, h);
          ctx.restore();
        }
      } else {
        ctx.save();
        const sx = (1 + impact * 0.24) * selectPopScale;
        const sy = (1 - impact * 0.2) * selectPopScale;
        ctx.translate(cx, cy);
        ctx.scale(sx, sy);
        ctx.translate(-cx, -cy);
        renderMealIsoModel(ctx, currentItemId, cx, cy, scale, yawRef.current, elapsed, false);
        ctx.restore();
      }

      // 3. Cartoon jaw crunch / suction shockwave flash
      drawChompJawFlash(ctx, cx, cy, scale, impact, isDrink);

      // 4. Pastel crumb, tumbling chunk & glossy sauce droplet particles
      if (particlesRef.current.length > 0) {
        const alive: BiteParticle[] = [];
        for (let i = 0; i < particlesRef.current.length; i++) {
          const pt = particlesRef.current[i];
          pt.life += dt;
          if (pt.life >= pt.maxLife) continue;
          pt.vy += size * 2.5 * dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.rot !== undefined && pt.spin !== undefined) {
            pt.rot += pt.spin * dt;
          }
          const alpha = 1 - pt.life / pt.maxLife;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(pt.x, pt.y);
          if (pt.rot) ctx.rotate(pt.rot);
          ctx.fillStyle = pt.color;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          if (pt.isStar) {
            // Crisp 4-point starburst spark
            const rOut = pt.r * 1.45;
            const rIn = pt.r * 0.48;
            for (let k = 0; k < 8; k++) {
              const ang = (k / 8) * Math.PI * 2;
              const rad = k % 2 === 0 ? rOut : rIn;
              if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
              else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (pt.isDroplet) {
            ctx.arc(0, 0, pt.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Wet glossy highlight glint
            ctx.fillStyle = '#fffdf8';
            ctx.beginPath();
            ctx.arc(-pt.r * 0.3, -pt.r * 0.3, pt.r * 0.28, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.roundRect(-pt.r, -pt.r * 0.72, pt.r * 2, pt.r * 1.44, pt.r * 0.45);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
          alive.push(pt);
        }
        particlesRef.current = alive;
      }

      // 5. Punchy comic chomp / slurp callout stamp
      const stampText = eatingLabelRef.current;
      if (stampText && labelTimerRef.current > 0) {
        const progress = 1 - labelTimerRef.current / 0.62;
        const popScale = progress < 0.22 ? 0.75 + (progress / 0.22) * 0.38 : 1.13 - progress * 0.13;
        ctx.save();
        ctx.globalAlpha = Math.min(1, labelTimerRef.current * 3.2);
        ctx.translate(cx, Math.max(14, size * 0.18 - progress * size * 0.08));
        ctx.rotate(-0.08);
        ctx.scale(popScale, popScale);
        ctx.font = `900 ${Math.max(12, Math.round(size * 0.145))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3.5, size * 0.042);
        ctx.strokeStyle = INK;
        ctx.strokeText(stampText, 0, 1.5);
        ctx.fillStyle = isDrink ? '#7dd3fc' : '#f47b69';
        ctx.fillText(stampText, 0, 1.5);
        ctx.strokeText(stampText, 0, 0);
        ctx.fillStyle = isDrink ? '#e0f2fe' : '#fef08a';
        ctx.fillText(stampText, 0, 0);
        ctx.restore();
      }

      ctx.restore();

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, size, showPedestal, spinSpeed]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = { active: true, lastX: e.clientX };
    dragVelRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive || !draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.lastX;
    draggingRef.current.lastX = e.clientX;
    yawRef.current += dx * 0.025;
    dragVelRef.current = dx * 0.2;
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
  };

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      aria-label={`Rotating isometric preview of ${itemId}`}
      className={`select-none ${interactive ? 'cursor-grab active:cursor-grabbing touch-none' : 'pointer-events-none'} ${className}`}
    />
  );
};
