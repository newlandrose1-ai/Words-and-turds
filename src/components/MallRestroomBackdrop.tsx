import React, { useEffect, useRef } from 'react';

interface MallRestroomBackdropProps {
  dimmed?: boolean;
}

const BAYER_2X2 = [
  [-4, 3],
  [4, -3]
];

const seeded = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Soft pastel grimy bathroom illustration:
// Dusty mint & warm cream ceramic tiles, muted lavender stall cubicles, soft peach vanity accents,
// pale butter yellow mop bucket & caution sign, faint water stains, light grime, and soft vignette.
function paintMallRestroomScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const isPortrait = h > w * 1.1;
  const vx = w * 0.45;

  const backL = Math.round(w * (isPortrait ? 0.14 : 0.22));
  const backR = Math.round(w * (isPortrait ? 0.84 : 0.72));
  const backTop = Math.round(h * (isPortrait ? 0.18 : 0.14));
  const backBot = Math.round(h * (isPortrait ? 0.56 : 0.62));
  const sideFloorY = h * (isPortrait ? 0.78 : 0.86);

  // 1. Base warm cream ambient wash
  ctx.fillStyle = '#e7ece5';
  ctx.fillRect(0, 0, w, h);

  // 2. Ceiling (Warm cream & muted lavender-tinted acoustic ceiling tiles)
  const ceilGrad = ctx.createLinearGradient(0, 0, 0, backTop);
  ceilGrad.addColorStop(0, '#dad2e0');
  ceilGrad.addColorStop(1, '#f3ebd8');
  ctx.fillStyle = ceilGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(backR, backTop);
  ctx.lineTo(backL, backTop);
  ctx.closePath();
  ctx.fill();

  // Ceiling grid lines converging to vanishing point
  ctx.strokeStyle = 'rgba(92, 74, 64, 0.28)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const bx = backL + (backR - backL) * t;
    const tx = vx + (bx - vx) * 2.5;
    ctx.beginPath();
    ctx.moveTo(bx, backTop);
    ctx.lineTo(tx, 0);
    ctx.stroke();
  }
  for (let row = 1; row <= 3; row++) {
    const ry = backTop * (1 - row / 4);
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(w, ry);
    ctx.stroke();
  }

  // Soft butter-cream ceiling light fixture
  ctx.fillStyle = '#fff9df';
  ctx.beginPath();
  ctx.moveTo(w * 0.24, Math.max(8, backTop * 0.22));
  ctx.lineTo(w * 0.43, Math.max(8, backTop * 0.22));
  ctx.lineTo(w * 0.44, Math.max(16, backTop * 0.48));
  ctx.lineTo(w * 0.27, Math.max(16, backTop * 0.48));
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(246, 229, 157, 0.25)';
  ctx.beginPath();
  ctx.moveTo(w * 0.27, Math.max(16, backTop * 0.48));
  ctx.lineTo(w * 0.44, Math.max(16, backTop * 0.48));
  ctx.lineTo(w * 0.55, backBot);
  ctx.lineTo(w * 0.14, backBot);
  ctx.closePath();
  ctx.fill();

  // 3. Back Wall & Side Walls (Dusty mint ceramic tiles & warm cream upper band)
  const wallGrad = ctx.createLinearGradient(0, backTop, 0, backBot);
  wallGrad.addColorStop(0, '#d8ebe3');
  wallGrad.addColorStop(0.45, '#c2dfd4');
  wallGrad.addColorStop(1, '#aecfc3');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(backL, backTop, backR - backL, backBot - backTop);

  // Left angled wall (Soft lavender-mint vanity wall)
  const leftWallGrad = ctx.createLinearGradient(0, 0, backL, 0);
  leftWallGrad.addColorStop(0, '#c8c0d4');
  leftWallGrad.addColorStop(1, '#dcebe4');
  ctx.fillStyle = leftWallGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(backL, backTop);
  ctx.lineTo(backL, backBot);
  ctx.lineTo(0, sideFloorY);
  ctx.closePath();
  ctx.fill();

  // Right angled wall (Warm cream-peach tiled janitor alcove)
  const rightWallGrad = ctx.createLinearGradient(backR, 0, w, 0);
  rightWallGrad.addColorStop(0, '#d6e7df');
  rightWallGrad.addColorStop(0.55, '#f2e4d3');
  rightWallGrad.addColorStop(1, '#dfcbb8');
  ctx.fillStyle = rightWallGrad;
  ctx.beginPath();
  ctx.moveTo(backR, backTop);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, sideFloorY);
  ctx.lineTo(backR, backBot);
  ctx.closePath();
  ctx.fill();

  // Ceramic wall tiles across back wall with subtle grime & water stains
  ctx.save();
  const tileStepX = 13;
  const tileStepY = 10;
  for (let y = backTop, r = 0; y < backBot; y += tileStepY, r++) {
    for (let x = backL, c = 0; x < backR; x += tileStepX, c++) {
      const hsh = seeded(r * 37 + c * 19);
      if (hsh > 0.78) {
        // Faint warm grime/tea stain tile
        ctx.fillStyle = 'rgba(176, 134, 92, 0.16)';
        ctx.fillRect(x + 1, y + 1, tileStepX - 2, tileStepY - 2);
      } else if (hsh < 0.2) {
        // Slightly cooler dusty mint tile
        ctx.fillStyle = 'rgba(122, 168, 152, 0.18)';
        ctx.fillRect(x + 1, y + 1, tileStepX - 2, tileStepY - 2);
      }
      ctx.fillStyle = 'rgba(255, 252, 244, 0.42)';
      ctx.fillRect(x + 1, y + 1, tileStepX - 2, 1);
    }
  }
  ctx.strokeStyle = 'rgba(92, 74, 64, 0.26)';
  ctx.lineWidth = 1;
  for (let y = backTop; y <= backBot; y += tileStepY) {
    ctx.beginPath();
    ctx.moveTo(backL, y);
    ctx.lineTo(backR, y);
    ctx.stroke();
  }
  for (let x = backL; x <= backR; x += tileStepX) {
    ctx.beginPath();
    ctx.moveTo(x, backTop);
    ctx.lineTo(x, backBot);
    ctx.stroke();
  }

  // Faint water stain drips down the back wall
  const stainSpots = [
    { x: backL + (backR - backL) * 0.16, y: backTop + 6, r: 12 },
    { x: backL + (backR - backL) * 0.79, y: backTop + 10, r: 14 }
  ];
  for (const st of stainSpots) {
    const sg = ctx.createRadialGradient(st.x, st.y, 1, st.x, st.y + 8, st.r);
    sg.addColorStop(0, 'rgba(156, 118, 78, 0.22)');
    sg.addColorStop(1, 'rgba(156, 118, 78, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(st.x, st.y + 6, st.r * 0.7, st.r * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Perspective tile lines & cream hand dryer on Right Wall
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(backR, backTop);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, sideFloorY);
  ctx.lineTo(backR, backBot);
  ctx.closePath();
  ctx.clip();
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    const ly = backTop + (backBot - backTop) * t;
    const ry = sideFloorY * t;
    ctx.strokeStyle = 'rgba(92, 74, 64, 0.24)';
    ctx.beginPath();
    ctx.moveTo(backR, ly);
    ctx.lineTo(w, ry);
    ctx.stroke();
  }
  for (let x = backR + 14; x < w; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, sideFloorY);
    ctx.stroke();
  }
  if (w - backR > 42) {
    const dryerX = Math.round(backR + (w - backR) * 0.45);
    const dryerY = Math.round(backTop + (backBot - backTop) * 0.25);
    ctx.fillStyle = '#faf3e6';
    ctx.strokeStyle = '#5c4a40';
    ctx.lineWidth = 1.4;
    ctx.fillRect(dryerX, dryerY, 24, 28);
    ctx.strokeRect(dryerX, dryerY, 24, 28);
    ctx.fillStyle = '#cdc1db';
    ctx.fillRect(dryerX + 3, dryerY + 3, 18, 3);
    ctx.fillStyle = '#75645b';
    ctx.fillRect(dryerX + 7, dryerY + 26, 10, 4);
  }
  ctx.restore();

  // 4. Pastel Cream & Dusty Mint Tiled Floor + warm peach highlight pool
  const floorGrad = ctx.createLinearGradient(0, backBot, 0, h);
  floorGrad.addColorStop(0, '#eee2cf');
  floorGrad.addColorStop(0.55, '#e7d7c0');
  floorGrad.addColorStop(1, '#d3c2aa');
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.moveTo(backL, backBot);
  ctx.lineTo(backR, backBot);
  ctx.lineTo(w, sideFloorY);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.lineTo(0, sideFloorY);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(backL, backBot);
  ctx.lineTo(backR, backBot);
  ctx.lineTo(w, sideFloorY);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.lineTo(0, sideFloorY);
  ctx.closePath();
  ctx.clip();

  for (let row = 0; row < 10; row++) {
    const t = Math.pow(row / 9, 1.35);
    const fy = backBot + t * (h - backBot);
    ctx.strokeStyle = 'rgba(92, 74, 64, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(w, fy);
    ctx.stroke();
  }
  for (let col = -4; col <= 14; col++) {
    const bx = backL + (col / 10) * (backR - backL);
    const ex = vx + (bx - vx) * 2.9;
    ctx.strokeStyle = 'rgba(92, 74, 64, 0.2)';
    ctx.beginPath();
    ctx.moveTo(bx, backBot);
    ctx.lineTo(ex, h);
    ctx.stroke();
  }

  // Subtle floor grime corners & water-ring stain
  const grimeFloor = ctx.createRadialGradient(w * 0.25, h * 0.85, 6, w * 0.25, h * 0.85, Math.max(w, h) * 0.25);
  grimeFloor.addColorStop(0, 'rgba(138, 107, 74, 0.16)');
  grimeFloor.addColorStop(1, 'rgba(138, 107, 74, 0)');
  ctx.fillStyle = grimeFloor;
  ctx.fillRect(0, backBot, w, h - backBot);

  // Soft warm butter-peach reflection pool on floor
  const floorLight = ctx.createRadialGradient(w * 0.72, h * 0.78, 8, w * 0.72, h * 0.78, Math.max(w, h) * 0.34);
  floorLight.addColorStop(0, 'rgba(246, 229, 157, 0.38)');
  floorLight.addColorStop(0.55, 'rgba(246, 197, 175, 0.18)');
  floorLight.addColorStop(1, 'rgba(246, 197, 175, 0)');
  ctx.fillStyle = floorLight;
  ctx.fillRect(0, backBot, w, h - backBot);
  ctx.restore();

  // 5. Public Toilet Stall Cubicles along the Back Wall (Muted Lavender & Dusty Mint Doors)
  const stallTop = backTop + 16;
  const stallBottom = backBot - 5;
  const stallSpan = backR - backL - 18;
  const stallW = stallSpan / 3;

  for (let s = 0; s < 3; s++) {
    const sx = backL + 9 + s * stallW;
    const isAjar = s === 1;

    ctx.fillStyle = '#8b8394';
    ctx.fillRect(sx + 2, stallTop + 2, stallW - 4, stallBottom - stallTop);

    if (isAjar) {
      const tx = sx + stallW * 0.58;
      const ty = stallBottom - 14;
      ctx.fillStyle = '#faf3e6';
      ctx.fillRect(tx - 5, ty - 20, 10, 10);
      ctx.fillStyle = '#b8dbd0';
      ctx.fillRect(tx - 1, ty - 24, 2, 5);
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath();
      ctx.ellipse(tx, ty - 3, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e5dccb';
      ctx.beginPath();
      ctx.moveTo(tx - 6, ty - 3);
      ctx.lineTo(tx + 6, ty - 3);
      ctx.lineTo(tx + 3.5, ty + 9);
      ctx.lineTo(tx - 3.5, ty + 9);
      ctx.closePath();
      ctx.fill();
    }

    const doorW = isAjar ? (stallW - 8) * 0.62 : stallW - 7;
    const doorGrad = ctx.createLinearGradient(sx + 3, stallTop, sx + 3 + doorW, stallBottom);
    if (s === 1) {
      doorGrad.addColorStop(0, '#f6c5af');
      doorGrad.addColorStop(1, '#dfaa94');
    } else {
      doorGrad.addColorStop(0, '#cdc1db');
      doorGrad.addColorStop(0.55, '#bcb0cc');
      doorGrad.addColorStop(1, '#a598b6');
    }
    ctx.fillStyle = doorGrad;
    ctx.strokeStyle = '#5c4a40';
    ctx.lineWidth = 1.2;
    ctx.fillRect(sx + 3, stallTop + 2, doorW, stallBottom - stallTop - 2);
    ctx.strokeRect(sx + 3, stallTop + 2, doorW, stallBottom - stallTop - 2);

    ctx.fillStyle = '#faf3e6';
    ctx.fillRect(sx + 3 + doorW - 5, stallTop + (stallBottom - stallTop) * 0.48, 3, 5);
    ctx.fillStyle = s === 0 ? '#e97767' : '#84b89c';
    ctx.fillRect(sx + 3 + doorW - 4, stallTop + (stallBottom - stallTop) * 0.48 + 1, 2, 2);

    ctx.fillStyle = '#a395b2';
    ctx.fillRect(sx, stallTop, 3.5, stallBottom - stallTop + 5);
    ctx.fillStyle = '#e7dff0';
    ctx.fillRect(sx + 1, stallTop, 1, stallBottom - stallTop + 5);
  }
  ctx.fillStyle = '#8b7b8f';
  ctx.fillRect(backL + 8, stallTop - 2, backR - backL - 16, 3.5);

  // 6. Left Foreground / Midground: Public Sink Vanity & Mirror
  ctx.save();
  if (backL > 34) {
    const mLeft = Math.max(8, backL * 0.14);
    const mRight = backL - 8;
    const mTopY = backTop + 8;
    const mBotY = backBot - 22;

    ctx.fillStyle = '#b9d4db';
    ctx.strokeStyle = '#6c5a50';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(mLeft, mTopY - 10);
    ctx.lineTo(mRight, mTopY + 8);
    ctx.lineTo(mRight, mBotY);
    ctx.lineTo(mLeft, mBotY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(mLeft + 8, mBotY);
    ctx.lineTo(mLeft + (mRight - mLeft) * 0.48, mTopY);
    ctx.moveTo(mLeft + (mRight - mLeft) * 0.42, mBotY);
    ctx.lineTo(mLeft + (mRight - mLeft) * 0.8, mTopY + 8);
    ctx.stroke();

    // Soft peach-terrazzo countertop
    const counterY = mBotY + 18;
    ctx.fillStyle = '#e7c5b4';
    ctx.strokeStyle = '#5c4a40';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, counterY + 8);
    ctx.lineTo(backL - 3, counterY - 2);
    ctx.lineTo(backL - 3, counterY + 7);
    ctx.lineTo(14, counterY + 26);
    ctx.lineTo(0, counterY + 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const basinCount = backL > 80 ? 2 : 1;
    for (let b = 0; b < basinCount; b++) {
      const bx = mLeft + 14 + b * ((mRight - mLeft) * 0.46);
      const by = counterY + 8 - b * 4;
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath();
      ctx.ellipse(bx, by, 12 - b * 2, 4, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9db8af';
      ctx.beginPath();
      ctx.ellipse(bx, by + 0.8, 7.5 - b, 2.2, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7b6c63';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx - 3, by - 2);
      ctx.quadraticCurveTo(bx - 4, by - 9, bx + 1, by - 6);
      ctx.stroke();
    }

    // Mint waste bin beside vanity
    ctx.fillStyle = '#9ec4b6';
    ctx.strokeStyle = '#4c5b54';
    ctx.lineWidth = 1.2;
    ctx.fillRect(backL - 22, counterY + 10, 16, 26);
    ctx.strokeRect(backL - 22, counterY + 10, 16, 26);
  }
  ctx.restore();

  // 7. RIGHT SIDE FOREGROUND: JANITOR'S MOP, BUTTER-YELLOW BUCKET, PUDDLE & CAUTION SIGN
  ctx.save();
  const bucketX = Math.round(w * (isPortrait ? 0.77 : 0.84));
  const bucketY = Math.round(h * (isPortrait ? 0.84 : 0.78));

  // Glossy pastel mint-sky water puddle beneath mop & bucket
  const puddleGrad = ctx.createRadialGradient(bucketX - 18, bucketY + 12, 4, bucketX - 14, bucketY + 14, 58);
  puddleGrad.addColorStop(0, 'rgba(156, 206, 212, 0.45)');
  puddleGrad.addColorStop(0.55, 'rgba(176, 214, 204, 0.22)');
  puddleGrad.addColorStop(1, 'rgba(176, 214, 204, 0)');
  ctx.fillStyle = puddleGrad;
  ctx.beginPath();
  ctx.ellipse(bucketX - 16, bucketY + 14, 58, 16, -0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(bucketX - 46, bucketY + 14);
  ctx.lineTo(bucketX - 24, bucketY + 14);
  ctx.moveTo(bucketX - 12, bucketY + 19);
  ctx.lineTo(bucketX + 12, bucketY + 19);
  ctx.stroke();

  // Pale Butter Yellow "WET FLOOR" A-Frame Caution Sign
  const signX = bucketX - 42;
  const signY = bucketY + 6;
  ctx.fillStyle = 'rgba(72, 56, 44, 0.22)';
  ctx.beginPath();
  ctx.ellipse(signX + 4, signY + 14, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dec266';
  ctx.strokeStyle = '#4f3e32';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(signX + 6, signY - 26);
  ctx.lineTo(signX + 16, signY + 12);
  ctx.lineTo(signX + 10, signY + 12);
  ctx.lineTo(signX + 3, signY - 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f6e59d';
  ctx.beginPath();
  ctx.moveTo(signX - 6, signY - 26);
  ctx.lineTo(signX + 8, signY - 26);
  ctx.lineTo(signX + 12, signY + 14);
  ctx.lineTo(signX - 11, signY + 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e97767';
  ctx.beginPath();
  ctx.moveTo(signX + 1, signY - 17);
  ctx.lineTo(signX + 6, signY - 8);
  ctx.lineTo(signX - 4, signY - 8);
  ctx.closePath();
  ctx.fill();

  // Bucket cast shadow
  ctx.fillStyle = 'rgba(72, 56, 44, 0.25)';
  ctx.beginPath();
  ctx.ellipse(bucketX + 3, bucketY + 16, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swivel casters
  ctx.fillStyle = '#4a3b32';
  for (const cxOff of [-16, 16]) {
    ctx.beginPath();
    ctx.arc(bucketX + cxOff, bucketY + 13, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b7e74';
    ctx.fillRect(bucketX + cxOff - 1, bucketY + 8, 2, 4);
    ctx.fillStyle = '#4a3b32';
  }

  // Soft Butter-Yellow Wringer Bucket Body
  const bktGrad = ctx.createLinearGradient(bucketX - 20, bucketY - 24, bucketX + 22, bucketY + 10);
  bktGrad.addColorStop(0, '#fcf0bc');
  bktGrad.addColorStop(0.5, '#f2d97d');
  bktGrad.addColorStop(1, '#cfb055');
  ctx.fillStyle = bktGrad;
  ctx.strokeStyle = '#4a3b32';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bucketX - 21, bucketY - 20);
  ctx.lineTo(bucketX + 21, bucketY - 20);
  ctx.lineTo(bucketX + 17, bucketY + 10);
  ctx.lineTo(bucketX - 17, bucketY + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rim collar + soapy mint water inside bucket
  ctx.fillStyle = '#d7b963';
  ctx.beginPath();
  ctx.ellipse(bucketX, bucketY - 20, 21, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#9ec7bc';
  ctx.beginPath();
  ctx.ellipse(bucketX - 2, bucketY - 19.5, 16, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Side-Press Wringer Basket
  ctx.fillStyle = '#e7cf78';
  ctx.fillRect(bucketX + 5, bucketY - 34, 17, 16);
  ctx.strokeRect(bucketX + 5, bucketY - 34, 17, 16);
  ctx.strokeStyle = '#faf3e6';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(bucketX + 20, bucketY - 26);
  ctx.lineTo(bucketX + 29, bucketY - 46);
  ctx.stroke();
  ctx.strokeStyle = '#e97767';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(bucketX + 27, bucketY - 41);
  ctx.lineTo(bucketX + 30, bucketY - 48);
  ctx.stroke();

  // Damp Cream Cotton Mop Head + handle
  ctx.fillStyle = '#f8f0df';
  ctx.strokeStyle = '#6c5a50';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(bucketX - 11, bucketY - 19);
  ctx.quadraticCurveTo(bucketX - 7, bucketY - 29, bucketX - 1, bucketY - 20);
  ctx.quadraticCurveTo(bucketX + 3, bucketY - 27, bucketX + 6, bucketY - 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const mopTipX = Math.min(w - 10, bucketX + 28);
  const mopTipY = Math.max(16, bucketY - 116);
  ctx.strokeStyle = '#4a3b32';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bucketX - 3, bucketY - 23);
  ctx.lineTo(mopTipX, mopTipY);
  ctx.stroke();

  ctx.strokeStyle = '#e0b88f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bucketX - 3, bucketY - 23);
  ctx.lineTo(mopTipX, mopTipY);
  ctx.stroke();
  ctx.fillStyle = '#e97767';
  ctx.beginPath();
  ctx.arc(mopTipX, mopTipY, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 8. Hanging Pastel Coral-Peach Enamel Lamp Dome casting warm soft halo
  const lampX = Math.round(w * (isPortrait ? 0.68 : 0.7));
  const lampY = Math.max(28, Math.round(backTop * 0.72));
  ctx.strokeStyle = '#4a3b32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lampX, 0);
  ctx.lineTo(lampX, lampY - 8);
  ctx.stroke();

  const coneGrad = ctx.createRadialGradient(lampX, lampY + 6, 4, lampX, lampY + 70, Math.max(w, h) * 0.44);
  coneGrad.addColorStop(0, 'rgba(255, 248, 214, 0.5)');
  coneGrad.addColorStop(0.4, 'rgba(246, 229, 157, 0.2)');
  coneGrad.addColorStop(1, 'rgba(246, 229, 157, 0)');
  ctx.fillStyle = coneGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#e99f8c';
  ctx.strokeStyle = '#4a3b32';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(lampX - 16, lampY);
  ctx.quadraticCurveTo(lampX, lampY - 14, lampX + 16, lampY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff9df';
  ctx.beginPath();
  ctx.arc(lampX, lampY + 1.5, 4, 0, Math.PI);
  ctx.fill();

  // 9. Soft-Pixel Painterly Dither & Texture Pass (gentle organic grit)
  try {
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let y = 0; y < h; y++) {
      const bRow = BAYER_2X2[y & 1];
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        const idx = (rowOff + x) * 4;
        const grain = bRow[x & 1] + (seeded(rowOff + x) - 0.5) * 4;
        d[idx] = Math.max(0, Math.min(255, d[idx] + grain));
        d[idx + 1] = Math.max(0, Math.min(255, d[idx + 1] + grain * 0.96));
        d[idx + 2] = Math.max(0, Math.min(255, d[idx + 2] + grain * 0.92));
      }
    }
    ctx.putImageData(img, 0, 0);
  } catch {
    // ignore if canvas is tainted
  }
}

export const MallRestroomBackdrop: React.FC<MallRestroomBackdropProps> = ({ dimmed = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderScene = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw === 0 || vh === 0) return;

      const softScale = Math.max(2.3, Math.min(3.2, Math.max(vw, vh) / 440));
      const pixelW = Math.max(180, Math.round(vw / softScale));
      const pixelH = Math.max(180, Math.round(vh / softScale));

      const offscreen = document.createElement('canvas');
      offscreen.width = pixelW;
      offscreen.height = pixelH;
      const octx = offscreen.getContext('2d');
      if (!octx) return;

      paintMallRestroomScene(octx, pixelW, pixelH);

      canvas.width = vw;
      canvas.height = vh;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
      ctx.clearRect(0, 0, vw, vh);
      ctx.drawImage(offscreen, 0, 0, vw, vh);
    };

    renderScene();
    window.addEventListener('resize', renderScene);
    return () => window.removeEventListener('resize', renderScene);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="w-full h-full block" />
      {/* Soft pastel vignette keeping center crisp while softening outer corners with grimy warmth */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: dimmed
            ? 'radial-gradient(circle at 50% 45%, rgba(250, 243, 230, 0.56) 0%, rgba(205, 193, 219, 0.44) 68%, rgba(75, 58, 48, 0.28) 100%)'
            : 'radial-gradient(circle at 46% 45%, rgba(250, 243, 230, 0.14) 0%, rgba(184, 219, 208, 0.16) 64%, rgba(75, 58, 48, 0.26) 100%)'
        }}
      />
    </div>
  );
};
