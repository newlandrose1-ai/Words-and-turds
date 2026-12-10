import React, { useEffect, useRef } from 'react';
import { GameMode, PlayerSkinId, PoopExpression, PoopQualityTier } from '../types/game';
import { sounds } from '../utils/audio';

interface PoopLogCanvasProps {
  gameMode?: GameMode;
  playerSkinId?: PlayerSkinId;
  lengthCm: number;
  weightGrams: number;
  maxWaterDepthCm: number;
  precisionTargetCm?: number;
  girthScale?: number;
  tension: number; // 0 - 100
  dietId?: string;
  mealMainId?: string;
  mealDrinkId?: string;
  mealSideId?: string;
  specimenColors?: [string, string, string];
  qualityScore?: number; // 0 - 100
  qualityTier?: PoopQualityTier;
  isGoldenAscended?: boolean;
  isPushing: boolean;
  isFarting?: boolean;
  isSnipping: boolean;
  isQuickSnipping?: boolean;
  isSnapped: boolean;
  isInspecting?: boolean;
  inspectZoom?: number;
  showRuler?: boolean;
  measuredLengthCm?: number;
  isFlushing?: boolean;
  droppedEarly?: boolean;
  expression: PoopExpression;
  cleanCut: boolean;
  lastSmackTimestamp?: number;
  lastSmackSide?: 'left' | 'right';
  lastSmackBonus?: number;
  onSmackBum?: (side: 'left' | 'right') => void;
  onPushStart?: () => void;
  onPushEnd?: () => void;
  onDropImpact?: () => void;
  onFlushClick?: () => void;
  onFlushComplete?: () => void;
}

interface VerletNode {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  radius: number;
}

interface FartParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  rotation: number;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  lineWidth: number;
}

export const PoopLogCanvas: React.FC<PoopLogCanvasProps> = (props) => {
  const {
    gameMode = 'TOURNAMENT',
    lengthCm,
    weightGrams,
    maxWaterDepthCm,
    precisionTargetCm = 26,
    girthScale = 1.0,
    tension,
    dietId = 'balanced',
    mealMainId = 'oat_brioche',
    mealDrinkId = 'prune_fizz',
    mealSideId = 'corn_cup',
    specimenColors = ['#9a5b25', '#7c4316', '#431e07'],
    qualityScore = 50,
    qualityTier = 'smooth',
    isGoldenAscended = false,
    isPushing,
    isFarting = false,
    isSnipping,
    isQuickSnipping = false,
    isSnapped,
    isInspecting = false,
    inspectZoom = 1.35,
    showRuler = true,
    measuredLengthCm,
    isFlushing = false,
    droppedEarly = false,
    expression,
    cleanCut,
    lastSmackTimestamp = 0,
    lastSmackSide = 'right',
    lastSmackBonus = 0,
    onSmackBum,
    onFlushClick
  } = props;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const backdropCacheRef = useRef<{ canvas: HTMLCanvasElement; key: string } | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Sync latest props to ref so RAF never resets every 50ms game tick!
  const propsRef = useRef<PoopLogCanvasProps>(props);
  propsRef.current = props;

  // Physics Verlet chain
  const nodesRef = useRef<VerletNode[]>([]);
  const isSeveredRef = useRef<boolean>(false);
  const hasImpactedRef = useRef<boolean>(false);
  const impactVelocityRef = useRef<number>(0);

  // Visual particles
  const fartParticlesRef = useRef<FartParticle[]>([]);
  const splashDropsRef = useRef<SplashDrop[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const sweatDropsRef = useRef<Array<{ x: number; y: number; vx: number; vy: number; life: number }>>([]);

  // Animation states & Inspection camera
  const screenShakeRef = useRef<number>(0);
  const fartPulseRef = useRef<number>(0);
  const audioVizStateRef = useRef<{
    strainSmooth: number;
    fartSmooth: number;
    prevStrainPeak: number;
    prevFartPeak: number;
    lastRingAt: number;
    bandsSmooth: Float32Array;
    bandPolarity: Float32Array;
    rings: Array<{ r: number; maxR: number; alpha: number; kind: 'strain' | 'fart' }>;
  }>({
    strainSmooth: 0,
    fartSmooth: 0,
    prevStrainPeak: 0,
    prevFartPeak: 0,
    lastRingAt: 0,
    bandsSmooth: new Float32Array(16),
    bandPolarity: new Float32Array(16),
    rings: []
  });
  const impactTextRef = useRef<{ text: string; alpha: number; y: number; color?: string } | null>(null);
  const flushAnimRef = useRef<number>(0);
  const inspectZoomAnimRef = useRef<number>(1.0);
  const inspectOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0, moved: false });

  // Smack Bum jiggle & handprint refs
  const slapTriggeredAtRef = useRef<number>(0);
  const slapSideRef = useRef<'left' | 'right'>('right');
  const slapHandprintAlphaRef = useRef<number>(0);
  const prevSmackTimestampRef = useRef<number>(0);
  const severedAtRef = useRef<number>(0);
  const canvasHoldPushRef = useRef<boolean>(false);

  // Reset physics chain & inspection camera when round resets
  useEffect(() => {
    if (lengthCm <= 0.1 && !isSnipping && !isSnapped) {
      nodesRef.current = [];
      isSeveredRef.current = false;
      severedAtRef.current = 0;
      hasImpactedRef.current = false;
      impactVelocityRef.current = 0;
      flushAnimRef.current = 0;
      slapHandprintAlphaRef.current = 0;
      slapTriggeredAtRef.current = 0;
      inspectZoomAnimRef.current = 1.0;
      inspectOffsetRef.current = { x: 0, y: 0 };
    }
  }, [lengthCm, isSnipping, isSnapped]);

  // Reset pan when zooming back to 1.0x or leaving inspection
  useEffect(() => {
    if (!isInspecting || inspectZoom <= 1.05) {
      inspectOffsetRef.current = { x: 0, y: 0 };
    }
  }, [isInspecting, inspectZoom]);

  // Handle cut release
  useEffect(() => {
    if ((isSnipping || isSnapped || droppedEarly) && !isSeveredRef.current && nodesRef.current.length > 0) {
      isSeveredRef.current = true;
      severedAtRef.current = performance.now();
    }
  }, [isSnipping, isSnapped, droppedEarly]);

  // Handle flush trigger
  useEffect(() => {
    if (isFlushing) {
      flushAnimRef.current = 0.01;
    }
  }, [isFlushing]);

  // Handle Smack Bum jiggle, Verlet whip, & comic callout
  useEffect(() => {
    if (lastSmackTimestamp > 0 && lastSmackTimestamp !== prevSmackTimestampRef.current) {
      prevSmackTimestampRef.current = lastSmackTimestamp;
      slapTriggeredAtRef.current = performance.now();
      slapSideRef.current = lastSmackSide;
      slapHandprintAlphaRef.current = 1.0;
      screenShakeRef.current = Math.max(screenShakeRef.current, droppedEarly ? 14 : 9);

      // Jolt Verlet nodes so the hanging turd visibly whips & bounces!
      const dir = lastSmackSide === 'left' ? 1 : -1;
      for (let i = 1; i < nodesRef.current.length; i++) {
        const n = nodesRef.current[i];
        n.oldX -= dir * (1.5 + i * 0.35);
        if (droppedEarly) {
          n.oldY -= 2.4;
        }
      }

      const canvas = canvasRef.current;
      const h = canvas ? canvas.clientHeight : 360;
      impactTextRef.current = {
        text: droppedEarly
          ? 'SLAP-DROPPED EARLY!'
          : `SMACK! +${lastSmackBonus} PTS`,
        alpha: 1.0,
        y: Math.min(160, h * 0.42),
        color: droppedEarly ? '#fb7185' : '#f472b6'
      };
    }
  }, [lastSmackTimestamp, lastSmackSide, lastSmackBonus, droppedEarly]);

  // Fart particles & sustained Web Audio boost generator
  useEffect(() => {
    if (!isFarting) return;

    const emitFartBurst = (volumeScale: number) => {
      sounds.playFartBoost(volumeScale);
      const canvas = canvasRef.current;
      const cx = canvas ? canvas.clientWidth / 2 : 200;
      const count = volumeScale >= 0.9 ? 14 : 9;
      for (let i = 0; i < count; i++) {
        fartParticlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 28,
          y: 78 + Math.random() * 8,
          vx: (Math.random() - 0.5) * 5,
          vy: 2 + Math.random() * 7,
          radius: 8 + Math.random() * 12,
          alpha: 0.9,
          rotation: Math.random() * Math.PI * 2
        });
      }
      fartPulseRef.current = 1.0;
    };

    emitFartBurst(1.0);
    const interval = window.setInterval(() => {
      emitFartBurst(0.72);
    }, 420);

    return () => {
      window.clearInterval(interval);
    };
  }, [isFarting]);

  // Single-mount high-FPS animation loop driven by propsRef + delta-time + cached backdrop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;
    let lastTime = performance.now();

    const render = (now: number) => {
      if (!running) return;
      const dtSec = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      const dtScale = dtSec * 60;

      const p = propsRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      // Regenerate offscreen static backdrop only when dimensions or DPR change
      const cacheKey = `${width}x${height}@${dpr}`;
      if (!backdropCacheRef.current || backdropCacheRef.current.key !== cacheKey) {
        const offscreen = document.createElement('canvas');
        offscreen.width = Math.round(width * dpr);
        offscreen.height = Math.round(height * dpr);
        const octx = offscreen.getContext('2d');
        if (octx) {
          octx.scale(dpr, dpr);
          drawRestroomBackdrop(octx, width, height);
        }
        backdropCacheRef.current = { canvas: offscreen, key: cacheKey };
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const startY = 88;
      const waterY = height - 66;

      // Smooth inspection camera zoom toward porcelain bowl & specimen
      const targetCamZoom = p.isInspecting && !p.isFlushing ? (p.inspectZoom ?? 1.32) : 1.0;
      inspectZoomAnimRef.current += (targetCamZoom - inspectZoomAnimRef.current) * Math.min(1, 0.14 * dtScale);
      const camZoom = inspectZoomAnimRef.current;

      if (camZoom > 1.005) {
        const focusY = waterY - 26;
        ctx.translate(centerX + inspectOffsetRef.current.x, focusY + inspectOffsetRef.current.y);
        ctx.scale(camZoom, camZoom);
        ctx.translate(-centerX, -focusY);
      }

      // Decay handprint slap mark slowly
      if (slapHandprintAlphaRef.current > 0.005) {
        slapHandprintAlphaRef.current *= Math.pow(0.988, dtScale);
      } else {
        slapHandprintAlphaRef.current = 0;
      }

      // Screen shake translation
      if (screenShakeRef.current > 0.05) {
        const sx = (Math.random() - 0.5) * screenShakeRef.current * 1.4;
        const sy = (Math.random() - 0.5) * screenShakeRef.current * 1.4;
        ctx.translate(sx, sy);
        screenShakeRef.current *= Math.pow(0.86, dtScale);
      }

      // 0. Blit Cached Gritty Tungsten-Lit Stall Backdrop (1 drawImage call!)
      if (backdropCacheRef.current) {
        ctx.drawImage(backdropCacheRef.current.canvas, 0, 0, width, height);
      }

      // 0b. Subtle Web Audio API Background Visualizer reacting to Straining & Farting intensity
      const audioSnap = sounds.getVisualizerSnapshot();
      const viz = audioVizStateRef.current;
      const strainAttack = audioSnap.strainIntensity > viz.strainSmooth ? 0.38 : 0.08;
      const fartAttack = audioSnap.fartIntensity > viz.fartSmooth ? 0.42 : 0.075;
      viz.strainSmooth += (audioSnap.strainIntensity - viz.strainSmooth) * Math.min(1, strainAttack * dtScale);
      viz.fartSmooth += (audioSnap.fartIntensity - viz.fartSmooth) * Math.min(1, fartAttack * dtScale);

      for (let i = 0; i < 16; i++) {
        const sBand = audioSnap.strainBands[i];
        const fBand = audioSnap.fartBands[i];
        const targetMag = Math.min(1, Math.max(sBand, fBand));
        const rate = targetMag > viz.bandsSmooth[i] ? 0.4 : 0.09;
        viz.bandsSmooth[i] += (targetMag - viz.bandsSmooth[i]) * Math.min(1, rate * dtScale);

        const total = sBand + fBand;
        if (total > 0.02) {
          const targetPol = (sBand - fBand) / total; // +1 = strain warm amber, -1 = fart lime
          viz.bandPolarity[i] += (targetPol - viz.bandPolarity[i]) * Math.min(1, 0.28 * dtScale);
        }
      }

      if (now - viz.lastRingAt > 180) {
        const strainSpike = audioSnap.strainIntensity - viz.prevStrainPeak > 0.16 && audioSnap.strainIntensity > 0.24;
        const fartSpike = audioSnap.fartIntensity - viz.prevFartPeak > 0.18 && audioSnap.fartIntensity > 0.25;
        if (fartSpike && viz.rings.length < 6) {
          viz.rings.push({
            r: 28,
            maxR: Math.min(width, height) * 0.56,
            alpha: 0.14 * Math.min(1, 0.5 + audioSnap.fartIntensity * 0.7),
            kind: 'fart'
          });
          viz.lastRingAt = now;
        } else if (strainSpike && viz.rings.length < 6) {
          viz.rings.push({
            r: 24,
            maxR: Math.min(width, height) * 0.48,
            alpha: 0.12 * Math.min(1, 0.5 + audioSnap.strainIntensity * 0.7),
            kind: 'strain'
          });
          viz.lastRingAt = now;
        }
      }
      viz.prevStrainPeak = viz.prevStrainPeak * 0.85 + audioSnap.strainIntensity * 0.15;
      viz.prevFartPeak = viz.prevFartPeak * 0.85 + audioSnap.fartIntensity * 0.15;

      if (viz.strainSmooth > 0.005 || viz.fartSmooth > 0.005 || viz.rings.length > 0) {
        drawBackgroundAudioVisualizer(ctx, width, height, viz, dtScale);
      }

      // 1. Draw Comic-Inked 3D Porcelain Toilet Bowl & Swirling Water
      drawPorcelainBowl(ctx, width, height, waterY, ripplesRef.current, flushAnimRef, dtScale);

      // 1a. Dynamic shadow cast onto bowl water/ceramic from hanging specimen
      if (nodesRef.current.length >= 2 && !p.isFlushing) {
        const tip = nodesRef.current[nodesRef.current.length - 1];
        const distRatio = Math.max(0, Math.min(1, (tip.y - startY) / Math.max(1, waterY - startY)));
        ctx.save();
        ctx.fillStyle = `rgba(12, 10, 9, ${0.14 + distRatio * 0.22})`;
        ctx.beginPath();
        ctx.ellipse(tip.x + 4, waterY + 2, 16 + distRatio * 10, 6 + distRatio * 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 1b. Draw Precision Sniper Judge Target Sightline when in Precision Mode
      if (p.gameMode === 'PRECISION_SNIP' && !p.isFlushing) {
        drawPrecisionTargetLine(
          ctx,
          width,
          centerX,
          startY,
          waterY,
          p.maxWaterDepthCm,
          p.precisionTargetCm ?? 26,
          p.lengthCm
        );
      }

      // 2. Multi-Segment Soft-Body Physics Simulation (with vortex suction + dt normalization)
      updatePoopPhysics(
        nodesRef.current,
        p.lengthCm,
        p.maxWaterDepthCm,
        p.girthScale ?? 1.0,
        centerX,
        startY,
        waterY,
        isSeveredRef.current,
        p.isPushing,
        Boolean(p.isFarting),
        p.tension,
        p.weightGrams,
        hasImpactedRef,
        screenShakeRef,
        splashDropsRef,
        ripplesRef,
        impactTextRef,
        Boolean(p.isQuickSnipping),
        Boolean(p.isFlushing),
        flushAnimRef,
        dtScale,
        p.onDropImpact,
        p.onFlushComplete
      );

      // 3. Draw Poop Soft-Body Mesh with 3-Part Meal Variant Textures & Emotive Face
      if (nodesRef.current.length >= 2) {
        drawPoopSoftBody(
          ctx,
          nodesRef.current,
          p.expression,
          p.tension,
          p.isPushing,
          p.cleanCut,
          p.isSnapped,
          Boolean(p.droppedEarly),
          isSeveredRef.current,
          p.dietId ?? 'balanced',
          p.mealMainId ?? 'oat_brioche',
          p.mealDrinkId ?? 'prune_fizz',
          p.mealSideId ?? 'corn_cup',
          p.specimenColors ?? ['#9a5b25', '#7c4316', '#431e07'],
          p.qualityScore ?? 50,
          p.qualityTier ?? 'smooth',
          Boolean(p.isGoldenAscended)
        );
      }

      // 3b. Specimen Inspection Steel Caliper & Live Length Ruler Overlay
      if (p.isInspecting && !p.isFlushing && (p.showRuler ?? true) && nodesRef.current.length >= 2) {
        drawInspectionCaliperOverlay(
          ctx,
          nodesRef.current,
          p.measuredLengthCm ?? p.lengthCm,
          p.gameMode === 'PRECISION_SNIP' ? p.precisionTargetCm : undefined,
          Boolean(p.isSnapped),
          Boolean(p.isGoldenAscended)
        );
      }

      // 4. Draw Fart Smoke Puffs
      drawFartPuffs(ctx, fartParticlesRef.current, dtScale);

      // 5. Draw Water Splashes & Droplets
      drawSplashDrops(ctx, splashDropsRef.current, dtScale);

      // 6. Draw Sweat Drops when straining
      if (p.tension > 40 && (p.isPushing || p.tension > 72) && Math.random() < (p.tension > 75 ? 0.55 : 0.32)) {
        sweatDropsRef.current.push({
          x: centerX + (Math.random() - 0.5) * 64,
          y: startY - 12 + Math.random() * 14,
          vx: (Math.random() - 0.5) * 4.2,
          vy: -Math.random() * 2.5 - 1,
          life: 1.0
        });
      }
      drawSweatDrops(ctx, sweatDropsRef.current, dtScale);

      // 7. Draw Sculpted Cartoon Butt, Tank Hinges, Porcelain Seat & Slap Effects
      drawAsscheeksAndPorcelainSeat(
        ctx,
        centerX,
        startY,
        p.isPushing,
        Boolean(p.isFarting),
        p.tension,
        isSeveredRef.current,
        Boolean(p.isFlushing),
        flushAnimRef,
        slapTriggeredAtRef.current,
        slapSideRef.current,
        slapHandprintAlphaRef.current,
        p.playerSkinId ?? 'big_pete',
        p.lengthCm,
        severedAtRef.current,
        p.mealDrinkId ?? 'prune_fizz'
      );

      // 8. Snip Scissor Blades Flash (only on intentional snip, not accidental slap drop)
      if (p.isSnipping && !p.droppedEarly && !p.isInspecting) {
        drawScissorSnipFlash(ctx, centerX, startY + 6, Boolean(p.isQuickSnipping));
      }

      // 9. Impact / Slap Score Floating Callout
      if (impactTextRef.current && impactTextRef.current.alpha > 0.02) {
        ctx.save();
        ctx.font = '800 18px Outfit, sans-serif';
        ctx.textAlign = 'center';
        const fillHex = impactTextRef.current.color || '#f59e0b';
        ctx.globalAlpha = Math.max(0, Math.min(1, impactTextRef.current.alpha));
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 4.5;
        ctx.lineJoin = 'round';
        ctx.strokeText(impactTextRef.current.text, centerX, impactTextRef.current.y);
        ctx.fillStyle = fillHex;
        ctx.fillText(impactTextRef.current.text, centerX, impactTextRef.current.y);
        impactTextRef.current.y -= 0.75 * dtScale;
        impactTextRef.current.alpha -= 0.02 * dtScale;
        ctx.restore();
      }

      ctx.restore();
      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const isSeveredAwaitingFlush = (isSnipping || isSnapped || droppedEarly) && !isFlushing;
  const canSmackCanvas = !isSeveredAwaitingFlush && !isFlushing && lengthCm >= 3 && Boolean(onSmackBum);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isInspecting && !isFlushing) {
      dragStateRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        origX: inspectOffsetRef.current.x,
        origY: inspectOffsetRef.current.y,
        moved: false
      };
      return;
    }

    if (!isSeveredAwaitingFlush && !isFlushing && !isSnapped && canvasRef.current && props.onPushStart) {
      const rect = canvasRef.current.getBoundingClientRect();
      const clickY = e.clientY - rect.top;
      // Lower bowl area acts as tap-and-hold to push; upper cheeks (y <= 155) remain slap target!
      if (clickY > 155) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore if unsupported
        }
        canvasHoldPushRef.current = true;
        props.onPushStart();
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.active || !isInspecting) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragStateRef.current.moved = true;
    }
    inspectOffsetRef.current = {
      x: Math.max(-110, Math.min(110, dragStateRef.current.origX + dx)),
      y: Math.max(-90, Math.min(90, dragStateRef.current.origY + dy))
    };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragStateRef.current.active = false;
    if (canvasHoldPushRef.current) {
      canvasHoldPushRef.current = false;
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      props.onPushEnd?.();
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }

    if (isInspecting && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      // Clicking top-left flush handle flushes immediately
      if (clickX < rect.width * 0.35 && clickY < 105 && onFlushClick) {
        onFlushClick();
        return;
      }
      // Poking the specimen in the bowl bounces it playfully with ripples!
      for (let i = 0; i < nodesRef.current.length; i++) {
        nodesRef.current[i].oldX -= (Math.random() - 0.5) * 4.5;
        nodesRef.current[i].oldY -= 1.8;
      }
      const tip = nodesRef.current[nodesRef.current.length - 1];
      if (tip) {
        ripplesRef.current.push({
          x: tip.x,
          y: rect.height - 66,
          r: 6,
          maxR: 95,
          alpha: 0.85,
          lineWidth: 3
        });
      }
      sounds.playPlop(0.45);
      return;
    }

    if (isSeveredAwaitingFlush && onFlushClick) {
      onFlushClick();
      return;
    }

    if (canSmackCanvas && onSmackBum && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      // Clicking the upper butt area (or anywhere near the cheeks) slaps that side!
      if (clickY <= 155) {
        const side: 'left' | 'right' = clickX < rect.width / 2 ? 'left' : 'right';
        onSmackBum(side);
      }
    }
  };

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-[#d8e8e0] shadow-inner border-2 border-[#5a463a]">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        onClick={handleCanvasClick}
        className={`w-full h-full block touch-none select-none ${
          isInspecting
            ? 'cursor-grab active:cursor-grabbing'
            : isSeveredAwaitingFlush || canSmackCanvas
            ? 'cursor-pointer'
            : ''
        }`}
        style={{ touchAction: 'none' }}
      />
    </div>
  );
};

// ==========================================
// VERLET PHYSICS ENGINE FOR ORGANIC POOP LOG
// ==========================================

function updatePoopPhysics(
  nodes: VerletNode[],
  lengthCm: number,
  maxWaterDepthCm: number,
  girthScale: number,
  centerX: number,
  startY: number,
  waterY: number,
  isSevered: boolean,
  isPushing: boolean,
  isFarting: boolean,
  tension: number,
  weightGrams: number,
  hasImpactedRef: React.MutableRefObject<boolean>,
  screenShakeRef: React.MutableRefObject<number>,
  splashDropsRef: React.MutableRefObject<SplashDrop[]>,
  ripplesRef: React.MutableRefObject<Ripple[]>,
  impactTextRef: React.MutableRefObject<{ text: string; alpha: number; y: number; color?: string } | null>,
  isQuickSnipping: boolean,
  isFlushing: boolean,
  flushAnimRef: React.MutableRefObject<number>,
  dtScale: number,
  onDropImpact?: () => void,
  onFlushComplete?: () => void
) {
  // If actively flushing down the toilet, apply swirling whirlpool vortex suction!
  if (isFlushing && flushAnimRef.current > 0) {
    flushAnimRef.current += 0.016 * dtScale;
    const progress = Math.min(1.0, flushAnimRef.current);
    const drainX = centerX;
    const drainY = waterY + 6;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const dx = n.x - drainX;
      const dy = n.y - drainY;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;

      const currentAngle = Math.atan2(dy, dx);
      const spinSpeed = (4.0 + (1 - Math.min(1, dist / 120)) * 6.0) * (1 + progress * 2.2);
      const newAngle = currentAngle + spinSpeed * 0.04 * dtScale;

      const pullSpeed = (3.2 + progress * 10.0) * dtScale;
      const newDist = Math.max(0, dist - pullSpeed);

      n.x = drainX + Math.cos(newAngle) * newDist;
      n.y = drainY + Math.sin(newAngle) * (newDist * 0.42) + pullSpeed * 0.35;

      n.radius = Math.max(0.2, n.radius * Math.pow(0.965, dtScale));
      n.oldX = n.x;
      n.oldY = n.y;
    }

    screenShakeRef.current = Math.max(screenShakeRef.current, Math.sin(progress * Math.PI) * 4.5);

    if (progress >= 1.0) {
      nodes.length = 0;
      if (onFlushComplete) {
        onFlushComplete();
      }
    }
    return;
  }

  const availableHeight = waterY - startY;
  const targetTotalPx = Math.max(12, (lengthCm / maxWaterDepthCm) * availableHeight);

  const segmentDist = 14;
  const targetNodeCount = Math.max(2, Math.floor(targetTotalPx / segmentDist) + 1);

  while (nodes.length < targetNodeCount && !isSevered) {
    const i = nodes.length;
    const progress = i / targetNodeCount;
    const r = Math.max(12.5, 21 - progress * 8) * girthScale;
    const prevY = nodes.length > 0 ? nodes[nodes.length - 1].y : startY;
    nodes.push({
      x: centerX,
      y: prevY + segmentDist,
      oldX: centerX,
      oldY: prevY + segmentDist,
      radius: r
    });
  }

  if (nodes.length === 0) return;

  const gravity = (isSevered ? 0.95 : 0.35) * dtScale;
  const damping = Math.pow(0.955, dtScale);
  const fartPush = (isFarting ? 2.5 : 0) * dtScale;
  const softTime = performance.now() * 0.006;

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];

    if (i === 0 && !isSevered) {
      n.x = centerX;
      n.y = startY;
      n.oldX = centerX;
      n.oldY = startY;
      continue;
    }

    const vx = (n.x - n.oldX) * damping;
    let vy = (n.y - n.oldY) * damping + gravity + fartPush;

    if (n.y > waterY) {
      vy *= Math.pow(0.55, dtScale);
      vy -= 0.12 * dtScale;
    }

    if (!isSevered) {
      const effortWobble = isPushing ? tension * 0.02 : 0.55;
      const wobble = Math.sin(softTime + i * 0.62) * effortWobble * dtScale;
      n.x += wobble;
      // The lower segments lag behind the anchored top, giving the log a soft
      // rubbery follow-through instead of moving as one rigid column.
      if (i > 1) {
        n.y += Math.sin(softTime * 0.72 + i * 0.43) * (isPushing ? 0.12 : 0.06) * i * dtScale;
      }
    }

    n.oldX = n.x;
    n.oldY = n.y;
    n.x += vx;
    n.y += vy;
  }

  const iterations = 5;
  for (let iter = 0; iter < iterations; iter++) {
    if (!isSevered) {
      nodes[0].x = centerX;
      nodes[0].y = startY;
    }

    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const diff = (dist - segmentDist) / dist;

      const pA = i === 0 && !isSevered ? 0 : 0.5;
      const pB = 1 - pA;

      a.x += dx * diff * pA;
      a.y += dy * diff * pA;
      b.x -= dx * diff * pB;
      b.y -= dy * diff * pB;
    }

    for (let i = 1; i < nodes.length - 1; i++) {
      const prev = nodes[i - 1];
      const curr = nodes[i];
      const next = nodes[i + 1];

      const midX = (prev.x + next.x) * 0.5;
      const midY = (prev.y + next.y) * 0.5;

      curr.x += (midX - curr.x) * 0.11;
      curr.y += (midY - curr.y) * 0.11;
    }
  }

  const tip = nodes[nodes.length - 1];
  if (tip.y >= waterY && !hasImpactedRef.current) {
    hasImpactedRef.current = true;

    const thunkIntensity = Math.min(24, 7 + weightGrams / 32);
    screenShakeRef.current = thunkIntensity;

    sounds.playHeavyThunk(Math.max(0.8, weightGrams / 240));

    if (onDropImpact) onDropImpact();

    const splashCount = Math.min(50, 20 + Math.floor(weightGrams / 20));
    for (let i = 0; i < splashCount; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      const speed = 4 + Math.random() * 9 + weightGrams / 70;
      splashDropsRef.current.push({
        x: tip.x + (Math.random() - 0.5) * 35,
        y: waterY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 4,
        alpha: 1.0
      });
    }

    ripplesRef.current.push({
      x: tip.x,
      y: waterY,
      r: 8,
      maxR: 150,
      alpha: 1.0,
      lineWidth: 4.5
    });
    ripplesRef.current.push({
      x: tip.x,
      y: waterY,
      r: 4,
      maxR: 90,
      alpha: 0.8,
      lineWidth: 2.5
    });

    impactTextRef.current = {
      text: isQuickSnipping ? 'QUICK-SNIP THUNK!' : 'HEAVY THUNK!',
      alpha: 1.0,
      y: waterY - 32,
      color: '#f59e0b'
    };
  }
}

// ==========================================
// RENDERING ROUTINES
// ==========================================

// Cached 64x64 soft-pixel Bayer micro-dither grain pattern for authentic painterly grit
let cachedSoftPixelGrainCanvas: HTMLCanvasElement | null = null;
function getSoftPixelGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (!cachedSoftPixelGrainCanvas && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    if (g) {
      const img = g.createImageData(64, 64);
      const d = img.data;
      for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
          const i = (y * 64 + x) * 4;
          const bayer = ((x & 1) ^ (y & 1)) === 0 ? 1 : -1;
          const seed = Math.sin((y * 64 + x) * 12.9898) * 43758.5453;
          const n = seed - Math.floor(seed);
          const bright = bayer > 0 ? 235 : 18;
          d[i] = bright;
          d[i + 1] = bright - 8;
          d[i + 2] = bright - 16;
          d[i + 3] = Math.round(8 + n * 12);
        }
      }
      g.putImageData(img, 0, 0);
    }
    cachedSoftPixelGrainCanvas = c;
  }
  return cachedSoftPixelGrainCanvas ? ctx.createPattern(cachedSoftPixelGrainCanvas, 'repeat') : null;
}

// Soft Pastel Grimy Shopping Mall Stall Tile & Pipe Interior
function drawRestroomBackdrop(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const wallBottom = height - 48;
  const cx = width / 2;

  const bgGrad = ctx.createLinearGradient(0, 0, 0, wallBottom);
  bgGrad.addColorStop(0, '#e3f0ea');
  bgGrad.addColorStop(0.55, '#d2e6dd');
  bgGrad.addColorStop(1, '#c3dad0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, wallBottom);

  // Dusty mint & warm cream ceramic tiles with light grime patina & top bevel highlights
  const tileW = 46;
  const tileH = 22;

  ctx.save();
  for (let row = 0, y = 0; y < wallBottom; row++, y += tileH) {
    const offset = (row % 2) * (tileW / 2);
    for (let col = -1, x = offset - tileW; x < width; col++, x += tileW) {
      const hash = Math.abs(Math.sin(row * 17.3 + col * 31.7));
      if (hash > 0.78) {
        ctx.fillStyle = 'rgba(246, 229, 157, 0.25)';
        ctx.fillRect(x + 1, y + 1, tileW - 2, tileH - 2);
      } else if (hash < 0.18) {
        ctx.fillStyle = 'rgba(246, 197, 175, 0.18)';
        ctx.fillRect(x + 1, y + 1, tileW - 2, tileH - 2);
      } else if (hash > 0.45 && hash < 0.52) {
        ctx.fillStyle = 'rgba(250, 243, 230, 0.28)';
        ctx.fillRect(x + 1, y + 1, tileW - 2, tileH - 2);
      }
      ctx.fillStyle = 'rgba(255, 252, 245, 0.36)';
      ctx.fillRect(x + 2, y + 1, tileW - 4, 1.5);
    }
  }

  // Soft muted ink grout lines
  ctx.strokeStyle = 'rgba(72, 92, 84, 0.28)';
  ctx.lineWidth = 1.2;
  for (let row = 0, y = 0; y < wallBottom; row++, y += tileH) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();

    const offset = (row % 2) * (tileW / 2);
    for (let x = offset; x < width; x += tileW) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, Math.min(wallBottom, y + tileH));
      ctx.stroke();
    }
  }

  // Faint tea/water stain streaks & corner grime patina
  const topLeftStain = ctx.createRadialGradient(42, 74, 4, 42, 74, 95);
  topLeftStain.addColorStop(0, 'rgba(156, 122, 82, 0.16)');
  topLeftStain.addColorStop(1, 'rgba(156, 122, 82, 0)');
  ctx.fillStyle = topLeftStain;
  ctx.fillRect(0, 0, width, wallBottom);

  const botRightStain = ctx.createRadialGradient(width - 48, wallBottom - 56, 4, width - 48, wallBottom - 56, 105);
  botRightStain.addColorStop(0, 'rgba(148, 114, 78, 0.17)');
  botRightStain.addColorStop(1, 'rgba(148, 114, 78, 0)');
  ctx.fillStyle = botRightStain;
  ctx.fillRect(0, 0, width, wallBottom);

  // Brushed cream/brass plumbing pipes & soft coral shutoff valve framing the stall
  const drawPipe = (px: number, withValve: boolean) => {
    const pipeGrad = ctx.createLinearGradient(px, 0, px + 14, 0);
    pipeGrad.addColorStop(0, '#9c8c7b');
    pipeGrad.addColorStop(0.38, '#f4ead8');
    pipeGrad.addColorStop(1, '#857463');
    ctx.fillStyle = pipeGrad;
    ctx.strokeStyle = '#4a3b31';
    ctx.lineWidth = 1.6;
    ctx.fillRect(px, 0, 14, wallBottom);
    ctx.strokeRect(px, 0, 14, wallBottom);

    // Faint rust/water drip underneath pipe brackets
    ctx.fillStyle = 'rgba(164, 118, 72, 0.18)';
    ctx.fillRect(px + 2, 72, 4, 24);
    ctx.fillRect(px + 8, wallBottom - 62, 4, 28);

    ctx.fillStyle = '#d4b47e';
    ctx.fillRect(px - 3, 64, 20, 8);
    ctx.strokeRect(px - 3, 64, 20, 8);
    ctx.fillRect(px - 3, wallBottom - 70, 20, 8);
    ctx.strokeRect(px - 3, wallBottom - 70, 20, 8);

    if (withValve) {
      const vx = px + 7;
      const vy = Math.min(wallBottom - 108, 136);
      ctx.strokeStyle = '#452923';
      ctx.fillStyle = '#e97767';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(vx, vy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f6e59d';
      ctx.beginPath();
      ctx.arc(vx, vy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  };
  if (width > 280) {
    drawPipe(18, true);
    drawPipe(width - 32, false);
  }

  // Warm cream wainscot trim & soft pastel grime floor
  ctx.fillStyle = '#eadbc4';
  ctx.fillRect(0, wallBottom - 7, width, 7);
  ctx.strokeStyle = '#5a463a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, wallBottom - 7);
  ctx.lineTo(width, wallBottom - 7);
  ctx.stroke();

  const floorGrad = ctx.createLinearGradient(0, wallBottom, 0, height);
  floorGrad.addColorStop(0, '#e3d5be');
  floorGrad.addColorStop(1, '#cbb99e');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, wallBottom, width, height - wallBottom);

  ctx.strokeStyle = 'rgba(90, 70, 58, 0.25)';
  ctx.lineWidth = 1.2;
  for (let i = -5; i <= 5; i++) {
    const topX = cx + i * 52;
    const botX = cx + i * 74;
    ctx.beginPath();
    ctx.moveTo(topX, wallBottom);
    ctx.lineTo(botX, height);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, wallBottom + 22);
  ctx.lineTo(width, wallBottom + 22);
  ctx.stroke();

  // Warm overhead butter-cream spotlight cone + pastel coral enamel shade lamp
  const coneGrad = ctx.createLinearGradient(cx, 0, cx, height * 0.85);
  coneGrad.addColorStop(0, 'rgba(255, 244, 194, 0.42)');
  coneGrad.addColorStop(0.55, 'rgba(250, 232, 168, 0.16)');
  coneGrad.addColorStop(1, 'rgba(250, 232, 168, 0)');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 56, 0);
  ctx.lineTo(cx + 56, 0);
  ctx.lineTo(cx + Math.min(260, width * 0.45), height);
  ctx.lineTo(cx - Math.min(260, width * 0.45), height);
  ctx.closePath();
  ctx.fill();

  const spotGrad = ctx.createRadialGradient(
    cx,
    height * 0.36,
    24,
    cx,
    height * 0.45,
    Math.max(width, height) * 0.72
  );
  spotGrad.addColorStop(0, 'rgba(255, 250, 235, 0.22)');
  spotGrad.addColorStop(0.55, 'rgba(232, 218, 192, 0.04)');
  spotGrad.addColorStop(1, 'rgba(72, 58, 46, 0.26)');
  ctx.fillStyle = spotGrad;
  ctx.fillRect(0, 0, width, height);

  // Overhead enamel lamp shade
  ctx.fillStyle = '#e97767';
  ctx.strokeStyle = '#452923';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 28, 12);
  ctx.quadraticCurveTo(cx, -4, cx + 28, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef6cf';
  ctx.beginPath();
  ctx.arc(cx, 13, 6, 0, Math.PI);
  ctx.fill();

  // Cached soft-pixel micro-dither texture pass across wall & floor
  const grainPattern = getSoftPixelGrainPattern(ctx);
  if (grainPattern) {
    ctx.fillStyle = grainPattern;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

// Subtle Web Audio API Reactive Stall Wall Visualizer tuned for Pastel Tiles (Straining = Warm Coral-Peach, Farting = Moss-Mint)
function drawBackgroundAudioVisualizer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  viz: {
    strainSmooth: number;
    fartSmooth: number;
    bandsSmooth: Float32Array;
    bandPolarity: Float32Array;
    rings: Array<{ r: number; maxR: number; alpha: number; kind: 'strain' | 'fart' }>;
  },
  dtScale: number
) {
  const wallBottom = height - 48;
  const cx = width / 2;
  const strain = Math.min(1, viz.strainSmooth);
  const fart = Math.min(1, viz.fartSmooth);
  const combined = Math.min(1, strain * 0.85 + fart);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, wallBottom - 7);
  ctx.clip();

  // 1. Subtle strain coral/terracotta & fart sage/mint aura across back wall tiles
  if (strain > 0.01) {
    const r = Math.max(width, height) * 0.52;
    const warmGrad = ctx.createRadialGradient(cx, height * 0.42, 16, cx, height * 0.45, r);
    const roseBlend = Math.max(0, strain - 0.55) * 2.2;
    const redCh = Math.round(233 - roseBlend * 18);
    const greenCh = Math.round(135 - roseBlend * 52);
    const blueCh = Math.round(92 - roseBlend * 10);
    warmGrad.addColorStop(0, `rgba(${redCh}, ${greenCh}, ${blueCh}, ${(0.06 + strain * 0.18).toFixed(3)})`);
    warmGrad.addColorStop(0.55, `rgba(217, 97, 82, ${(strain * 0.09).toFixed(3)})`);
    warmGrad.addColorStop(1, 'rgba(217, 97, 82, 0)');
    ctx.fillStyle = warmGrad;
    ctx.fillRect(0, 0, width, wallBottom - 7);
  }

  if (fart > 0.01) {
    const r = Math.max(width, height) * 0.56;
    const gasGrad = ctx.createRadialGradient(cx, height * 0.44, 18, cx, height * 0.46, r);
    gasGrad.addColorStop(0, `rgba(68, 148, 102, ${(0.05 + fart * 0.16).toFixed(3)})`);
    gasGrad.addColorStop(0.55, `rgba(82, 162, 114, ${(fart * 0.08).toFixed(3)})`);
    gasGrad.addColorStop(1, 'rgba(82, 162, 114, 0)');
    ctx.fillStyle = gasGrad;
    ctx.fillRect(0, 0, width, wallBottom - 7);
  }

  // 2. Subtle overhead lamp aura synced to combined Web Audio intensity
  if (combined > 0.02) {
    const bulbGrad = ctx.createRadialGradient(cx, 14, 2, cx, 18, 92 + combined * 44);
    const isFartDom = fart > strain * 1.1;
    const bulbColor = isFartDom ? '76, 158, 112' : '233, 119, 103';
    bulbGrad.addColorStop(0, `rgba(${bulbColor}, ${(combined * 0.28).toFixed(3)})`);
    bulbGrad.addColorStop(1, `rgba(${bulbColor}, 0)`);
    ctx.fillStyle = bulbGrad;
    ctx.fillRect(cx - 140, 0, 280, 140);
  }

  // 3. Soft-pixel tile-aligned symmetric spectral columns rising along the lower back wall
  const binCount = 12;
  const sideMargin = width > 280 ? 40 : 12;
  const usableHalfW = Math.max(48, cx - sideMargin);
  const colStep = usableHalfW / binCount;
  const colW = Math.max(4, Math.min(18, colStep - 3));
  const maxBarH = Math.min(138, wallBottom * 0.42);
  const blockStep = 6;
  const blockH = 4;

  for (let i = 0; i < binCount; i++) {
    const mag = viz.bandsSmooth[i];
    if (mag < 0.025) continue;

    const pol = viz.bandPolarity[i]; // +1 strain (coral/terracotta), -1 fart (moss-mint)
    const strainWeight = Math.max(0, Math.min(1, (pol + 1) * 0.5));
    const rCh = Math.round(62 + strainWeight * 155);
    const gCh = Math.round(145 - strainWeight * 48);
    const bCh = Math.round(104 - strainWeight * 22);

    const barH = Math.min(maxBarH, mag * maxBarH * (0.65 + combined * 0.55));
    const blocks = Math.floor(barH / blockStep);
    const baseAlpha = Math.min(0.28, 0.06 + mag * 0.2);

    const offset = 18 + i * colStep;
    const leftX = cx - offset - colW * 0.5;
    const rightX = cx + offset - colW * 0.5;

    for (let b = 0; b < blocks; b++) {
      const fade = 1 - b / Math.max(1, blocks + 2);
      ctx.fillStyle = `rgba(${rCh}, ${gCh}, ${bCh}, ${(baseAlpha * fade).toFixed(3)})`;
      const y = wallBottom - 10 - (b + 1) * blockStep;
      if (leftX >= sideMargin - 4) {
        ctx.fillRect(Math.round(leftX), Math.round(y), Math.round(colW), blockH);
      }
      if (rightX + colW <= width - sideMargin + 4) {
        ctx.fillRect(Math.round(rightX), Math.round(y), Math.round(colW), blockH);
      }
    }
  }

  // 4. Faint expanding acoustic resonance rings across the back wall tiles
  for (let i = viz.rings.length - 1; i >= 0; i--) {
    const ring = viz.rings[i];
    ring.r += 1.65 * dtScale;
    ring.alpha *= Math.pow(0.955, dtScale);

    if (ring.alpha < 0.008 || ring.r >= ring.maxR) {
      viz.rings.splice(i, 1);
      continue;
    }

    ctx.strokeStyle =
      ring.kind === 'fart'
        ? `rgba(56, 138, 94, ${(ring.alpha * 1.45).toFixed(3)})`
        : `rgba(217, 97, 82, ${(ring.alpha * 1.45).toFixed(3)})`;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.arc(cx, height * 0.45, ring.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

// Upgraded Comic-Inked 3D Porcelain Toilet Bowl, Pedestal Base, Siphon Drain & Water
function drawPorcelainBowl(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  waterY: number,
  ripples: Ripple[],
  flushAnimRef: React.MutableRefObject<number>,
  dtScale: number = 1
) {
  const centerX = width / 2;
  const bowlCY = height - 62;

  // Floor contact shadow under toilet pedestal
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(centerX, height - 10, 128, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer Ceramic Pedestal Base & Bowl Taper (warm tungsten top light -> cool slate shadow)
  const pedestalGrad = ctx.createLinearGradient(centerX - 150, bowlCY, centerX + 150, bowlCY);
  pedestalGrad.addColorStop(0, '#78716c');
  pedestalGrad.addColorStop(0.2, '#e7e5e4');
  pedestalGrad.addColorStop(0.5, '#fefce8');
  pedestalGrad.addColorStop(0.8, '#d6d3d1');
  pedestalGrad.addColorStop(1, '#78716c');
  ctx.fillStyle = pedestalGrad;
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(centerX - 166, bowlCY);
  ctx.bezierCurveTo(centerX - 164, height - 14, centerX - 105, height - 12, centerX - 96, height - 12);
  ctx.lineTo(centerX + 96, height - 12);
  ctx.bezierCurveTo(centerX + 105, height - 12, centerX + 164, height - 14, centerX + 166, bowlCY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Outer Porcelain Bowl Rim Lip
  const outerRimGrad = ctx.createLinearGradient(centerX - 168, bowlCY - 82, centerX + 168, bowlCY + 82);
  outerRimGrad.addColorStop(0, '#d6d3d1');
  outerRimGrad.addColorStop(0.32, '#fffbeb');
  outerRimGrad.addColorStop(0.7, '#f5f5f4');
  outerRimGrad.addColorStop(1, '#a8a29e');
  ctx.fillStyle = outerRimGrad;
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(centerX, bowlCY, 168, 84, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Porcelain Glossy Curved Interior Basin
  const bowlGrad = ctx.createRadialGradient(centerX, bowlCY - 14, 24, centerX, bowlCY, 162);
  bowlGrad.addColorStop(0, '#ffffff');
  bowlGrad.addColorStop(0.55, '#f5f5f4');
  bowlGrad.addColorStop(0.82, '#e7e5e4');
  bowlGrad.addColorStop(1, '#a8a29e');

  ctx.fillStyle = bowlGrad;
  ctx.strokeStyle = '#57534e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(centerX, bowlCY, 152, 74, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bright porcelain inner rim catchlight
  ctx.strokeStyle = 'rgba(255, 251, 235, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(centerX, bowlCY + 1, 158, 78, 0, Math.PI * 0.1, Math.PI * 0.9);
  ctx.stroke();

  // Water Surface Pool
  const isFlushingNow = flushAnimRef.current > 0;
  const flushProgress = Math.min(1.0, flushAnimRef.current);

  const waterGrad = ctx.createRadialGradient(
    centerX,
    waterY + 6,
    isFlushingNow ? 4 + flushProgress * 25 : 8,
    centerX,
    waterY + 6,
    126
  );

  if (isFlushingNow) {
    waterGrad.addColorStop(0, '#021827');
    waterGrad.addColorStop(0.28, '#0369a1');
    waterGrad.addColorStop(0.68, '#0284c7');
    waterGrad.addColorStop(1, '#075985');
  } else {
    waterGrad.addColorStop(0, '#7dd3fc');
    waterGrad.addColorStop(0.38, '#38bdf8');
    waterGrad.addColorStop(0.76, '#0284c7');
    waterGrad.addColorStop(1, '#0369a1');
  }

  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.ellipse(centerX, waterY, 126, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  // Submerged ceramic drain throat shadow (adds real bowl depth)
  if (!isFlushingNow) {
    const siphonGrad = ctx.createRadialGradient(centerX, waterY + 12, 2, centerX, waterY + 12, 34);
    siphonGrad.addColorStop(0, 'rgba(7, 89, 133, 0.55)');
    siphonGrad.addColorStop(0.7, 'rgba(12, 74, 110, 0.2)');
    siphonGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
    ctx.fillStyle = siphonGrad;
    ctx.beginPath();
    ctx.ellipse(centerX, waterY + 12, 34, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // If flushing, render swirling whirlpool vortex arms and siphon funnel
  if (isFlushingNow) {
    ctx.save();
    const spinAngle = Date.now() * 0.015;
    const spiralArms = 6;

    for (let s = 0; s < spiralArms; s++) {
      const baseA = (s * Math.PI * 2) / spiralArms + spinAngle;
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.45 + Math.sin(spinAngle + s) * 0.25})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let step = 0; step < 24; step++) {
        const radius = 115 * (1 - step / 24);
        const theta = baseA + (step / 24) * 4.2;
        const sx = centerX + Math.cos(theta) * radius;
        const sy = waterY + Math.sin(theta) * (radius * 0.38);
        if (step === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    const holeRadius = 16 + Math.sin(Date.now() * 0.03) * 3;
    const holeGrad = ctx.createRadialGradient(centerX, waterY + 4, 1, centerX, waterY + 4, holeRadius);
    holeGrad.addColorStop(0, '#000000');
    holeGrad.addColorStop(0.75, '#082f49');
    holeGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
    ctx.fillStyle = holeGrad;
    ctx.beginPath();
    ctx.ellipse(centerX, waterY + 4, holeRadius * 1.6, holeRadius * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let f = 0; f < 10; f++) {
      const foamA = spinAngle * 1.8 + (f * Math.PI) / 5;
      const foamR = 25 + ((f * 19 + Date.now() * 0.05) % 80);
      const fx = centerX + Math.cos(foamA) * foamR;
      const fy = waterY + Math.sin(foamA) * (foamR * 0.38);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5 + (f % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Water Meniscus Highlight Rim
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(centerX, waterY, 126, 48, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Layered Caustic Light Glints
  if (!isFlushingNow) {
    const t = Date.now() * 0.0022;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    const caust1 = 38 + Math.sin(t) * 10;
    ctx.beginPath();
    ctx.ellipse(centerX - 28, waterY + 2, caust1, caust1 * 0.32, 0.06, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(224, 242, 254, 0.42)';
    ctx.lineWidth = 1.6;
    const caust2 = 24 + Math.cos(t * 1.3) * 8;
    ctx.beginPath();
    ctx.ellipse(centerX + 34, waterY - 4, caust2, caust2 * 0.3, -0.08, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Water Ripples
  for (let i = ripples.length - 1; i >= 0; i--) {
    const rip = ripples[i];
    rip.r += 2.2 * dtScale;
    rip.alpha -= 0.02 * dtScale;
    if (rip.alpha <= 0 || rip.r >= rip.maxR) {
      ripples.splice(i, 1);
    } else {
      ctx.strokeStyle = `rgba(255, 255, 255, ${rip.alpha})`;
      ctx.lineWidth = rip.lineWidth;
      ctx.beginPath();
      ctx.ellipse(rip.x, rip.y, rip.r, rip.r * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Water Hazard Depth Line
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.48)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(centerX - 110, waterY);
  ctx.lineTo(centerX + 110, waterY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(220, 38, 38, 0.8)';
  ctx.font = '700 10px Outfit, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('WATER SURFACE · THUNK SPLASH ZONE', centerX + 110, waterY - 8);
}

// Precision Sniper: Visual Judge Target Sightline in the Bowl Airspace
function drawPrecisionTargetLine(
  ctx: CanvasRenderingContext2D,
  _width: number,
  centerX: number,
  startY: number,
  waterY: number,
  maxWaterDepthCm: number,
  targetCm: number,
  currentLengthCm: number
) {
  const availableHeight = waterY - startY;
  const targetY = startY + Math.min(0.92, Math.max(0.1, targetCm / maxWaterDepthCm)) * availableHeight;
  const diff = Math.abs(currentLengthCm - targetCm);
  const isBullseyeZone = diff <= 0.8;
  const isNearZone = diff <= 2.5;

  ctx.save();
  ctx.strokeStyle = isBullseyeZone
    ? 'rgba(16, 185, 129, 0.95)'
    : isNearZone
    ? 'rgba(14, 165, 233, 0.9)'
    : 'rgba(2, 132, 199, 0.65)';
  ctx.lineWidth = isBullseyeZone ? 2.5 : 1.8;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(centerX - 135, targetY);
  ctx.lineTo(centerX + 135, targetY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Left & Right Sight Brackets
  ctx.fillStyle = isBullseyeZone ? '#10b981' : '#0284c7';
  ctx.beginPath();
  ctx.moveTo(centerX - 138, targetY - 5);
  ctx.lineTo(centerX - 128, targetY);
  ctx.lineTo(centerX - 138, targetY + 5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(centerX + 138, targetY - 5);
  ctx.lineTo(centerX + 128, targetY);
  ctx.lineTo(centerX + 138, targetY + 5);
  ctx.closePath();
  ctx.fill();

  // Vector Crosshair Sight Glyph + Target Label (Zero Emojis)
  const gx = centerX - 126;
  const gy = targetY - 11;
  ctx.strokeStyle = isBullseyeZone ? '#1f6f4a' : '#1b5f7a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(gx, gy, 5, 0, Math.PI * 2);
  ctx.moveTo(gx - 7, gy);
  ctx.lineTo(gx + 7, gy);
  ctx.moveTo(gx, gy - 7);
  ctx.lineTo(gx, gy + 7);
  ctx.stroke();

  ctx.font = '800 11px JetBrains Mono, monospace';
  ctx.textAlign = 'left';
  const label = isBullseyeZone
    ? `SNIP/SLAP NOW! (${targetCm.toFixed(1)}cm)`
    : `TARGET ${targetCm.toFixed(1)} cm`;
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(250, 243, 230, 0.94)';
  ctx.strokeText(label, centerX - 115, targetY - 7);
  ctx.fillStyle = isBullseyeZone ? '#1d6b45' : '#1b5f7a';
  ctx.fillText(label, centerX - 115, targetY - 7);
  ctx.restore();
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// Smooth Organic Poop Soft-Body Mesh with 3-Part Meal Composition & 3D Shading
function drawPoopSoftBody(
  ctx: CanvasRenderingContext2D,
  nodes: VerletNode[],
  expression: PoopExpression,
  tension: number,
  isPushing: boolean,
  cleanCut: boolean,
  isSnapped: boolean,
  droppedEarly: boolean,
  isSevered: boolean,
  _dietId: string = 'balanced',
  mealMainId: string = 'oat_brioche',
  mealDrinkId: string = 'prune_fizz',
  mealSideId: string = 'corn_cup',
  specimenColors: [string, string, string] = ['#9a5b25', '#7c4316', '#431e07'],
  qualityScore: number = 50,
  qualityTier: PoopQualityTier = 'smooth',
  isGoldenAscended: boolean = false
) {
  ctx.save();

  const leftPts: Array<{ x: number; y: number }> = [];
  const rightPts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < nodes.length; i++) {
    const curr = nodes[i];
    let nx = 0;
    let ny = 1;

    if (i < nodes.length - 1) {
      const next = nodes[i + 1];
      const dx = next.x - curr.x;
      const dy = next.y - curr.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      nx = -dy / len;
      ny = dx / len;
    } else if (i > 0) {
      const prev = nodes[i - 1];
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      nx = -dy / len;
      ny = dx / len;
    }

    // Main shapes core silhouette + Drink/Side subtle contour variation
    let leftMod = curr.radius * (1 + Math.sin(i * 1.35) * 0.08);
    let rightMod = curr.radius * (1 + Math.sin(i * 1.35 + 0.4) * 0.08);

    if (mealMainId === 'rye_braid') {
      leftMod = curr.radius * (1.05 + Math.sin(i * 2.05) * 0.14);
      rightMod = curr.radius * (1.05 + Math.sin(i * 2.05 + Math.PI) * 0.14);
    } else if (mealMainId === 'chili_mac') {
      leftMod = curr.radius * (1.08 + Math.sin(i * 1.65) * 0.13);
      rightMod = curr.radius * (1.08 + Math.cos(i * 1.5) * 0.12);
    } else if (mealMainId === 'ghost_burrito') {
      leftMod = curr.radius * (0.97 + (i % 2 === 0 ? 0.11 : -0.07));
      rightMod = curr.radius * (0.97 + (i % 2 === 1 ? 0.11 : -0.07));
    } else if (mealMainId === 'espresso_bun') {
      leftMod = curr.radius * (0.98 + Math.sin(i * 1.1) * 0.035);
      rightMod = curr.radius * (0.98 + Math.sin(i * 1.1) * 0.035);
    } else if (mealDrinkId === 'cheddar_malt') {
      leftMod = curr.radius * (1.03 + Math.sin(i * 1.5) * 0.08);
      rightMod = leftMod;
    }

    leftPts.push({ x: curr.x + nx * leftMod, y: curr.y + ny * leftMod });
    rightPts.push({ x: curr.x - nx * rightMod, y: curr.y - ny * rightMod });
  }

  const tip = nodes[nodes.length - 1];
  const head = nodes[0];
  const poopGrad = ctx.createLinearGradient(head.x - 24, head.y, head.x + 24, tip.y);

  if (isGoldenAscended) {
    // Elite Top 10% Score Threshold Golden Transformation
    poopGrad.addColorStop(0, '#92400e');
    poopGrad.addColorStop(0.26, '#f59e0b');
    poopGrad.addColorStop(0.52, '#fef08a');
    poopGrad.addColorStop(0.78, '#d97706');
    poopGrad.addColorStop(1, '#78350f');
  } else {
    // Base pigment defined deterministically by selected Main
    poopGrad.addColorStop(0, specimenColors[0]);
    poopGrad.addColorStop(0.42, specimenColors[1]);
    poopGrad.addColorStop(1, specimenColors[2]);
  }

  ctx.fillStyle = poopGrad;
  ctx.strokeStyle = isGoldenAscended ? '#b45309' : specimenColors[2];
  ctx.lineWidth = isGoldenAscended ? 4 : 3.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Smooth quadratic midpoint spline path builder
  const buildBodyPath = () => {
    ctx.beginPath();
    if (isSevered) {
      if (isSnapped) {
        ctx.moveTo(leftPts[0].x, leftPts[0].y);
        ctx.lineTo(head.x - head.radius * 0.35, head.y - 6);
        ctx.lineTo(head.x, head.y + 3);
        ctx.lineTo(head.x + head.radius * 0.35, head.y - 5);
        ctx.lineTo(rightPts[0].x, rightPts[0].y);
      } else {
        ctx.moveTo(leftPts[0].x, leftPts[0].y);
        ctx.quadraticCurveTo(head.x, head.y - head.radius * 1.15, rightPts[0].x, rightPts[0].y);
      }
    } else {
      ctx.moveTo(leftPts[0].x, leftPts[0].y);
      ctx.lineTo(rightPts[0].x, rightPts[0].y);
    }

    for (let i = 0; i < rightPts.length - 1; i++) {
      const midX = (rightPts[i].x + rightPts[i + 1].x) * 0.5;
      const midY = (rightPts[i].y + rightPts[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(rightPts[i].x, rightPts[i].y, midX, midY);
    }
    const lastR = rightPts[rightPts.length - 1];
    ctx.lineTo(lastR.x, lastR.y);

    const rTip = tip.radius * 1.04;
    ctx.arc(tip.x, tip.y, rTip, 0, Math.PI);

    for (let i = leftPts.length - 1; i > 0; i--) {
      const midX = (leftPts[i].x + leftPts[i - 1].x) * 0.5;
      const midY = (leftPts[i].y + leftPts[i - 1].y) * 0.5;
      ctx.quadraticCurveTo(leftPts[i].x, leftPts[i].y, midX, midY);
    }
    ctx.lineTo(leftPts[0].x, leftPts[0].y);
    ctx.closePath();
  };

  // Fast GPU-friendly outer vector halo based on Gold / Drink Aura / Quality
  if (isGoldenAscended) {
    ctx.save();
    buildBodyPath();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.restore();
  } else if ((mealDrinkId === 'chili_cooler' || mealMainId === 'ghost_burrito') && (isPushing || tension > 35)) {
    ctx.save();
    buildBodyPath();
    ctx.strokeStyle = mealDrinkId === 'chili_cooler' ? 'rgba(239, 68, 68, 0.42)' : 'rgba(239, 68, 68, 0.28)';
    ctx.lineWidth = mealDrinkId === 'chili_cooler' ? 10 : 8;
    ctx.stroke();
    ctx.restore();
  } else if (qualityScore >= 75) {
    ctx.save();
    buildBodyPath();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();
  }

  buildBodyPath();
  ctx.fill();

  // Clip inner 3D shading, subsurface scattering, organic texture, 3-part meal inclusions & wet sheen
  ctx.save();
  buildBodyPath();
  ctx.clip();

  // Warm Subsurface Scattering Rim Glow along outer lobes
  const sssGrad = ctx.createRadialGradient(
    head.x - 10,
    (head.y + tip.y) * 0.5,
    8,
    head.x,
    (head.y + tip.y) * 0.5,
    Math.max(46, Math.abs(tip.y - head.y) * 0.65)
  );
  sssGrad.addColorStop(0, isGoldenAscended ? 'rgba(254, 249, 195, 0.28)' : 'rgba(255, 196, 128, 0.24)');
  sssGrad.addColorStop(0.65, isGoldenAscended ? 'rgba(250, 204, 21, 0.14)' : 'rgba(218, 118, 56, 0.13)');
  sssGrad.addColorStop(1, 'rgba(90, 34, 12, 0)');
  ctx.fillStyle = sssGrad;
  ctx.fillRect(head.x - 64, head.y - 24, 128, Math.abs(tip.y - head.y) + 64);

  // 3D Cylindrical Ambient Shadow Band along Right Side
  ctx.strokeStyle = 'rgba(28, 10, 2, 0.30)';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < nodes.length; i++) {
    const pt = nodes[i];
    const sx = pt.x + pt.radius * 0.63;
    if (i === 0) ctx.moveTo(sx, pt.y);
    else ctx.lineTo(sx, pt.y);
  }
  ctx.stroke();

  // Organic Micro-Bump Surface Texture & Pore Mottling
  for (let i = 0; i < nodes.length; i++) {
    const pt = nodes[i];
    for (let m = 0; m < 3; m++) {
      const rA = seededRand(i * 37 + m * 13 + 5);
      const rB = seededRand(i * 59 + m * 23 + 11);
      const mx = pt.x + (rA - 0.5) * pt.radius * 1.25;
      const my = pt.y + (rB - 0.5) * 8;
      const mr = 2.0 + rB * 2.1;
      ctx.fillStyle = m % 2 === 0 ? 'rgba(34, 15, 6, 0.17)' : 'rgba(255, 226, 182, 0.14)';
      ctx.beginPath();
      ctx.ellipse(mx, my, mr * 1.2, mr * 0.85, rA * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Layer 1 (Main), Layer 2 (Drink finish), Layer 3 (Side contents)
  drawCompositeMealPoopLayers(ctx, nodes, mealMainId, mealDrinkId, mealSideId);

  // Subtle organic segmentation pinch folds + upper lobe bounce highlight
  for (let i = 2; i < nodes.length - 1; i += 2) {
    const pt = nodes[i];
    ctx.strokeStyle =
      mealMainId === 'ghost_burrito' ? 'rgba(69, 10, 10, 0.38)' : 'rgba(46, 20, 6, 0.32)';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y, pt.radius * 0.84, 3.7, 0, 0.12, Math.PI - 0.12);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 232, 198, 0.22)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(pt.x - 1, pt.y + 1.8, pt.radius * 0.68, 2.8, 0, 0.25, Math.PI - 0.35);
    ctx.stroke();
  }

  // Dual-Layer Glossy Wet Specular Highlight Ribbon modulated by Drink Finish
  const highlightAlpha = isGoldenAscended
    ? 0.82
    : mealDrinkId === 'triple_espresso'
    ? 0.72
    : mealDrinkId === 'chia_shake'
    ? 0.56
    : mealDrinkId === 'prune_fizz'
    ? 0.60
    : qualityScore >= 75
    ? 0.56
    : 0.42;

  const highlightColor = isGoldenAscended
    ? `rgba(254, 240, 138, ${highlightAlpha})`
    : mealDrinkId === 'triple_espresso'
    ? `rgba(253, 230, 138, ${highlightAlpha * 0.85})`
    : mealDrinkId === 'chia_shake'
    ? `rgba(217, 249, 157, ${highlightAlpha * 0.75})`
    : mealDrinkId === 'chili_cooler'
    ? `rgba(254, 202, 202, ${highlightAlpha})`
    : `rgba(255, 255, 255, ${highlightAlpha})`;

  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = isGoldenAscended || mealDrinkId === 'triple_espresso' ? 5.8 : 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < nodes.length; i++) {
    const pt = nodes[i];
    const hx = pt.x - pt.radius * 0.43;
    if (i === 0) ctx.moveTo(hx, pt.y);
    else ctx.lineTo(hx, pt.y);
  }
  ctx.stroke();

  // Sharp inner wet glint filament
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.74)';
  ctx.lineWidth = 1.7;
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

  // Crisp Outer Ink Stroke Drawn Over Inner Shading
  buildBodyPath();
  ctx.stroke();

  // Soft Viscous Drips on lower specimen when extruded past 3 nodes
  if (nodes.length >= 4 && !isSnapped) {
    const tDrip = Date.now() * 0.0018;
    const dripIndices = [Math.floor(nodes.length * 0.6), nodes.length - 1];
    for (let d = 0; d < dripIndices.length; d++) {
      const dn = nodes[dripIndices[d]];
      if (!dn) continue;
      const cycle = (tDrip + d * 0.48) % 1;
      const dripLen = 5.5 + cycle * 4.5;
      const dx = d === dripIndices.length - 1 ? dn.x + 1.5 : dn.x + dn.radius * 0.6;
      const dy = dn.y + (d === dripIndices.length - 1 ? dn.radius * 0.85 : 3);
      ctx.fillStyle = isGoldenAscended ? '#f59e0b' : specimenColors[1];
      ctx.strokeStyle = isGoldenAscended ? '#b45309' : specimenColors[2];
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(dx - 2.6, dy);
      ctx.quadraticCurveTo(dx - 3.0, dy + dripLen * 0.65, dx, dy + dripLen);
      ctx.quadraticCurveTo(dx + 3.0, dy + dripLen * 0.65, dx + 2.6, dy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.beginPath();
      ctx.arc(dx - 0.7, dy + dripLen * 0.62, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Gentle Warm Steam Wisps (always subtly active on warm specimen, intensified for chili/ghost)
  if (!isSnapped && nodes.length >= 3) {
    const isSpicy = mealDrinkId === 'chili_cooler' || mealMainId === 'ghost_burrito';
    const t = Date.now() * 0.0055;
    ctx.save();
    ctx.strokeStyle = isSpicy
      ? mealDrinkId === 'chili_cooler'
        ? 'rgba(233, 98, 66, 0.76)'
        : 'rgba(225, 76, 76, 0.64)'
      : 'rgba(255, 250, 240, 0.62)';
    ctx.lineWidth = isSpicy ? 2.1 : 1.7;
    ctx.lineCap = 'round';
    const count = isSpicy ? 4 : 2;
    for (let w = 0; w < count; w++) {
      const idx = Math.min(nodes.length - 1, Math.max(0, Math.floor((w + 1) * (nodes.length / (count + 1)))));
      const n = nodes[idx];
      if (!n) continue;
      const side = w % 2 === 0 ? -1 : 1;
      const wx = n.x + side * (n.radius + 7);
      const wy = n.y - ((t * 14 + w * 8) % 16);
      ctx.beginPath();
      ctx.moveTo(wx, wy + 8);
      ctx.quadraticCurveTo(wx + side * 5, wy + 3, wx, wy - 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Geometric 4-point Golden Sparkles ONLY when Top 10% Golden Ascension is active
  if (isGoldenAscended && !isSnapped && !droppedEarly) {
    const t = Date.now() * 0.0045;
    for (let s = 0; s < 4; s++) {
      const nodeIdx = Math.floor((s * 3 + Math.floor(t)) % Math.max(1, nodes.length - 1));
      const baseNode = nodes[nodeIdx];
      if (baseNode) {
        const sx = baseNode.x + Math.sin(t + s * 1.8) * (baseNode.radius + 12);
        const sy = baseNode.y + Math.cos(t * 1.3 + s) * 10;
        const starR = 5.5;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -starR);
        ctx.quadraticCurveTo(0, 0, starR, 0);
        ctx.quadraticCurveTo(0, 0, 0, starR);
        ctx.quadraticCurveTo(0, 0, -starR, 0);
        ctx.quadraticCurveTo(0, 0, 0, -starR);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Emotive Cartoon Face positioned on leading segment
  const faceIdx = Math.max(1, nodes.length - 2);
  const faceNode = nodes[faceIdx];
  drawEmotiveFace(
    ctx,
    faceNode.x,
    faceNode.y,
    expression,
    tension,
    isPushing,
    cleanCut,
    isSnapped,
    droppedEarly,
    qualityScore,
    qualityTier,
    isGoldenAscended
  );

  ctx.restore();
}

// Deterministic 3-Layer Meal Inclusions: Main (Core Texture) + Drink (Surface Finish) + Side (Rich 3D Toppings/Bits)
function drawCompositeMealPoopLayers(
  ctx: CanvasRenderingContext2D,
  nodes: VerletNode[],
  mealMainId: string,
  mealDrinkId: string,
  mealSideId: string
) {
  const maxContentIndex = Math.max(0, nodes.length - 2);

  for (let i = 0; i < maxContentIndex; i++) {
    const curr = nodes[i];
    const next = nodes[i + 1] || curr;
    const angle = Math.atan2(next.y - curr.y, next.x - curr.x) - Math.PI / 2;

    const r1 = seededRand(i * 19 + 1);
    const r2 = seededRand(i * 37 + 7);
    const r3 = seededRand(i * 53 + 13);

    const spreadX = (r1 - 0.5) * curr.radius * 1.15;
    const spreadY = (r2 - 0.5) * 9;
    const px = curr.x + spreadX;
    const py = curr.y + spreadY;

    // 1. MAIN CORE TEXTURE LAYER
    if (mealMainId === 'oat_brioche') {
      if (i % 2 === 0) {
        const bx = curr.x - spreadX * 0.6;
        const by = curr.y + (r3 - 0.5) * 5;
        ctx.fillStyle = r3 > 0.5 ? '#e11d48' : '#312e81';
        ctx.beginPath();
        ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(bx - 0.6, by - 0.6, 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mealMainId === 'ghost_burrito') {
      ctx.fillStyle = r2 > 0.5 ? '#450a0a' : '#fca5a5';
      ctx.beginPath();
      ctx.ellipse(curr.x - spreadX * 0.55, curr.y + (r3 - 0.5) * 6, 2.4, 1.4, r1 * 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (mealMainId === 'rye_braid') {
      ctx.save();
      ctx.strokeStyle = 'rgba(132, 204, 22, 0.54)';
      ctx.lineWidth = 1.7;
      ctx.lineCap = 'round';
      const dir = i % 2 === 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(curr.x - curr.radius * 0.72, curr.y - 4 * dir);
      ctx.quadraticCurveTo(curr.x, curr.y + 3 * dir, curr.x + curr.radius * 0.72, curr.y + 4 * dir);
      ctx.stroke();
      ctx.restore();
    } else if (mealMainId === 'chili_mac') {
      ctx.fillStyle = r3 > 0.4 ? '#7f1d1d' : 'rgba(253, 224, 71, 0.52)';
      ctx.beginPath();
      ctx.ellipse(curr.x - spreadX * 0.5, curr.y + (r1 - 0.5) * 6, 2.9, 2.1, angle, 0, Math.PI * 2);
      ctx.fill();
    } else if (mealMainId === 'espresso_bun') {
      ctx.fillStyle = '#090402';
      ctx.beginPath();
      ctx.arc(curr.x - spreadX * 0.6, curr.y + (r2 - 0.5) * 6, 1.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (mealMainId === 'double_burger') {
      ctx.fillStyle = r3 > 0.45 ? 'rgba(250, 204, 21, 0.72)' : '#5c2d0c';
      ctx.beginPath();
      ctx.ellipse(curr.x - spreadX * 0.5, curr.y + (r1 - 0.5) * 6, 3.2, 1.8, angle, 0, Math.PI * 2);
      ctx.fill();
    } else if (mealMainId === 'truffle_melt') {
      ctx.fillStyle = r2 > 0.4 ? '#f5ebe0' : '#292524';
      ctx.beginPath();
      ctx.ellipse(curr.x - spreadX * 0.55, curr.y + (r3 - 0.5) * 6, 2.6, 1.4, r1 * 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (mealMainId === 'squid_dog') {
      ctx.fillStyle = r3 > 0.35 ? '#a3e635' : '#e9d5ff';
      ctx.beginPath();
      ctx.arc(curr.x - spreadX * 0.6, curr.y + (r2 - 0.5) * 6, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. DRINK SURFACE FINISH LAYER
    if (mealDrinkId === 'triple_espresso') {
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(curr.x - curr.radius * 0.55, curr.y - 3);
      ctx.bezierCurveTo(curr.x - 3, curr.y + 4, curr.x + 4, curr.y - 4, curr.x + curr.radius * 0.55, curr.y + 3);
      ctx.stroke();
      ctx.restore();
    } else if (mealDrinkId === 'prune_fizz') {
      ctx.save();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.82)';
      ctx.fillStyle = 'rgba(224, 242, 254, 0.4)';
      ctx.lineWidth = 1.1;
      const bx = curr.x + (r3 - 0.5) * curr.radius * 1.05;
      const by = curr.y + (r1 - 0.5) * 7;
      ctx.beginPath();
      ctx.arc(bx, by, 1.9 + r2 * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (mealDrinkId === 'chia_shake') {
      ctx.fillStyle = r2 > 0.4 ? '#1c1917' : '#d9f99d';
      ctx.beginPath();
      ctx.arc(curr.x + (r3 - 0.5) * curr.radius * 1.1, curr.y + (r1 - 0.5) * 7, 1.45, 0, Math.PI * 2);
      ctx.fill();
    } else if (mealDrinkId === 'cheddar_malt') {
      ctx.save();
      ctx.fillStyle = 'rgba(253, 224, 71, 0.46)';
      ctx.beginPath();
      ctx.ellipse(curr.x + (r2 - 0.5) * curr.radius * 0.55, curr.y, curr.radius * 0.52, 3.0, angle + (r1 - 0.5) * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (mealDrinkId === 'chili_cooler') {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.88)';
      ctx.beginPath();
      ctx.ellipse(curr.x + (r3 - 0.5) * curr.radius * 1.0, curr.y + (r1 - 0.5) * 7, 1.6, 1.1, r2 * 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (mealDrinkId === 'blue_slushie') {
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(curr.x - curr.radius * 0.55, curr.y - 2);
      ctx.quadraticCurveTo(curr.x, curr.y + 3, curr.x + curr.radius * 0.55, curr.y - 2);
      ctx.stroke();
      ctx.restore();
    } else if (mealDrinkId === 'boba_milk_tea') {
      ctx.fillStyle = '#291711';
      ctx.beginPath();
      ctx.arc(curr.x + (r3 - 0.5) * curr.radius * 1.0, curr.y + (r1 - 0.5) * 7, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (mealDrinkId === 'garlic_ramen') {
      ctx.fillStyle = r2 > 0.35 ? 'rgba(253, 224, 71, 0.65)' : '#65a30d';
      ctx.beginPath();
      ctx.arc(curr.x + (r3 - 0.5) * curr.radius * 1.05, curr.y + (r1 - 0.5) * 7, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. SIDE EMBEDDED 3D-SHADED TOPPINGS / CONTENTS LAYER
    // Pocket dimple shadow beneath embedded bit
    ctx.fillStyle = 'rgba(24, 10, 4, 0.34)';
    ctx.beginPath();
    ctx.ellipse(px + 0.7, py + 1.1, 3.8, 2.5, angle + r1, 0, Math.PI * 2);
    ctx.fill();

    if (mealSideId === 'corn_cup') {
      if (i % 2 === 0 || r2 > 0.32) {
        const kernGrad = ctx.createRadialGradient(px - 1.1, py - 0.9, 0.3, px, py, 3.8);
        kernGrad.addColorStop(0, '#fef9c3');
        kernGrad.addColorStop(0.55, '#facc15');
        kernGrad.addColorStop(1, '#ca8a04');
        ctx.fillStyle = kernGrad;
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(px, py, 3.5, 2.7, angle + r1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(px - 0.9, py - 0.8, 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mealSideId === 'chili_crisps') {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle + (r3 - 0.5) * 1.8);
      ctx.fillStyle = r1 > 0.45 ? '#ef4444' : '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(-5.2, -1.5);
      ctx.quadraticCurveTo(0, -4.8, 5.6, -1);
      ctx.quadraticCurveTo(1, 3.0, -5.2, -1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(254, 202, 202, 0.75)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-2.6, -1.3);
      ctx.quadraticCurveTo(0, -3.2, 3.1, -1.0);
      ctx.stroke();
      ctx.restore();
    } else if (mealSideId === 'mac_cup') {
      if (i % 2 === 0 || r1 > 0.3) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(angle + r3 * 2.5);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 4.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, 3.9, 0.2, Math.PI * 0.95);
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(0, 0, 3.9, 0.2, Math.PI * 0.95);
        ctx.stroke();
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(-0.3, -0.3, 3.9, 0.35, Math.PI * 0.78);
        ctx.stroke();
        ctx.restore();
      }
    } else if (mealSideId === 'oat_seeds') {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle + (r3 - 0.5) * 1.4);
      ctx.fillStyle = r1 > 0.35 ? '#fde68a' : '#bef264';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.8, 1.9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-2.2, 0);
      ctx.lineTo(2.2, 0);
      ctx.stroke();
      ctx.restore();
    } else if (mealSideId === 'crumble_tots') {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle + r1 * 1.2);
      if (r2 > 0.42) {
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 0.9;
        ctx.fillRect(-2.8, -2.3, 5.6, 4.6);
        ctx.strokeRect(-2.8, -2.3, 5.6, 4.6);
      } else {
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (mealSideId === 'popcorn_bucket') {
      ctx.save();
      ctx.translate(px, py);
      ctx.fillStyle = '#fef9c3';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(-1.4, 0, 2.1, 0, Math.PI * 2);
      ctx.arc(1.4, -0.4, 2.2, 0, Math.PI * 2);
      ctx.arc(0, 1.4, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (mealSideId === 'sesame_fries') {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle + (r3 - 0.5) * 1.2);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 0.8;
      ctx.fillRect(-4.4, -1.3, 8.8, 2.6);
      ctx.strokeRect(-4.4, -1.3, 8.8, 2.6);
      ctx.restore();
    } else if (mealSideId === 'pickle_rings') {
      ctx.save();
      ctx.translate(px, py);
      if (r2 > 0.45) {
        ctx.fillStyle = '#84cc16';
        ctx.strokeStyle = '#365314';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, 2.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(0, 0, 2.9, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Subtle baseline seeds accent for layered organic texture
    if (i % 3 === 0) {
      const sx = curr.x - spreadX * 0.85;
      const sy = curr.y + (r3 - 0.5) * 6;
      ctx.fillStyle = r2 > 0.5 ? '#fde68a' : '#292524';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 1.6, 0.9, r2 * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Upgraded Emotive Cartoon Face with Eyebrows, Tongue, & Top-10% Crown
function drawEmotiveFace(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expression: PoopExpression,
  tension: number,
  isPushing: boolean,
  cleanCut: boolean,
  isSnapped: boolean,
  droppedEarly: boolean,
  qualityScore: number = 50,
  _qualityTier: PoopQualityTier = 'smooth',
  isGoldenAscended: boolean = false
) {
  ctx.save();
  ctx.translate(x, y);

  const eyeSpacing = 10;
  const eyeRadius = expression === 'panicked' || expression === 'screaming' ? 6 : 4.6;

  if (isSnapped) {
    // Dazed X_X eyes
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-eyeSpacing - 4, -4);
    ctx.lineTo(-eyeSpacing + 4, 4);
    ctx.moveTo(-eyeSpacing + 4, -4);
    ctx.lineTo(-eyeSpacing - 4, 4);
    ctx.moveTo(eyeSpacing - 4, -4);
    ctx.lineTo(eyeSpacing + 4, 4);
    ctx.moveTo(eyeSpacing + 4, -4);
    ctx.lineTo(eyeSpacing - 4, 4);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-6, 8);
    ctx.lineTo(-2, 6);
    ctx.lineTo(2, 9);
    ctx.lineTo(6, 7);
    ctx.stroke();
  } else if (droppedEarly || expression === 'panicked' || tension > 82) {
    // Shocked wide eyes + high eyebrows
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-eyeSpacing, -8, 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(eyeSpacing, -8, 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-eyeSpacing, -1.5, eyeRadius + 1.2, 0, Math.PI * 2);
    ctx.arc(eyeSpacing, -1.5, eyeRadius + 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e1b18';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-eyeSpacing, -1.5, 2.2, 0, Math.PI * 2);
    ctx.arc(eyeSpacing, -1.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Screaming open mouth with little tongue
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.ellipse(0, 7.5, 5.8, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(0, 11.5, 3.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'sweating' || isPushing) {
    // Straining furrowed brows + (> <) squint
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-eyeSpacing - 4, -7);
    ctx.lineTo(-eyeSpacing + 3, -4);
    ctx.moveTo(eyeSpacing + 4, -7);
    ctx.lineTo(eyeSpacing - 3, -4);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-eyeSpacing - 4, -3.5);
    ctx.lineTo(-eyeSpacing + 1.5, -0.5);
    ctx.lineTo(-eyeSpacing - 4, 2.5);
    ctx.moveTo(eyeSpacing + 4, -3.5);
    ctx.lineTo(eyeSpacing - 1.5, -0.5);
    ctx.lineTo(eyeSpacing + 4, 2.5);
    ctx.stroke();

    // Gritted teeth
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-7, 4.5, 14, 5.5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2.5, 4.5);
    ctx.lineTo(-2.5, 10);
    ctx.moveTo(2.5, 4.5);
    ctx.lineTo(2.5, 10);
    ctx.stroke();
  } else if (expression === 'triumphant' || cleanCut) {
    // Joyful arc eyes (^ ^)
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.arc(-eyeSpacing, 0, 5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(eyeSpacing, 0, 5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Big happy smile with tongue
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(0, 4, 7.5, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(0, 8.5, 3.6, 2, 0, 0, Math.PI);
    ctx.fill();

    // Golden Crown
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-11, -14);
    ctx.lineTo(-8, -23);
    ctx.lineTo(-3, -16);
    ctx.lineTo(0, -25);
    ctx.lineTo(3, -16);
    ctx.lineTo(8, -23);
    ctx.lineTo(11, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Expressive eyebrows
    ctx.strokeStyle = '#29150b';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    if (expression === 'determined') {
      ctx.beginPath();
      ctx.moveTo(-eyeSpacing - 4, -8);
      ctx.lineTo(-eyeSpacing + 3, -6);
      ctx.moveTo(eyeSpacing + 4, -8);
      ctx.lineTo(eyeSpacing - 3, -6);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-eyeSpacing, -6.5, 4, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(eyeSpacing, -6.5, 4, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    // Curious / Happy Sentient eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-eyeSpacing, -1, eyeRadius, 0, Math.PI * 2);
    ctx.arc(eyeSpacing, -1, eyeRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e1b18';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-eyeSpacing + 0.5, -0.5, eyeRadius * 0.65, 0, Math.PI * 2);
    ctx.arc(eyeSpacing + 0.5, -0.5, eyeRadius * 0.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-eyeSpacing - 1.1, -2, 1.5, 0, Math.PI * 2);
    ctx.arc(eyeSpacing - 1.1, -2, 1.5, 0, Math.PI * 2);
    ctx.fill();

    if (qualityScore >= 75) {
      ctx.beginPath();
      ctx.arc(-eyeSpacing + 1.5, 0.5, 1.0, 0, Math.PI * 2);
      ctx.arc(eyeSpacing + 1.5, 0.5, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute smile
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-2.5, 4, 3, 0.1, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(2.5, 4, 3, 0, Math.PI * 0.9);
    ctx.stroke();
  }

  // Sentient Blushing Cheeks when quality >= 75
  if (qualityScore >= 75 && !isSnapped && !droppedEarly) {
    ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-eyeSpacing - 2, 4.5, 3.5, 2, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeSpacing + 2, 4.5, 3.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 24K Champion Crown ONLY when Top 10% Golden Score Threshold is active
  if (isGoldenAscended && !cleanCut && !isSnapped && !droppedEarly) {
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-10, -13);
    ctx.lineTo(-7, -21);
    ctx.lineTo(-3, -15);
    ctx.lineTo(0, -23);
    ctx.lineTo(3, -15);
    ctx.lineTo(7, -21);
    ctx.lineTo(10, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

// Upgraded Sculpted Butt Anatomy, Chrome Hinged Porcelain Seat & Viscoelastic Slap Effects
function drawAsscheeksAndPorcelainSeat(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  startY: number,
  isPushing: boolean,
  isFarting: boolean,
  tension: number,
  isSevered: boolean,
  isFlushing: boolean,
  flushAnimRef: React.MutableRefObject<number>,
  slapTriggeredAt: number,
  slapSide: 'left' | 'right',
  slapHandprintAlpha: number,
  playerSkinId: PlayerSkinId = 'big_pete',
  lengthCm: number = 0,
  severedAt: number = 0,
  mealDrinkId: string = 'prune_fizz'
) {
  ctx.save();
  const now = Date.now();
  const perfNow = performance.now();

  // Viscoelastic slap jiggle wave (Fat Jackson and Tina-Mae have extra cheek flab bounce!)
  const slapElapsedSec = slapTriggeredAt > 0 ? Math.max(0, (perfNow - slapTriggeredAt) / 1000) : 10;
  const isRecentlySlapped = slapElapsedSec < 0.85;
  const flabJiggleBoost = playerSkinId === 'fat_jackson' ? 1.45 : playerSkinId === 'tina_mae' ? 1.28 : 1.0;
  // A soft first bounce followed by a slower settling wave reads as weighty flab
  // instead of a rigid sprite shake. The low-frequency tail survives small screens.
  const slapWave = isRecentlySlapped
    ? (Math.sin(slapElapsedSec * 25) * Math.exp(-slapElapsedSec * 3.7) * 13 +
        Math.sin(slapElapsedSec * 11.5) * Math.exp(-slapElapsedSec * 2.8) * 4.5) * flabJiggleBoost
    : 0;
  const leftSlapBounce = slapSide === 'left' ? slapWave : slapWave * 0.35;
  const rightSlapBounce = slapSide === 'right' ? slapWave : slapWave * 0.35;

  // Dynamic motion offsets (clench, high-tension tremble scales smoothly with visual tension!)
  const clenchIn = isPushing ? 4 + (tension / 100) * 4 : (tension / 100) * 2.5;
  const trembleIntensity =
    tension > 35 ? ((tension - 35) / 65) * (isPushing ? 4.4 : 2.2) : 0;
  const trembleSpeed = 0.055 + (tension / 100) * 0.055;
  const trembleX = trembleIntensity > 0 ? Math.sin(now * trembleSpeed) * trembleIntensity : 0;
  const trembleY = trembleIntensity > 0 ? Math.cos(now * (trembleSpeed * 1.25)) * (trembleIntensity * 0.72) : 0;
  const fartFlutter = isFarting ? Math.sin(now * 0.095) * 4.5 : 0;
  const idleSquish = Math.sin(now * 0.0048) * 1.2;
  const effortSquish = isPushing ? Math.sin(now * 0.011) * (2.4 + tension * 0.018) : idleSquish;
  const looseSway = Math.sin(now * 0.0031 + 0.8) * (isFarting ? 2.2 : 0.9);

  const totalSpread = Math.max(0, -clenchIn * 0.35) + Math.abs(fartFlutter) * 0.45;
  const buttCX = centerX + trembleX + looseSway;
  const buttCY = startY + trembleY + effortSquish * 0.18;

  // 1. Porcelain Toilet Tank with Beveled Lid & Chrome Seat Hinges (comic-inked for crisp depth)
  const tankGrad = ctx.createLinearGradient(centerX - 122, startY - 86, centerX + 122, startY - 40);
  tankGrad.addColorStop(0, '#a8a29e');
  tankGrad.addColorStop(0.18, '#fffbeb');
  tankGrad.addColorStop(0.5, '#f5f5f4');
  tankGrad.addColorStop(0.82, '#fffbeb');
  tankGrad.addColorStop(1, '#a8a29e');
  ctx.fillStyle = tankGrad;
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(centerX - 120, startY - 82, 240, 48, [16, 16, 8, 8]);
  ctx.fill();
  ctx.stroke();

  // Tank lid overhang lip
  ctx.fillStyle = '#fffbeb';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(centerX - 126, startY - 86, 252, 12, 6);
  ctx.fill();
  ctx.stroke();

  // Chrome Seat Hinges behind the contoured seat
  [-62, 62].forEach((hx) => {
    const hingeGrad = ctx.createLinearGradient(centerX + hx - 10, startY - 44, centerX + hx + 10, startY - 30);
    hingeGrad.addColorStop(0, '#94a3b8');
    hingeGrad.addColorStop(0.45, '#f8fafc');
    hingeGrad.addColorStop(1, '#475569');
    ctx.fillStyle = hingeGrad;
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(centerX + hx - 10, startY - 42, 20, 12, 3);
    ctx.fill();
    ctx.stroke();
  });

  // Contoured Toilet Seat Ring (3D beveled porcelain)
  const seatGrad = ctx.createLinearGradient(centerX - 122, startY - 46, centerX + 122, startY + 12);
  seatGrad.addColorStop(0, '#d6d3d1');
  seatGrad.addColorStop(0.16, '#fffbeb');
  seatGrad.addColorStop(0.5, '#fafaf9');
  seatGrad.addColorStop(0.84, '#fffbeb');
  seatGrad.addColorStop(1, '#a8a29e');

  ctx.fillStyle = seatGrad;
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(centerX, startY - 14, 126, 36, 0, Math.PI * 0.92, Math.PI * 2.08);
  ctx.quadraticCurveTo(centerX + 118, startY + 14, centerX + 78, startY + 16);
  ctx.quadraticCurveTo(centerX, startY + 5, centerX - 78, startY + 16);
  ctx.quadraticCurveTo(centerX - 118, startY + 14, centerX - 126, startY - 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Seat Rim Inner Specular Highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(centerX, startY - 18, 112, 25, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();

  // Small rubber bumpers and a cool ceramic contact sheen sell the seat as a
  // physical object under the character instead of a flat white ring.
  ctx.fillStyle = '#94a3b8';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.2;
  [-78, 78].forEach((offset) => {
    ctx.beginPath();
    ctx.ellipse(centerX + offset, startY + 3, 7, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  const contactGlow = ctx.createRadialGradient(centerX, startY + 10, 8, centerX, startY + 10, 112);
  contactGlow.addColorStop(0, 'rgba(125, 211, 252, 0.16)');
  contactGlow.addColorStop(1, 'rgba(125, 211, 252, 0)');
  ctx.fillStyle = contactGlow;
  ctx.beginPath();
  ctx.ellipse(centerX, startY + 8, 112, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chrome Flush Handle on Left Tank Corner
  const isLeverDepressed = isFlushing || flushAnimRef.current > 0;
  const leverAngle = isLeverDepressed ? 0.52 : 0;

  ctx.save();
  ctx.translate(centerX - 125, startY - 56);
  ctx.rotate(leverAngle);

  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-9, -7, 18, 12, 4);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = isLeverDepressed ? '#38bdf8' : '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 17);
  ctx.stroke();

  const knobGrad = ctx.createRadialGradient(-1.5, 16, 1, 0, 18, 6);
  knobGrad.addColorStop(0, '#ffffff');
  knobGrad.addColorStop(0.5, isLeverDepressed ? '#38bdf8' : '#cbd5e1');
  knobGrad.addColorStop(1, isLeverDepressed ? '#0284c7' : '#64748b');
  ctx.fillStyle = knobGrad;
  ctx.beginPath();
  ctx.arc(0, 18, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  if (isSevered && !isFlushing) {
    const pulse = 0.78 + Math.sin(now * 0.009) * 0.22;
    ctx.fillStyle = `rgba(136, 203, 226, ${pulse * 0.96})`;
    ctx.strokeStyle = '#2b556b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(centerX - 196, startY - 70, 66, 22, 8);
    ctx.fill();
    ctx.stroke();

    // Crisp vector water drop inside badge
    const dx = centerX - 183;
    const dy = startY - 64;
    ctx.fillStyle = '#142733';
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.quadraticCurveTo(dx + 4.2, dy + 6, dx, dy + 10.5);
    ctx.quadraticCurveTo(dx - 4.2, dy + 6, dx, dy);
    ctx.fill();

    ctx.fillStyle = '#142733';
    ctx.font = '800 10px Outfit, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FLUSH', centerX - 175, startY - 55);
  }

  // 2. Sphincter Tension Heat Aura + Visual Rupture Throb Warning
  if (tension > 25) {
    const tensionRatio = (tension - 25) / 75;
    const throb = tension > 72 ? 0.8 + Math.sin(now * 0.024) * 0.25 : 1;
    const glowGrad = ctx.createRadialGradient(buttCX, buttCY, 12, buttCX, buttCY, 84);
    glowGrad.addColorStop(0, `rgba(239, 68, 68, ${Math.min(0.75, tensionRatio * 0.6 * throb)})`);
    glowGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(buttCX, buttCY, 84, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rising Hot Steam Wisps off Overheated Cheeks (> 72% tension)
  if (tension > 72 && !isSevered) {
    ctx.save();
    ctx.strokeStyle = `rgba(225, 29, 72, ${0.25 + ((tension - 72) / 28) * 0.45})`;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let s = 0; s < 4; s++) {
      const side = s % 2 === 0 ? -1 : 1;
      const sx = buttCX + side * (46 + (s < 2 ? 0 : 24));
      const sy = buttCY - 44 - ((now * 0.04 + s * 9) % 24);
      ctx.beginPath();
      ctx.moveTo(sx, sy + 10);
      ctx.quadraticCurveTo(sx + side * 5, sy + 4, sx, sy - 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Soft Cast Ambient Occlusion Shadow from Butt onto Porcelain Seat
  ctx.fillStyle = 'rgba(72, 48, 38, 0.14)';
  ctx.beginPath();
  ctx.ellipse(buttCX - 36 - totalSpread * 0.55, buttCY + 13, 46, 13, -0.06, 0, Math.PI * 2);
  ctx.ellipse(buttCX + 36 + totalSpread * 0.55, buttCY + 13, 46, 13, 0.06, 0, Math.PI * 2);
  ctx.fill();

  // 4. Unified Cohesive Waist, Hips & Soft Pastel Grimy Cartoon Butt Anatomy
  const isFlushedBySlap = slapHandprintAlpha > 0.25;
  const mixHex = (a: string, b: string, t: number) => {
    const cl = Math.max(0, Math.min(1, t));
    const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
    const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
    const r = Math.round(pa[0] + (pb[0] - pa[0]) * cl);
    const g = Math.round(pa[1] + (pb[1] - pa[1]) * cl);
    const bl = Math.round(pa[2] + (pb[2] - pa[2]) * cl);
    return `rgb(${r}, ${g}, ${bl})`;
  };
  const normT = Math.max(0, Math.min(1, tension / 100));
  const isBrownSkin = playerSkinId === 'bubba_joe';
  const isSeniorWhite = playerSkinId === 'ol_nancy';
  const hasWrinkles = playerSkinId === 'ol_nancy' || playerSkinId === 'bubba_joe';
  const hasCheekHair = playerSkinId === 'big_pete';
  const hasCheekFlab = playerSkinId === 'tina_mae';
  const hasRainbowUndies = playerSkinId === 'pride_percy';
  const hasWartsAndStain = playerSkinId === 'norman_nomad';
  const hasConjoinedTwin = playerSkinId === 'jen_and_jan';
  const isMassiveMuffin = playerSkinId === 'fat_jackson';
  const isGreenAlien = playerSkinId === 'guy_manson';

  const skinTop = isGreenAlien
    ? normT < 0.5
      ? mixHex('#d6f0a8', '#dff49e', normT * 2)
      : mixHex('#dff49e', '#eaf78e', (normT - 0.5) * 2)
    : isBrownSkin
    ? normT < 0.5
      ? mixHex('#d69d7b', '#d99375', normT * 2)
      : mixHex('#d99375', '#da8879', (normT - 0.5) * 2)
    : isSeniorWhite
    ? normT < 0.5
      ? mixHex('#fdf5ec', '#fae5d8', normT * 2)
      : mixHex('#fae5d8', '#fad2d6', (normT - 0.5) * 2)
    : hasWartsAndStain
    ? normT < 0.5
      ? mixHex('#f5e0ce', '#f2cfba', normT * 2)
      : mixHex('#f2cfba', '#efc0c2', (normT - 0.5) * 2)
    : isMassiveMuffin
    ? normT < 0.5
      ? mixHex('#f7dec9', '#f5ccb8', normT * 2)
      : mixHex('#f5ccb8', '#f3babc', (normT - 0.5) * 2)
    : normT < 0.5
    ? mixHex('#fff1e5', '#fce3d4', normT * 2)
    : mixHex('#fce3d4', '#fad0d4', (normT - 0.5) * 2);

  const skinMid = isGreenAlien
    ? normT < 0.45
      ? mixHex('#8bc462', '#82be58', normT / 0.45)
      : normT < 0.78
      ? mixHex('#82be58', '#78b44c', (normT - 0.45) / 0.33)
      : mixHex('#78b44c', '#69a240', (normT - 0.78) / 0.22)
    : isBrownSkin
    ? normT < 0.45
      ? mixHex('#b07452', '#b36b50', normT / 0.45)
      : normT < 0.78
      ? mixHex('#b36b50', '#b45a54', (normT - 0.45) / 0.33)
      : mixHex('#b45a54', '#a6454b', (normT - 0.78) / 0.22)
    : hasWartsAndStain
    ? normT < 0.45
      ? mixHex('#e2b89a', '#dfab8e', normT / 0.45)
      : normT < 0.78
      ? mixHex('#dfab8e', '#e19c9d', (normT - 0.45) / 0.33)
      : mixHex('#e19c9d', '#d97e89', (normT - 0.78) / 0.22)
    : isMassiveMuffin
    ? normT < 0.45
      ? mixHex('#e6b696', '#e3a688', normT / 0.45)
      : normT < 0.78
      ? mixHex('#e3a688', '#e29698', (normT - 0.45) / 0.33)
      : mixHex('#e29698', '#d77884', (normT - 0.78) / 0.22)
    : isSeniorWhite
    ? normT < 0.45
      ? mixHex('#f1d4be', '#ecc4b0', normT / 0.45)
      : normT < 0.78
      ? mixHex('#ecc4b0', '#f5b0b6', (normT - 0.45) / 0.33)
      : mixHex('#f5b0b6', '#ef8f9d', (normT - 0.78) / 0.22)
    : normT < 0.45
    ? mixHex('#f7c8ad', '#f4b89c', normT / 0.45)
    : normT < 0.78
    ? mixHex('#f4b89c', '#f5a8b0', (normT - 0.45) / 0.33)
    : mixHex('#f5a8b0', '#ee8a98', (normT - 0.78) / 0.22);

  const skinShadow = isGreenAlien
    ? normT < 0.45
      ? mixHex('#568d39', '#4d8232', normT / 0.45)
      : mixHex('#4d8232', '#3d6b26', (normT - 0.45) / 0.55)
    : isBrownSkin
    ? normT < 0.45
      ? mixHex('#854e32', '#8a4434', normT / 0.45)
      : mixHex('#8a4434', '#7b3135', (normT - 0.45) / 0.55)
    : isSeniorWhite
    ? normT < 0.45
      ? mixHex('#d8ab90', '#da9688', normT / 0.45)
      : mixHex('#da9688', '#cd6878', (normT - 0.45) / 0.55)
    : isMassiveMuffin
    ? normT < 0.45
      ? mixHex('#cc8f70', '#ce7d76', normT / 0.45)
      : mixHex('#ce7d76', '#bd5868', (normT - 0.45) / 0.55)
    : normT < 0.45
    ? mixHex('#e2a384', '#e48d84', normT / 0.45)
    : mixHex('#e48d84', '#d16578', (normT - 0.45) / 0.55);

  // Soft, muted contour lines (no harsh dark strokes)
  const skinOutline = isGreenAlien
    ? normT > 0.72
      ? 'rgba(34, 72, 22, 0.76)'
      : 'rgba(42, 82, 28, 0.68)'
    : isBrownSkin
    ? normT > 0.72
      ? 'rgba(78, 28, 30, 0.72)'
      : 'rgba(66, 34, 20, 0.64)'
    : normT > 0.72
    ? 'rgba(148, 56, 72, 0.68)'
    : 'rgba(138, 88, 66, 0.58)';

  const cleftGap = 3.5 + totalSpread * 0.58;
  const cheekSpreadShift = totalSpread * 0.65;

  // Seamless upper waist / lower back torso taper (Fat Jackson and extra-wide Tina-Mae flare wider)
  const waistSpread = isMassiveMuffin ? 36 : hasCheekFlab ? 18 : 0;
  const waistGrad = ctx.createLinearGradient(buttCX, buttCY - 88, buttCX, buttCY - 32);
  waistGrad.addColorStop(0, skinMid);
  waistGrad.addColorStop(0.5, skinTop);
  waistGrad.addColorStop(1, skinMid);
  ctx.fillStyle = waistGrad;
  ctx.strokeStyle = skinOutline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(buttCX - (54 + waistSpread) - cheekSpreadShift * 0.25, buttCY - 86);
  ctx.quadraticCurveTo(buttCX - (58 + waistSpread) - cheekSpreadShift * 0.35, buttCY - 62, buttCX - (68 + waistSpread) - cheekSpreadShift * 0.45, buttCY - 44);
  ctx.lineTo(buttCX + (68 + waistSpread) + cheekSpreadShift * 0.45, buttCY - 44);
  ctx.quadraticCurveTo(buttCX + (58 + waistSpread) + cheekSpreadShift * 0.35, buttCY - 62, buttCX + (54 + waistSpread) + cheekSpreadShift * 0.25, buttCY - 86);
  ctx.stroke();
  ctx.closePath();
  ctx.fill();

  // Fat Jackson: Deep engulfing ambient muffin-shadow & under-seat wrap onto the toilet seat below before cheeks render
  if (isMassiveMuffin) {
    ctx.fillStyle = 'rgba(72, 42, 28, 0.32)';
    ctx.beginPath();
    ctx.ellipse(buttCX, buttCY + 22, 152 + cheekSpreadShift * 0.8, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Heavy lower muffin lobes spilling underneath the left and right outer porcelain seat rim
    ([-1, 1] as const).forEach((mSide) => {
      const mBounce = mSide === -1 ? leftSlapBounce : rightSlapBounce;
      const lobeCX = buttCX + mSide * (126 + cheekSpreadShift * 0.6 + mBounce * 0.55);
      const lobeGrad = ctx.createRadialGradient(
        lobeCX - mSide * 8,
        buttCY + 6,
        6,
        lobeCX,
        buttCY + 14,
        46
      );
      lobeGrad.addColorStop(0, skinMid);
      lobeGrad.addColorStop(0.65, skinShadow);
      lobeGrad.addColorStop(1, 'rgba(138, 80, 62, 0.92)');
      ctx.fillStyle = lobeGrad;
      ctx.strokeStyle = skinOutline;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(buttCX + mSide * 84, buttCY - 8);
      ctx.bezierCurveTo(
        buttCX + mSide * 158,
        buttCY - 10,
        buttCX + mSide * 164,
        buttCY + 24,
        buttCX + mSide * 136,
        buttCY + 34
      );
      ctx.bezierCurveTo(
        buttCX + mSide * 116,
        buttCY + 40,
        buttCX + mSide * 92,
        buttCY + 30,
        buttCX + mSide * 78,
        buttCY + 14
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }

  const drawSculptedCheek = (side: -1 | 1) => {
    const bounce = side === -1 ? leftSlapBounce : rightSlapBounce;
    const isSlappedCheek = (side === -1 && slapSide === 'left') || (side === 1 && slapSide === 'right');

    // Tina-Mae has MUCH wider lateral hips; Ol' Nancy droops lower with age sag; Fat Jackson is massive & engulfs the seat
    const flabWidthExtra = isMassiveMuffin ? 64 : hasCheekFlab ? 42 : 0;
    const flabDropExtra = isMassiveMuffin ? 34 : isSeniorWhite ? 15 : hasCheekFlab ? 10 : 0;

    const softJelly = effortSquish + Math.sin(now * 0.007 + side * 0.9) * (isPushing ? 1.5 : 0.7);
    const cx =
      buttCX +
      side *
        (32 +
          (isMassiveMuffin ? 24 : hasCheekFlab ? 18 : 0) +
          cheekSpreadShift +
          bounce * 0.85) + softJelly * side * 0.32;
    const hipTopX =
      buttCX +
      side * (58 + (isMassiveMuffin ? 38 : hasCheekFlab ? 26 : 0) + cheekSpreadShift * 0.45);
    const outerMidX =
      buttCX +
      side *
        (89 + flabWidthExtra + cheekSpreadShift * 0.9 + bounce + softJelly + (isFarting ? fartFlutter * 0.6 : 0));
    const lowerApexX = cx + side * (isMassiveMuffin ? 26 : hasCheekFlab ? 22 : isSeniorWhite ? 2 : 6);
    const innerCleftX = buttCX + side * (cleftGap + bounce * 0.15);

    const topY = buttCY - 70;
    const hipY = buttCY - (isMassiveMuffin ? 58 : hasCheekFlab ? 54 : 55);
    const midY =
      buttCY - 16 + (isMassiveMuffin ? 8 : isSeniorWhite ? 7 : hasCheekFlab ? 4 : 0) + Math.abs(bounce) * 0.35;
    const bottomY = buttCY + 16 + flabDropExtra + bounce * 0.45 + Math.abs(softJelly) * 0.28;
    const cleftMidY = buttCY - 16;

    const grad = ctx.createRadialGradient(
      cx - side * 4,
      buttCY - 30,
      9,
      cx,
      buttCY - 12,
      isMassiveMuffin || hasCheekFlab ? 96 : 64
    );
    grad.addColorStop(0, skinTop);
    grad.addColorStop(
      0.58,
      isSlappedCheek && isFlushedBySlap
        ? isGreenAlien
          ? '#a6dc68'
          : isBrownSkin
          ? '#be6b64'
          : '#f7b9c2'
        : skinMid
    );
    grad.addColorStop(
      1,
      isSlappedCheek && isFlushedBySlap
        ? isGreenAlien
          ? '#659e3c'
          : isBrownSkin
          ? '#923d42'
          : '#e58697'
        : skinShadow
    );

    ctx.fillStyle = grad;
    ctx.strokeStyle = skinOutline;
    ctx.lineWidth = 2.3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Fill cheek mass
    ctx.beginPath();
    ctx.moveTo(buttCX, topY + 12);
    ctx.quadraticCurveTo(buttCX + side * 26, topY - 2, hipTopX, hipY);
    ctx.bezierCurveTo(
      hipTopX + side * 28, hipY + 12,
      outerMidX + side * 6, midY - 12,
      outerMidX, midY
    );
    ctx.bezierCurveTo(
      outerMidX - side * 2, bottomY + 5,
      lowerApexX + side * 23, bottomY + 9,
      innerCleftX + side * 8, bottomY - 4
    );
    ctx.bezierCurveTo(
      innerCleftX + side * 2, bottomY - 10,
      innerCleftX, cleftMidY + 8,
      innerCleftX, cleftMidY
    );
    ctx.closePath();
    ctx.fill();

    // Soft outer cheek contour stroke (no harsh heavy border)
    ctx.beginPath();
    ctx.moveTo(hipTopX - side * 3, hipY - 5);
    ctx.bezierCurveTo(
      hipTopX + side * 28, hipY + 12,
      outerMidX + side * 6, midY - 12,
      outerMidX, midY
    );
    ctx.bezierCurveTo(
      outerMidX - side * 2, bottomY + 5,
      lowerApexX + side * 23, bottomY + 9,
      innerCleftX + side * 8, bottomY - 4
    );
    ctx.bezierCurveTo(
      innerCleftX + side * 2, bottomY - 10,
      innerCleftX, cleftMidY + 8,
      innerCleftX, cleftMidY - 8
    );
    ctx.stroke();

    // Soft Ambient Occlusion Under Lower Cheek Curve
    ctx.strokeStyle = isBrownSkin ? 'rgba(66, 34, 20, 0.24)' : 'rgba(138, 86, 66, 0.22)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(outerMidX - side * 14, bottomY - 2);
    ctx.quadraticCurveTo(lowerApexX + side * 8, bottomY + 7, innerCleftX + side * 10, bottomY - 5);
    ctx.stroke();

    // Inner Cleft Y-Crease Shadow
    ctx.strokeStyle = isBrownSkin
      ? 'rgba(58, 28, 16, 0.48)'
      : tension > 78
      ? 'rgba(156, 56, 72, 0.46)'
      : 'rgba(142, 86, 66, 0.38)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(buttCX, buttCY - 46);
    ctx.quadraticCurveTo(
      buttCX + side * (2 + totalSpread * 0.2),
      buttCY - 30,
      innerCleftX,
      cleftMidY - 4
    );
    ctx.stroke();

    // Wet Sheen Specular Crescent on Cheek Crest
    ctx.fillStyle = isBrownSkin
      ? 'rgba(255, 228, 204, 0.24)'
      : isSeniorWhite
      ? 'rgba(255, 252, 248, 0.32)'
      : 'rgba(255, 250, 244, 0.48)';
    ctx.beginPath();
    ctx.ellipse(
      cx - side * 2,
      buttCY - 28 + bounce * 0.2,
      hasCheekFlab ? 28 : isMassiveMuffin ? 25 : 20,
      hasCheekFlab ? 14 : 11.5,
      side * 0.25,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Soft Secondary Rim Sheen on Lower Curve
    ctx.strokeStyle = isBrownSkin ? 'rgba(255, 228, 204, 0.2)' : 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx + side * 12, buttCY - 8, 22, side === -1 ? Math.PI * 0.55 : Math.PI * 0.1, side === -1 ? Math.PI * 0.9 : Math.PI * 0.45);
    ctx.stroke();

    // SKIN VARIANT 1: Big Pete — Dense, Curly, Coarse Hair Across Entire Ass Cheek & Cleft Edge
    if (hasCheekHair) {
      ctx.save();
      ctx.lineCap = 'round';
      const hairSpecs: Array<[number, number, number, number, number]> = [
        // Upper cheek tuftings
        [0.14, -50, 7, -6, 1.5],
        [0.28, -54, 8, -7, 1.6],
        [0.44, -52, 9, -6, 1.65],
        [0.62, -48, 8, -7, 1.55],
        [0.78, -44, 9, -5, 1.5],
        [0.9, -36, 10, -4, 1.55],
        // Mid cheek thick forest
        [0.08, -36, 7, -5, 1.65],
        [0.2, -32, 9, 4, 1.75],
        [0.34, -36, 10, -6, 1.85],
        [0.48, -28, 9, -7, 1.7],
        [0.6, -34, 10, -5, 1.75],
        [0.74, -26, 11, 5, 1.7],
        [0.88, -22, 10, 4, 1.65],
        [0.98, -14, 9, 6, 1.6],
        // Core & inner cleft bristly curls
        [0.04, -24, 6, 5, 1.7],
        [0.14, -18, 8, -5, 1.8],
        [0.26, -14, 10, 6, 1.85],
        [0.4, -16, 11, -5, 1.85],
        [0.54, -12, 10, 6, 1.8],
        [0.68, -14, 11, -5, 1.75],
        [0.82, -8, 10, 6, 1.7],
        [0.95, -2, 9, 6, 1.6],
        // Lower cheek curls
        [0.1, -6, 8, 5, 1.7],
        [0.22, -2, 9, 6, 1.8],
        [0.36, -4, 10, 5, 1.75],
        [0.5, 1, 9, 6, 1.75],
        [0.64, -1, 10, 5, 1.7],
        [0.78, 3, 9, 6, 1.65],
        [0.89, 7, 8, 6, 1.6],
        // Bottom belly curlies
        [0.18, 8, 7, 6, 1.6],
        [0.34, 10, 8, 6, 1.65],
        [0.5, 11, 8, 5, 1.6],
        [0.68, 10, 7, 6, 1.55],
        [0.44, -44, 7, 4, 1.5]
      ];
      for (let h = 0; h < hairSpecs.length; h++) {
        const [xFrac, yOff, dx, dy, thick] = hairSpecs[h];
        const hx = buttCX + side * (11 + xFrac * 68 + bounce * (0.4 + xFrac * 0.4));
        const hy = buttCY + yOff + bounce * 0.25;
        ctx.strokeStyle = h % 3 === 0 ? 'rgba(58, 30, 14, 0.62)' : 'rgba(78, 42, 22, 0.52)';
        ctx.lineWidth = thick;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.bezierCurveTo(
          hx + side * (dx * 0.35),
          hy + dy * 0.15 - 4.5,
          hx + side * (dx * 0.72),
          hy + dy * 0.85 + 2.5,
          hx + side * dx,
          hy + dy
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    // SKIN VARIANT 2 & 3: Ol' Nancy (Deep Sagging Folds & Crepey Wrinkles) & Bubba Joe (Wrinkles)
    if (hasWrinkles) {
      ctx.save();
      ctx.lineCap = 'round';
      const wrinkleShadow = isBrownSkin ? 'rgba(58, 28, 16, 0.46)' : 'rgba(130, 82, 62, 0.5)';
      const wrinkleSheen = isBrownSkin ? 'rgba(232, 180, 140, 0.22)' : 'rgba(255, 252, 246, 0.56)';
      const arcs = isSeniorWhite
        ? [
            { rx: -6, ry: -46, w: 22, curve: 5 },
            { rx: 14, ry: -38, w: 26, curve: 7 },
            { rx: -4, ry: -28, w: 32, curve: 8 },
            { rx: 4, ry: -16, w: 38, curve: 11 },
            { rx: -2, ry: -4, w: 40, curve: 13 },
            { rx: 6, ry: 8, w: 36, curve: 14 },
            { rx: 10, ry: 18, w: 30, curve: 12 },
            { rx: 24, ry: -22, w: 20, curve: 7 },
            { rx: -10, ry: 2, w: 18, curve: 8 }
          ]
        : [
            { rx: 0, ry: -24, w: 24, curve: 6 },
            { rx: 6, ry: -12, w: 30, curve: 8 },
            { rx: 10, ry: 2, w: 28, curve: 9 },
            { rx: -4, ry: -38, w: 18, curve: 4 },
            { rx: 20, ry: -28, w: 16, curve: 5 }
          ];
      for (let w = 0; w < arcs.length; w++) {
        const a = arcs[w];
        const x1 = cx + side * (a.rx - 14);
        const x2 = cx + side * (a.rx + a.w - 14);
        const y0 = buttCY + a.ry + bounce * 0.3;
        const cpx = (x1 + x2) / 2;
        const cpy = y0 + a.curve;

        ctx.strokeStyle = wrinkleShadow;
        ctx.lineWidth = isSeniorWhite ? 1.75 : 1.45;
        ctx.beginPath();
        ctx.moveTo(x1, y0);
        ctx.quadraticCurveTo(cpx, cpy, x2, y0 + (isSeniorWhite ? 3.5 : 2));
        ctx.stroke();

        ctx.strokeStyle = wrinkleSheen;
        ctx.lineWidth = isSeniorWhite ? 1.15 : 0.95;
        ctx.beginPath();
        ctx.moveTo(x1, y0 + 1.6);
        ctx.quadraticCurveTo(cpx, cpy + 1.6, x2, y0 + (isSeniorWhite ? 5.0 : 3.4));
        ctx.stroke();
      }

      // Extra vertical papery sag drapes + drooping bottom skin shelf on Ol' Nancy
      if (isSeniorWhite) {
        ctx.strokeStyle = 'rgba(130, 82, 62, 0.38)';
        ctx.lineWidth = 1.4;
        [
          [cx - side * 8, buttCY - 30, cx - side * 12, buttCY - 6],
          [cx + side * 6, buttCY - 22, cx + side * 2, buttCY + 4],
          [cx + side * 20, buttCY - 18, cx + side * 18, buttCY + 8],
          [outerMidX - side * 20, midY - 6, outerMidX - side * 26, bottomY - 12]
        ].forEach(([vx1, vy1, vx2, vy2]) => {
          ctx.beginPath();
          ctx.moveTo(vx1, vy1 + bounce * 0.25);
          ctx.quadraticCurveTo((vx1 + vx2) / 2 + side * 4, (vy1 + vy2) / 2, vx2, vy2 + bounce * 0.3);
          ctx.stroke();
        });

        // Pendulous sagging lower skin pouch line near bottom rim
        ctx.strokeStyle = 'rgba(122, 74, 54, 0.5)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(innerCleftX + side * 8, bottomY - 9);
        ctx.quadraticCurveTo(cx + side * 4, bottomY + 5, outerMidX - side * 12, bottomY - 7);
        ctx.stroke();
      }
      ctx.restore();
    }

    // SKIN VARIANT 4: Tina-Mae — Extra-Wide Saddlebag Flab & Deep Horizontal Hip Rolls
    if (hasCheekFlab) {
      ctx.save();
      ctx.lineCap = 'round';
      const flabStartX = cx - side * 14;
      const flabEndX = outerMidX - side * 10;
      const flabY = bottomY - 8;
      ctx.strokeStyle = 'rgba(142, 84, 66, 0.46)';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(flabStartX, flabY - 2);
      ctx.quadraticCurveTo((flabStartX + flabEndX) / 2, flabY + 9, flabEndX, flabY - 4);
      ctx.stroke();

      const hipRollStartX = outerMidX - side * 34;
      const hipRollEndX = outerMidX - side * 4;
      const hipRollY = midY + 4;
      ctx.strokeStyle = 'rgba(142, 84, 66, 0.38)';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(hipRollStartX, hipRollY - 7);
      ctx.quadraticCurveTo(outerMidX - side * 16, hipRollY + 5, hipRollEndX, hipRollY - 2);
      ctx.stroke();

      // Upper outer saddlebag dimple & soft stretch dimples
      ctx.strokeStyle = 'rgba(148, 86, 66, 0.36)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx + side * 32, buttCY - 12 + bounce * 0.25, 4.8, 0.25 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + side * 12, buttCY + 4 + bounce * 0.3, 3.8, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + side * 48, buttCY - 22 + bounce * 0.25, 3.8, 0.2 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    // SKIN VARIANT 5: Norman the Nomad — Shit Stain Smears + Raised Warts on Cheeks
    if (hasWartsAndStain) {
      ctx.save();

      // Dried fecal smear on lower-inner cheek (prominent main smear on right cheek, smudge on left)
      const stainX = cx + side * 6;
      const stainY = buttCY + 1 + bounce * 0.3;

      if (side === 1) {
        // Soft brownish-umber stain halo
        ctx.fillStyle = 'rgba(116, 72, 38, 0.42)';
        ctx.beginPath();
        ctx.ellipse(stainX + 4, stainY - 2, 23, 13, 0.22, 0, Math.PI * 2);
        ctx.fill();

        // Main crusty dried shit stain smear
        ctx.fillStyle = 'rgba(92, 52, 22, 0.76)';
        ctx.beginPath();
        ctx.moveTo(stainX - 14, stainY - 8);
        ctx.bezierCurveTo(stainX - 2, stainY - 17, stainX + 18, stainY - 12, stainX + 22, stainY - 1);
        ctx.bezierCurveTo(stainX + 24, stainY + 9, stainX + 10, stainY + 14, stainX - 4, stainY + 10);
        ctx.bezierCurveTo(stainX - 14, stainY + 7, stainX - 18, stainY - 2, stainX - 14, stainY - 8);
        ctx.closePath();
        ctx.fill();

        // Darker crusted smudge streaks + dried splatter flecks
        ctx.strokeStyle = 'rgba(72, 39, 16, 0.72)';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(stainX - 8, stainY - 3);
        ctx.quadraticCurveTo(stainX + 4, stainY - 7, stainX + 15, stainY + 1);
        ctx.moveTo(stainX - 3, stainY + 5);
        ctx.quadraticCurveTo(stainX + 7, stainY + 7, stainX + 16, stainY + 3);
        ctx.stroke();

        ctx.fillStyle = 'rgba(92, 52, 22, 0.78)';
        [
          [stainX + 25, stainY - 7, 2.3],
          [stainX + 29, stainY + 1, 1.5],
          [stainX + 9, stainY - 17, 1.8]
        ].forEach(([fx, fy, fr]) => {
          ctx.beginPath();
          ctx.arc(fx, fy, fr, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // Complementary lower-inner smudge & flecks on left cheek
        ctx.fillStyle = 'rgba(104, 60, 28, 0.62)';
        ctx.beginPath();
        ctx.ellipse(stainX + 4, stainY + 4, 13, 7.5, -0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(72, 39, 16, 0.64)';
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(stainX + 11, stainY + 2);
        ctx.quadraticCurveTo(stainX + 2, stainY + 7, stainX - 6, stainY + 4);
        ctx.stroke();

        ctx.fillStyle = 'rgba(96, 55, 24, 0.72)';
        ctx.beginPath();
        ctx.arc(stainX - 12, stainY + 2, 1.9, 0, Math.PI * 2);
        ctx.arc(stainX - 8, stainY - 6, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Raised bumpy warts scattered asymmetrically across both cheeks
      const wartSpecs: Array<[number, number, number]> =
        side === -1
          ? [
              [-14, -30, 4.4],
              [-5, -24, 2.8],
              [-28, -8, 4.0],
              [6, -12, 3.1],
              [-12, 10, 3.5]
            ]
          : [
              [16, -32, 4.3],
              [7, -26, 2.7],
              [28, -14, 3.8],
              [-8, -36, 3.0],
              [24, 10, 3.4]
            ];

      wartSpecs.forEach(([ox, oy, wr]) => {
        const wx = cx + ox + bounce * 0.35;
        const wy = buttCY + oy + bounce * 0.25;

        // Drop shadow under wart
        ctx.fillStyle = 'rgba(76, 42, 22, 0.32)';
        ctx.beginPath();
        ctx.ellipse(wx + 0.8, wy + 1.5, wr * 1.12, wr * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();

        // Bumpy wart dome
        ctx.fillStyle = '#b38268';
        ctx.strokeStyle = '#5c3b2a';
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.ellipse(wx, wy, wr, wr * 0.88, side * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rough wart highlight + dark pore dot
        ctx.fillStyle = 'rgba(238, 210, 188, 0.74)';
        ctx.beginPath();
        ctx.arc(wx - wr * 0.28, wy - wr * 0.24, wr * 0.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(94, 58, 38, 0.68)';
        ctx.beginPath();
        ctx.arc(wx + wr * 0.24, wy + wr * 0.16, wr * 0.18, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    }

    // SKIN VARIANT 6: Fat Jackson — Massive Sagging Muffin Shelves & Under-Seat Engulfing Folds
    if (isMassiveMuffin) {
      ctx.save();
      ctx.lineCap = 'round';
      // Upper hip love-handle shelf bulging past the toilet rim
      ctx.strokeStyle = 'rgba(138, 78, 58, 0.46)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(outerMidX - side * 26, midY - 22);
      ctx.quadraticCurveTo(outerMidX - side * 8, midY - 4, outerMidX - side * 2, midY - 11);
      ctx.stroke();

      // Heavy bottom muffin fold spilling underneath and enveloping the seat
      ctx.strokeStyle = 'rgba(124, 68, 50, 0.48)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx - side * 12, bottomY - 12);
      ctx.quadraticCurveTo(lowerApexX + side * 8, bottomY + 5, outerMidX - side * 12, bottomY - 8);
      ctx.stroke();

      // Secondary lower dimple & squishy crease
      ctx.strokeStyle = 'rgba(138, 80, 62, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx + side * 22, buttCY - 14 + bounce * 0.25, 5.2, 0.2 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - side * 2, buttCY + 6 + bounce * 0.3, 4.2, 0.2 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    // SKIN VARIANT 7: Guy Manson — Green Non-Human Bum with Shaded 3D Crater-Like Dimples
    if (isGreenAlien) {
      ctx.save();
      const craters: Array<[number, number, number]> =
        side === -1
          ? [
              [-22, -32, 7.8],
              [-5, -20, 5.4],
              [-34, -8, 8.4],
              [-14, 4, 6.4],
              [10, -34, 4.8],
              [-24, 12, 5.1],
              [-44, -22, 4.4]
            ]
          : [
              [22, -30, 8.0],
              [6, -18, 5.2],
              [35, -6, 8.2],
              [14, 5, 6.5],
              [-9, -35, 4.7],
              [24, 12, 5.0],
              [44, -20, 4.5]
            ];

      craters.forEach(([ox, oy, cr]) => {
        const craterX = cx + ox + bounce * 0.35;
        const craterY = buttCY + oy + bounce * 0.25;

        // Outer concave chartreuse highlight around lower rim
        ctx.strokeStyle = 'rgba(222, 246, 178, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(craterX, craterY + 1.1, cr * 1.06, cr * 0.84, side * -0.15, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();

        // Sunken alien crater basin
        const cGrad = ctx.createRadialGradient(
          craterX + side * 1.2,
          craterY + 1.4,
          cr * 0.15,
          craterX,
          craterY,
          cr
        );
        cGrad.addColorStop(0, '#3a6622');
        cGrad.addColorStop(0.65, '#4f8431');
        cGrad.addColorStop(1, '#6aa646');
        ctx.fillStyle = cGrad;
        ctx.strokeStyle = 'rgba(42, 76, 24, 0.65)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(craterX, craterY, cr, cr * 0.78, side * -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Deep upper inner lip overhang shadow
        ctx.strokeStyle = 'rgba(28, 54, 15, 0.78)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(craterX, craterY - 0.6, cr * 0.82, cr * 0.58, side * -0.15, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      });

      ctx.restore();
    }

    // Lower-Back Dimple of Venus
    ctx.strokeStyle = isBrownSkin
      ? 'rgba(58, 28, 16, 0.36)'
      : tension > 78
      ? 'rgba(156, 56, 72, 0.36)'
      : 'rgba(142, 86, 66, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(buttCX + side * 22, buttCY - 55, 4.5, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();

    // Soft Effort Arcs when Straining
    if (isPushing) {
      ctx.strokeStyle = isBrownSkin
        ? 'rgba(66, 28, 22, 0.38)'
        : tension > 70
        ? 'rgba(156, 56, 72, 0.38)'
        : 'rgba(148, 82, 64, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx + side * 10, buttCY - 22, 16, side === -1 ? 1.8 : 0.7, side === -1 ? 2.5 : 1.4);
      ctx.stroke();
    }

    // Fading Cartoon Handprint Slap Mark & Radial Shock Rays on the Slapped Cheek
    if (isSlappedCheek && slapHandprintAlpha > 0.03) {
      ctx.save();
      ctx.translate(cx + side * 4, buttCY - 20 + bounce * 0.25);
      ctx.rotate(side * -0.25);
      ctx.globalAlpha = slapHandprintAlpha * 0.65;
      ctx.fillStyle = '#e06472';

      ctx.beginPath();
      ctx.ellipse(0, 4, 10, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      [-9, -3.5, 2, 7.5].forEach((fx, idx) => {
        ctx.beginPath();
        ctx.ellipse(fx, -9 - (idx === 1 || idx === 2 ? 2 : 0), 2.4, 6, fx * 0.03, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.beginPath();
      ctx.ellipse(-12 * side, 2, 5.5, 2.5, side * -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (slapElapsedSec < 0.28) {
        const rayAlpha = 1 - slapElapsedSec / 0.28;
        ctx.save();
        ctx.translate(cx + side * 8, buttCY - 20);
        ctx.strokeStyle = `rgba(233, 119, 103, ${rayAlpha})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        for (let r = 0; r < 6; r++) {
          const ang = (r * Math.PI) / 3 + 0.3;
          const r1 = 18 + slapElapsedSec * 35;
          const r2 = 30 + slapElapsedSec * 55;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  };

  drawSculptedCheek(-1);
  drawSculptedCheek(1);

  // Jen & Jan: Separate smaller non-pooping twin arse jutting off cleanly on a weird right angle
  if (hasConjoinedTwin) {
    const twinX = buttCX + 114 + cheekSpreadShift * 0.4 + rightSlapBounce * 0.42;
    const twinY = buttCY - 16 + rightSlapBounce * 0.16;

    // Fleshy conjoined hip saddle linking Jen's right flank into Jan's tilted arse
    const bridgeGrad = ctx.createLinearGradient(buttCX + 62, twinY - 24, twinX, twinY + 12);
    bridgeGrad.addColorStop(0, skinMid);
    bridgeGrad.addColorStop(0.55, skinTop);
    bridgeGrad.addColorStop(1, skinMid);
    ctx.fillStyle = bridgeGrad;
    ctx.strokeStyle = skinOutline;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(buttCX + 62, twinY - 36);
    ctx.quadraticCurveTo(buttCX + 92, twinY - 38, twinX + 10, twinY - 32);
    ctx.lineTo(twinX + 6, twinY + 10);
    ctx.quadraticCurveTo(buttCX + 92, twinY + 14, buttCX + 68, twinY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilted smaller twin arse (Jan — strictly NO pooping sphincter)
    ctx.save();
    ctx.translate(twinX, twinY);
    ctx.rotate(0.52);
    ctx.scale(0.57, 0.57);

    ([-1, 1] as const).forEach((tSide) => {
      const tGrad = ctx.createRadialGradient(tSide * 28, -22, 8, tSide * 30, -10, 58);
      tGrad.addColorStop(0, skinTop);
      tGrad.addColorStop(0.6, skinMid);
      tGrad.addColorStop(1, skinShadow);
      ctx.fillStyle = tGrad;
      ctx.strokeStyle = skinOutline;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.quadraticCurveTo(tSide * 26, -68, tSide * 56, -52);
      ctx.bezierCurveTo(tSide * 86, -40, tSide * 94, -22, tSide * 88, -10);
      ctx.bezierCurveTo(tSide * 86, 16, tSide * 62, 24, tSide * 10, 12);
      ctx.bezierCurveTo(tSide * 4, 4, tSide * 3, -8, tSide * 3, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 250, 244, 0.38)';
      ctx.beginPath();
      ctx.ellipse(tSide * 28, -24, 17, 10, tSide * 0.25, 0, Math.PI * 2);
      ctx.fill();
    });

    // Jan's sealed twin cleft line (strictly non-pooping)
    ctx.strokeStyle = 'rgba(138, 82, 62, 0.65)';
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.quadraticCurveTo(1, -24, 0, 12);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle Lower-Back Vertical Spine Groove
  ctx.strokeStyle = isGreenAlien
    ? 'rgba(42, 78, 26, 0.34)'
    : isBrownSkin
    ? 'rgba(58, 28, 16, 0.25)'
    : tension > 78
    ? 'rgba(156, 56, 72, 0.24)'
    : 'rgba(142, 86, 66, 0.2)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(buttCX, buttCY - 74);
  ctx.lineTo(buttCX, buttCY - 46);
  ctx.stroke();

  // Bubba Joe: Plush Striped Athletic Sweatband Wrapped Tightly Around His Ass
  if (isBrownSkin) {
    const sbLeftHip = buttCX - 78 - leftSlapBounce * 0.65;
    const sbRightHip = buttCX + 78 + rightSlapBounce * 0.65;
    const sbTopY = buttCY - 49;
    const sbBotY = buttCY - 25;

    ctx.save();

    // Soft elastic squeeze shadow directly above & below the sweatband edges
    ctx.strokeStyle = 'rgba(46, 20, 10, 0.42)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sbLeftHip - 4, sbTopY + 1);
    ctx.quadraticCurveTo(buttCX, sbTopY - 8, sbRightHip + 4, sbTopY + 1);
    ctx.moveTo(sbLeftHip - 6, sbBotY + 3);
    ctx.quadraticCurveTo(buttCX, sbBotY - 6, sbRightHip + 6, sbBotY + 3);
    ctx.stroke();

    const traceSweatband = () => {
      ctx.beginPath();
      ctx.moveTo(sbLeftHip - 2, sbTopY);
      ctx.quadraticCurveTo(buttCX, sbTopY - 9, sbRightHip + 2, sbTopY);
      ctx.bezierCurveTo(sbRightHip + 9, sbTopY + 7, sbRightHip + 11, sbBotY - 5, sbRightHip + 6, sbBotY);
      ctx.quadraticCurveTo(buttCX, sbBotY - 8, sbLeftHip - 6, sbBotY);
      ctx.bezierCurveTo(sbLeftHip - 11, sbBotY - 5, sbLeftHip - 9, sbTopY + 7, sbLeftHip - 2, sbTopY);
      ctx.closePath();
    };

    ctx.save();
    traceSweatband();
    ctx.clip();

    // Plush cream terrycloth base with 3D cylindrical cheek shading
    const terryGrad = ctx.createLinearGradient(sbLeftHip - 10, sbTopY, sbRightHip + 10, sbTopY);
    terryGrad.addColorStop(0, '#cfc2aa');
    terryGrad.addColorStop(0.22, '#fbf7ee');
    terryGrad.addColorStop(0.5, '#e8dcc7');
    terryGrad.addColorStop(0.78, '#fbf7ee');
    terryGrad.addColorStop(1, '#cfc2aa');
    ctx.fillStyle = terryGrad;
    ctx.fillRect(sbLeftHip - 16, sbTopY - 14, sbRightHip - sbLeftHip + 32, sbBotY - sbTopY + 26);

    // Classic crimson + butter-gold + crimson athletic band stripes following cheek curvature
    const drawBandStripe = (yOffset: number, height: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(sbLeftHip - 14, sbTopY + yOffset);
      ctx.quadraticCurveTo(buttCX, sbTopY + yOffset - 9, sbRightHip + 14, sbTopY + yOffset);
      ctx.lineTo(sbRightHip + 14, sbTopY + yOffset + height);
      ctx.quadraticCurveTo(buttCX, sbTopY + yOffset + height - 9, sbLeftHip - 14, sbTopY + yOffset + height);
      ctx.closePath();
      ctx.fill();
    };
    drawBandStripe(5.5, 4.2, '#d9483b');
    drawBandStripe(10.5, 3.8, '#f5c242');
    drawBandStripe(15.0, 4.2, '#d9483b');

    // Subtle vertical knitted terrycloth rib texture
    ctx.strokeStyle = 'rgba(84, 62, 46, 0.16)';
    ctx.lineWidth = 1.1;
    for (let rx = sbLeftHip - 6; rx <= sbRightHip + 6; rx += 5.5) {
      ctx.beginPath();
      ctx.moveTo(rx, sbTopY - 8);
      ctx.lineTo(rx, sbBotY + 4);
      ctx.stroke();
    }

    // Center cleft contour shadow across the stretched fabric
    ctx.strokeStyle = 'rgba(58, 34, 20, 0.34)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(buttCX, sbTopY - 8);
    ctx.lineTo(buttCX, sbBotY - 2);
    ctx.stroke();

    ctx.restore();

    // Crisp outer sweatband border
    ctx.strokeStyle = '#3b2419';
    ctx.lineWidth = 2.1;
    ctx.lineJoin = 'round';
    traceSweatband();
    ctx.stroke();

    // Sweat droplets glistening just below the band
    [
      [buttCX - 54, sbBotY + 7],
      [buttCX + 48, sbBotY + 9]
    ].forEach(([dx, dy]) => {
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 4);
      ctx.quadraticCurveTo(dx + 3.2, dy + 1, dx, dy + 4);
      ctx.quadraticCurveTo(dx - 3.2, dy + 1, dx, dy - 4);
      ctx.fill();
      ctx.stroke();
    });

    ctx.restore();
  }

  // Guy Manson: Short-sleeved white T-shirt ("only wears a t-shirt") with grey alien arms peeking out above his bare green cratered bum
  if (isGreenAlien) {
    const hemShift = cheekSpreadShift * 0.32;
    const hemLeftX = buttCX - 57 - hemShift;
    const hemRightX = buttCX + 57 + hemShift;
    const hemTopY = buttCY - 90;
    const hemBotY = buttCY - 54;

    ctx.save();
    // Grey alien shoulders/arms peeking out from short T-shirt sleeves
    ([-1, 1] as const).forEach((aSide) => {
      const armX = buttCX + aSide * 80;
      ctx.fillStyle = '#9ca3af';
      ctx.strokeStyle = '#332924';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(armX, hemTopY + 14, 11, 7, aSide * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Cast cloth shadow onto upper green alien waist
    ctx.fillStyle = 'rgba(34, 68, 20, 0.28)';
    ctx.beginPath();
    ctx.moveTo(hemLeftX - 2, hemBotY + 3);
    ctx.quadraticCurveTo(buttCX, hemBotY + 12, hemRightX + 2, hemBotY + 3);
    ctx.lineTo(hemRightX, hemBotY - 2);
    ctx.quadraticCurveTo(buttCX, hemBotY + 7, hemLeftX, hemBotY - 2);
    ctx.closePath();
    ctx.fill();

    // T-shirt cotton torso + flared short sleeves
    const teeGrad = ctx.createLinearGradient(hemLeftX - 24, hemTopY, hemRightX + 24, hemTopY);
    teeGrad.addColorStop(0, '#d8d5ca');
    teeGrad.addColorStop(0.22, '#faf7ee');
    teeGrad.addColorStop(0.78, '#f6f2e6');
    teeGrad.addColorStop(1, '#d3cfc3');
    ctx.fillStyle = teeGrad;
    ctx.strokeStyle = '#332924';
    ctx.lineWidth = 2.1;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(hemLeftX - 4, hemTopY);
    ctx.quadraticCurveTo(buttCX, hemTopY + 5, hemRightX + 4, hemTopY);
    // Right short sleeve flare
    ctx.lineTo(hemRightX + 22, hemTopY + 14);
    ctx.lineTo(hemRightX + 12, hemTopY + 26);
    ctx.lineTo(hemRightX + 2, hemTopY + 20);
    ctx.quadraticCurveTo(hemRightX + 3, (hemTopY + hemBotY) / 2 + 4, hemRightX, hemBotY);
    ctx.quadraticCurveTo(buttCX, hemBotY + 9, hemLeftX, hemBotY);
    ctx.quadraticCurveTo(hemLeftX - 3, (hemTopY + hemBotY) / 2 + 4, hemLeftX - 2, hemTopY + 20);
    // Left short sleeve flare
    ctx.lineTo(hemLeftX - 12, hemTopY + 26);
    ctx.lineTo(hemLeftX - 22, hemTopY + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rolled hem stitch line + sleeve cuffs
    ctx.strokeStyle = 'rgba(90, 82, 72, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(hemLeftX + 3, hemBotY - 5);
    ctx.quadraticCurveTo(buttCX, hemBotY + 4, hemRightX - 3, hemBotY - 5);
    ctx.stroke();
    ctx.setLineDash([]);

    // Crude Sharpie text on back of his t-shirt
    ctx.fillStyle = '#3c342e';
    ctx.font = '800 8px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TOTALLY HUMAN', buttCX, hemTopY + 19);
    ctx.restore();
  }

  // Pride Month Percy: Cheek-Wrapping Rainbow Briefs (Parted at Center for Clear Gameplay) + Swaying Detailed Condom
  if (hasRainbowUndies) {
    const bandShift = cheekSpreadShift * 0.35;
    const leftWaistX = buttCX - 55 - bandShift;
    const rightWaistX = buttCX + 55 + bandShift;
    const leftOuterX = buttCX - 87 - cheekSpreadShift * 0.88 - leftSlapBounce * 0.85;
    const rightOuterX = buttCX + 87 + cheekSpreadShift * 0.88 + rightSlapBounce * 0.85;
    const centerWindowX = cleftGap + 18;
    const rainbowStripes = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#818cf8', '#d946ef'];
    const bandTopY = buttCY - 83;
    const briefsBotY = buttCY + 8;

    const tracePartedBriefsPath = () => {
      ctx.beginPath();
      // Top waistband
      ctx.moveTo(leftWaistX, bandTopY);
      ctx.quadraticCurveTo(buttCX, bandTopY + 7, rightWaistX, bandTopY);
      // Right outer hip & cheek wrap
      ctx.bezierCurveTo(
        rightWaistX + 18,
        bandTopY + 22,
        rightOuterX + 5,
        buttCY - 32,
        rightOuterX - 4,
        buttCY - 6
      );
      // Right cheek lower leg-opening sweep up toward center arch
      ctx.bezierCurveTo(
        rightOuterX - 18,
        briefsBotY + 3,
        buttCX + centerWindowX + 22,
        briefsBotY - 1,
        buttCX + centerWindowX,
        buttCY - 22
      );
      // Smooth parted U-arch cleanly clearing the emergence center
      ctx.quadraticCurveTo(buttCX, buttCY - 40, buttCX - centerWindowX, buttCY - 22);
      // Left cheek lower leg-opening sweep out to left hip
      ctx.bezierCurveTo(
        buttCX - centerWindowX - 22,
        briefsBotY - 1,
        leftOuterX + 18,
        briefsBotY + 3,
        leftOuterX + 4,
        buttCY - 6
      );
      // Left outer cheek & hip back up to waist
      ctx.bezierCurveTo(
        leftOuterX - 5,
        buttCY - 32,
        leftWaistX - 18,
        bandTopY + 22,
        leftWaistX,
        bandTopY
      );
      ctx.closePath();
    };

    ctx.save();

    // Subtle skin compression shadow beneath the leg openings
    ctx.strokeStyle = 'rgba(138, 76, 58, 0.32)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftOuterX + 5, buttCY - 3);
    ctx.bezierCurveTo(
      leftOuterX + 20,
      briefsBotY + 5,
      buttCX - centerWindowX - 20,
      briefsBotY + 1,
      buttCX - centerWindowX,
      buttCY - 20
    );
    ctx.moveTo(rightOuterX - 5, buttCY - 3);
    ctx.bezierCurveTo(
      rightOuterX - 20,
      briefsBotY + 5,
      buttCX + centerWindowX + 20,
      briefsBotY + 1,
      buttCX + centerWindowX,
      buttCY - 20
    );
    ctx.stroke();

    // Clip to cheek-hugging briefs and paint curved 7-band rainbow stripes + elastic waistband
    ctx.save();
    tracePartedBriefsPath();
    ctx.clip();

    const stripeSpan = (briefsBotY - bandTopY + 16) / rainbowStripes.length;
    rainbowStripes.forEach((col, i) => {
      const y0 = bandTopY + i * stripeSpan;
      const y1 = y0 + stripeSpan + 1.5;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(leftOuterX - 14, y0);
      ctx.quadraticCurveTo(buttCX, y0 + 10, rightOuterX + 14, y0);
      ctx.lineTo(rightOuterX + 14, y1);
      ctx.quadraticCurveTo(buttCX, y1 + 10, leftOuterX - 14, y1);
      ctx.closePath();
      ctx.fill();
    });

    // Dark athletic waistband across top rim
    ctx.fillStyle = 'rgba(43, 33, 28, 0.88)';
    ctx.beginPath();
    ctx.moveTo(leftWaistX - 8, bandTopY - 2);
    ctx.quadraticCurveTo(buttCX, bandTopY + 5, rightWaistX + 8, bandTopY - 2);
    ctx.lineTo(rightWaistX + 12, bandTopY + 12);
    ctx.quadraticCurveTo(buttCX, bandTopY + 19, leftWaistX - 12, bandTopY + 12);
    ctx.closePath();
    ctx.fill();

    // Soft 3D cylindrical cheek shading across the fabric
    const fabricShade = ctx.createLinearGradient(leftOuterX, buttCY - 40, rightOuterX, buttCY - 40);
    fabricShade.addColorStop(0, 'rgba(48, 22, 30, 0.28)');
    fabricShade.addColorStop(0.2, 'rgba(255, 255, 255, 0.14)');
    fabricShade.addColorStop(0.5, 'rgba(48, 22, 30, 0.12)');
    fabricShade.addColorStop(0.8, 'rgba(255, 255, 255, 0.14)');
    fabricShade.addColorStop(1, 'rgba(48, 22, 30, 0.28)');
    ctx.fillStyle = fabricShade;
    ctx.fillRect(leftOuterX - 16, bandTopY - 6, rightOuterX - leftOuterX + 32, briefsBotY - bandTopY + 26);

    ctx.restore();

    // Crisp outer garment contour + stitched waistband trim
    ctx.strokeStyle = '#3b231d';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    tracePartedBriefsPath();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = 1.15;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(leftWaistX + 1, bandTopY + 5);
    ctx.quadraticCurveTo(buttCX, bandTopY + 12, rightWaistX - 1, bandTopY + 5);
    ctx.stroke();
    ctx.setLineDash([]);

    // Prominent dangling condom tucked into the right waistband over the rainbow briefs
    const swayAngle = -0.11 + Math.sin(perfNow * 0.0045) * 0.065 + rightSlapBounce * 0.035;
    ctx.translate(rightWaistX + 4, bandTopY + 10);
    ctx.rotate(swayAngle);

    // Tucked gold-foil wrapper corner peeking above waistband
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#5a463a';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-6.5, -10.5);
    ctx.lineTo(5.5, -12);
    ctx.lineTo(7, -1.5);
    ctx.lineTo(-5.5, -0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thick rolled latex cuff tucked at waistband
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#452923';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 2, 8.8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Translucent wavy pastel latex sheath
    ctx.fillStyle = 'rgba(255, 250, 236, 0.86)';
    ctx.beginPath();
    ctx.moveTo(-6.4, 3.2);
    ctx.bezierCurveTo(-7.6, 17, -6.4, 31, -6.9, 44);
    ctx.bezierCurveTo(-7.2, 53, -4.8, 59.5, -2.5, 62.5);
    ctx.bezierCurveTo(-2.2, 66, -1.1, 67.6, 0, 67.8);
    ctx.bezierCurveTo(1.1, 67.6, 2.2, 66, 2.5, 62.5);
    ctx.bezierCurveTo(4.8, 59.5, 7.2, 53, 6.9, 44);
    ctx.bezierCurveTo(6.4, 31, 7.6, 17, 6.4, 3.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle latex rib rings
    ctx.strokeStyle = 'rgba(120, 92, 74, 0.34)';
    ctx.lineWidth = 1.1;
    [18, 34, 49].forEach((ry) => {
      ctx.beginPath();
      ctx.moveTo(-5.5, ry);
      ctx.quadraticCurveTo(0, ry + 2.5, 5.5, ry);
      ctx.stroke();
    });

    // Distinct bulbous reservoir tip
    ctx.fillStyle = '#fffdf5';
    ctx.strokeStyle = '#452923';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 64.6, 2.4, 3.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bright specular gloss streak
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2.9, 9);
    ctx.bezierCurveTo(-3.2, 24, -2.6, 40, -2.9, 54);
    ctx.stroke();
    ctx.restore();
  }

  // Norman the Nomad: Subtle drifting yeasty stink wisps near outer hips
  if (hasWartsAndStain) {
    const wispPhase = perfNow * 0.0022;
    ctx.save();
    ctx.strokeStyle = 'rgba(154, 163, 72, 0.44)';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    [-1, 1].forEach((side, idx) => {
      const baseX = buttCX + side * (94 + cheekSpreadShift * 0.85);
      const baseY = buttCY - 12 - idx * 8;
      const swayA = Math.sin(wispPhase + idx * 2.1) * 5;
      const swayB = Math.cos(wispPhase * 1.3 + idx) * 6;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.bezierCurveTo(
        baseX + side * (6 + swayA),
        baseY - 16,
        baseX + side * (-4 + swayB),
        baseY - 30,
        baseX + side * (5 + swayA * 0.6),
        baseY - 46
      );
      ctx.stroke();
    });
    ctx.restore();
  }

  // 5. Pulsing Effort Vein Marks
  if (tension > 52 && !isSevered) {
    const pulseScale = 0.8 + ((tension - 52) / 48) * 0.35 + Math.sin(now * (0.015 + tension * 0.0002)) * 0.22;
    const drawStrainVein = (vx: number, vy: number) => {
      ctx.save();
      ctx.translate(vx, vy);
      ctx.scale(pulseScale, pulseScale);
      ctx.strokeStyle = tension > 80 ? '#9f2a3e' : '#c44b57';
      ctx.lineWidth = tension > 80 ? 2.4 : 1.9;
      ctx.lineCap = 'round';
      for (let q = 0; q < 4; q++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(2, 2);
        ctx.quadraticCurveTo(4, 5, 7, 3);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawStrainVein(buttCX - 56 - cheekSpreadShift * 0.5, buttCY - 46);
    if (tension > 66) {
      drawStrainVein(buttCX + 56 + cheekSpreadShift * 0.5, buttCY - 46);
    }
    if (tension > 84) {
      ctx.save();
      ctx.font = '900 11px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(159, 42, 62, ${0.7 + Math.sin(now * 0.02) * 0.3})`;
      ctx.fillText('RELEASE OR [F] VENT!', buttCX, buttCY - 88);
      ctx.restore();
    }
  }

  // 6. Central Entrance Area in Mild Gap (Soft Peach-to-Muted-Rose Subsurface Rim, Emergence Stretch & Afterglow Recovery)
  const peteApertureExtra = playerSkinId === 'big_pete' ? 4 : 0;
  const isEmerging = !isSevered && lengthCm > 0.15;
  const emergeRatio = isEmerging ? Math.min(1, lengthCm / 12) : 0;
  const afterglowElapsedSec =
    isSevered && severedAt > 0 ? Math.max(0, (perfNow - severedAt) / 1000) : 2;
  const afterglowRecovery = isSevered ? Math.max(0, 1 - afterglowElapsedSec / 1.4) : 0;

  const ringWidth =
    (isSevered
      ? 21 + afterglowRecovery * 9
      : (isPushing ? 33 : 26) + emergeRatio * 6 + totalSpread * 0.35) + peteApertureExtra;
  const ringHeight =
    (isSevered
      ? 8.5 + afterglowRecovery * 5.5
      : (isPushing ? 15.5 : 11.5) + emergeRatio * 3.2) + (playerSkinId === 'big_pete' ? 1.5 : 0);

  // Warm subsurface scattering outer peach-rose (or chartreuse-olive for Guy Manson) halo
  const haloGrad = ctx.createRadialGradient(buttCX, buttCY, ringWidth * 0.4, buttCX, buttCY, ringWidth * 1.45);
  haloGrad.addColorStop(
    0,
    isGreenAlien
      ? 'rgba(138, 188, 92, 0.36)'
      : isBrownSkin
      ? 'rgba(189, 124, 109, 0.36)'
      : 'rgba(241, 179, 166, 0.44)'
  );
  haloGrad.addColorStop(1, isGreenAlien ? 'rgba(138, 188, 92, 0)' : 'rgba(241, 179, 166, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.ellipse(buttCX, buttCY, ringWidth * 1.45, ringHeight * 1.45, 0, 0, Math.PI * 2);
  ctx.fill();

  const rimGrad = ctx.createRadialGradient(buttCX, buttCY, 3, buttCX, buttCY, ringWidth);
  if (tension > 75) {
    rimGrad.addColorStop(0, isGreenAlien ? '#c2de78' : '#e39e98');
    rimGrad.addColorStop(0.55, isGreenAlien ? '#8ab04e' : '#c4716d');
    rimGrad.addColorStop(1, isGreenAlien ? '#55752a' : '#8c4443');
  } else {
    rimGrad.addColorStop(0, isGreenAlien ? '#9fd16b' : isBrownSkin ? '#b37a69' : '#eab6ab');
    rimGrad.addColorStop(0.55, isGreenAlien ? '#6ea145' : isBrownSkin ? '#8c554a' : '#c07a74');
    rimGrad.addColorStop(1, isGreenAlien ? '#456b26' : isBrownSkin ? '#5e342d' : '#854e48');
  }

  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.ellipse(buttCX, buttCY, ringWidth, ringHeight, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isGreenAlien
    ? 'rgba(32, 58, 16, 0.48)'
    : isBrownSkin
    ? 'rgba(64, 30, 24, 0.42)'
    : 'rgba(116, 66, 58, 0.36)';
  ctx.lineWidth = 1.25;
  const foldCount = 10;
  for (let f = 0; f < foldCount; f++) {
    const a = (f * Math.PI * 2) / foldCount;
    ctx.beginPath();
    ctx.moveTo(buttCX + Math.cos(a) * (ringWidth * 0.38), buttCY + Math.sin(a) * (ringHeight * 0.38));
    ctx.lineTo(buttCX + Math.cos(a) * (ringWidth * 0.92), buttCY + Math.sin(a) * (ringHeight * 0.92));
    ctx.stroke();
  }

  const innerRx = ringWidth * (isEmerging ? 0.66 : isSevered ? 0.36 + afterglowRecovery * 0.24 : 0.56);
  const innerRy = ringHeight * (isEmerging ? 0.62 : isSevered ? 0.34 + afterglowRecovery * 0.24 : 0.5);
  ctx.fillStyle = isGreenAlien ? '#243d14' : isBrownSkin ? '#42211b' : '#5e312c';
  ctx.beginPath();
  ctx.ellipse(buttCX, buttCY, innerRx, innerRy, 0, 0, Math.PI * 2);
  ctx.fill();

  // Translucent pastel moisture bead & drip trail around collar during mid/full pass or afterglow
  if (isEmerging || afterglowRecovery > 0.05) {
    const juiceRgba =
      mealDrinkId === 'chili_milk'
        ? 'rgba(247, 178, 164, 0.55)'
        : mealDrinkId === 'matcha_soy'
        ? 'rgba(182, 224, 198, 0.55)'
        : 'rgba(247, 224, 174, 0.58)';
    ctx.fillStyle = juiceRgba;
    ctx.beginPath();
    ctx.ellipse(buttCX, buttCY + innerRy * 0.85, innerRx * 0.82, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    if (emergeRatio > 0.45 && !isSevered) {
      const dripY = buttCY + innerRy + ((now * 0.03) % 14);
      ctx.beginPath();
      ctx.arc(buttCX - innerRx * 0.48, dripY, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle moist specular catchlight near entrance rim (boosted during afterglow wetness)
  ctx.fillStyle = `rgba(255, 248, 242, ${isSevered ? 0.52 : 0.36})`;
  ctx.beginPath();
  ctx.ellipse(buttCX - ringWidth * 0.28, buttCY - ringHeight * 0.36, 5.2, 1.8, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Gentle soft steam wisps rising during full pass or afterglow
  if ((emergeRatio > 0.65 || (isSevered && afterglowElapsedSec < 3.5)) && !isFlushing) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 250, 242, ${isSevered ? 0.42 : 0.32})`;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let st = 0; st < 3; st++) {
      const sx = buttCX + (st - 1) * 14;
      const sy = buttCY - 12 - ((now * 0.025 + st * 11) % 20);
      ctx.beginPath();
      ctx.moveTo(sx, sy + 8);
      ctx.quadraticCurveTo(sx + (st % 2 === 0 ? 4 : -4), sy + 2, sx, sy - 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 7. Fart Shockwave Crescents when Farting
  if (isFarting) {
    const waveOffset = ((now % 240) / 240) * 20;
    ctx.strokeStyle = `rgba(132, 204, 22, ${1 - waveOffset / 22})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(buttCX, buttCY + 8 + waveOffset, 28 + waveOffset, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();
}

function drawInspectionCaliperOverlay(
  ctx: CanvasRenderingContext2D,
  nodes: VerletNode[],
  measuredCm: number,
  targetCm: number | undefined,
  isSnapped: boolean,
  isGoldenAscended: boolean
) {
  let minY = Infinity;
  let maxY = -Infinity;
  let maxX = -Infinity;

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.y - n.radius < minY) minY = n.y - n.radius;
    if (n.y + n.radius > maxY) maxY = n.y + n.radius;
    if (n.x + n.radius > maxX) maxX = n.x + n.radius;
  }

  if (!Number.isFinite(minY) || !Number.isFinite(maxY)) return;

  const railX = maxX + 26;
  const midY = (minY + maxY) * 0.5;
  const jawStart = maxX + 6;
  const accent = isGoldenAscended ? '#a87414' : isSnapped ? '#b4362a' : '#1d5c7a';

  ctx.save();

  // Horizontal jaw arms from specimen bounds to steel rail
  ctx.strokeStyle = '#faf3e6';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(jawStart, minY);
  ctx.lineTo(railX + 6, minY);
  ctx.moveTo(jawStart, maxY);
  ctx.lineTo(railX + 6, maxY);
  ctx.moveTo(railX, minY);
  ctx.lineTo(railX, maxY);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(jawStart, minY);
  ctx.lineTo(railX + 6, minY);
  ctx.moveTo(jawStart, maxY);
  ctx.lineTo(railX + 6, maxY);
  ctx.moveTo(railX, minY);
  ctx.lineTo(railX, maxY);
  ctx.stroke();

  // Caliper tick marks along vertical rail
  const span = Math.max(10, maxY - minY);
  const ticks = Math.max(4, Math.min(14, Math.floor(span / 12)));
  ctx.strokeStyle = '#5c4a40';
  ctx.lineWidth = 1.4;
  for (let t = 1; t < ticks; t++) {
    const ty = minY + (span * t) / ticks;
    const tickLen = t % 2 === 0 ? 7 : 4;
    ctx.beginPath();
    ctx.moveTo(railX, ty);
    ctx.lineTo(railX - tickLen, ty);
    ctx.stroke();
  }

  // Cream Readout Plaque anchored to the caliper midpoint
  const deltaText =
    targetCm !== undefined
      ? `DELTA ${measuredCm - targetCm >= 0 ? '+' : ''}${(measuredCm - targetCm).toFixed(2)} cm`
      : isSnapped
      ? 'FRACTURED SPECIMEN'
      : isGoldenAscended
      ? '24K TOP 10% GOLD'
      : 'JUDGE CALIPER';

  const boxX = railX + 10;
  const boxW = 114;
  const boxH = 38;
  const boxY = Math.max(18, midY - boxH / 2);

  ctx.fillStyle = 'rgba(250, 243, 230, 0.95)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.font = '800 9px JetBrains Mono, monospace';
  ctx.fillText(deltaText, boxX + 8, boxY + 13);

  ctx.fillStyle = '#2b211c';
  ctx.font = '900 14px JetBrains Mono, monospace';
  ctx.fillText(`${measuredCm.toFixed(1)} cm`, boxX + 8, boxY + 30);

  ctx.restore();
}

function drawFartPuffs(ctx: CanvasRenderingContext2D, puffs: FartParticle[], dtScale: number = 1) {
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i];
    p.x += p.vx * dtScale;
    p.y += p.vy * dtScale;
    p.radius += 0.8 * dtScale;
    p.alpha -= 0.035 * dtScale;

    if (p.alpha <= 0) {
      puffs.splice(i, 1);
    } else {
      ctx.fillStyle = `rgba(163, 230, 53, ${p.alpha * 0.7})`;
      ctx.strokeStyle = `rgba(101, 163, 13, ${p.alpha * 0.9})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawSplashDrops(ctx: CanvasRenderingContext2D, drops: SplashDrop[], dtScale: number = 1) {
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.x += d.vx * dtScale;
    d.y += d.vy * dtScale;
    d.vy += 0.36 * dtScale;
    d.alpha -= 0.02 * dtScale;

    if (d.alpha <= 0 || d.y > 600) {
      drops.splice(i, 1);
    } else {
      ctx.fillStyle = `rgba(186, 230, 253, ${d.alpha})`;
      ctx.strokeStyle = `rgba(14, 165, 233, ${d.alpha * 0.85})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawSweatDrops(
  ctx: CanvasRenderingContext2D,
  drops: Array<{ x: number; y: number; vx: number; vy: number; life: number }>,
  dtScale: number = 1
) {
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.x += d.vx * dtScale;
    d.y += d.vy * dtScale;
    d.vy += 0.22 * dtScale;
    d.life -= 0.04 * dtScale;
    if (d.life <= 0) {
      drops.splice(i, 1);
    } else {
      ctx.fillStyle = `rgba(56, 189, 248, ${d.life * 0.9})`;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, 3, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawScissorSnipFlash(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  cutY: number,
  isQuick: boolean
) {
  ctx.save();
  ctx.strokeStyle = isQuick ? '#f59e0b' : '#cbd5e1';
  ctx.lineWidth = isQuick ? 5.5 : 4;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(centerX - 50, cutY - 12);
  ctx.lineTo(centerX + 6, cutY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerX + 50, cutY - 12);
  ctx.lineTo(centerX - 6, cutY);
  ctx.stroke();

  ctx.strokeStyle = isQuick ? '#e11d48' : '#dc2626';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(centerX - 54, cutY - 14, 8, 0, Math.PI * 2);
  ctx.arc(centerX + 54, cutY - 14, 8, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(centerX, cutY, isQuick ? 12 : 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
