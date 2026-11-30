import React from 'react';
import { ComposedMealProfile, PlayerSkinId } from '../types/game';

export type EmergenceFrame = 'none' | 'tip' | 'mid' | 'full' | 'afterglow';

export const EMERGENCE_FRAME_META: Array<{
  id: Exclude<EmergenceFrame, 'none'>;
  shortLabel: string;
  title: string;
  caption: string;
}> = [
  {
    id: 'tip',
    shortLabel: '1. Tip',
    title: 'Tip Crown',
    caption: 'Tip just visible · soft stretch & wet sheen'
  },
  {
    id: 'mid',
    shortLabel: '2. Mid',
    title: 'Mid-Emergence',
    caption: 'Thick turd sliding out · organic rim stretch'
  },
  {
    id: 'full',
    shortLabel: '3. Full',
    title: 'Full Pass',
    caption: 'Mostly out · pastel drip trail & soft steam'
  },
  {
    id: 'afterglow',
    shortLabel: '4. Glow',
    title: 'Afterglow',
    caption: 'Slowly closing · residual wetness & steam'
  }
];

interface CharacterRearSpriteProps {
  skinId: PlayerSkinId;
  pose?: 'spread' | 'natural';
  viewMode?: 'rear' | 'closeup';
  emergenceFrame?: EmergenceFrame;
  mealProfile?: ComposedMealProfile;
  className?: string;
}

interface RearVariantPalette {
  variantLabel: string;
  highlight: string;
  mid: string;
  shadow: string;
  deepShadow: string;
  contour: string;
  crease: string;
  stretchLine: string;
  entranceSubsurface: string;
  entranceOuter: string;
  entranceMid: string;
  entranceDeep: string;
  handLight: string;
  handMid: string;
  handShadow: string;
}

const REAR_PALETTES: Record<PlayerSkinId, RearVariantPalette> = {
  big_pete: {
    variantLabel: 'Smooth · Firm',
    highlight: '#fff1e5',
    mid: '#f7c8ad',
    shadow: '#e2a384',
    deepShadow: '#c78366',
    contour: 'rgba(138, 88, 66, 0.54)',
    crease: 'rgba(146, 88, 68, 0.42)',
    stretchLine: 'rgba(176, 114, 92, 0.34)',
    entranceSubsurface: '#f3b7aa',
    entranceOuter: '#e39f95',
    entranceMid: '#c17873',
    entranceDeep: '#7c4340',
    handLight: '#fff3e9',
    handMid: '#f6c8ad',
    handShadow: '#dba082'
  },
  ol_nancy: {
    variantLabel: 'Wrinkled · Elderly',
    highlight: '#fdf5ec',
    mid: '#f1d4be',
    shadow: '#d8ab90',
    deepShadow: '#bb8c72',
    contour: 'rgba(134, 92, 74, 0.5)',
    crease: 'rgba(138, 92, 72, 0.4)',
    stretchLine: 'rgba(164, 112, 90, 0.35)',
    entranceSubsurface: '#edc0b4',
    entranceOuter: '#dca298',
    entranceMid: '#b5746e',
    entranceDeep: '#73413e',
    handLight: '#fcf4eb',
    handMid: '#efd2bc',
    handShadow: '#d3a58c'
  },
  tina_mae: {
    variantLabel: 'Flabby · Full Volume',
    highlight: '#ffefe3',
    mid: '#f6c6aa',
    shadow: '#df9c7f',
    deepShadow: '#c17b60',
    contour: 'rgba(136, 86, 68, 0.52)',
    crease: 'rgba(142, 84, 66, 0.44)',
    stretchLine: 'rgba(174, 112, 92, 0.34)',
    entranceSubsurface: '#f1b3a6',
    entranceOuter: '#e09d93',
    entranceMid: '#bb746e',
    entranceDeep: '#78403d',
    handLight: '#fff2e8',
    handMid: '#f5c5a9',
    handShadow: '#d99a7d'
  },
  bubba_joe: {
    variantLabel: 'Wrinkled · Cocoa-Peach',
    highlight: '#d69d7b',
    mid: '#b07452',
    shadow: '#854e32',
    deepShadow: '#61341e',
    contour: 'rgba(66, 34, 20, 0.6)',
    crease: 'rgba(58, 28, 16, 0.5)',
    stretchLine: 'rgba(92, 50, 32, 0.38)',
    entranceSubsurface: '#bd7c6d',
    entranceOuter: '#a26356',
    entranceMid: '#7d4640',
    entranceDeep: '#4a2320',
    handLight: '#d39a78',
    handMid: '#ac704e',
    handShadow: '#7f4a2f'
  }
};

export function getRearVariantLabel(skinId: PlayerSkinId): string {
  return (REAR_PALETTES[skinId] || REAR_PALETTES.big_pete).variantLabel;
}

interface EmbeddedChunkDef {
  cx: number;
  cy: number;
  kind: 'corn' | 'chili' | 'mac' | 'oat' | 'flax';
  rot: number;
  scale?: number;
}

function renderEmbeddedIngredient(chunk: EmbeddedChunkDef, key: string) {
  const s = chunk.scale ?? 1;
  return (
    <g
      key={key}
      transform={`translate(${chunk.cx}, ${chunk.cy}) rotate(${chunk.rot}) scale(${s})`}
    >
      {chunk.kind === 'corn' && (
        <g>
          <ellipse cx="0.6" cy="0.9" rx="3.3" ry="2.5" fill="rgba(82, 42, 16, 0.34)" />
          <ellipse
            cx="0"
            cy="0"
            rx="3.1"
            ry="2.35"
            fill="#f7d348"
            stroke="#c58b18"
            strokeWidth="0.7"
          />
          <ellipse cx="-0.9" cy="-0.7" rx="1.2" ry="0.65" fill="#fff9cc" opacity="0.88" />
        </g>
      )}

      {chunk.kind === 'chili' && (
        <g>
          <path
            d="M -3.4 -0.6 Q 0 -3.2 3.8 -0.4 Q 1.6 2.8 -2.8 1.5 Z"
            fill="#da463c"
            stroke="#8f241e"
            strokeWidth="0.65"
          />
          <ellipse cx="0.2" cy="-0.8" rx="1.3" ry="0.45" fill="#ffa89c" opacity="0.75" />
          <circle cx="1.6" cy="0.3" r="0.6" fill="#fde68a" />
        </g>
      )}

      {chunk.kind === 'mac' && (
        <g>
          <path
            d="M -3.5 1.4 C -3.8 -2.8, 3.8 -2.8, 3.5 1.4"
            fill="none"
            stroke="#f5ba3b"
            strokeWidth="2.9"
            strokeLinecap="round"
          />
          <path
            d="M -3.2 1.2 C -3.5 -2.4, 3.5 -2.4, 3.2 1.2"
            fill="none"
            stroke="#ffe88d"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
        </g>
      )}

      {chunk.kind === 'oat' && (
        <g>
          <ellipse
            cx="0"
            cy="0"
            rx="3.4"
            ry="1.5"
            fill="#e5cda3"
            stroke="#9f8152"
            strokeWidth="0.6"
          />
          <line x1="-2.2" y1="0" x2="2.2" y2="0" stroke="#b89968" strokeWidth="0.55" />
        </g>
      )}

      {chunk.kind === 'flax' && (
        <ellipse
          cx="0"
          cy="0"
          rx="1.8"
          ry="1.05"
          fill="#5c4637"
          stroke="#2d2018"
          strokeWidth="0.45"
        />
      )}
    </g>
  );
}

function getActiveIngredientPool(mealProfile?: ComposedMealProfile): Array<'corn' | 'chili' | 'mac' | 'oat' | 'flax'> {
  const sideId = mealProfile?.side.id;
  if (sideId === 'chili_crisps') return ['chili', 'corn', 'chili', 'flax', 'chili', 'mac'];
  if (sideId === 'mac_cup') return ['mac', 'corn', 'mac', 'chili', 'mac', 'oat'];
  if (sideId === 'oat_seeds') return ['oat', 'flax', 'oat', 'corn', 'flax', 'oat'];
  return ['corn', 'corn', 'chili', 'mac', 'corn', 'oat'];
}

export const CharacterRearSprite: React.FC<CharacterRearSpriteProps> = ({
  skinId,
  pose = 'spread',
  viewMode = 'rear',
  emergenceFrame = 'none',
  mealProfile,
  className = 'w-44 h-36'
}) => {
  const p = REAR_PALETTES[skinId] || REAR_PALETTES.big_pete;
  const uid = `rear-${skinId}-${pose}-${viewMode}-${emergenceFrame}`;
  const isCloseUp = viewMode === 'closeup';
  const isSpread = pose === 'spread' || emergenceFrame === 'mid' || emergenceFrame === 'full';
  const isFlabby = skinId === 'tina_mae';
  const isWrinkled = skinId === 'ol_nancy' || skinId === 'bubba_joe';
  const isSmooth = skinId === 'big_pete';

  const shift = isSpread ? 9.5 : 1.8;
  const gapHalf =
    emergenceFrame === 'mid' || emergenceFrame === 'full'
      ? 12.2
      : isSpread
      ? 9.8
      : 2.6;
  const flabExtraW = isFlabby ? 6 : 0;
  const flabDrop = isFlabby ? 8 : isWrinkled ? 2 : 0;

  const turdColors = mealProfile?.specimenColors ?? ['#9a6136', '#7a4923', '#4b2912'];
  const pool = getActiveIngredientPool(mealProfile);

  // Soft pastel liquid juice tint tailored to drink/side
  const juiceLight =
    mealProfile?.drink.id === 'chili_milk' || mealProfile?.side.id === 'chili_crisps'
      ? 'rgba(247, 178, 164, 0.68)'
      : mealProfile?.drink.id === 'matcha_soy'
      ? 'rgba(182, 224, 198, 0.72)'
      : 'rgba(247, 224, 174, 0.74)';
  const juiceMid =
    mealProfile?.drink.id === 'chili_milk' || mealProfile?.side.id === 'chili_crisps'
      ? 'rgba(229, 134, 120, 0.62)'
      : mealProfile?.drink.id === 'matcha_soy'
      ? 'rgba(136, 194, 160, 0.62)'
      : 'rgba(227, 189, 132, 0.62)';

  const sceneTransform = isCloseUp ? 'translate(-121, -104) scale(2.1)' : undefined;

  // Rim dimensions per emergence stage
  const rimRx =
    emergenceFrame === 'tip'
      ? 16.5
      : emergenceFrame === 'mid'
      ? 19.5
      : emergenceFrame === 'full'
      ? 18.5
      : emergenceFrame === 'afterglow'
      ? 14
      : isSpread
      ? 15.5
      : 8.8;
  const rimRy =
    emergenceFrame === 'tip'
      ? 12.5
      : emergenceFrame === 'mid'
      ? 15.2
      : emergenceFrame === 'full'
      ? 14.5
      : emergenceFrame === 'afterglow'
      ? 9.8
      : isSpread
      ? 11.5
      : 7;

  const apertureRx =
    emergenceFrame === 'tip'
      ? 10.5
      : emergenceFrame === 'mid'
      ? 14.2
      : emergenceFrame === 'full'
      ? 13.4
      : emergenceFrame === 'afterglow'
      ? 5.8
      : isSpread
      ? 7.2
      : 3.4;
  const apertureRy =
    emergenceFrame === 'tip'
      ? 8.2
      : emergenceFrame === 'mid'
      ? 11.4
      : emergenceFrame === 'full'
      ? 10.8
      : emergenceFrame === 'afterglow'
      ? 3.8
      : isSpread
      ? 4.8
      : 2.3;

  // Emerging turd geometry
  const renderEmergingTurd = () => {
    if (emergenceFrame === 'none' || emergenceFrame === 'afterglow') return null;

    if (emergenceFrame === 'tip') {
      const tipChunks: EmbeddedChunkDef[] = [
        { cx: 106.5, cy: 96.5, kind: pool[0], rot: -18, scale: 0.72 },
        { cx: 113.8, cy: 98.2, kind: pool[1], rot: 22, scale: 0.68 }
      ];
      return (
        <g>
          {/* Soft translucent pastel juice ring at stretched collar */}
          <ellipse cx="110" cy="96.5" rx="11.5" ry="7.2" fill={juiceLight} opacity="0.65" />
          {/* Emerging rounded turd crown */}
          <path
            d="M 101.5 92.5 C 100.5 101.5, 105.5 107.2, 110 107.4 C 114.8 107.2, 119.5 101.5, 118.5 92.5 Z"
            fill={`url(#${uid}-turd-grad)`}
            stroke={turdColors[2]}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          {tipChunks.map((c, idx) => renderEmbeddedIngredient(c, `tip-${idx}`))}
          {/* Wet glossy catchlights */}
          <ellipse cx="107.2" cy="99.2" rx="2.4" ry="4.1" transform="rotate(-14 107.2 99.2)" fill="#fff8ec" opacity="0.46" />
          <ellipse cx="111.5" cy="103.5" rx="1.6" ry="1.1" fill="#ffffff" opacity="0.58" />
        </g>
      );
    }

    if (emergenceFrame === 'mid') {
      const midChunks: EmbeddedChunkDef[] = [
        { cx: 104.2, cy: 101.5, kind: pool[0], rot: -22, scale: 0.92 },
        { cx: 114.6, cy: 105.5, kind: pool[1], rot: 28, scale: 0.9 },
        { cx: 106.8, cy: 113.5, kind: pool[2], rot: -12, scale: 0.95 },
        { cx: 113.5, cy: 120.2, kind: pool[3], rot: 16, scale: 0.88 },
        { cx: 108.5, cy: 126.2, kind: pool[4], rot: -26, scale: 0.82 }
      ];
      return (
        <g>
          {/* Ambient occlusion shadow under extruded thickness */}
          <ellipse cx="110" cy="130" rx="15" ry="5.5" fill="rgba(59, 44, 34, 0.2)" />
          {/* Soft pastel moisture bead at rim */}
          <ellipse cx="110" cy="95.8" rx="15.2" ry="7.8" fill={juiceLight} opacity="0.62" />
          {/* Thick extruded turd shaft with soft organic lobes */}
          <path
            d="M 97.6 92.5
               C 96.4 101.5, 95.8 111, 97.4 120
               C 99.1 128.5, 104.2 134.8, 110.2 135
               C 116.4 134.8, 121.2 128.5, 122.6 119.5
               C 124.2 110.5, 123.5 101.5, 122.4 92.5 Z"
            fill={`url(#${uid}-turd-grad)`}
            stroke={turdColors[2]}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M 98.4 93.5 C 97.4 103, 97.4 114, 99.4 122 C 101.5 129, 106 133, 109.5 133.5"
            stroke="rgba(255, 208, 152, 0.34)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Soft organic constriction creases */}
          <path
            d="M 98.5 109.5 Q 108 112.5 121.5 108.8"
            stroke={turdColors[2]}
            strokeWidth="1.1"
            opacity="0.42"
            strokeLinecap="round"
          />
          <path
            d="M 99.8 122.5 Q 110 125.8 120.5 122"
            stroke={turdColors[2]}
            strokeWidth="1.05"
            opacity="0.38"
            strokeLinecap="round"
          />
          {midChunks.map((c, idx) => renderEmbeddedIngredient(c, `mid-${idx}`))}
          {/* Protruding side chunks */}
          {renderEmbeddedIngredient({ cx: 97.2, cy: 112.5, kind: pool[0], rot: -32, scale: 0.78 }, 'mid-rim-l')}
          {renderEmbeddedIngredient({ cx: 122.6, cy: 116.5, kind: pool[2], rot: 26, scale: 0.78 }, 'mid-rim-r')}
          {/* Wet glossy highlight ribbon */}
          <path
            d="M 103.5 96.5 Q 102.2 112 104.6 126"
            stroke="#fff7ea"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.36"
          />
          <ellipse cx="103.4" cy="103.5" rx="1.6" ry="3.4" fill="#ffffff" opacity="0.54" />
        </g>
      );
    }

    // emergenceFrame === 'full'
    const fullChunks: EmbeddedChunkDef[] = [
      { cx: 104.5, cy: 101, kind: pool[0], rot: -16, scale: 0.9 },
      { cx: 115.2, cy: 106.5, kind: pool[1], rot: 24, scale: 0.88 },
      { cx: 105.4, cy: 115.5, kind: pool[2], rot: -14, scale: 0.94 },
      { cx: 114.2, cy: 123.5, kind: pool[3], rot: 18, scale: 0.9 },
      { cx: 106.5, cy: 132.5, kind: pool[4], rot: -20, scale: 0.9 },
      { cx: 112.8, cy: 140.5, kind: pool[5], rot: 12, scale: 0.88 }
    ];
    return (
      <g>
        {/* Floor puddle shadow */}
        <ellipse cx="110" cy="155.5" rx="19" ry="5.2" fill={juiceMid} opacity="0.52" />
        <ellipse cx="110" cy="154.5" rx="12" ry="3.2" fill={juiceLight} opacity="0.68" />

        {/* Soft pastel dripping juice strand & falling droplets */}
        <path
          d="M 101.2 94.8 Q 98.8 106 99.6 116.5"
          stroke={juiceLight}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 118.4 95.2 Q 120.2 104 119.5 111.5"
          stroke={juiceLight}
          strokeWidth="2.0"
          strokeLinecap="round"
        />
        <path
          d="M 109.6 146.5 Q 108.5 151.5 109.8 154.5 Q 111.4 151.5 110.2 146.5 Z"
          fill={juiceLight}
          stroke={juiceMid}
          strokeWidth="0.6"
        />
        <circle cx="99.4" cy="123.5" r="1.8" fill={juiceLight} />
        <circle cx="119.6" cy="117.2" r="1.5" fill={juiceLight} />

        {/* Full emerging detailed turd with gentle S-sway */}
        <path
          d="M 98.4 92.2
             C 96.2 103.5, 95.8 114.5, 98.2 125.5
             C 100.4 136.5, 102.6 146.5, 109.8 148.2
             C 117.4 147.5, 120.8 137.5, 122.2 126.2
             C 123.6 114.5, 123.2 103.5, 121.6 92.2 Z"
          fill={`url(#${uid}-turd-grad)`}
          stroke={turdColors[2]}
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M 99.2 94.5 C 97.4 108, 97.6 124, 100.8 136 C 102.8 143, 106.5 146, 109.2 146.5"
          stroke="rgba(255, 208, 152, 0.34)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M 98.8 108.5 Q 110 111.8 121.4 107.8"
          stroke={turdColors[2]}
          strokeWidth="1.15"
          opacity="0.4"
          strokeLinecap="round"
        />
        <path
          d="M 99.6 125.5 Q 110.5 129.2 121.2 124.8"
          stroke={turdColors[2]}
          strokeWidth="1.1"
          opacity="0.38"
          strokeLinecap="round"
        />
        <path
          d="M 102.2 138.2 Q 110 141.2 118.2 137.8"
          stroke={turdColors[2]}
          strokeWidth="1.05"
          opacity="0.34"
          strokeLinecap="round"
        />

        {fullChunks.map((c, idx) => renderEmbeddedIngredient(c, `full-${idx}`))}
        {/* Protruding rim ingredients along outer contours */}
        {renderEmbeddedIngredient({ cx: 97.0, cy: 112.0, kind: pool[0], rot: -28, scale: 0.8 }, 'full-rim-l')}
        {renderEmbeddedIngredient({ cx: 122.6, cy: 120.5, kind: pool[1], rot: 22, scale: 0.8 }, 'full-rim-r')}
        {renderEmbeddedIngredient({ cx: 99.4, cy: 133.5, kind: pool[2], rot: -18, scale: 0.78 }, 'full-rim-bl')}

        {/* Wet gloss sheen + translucent juice highlights */}
        <path
          d="M 103.2 96 Q 101.6 118 105.4 140.5"
          stroke="#fff7ea"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.38"
        />
        <ellipse cx="103.8" cy="112" rx="1.6" ry="3.8" fill="#ffffff" opacity="0.52" />
        <ellipse cx="106.2" cy="136.5" rx="1.4" ry="2.8" fill="#ffffff" opacity="0.48" />
      </g>
    );
  };

  // Soft rising steam wisps for Full Pass & Afterglow
  const renderSteamWisps = (intensity: number) => {
    if (emergenceFrame !== 'full' && emergenceFrame !== 'afterglow') return null;
    return (
      <g
        stroke="#fffbf4"
        strokeWidth={isCloseUp ? '1.3' : '1.7'}
        strokeLinecap="round"
        fill="none"
        opacity={intensity}
      >
        <path d="M 96 86 Q 92 78 96 70 Q 100 63 96 56" />
        <path d="M 110 83 Q 114 74 109 65 Q 105 57 110 49" />
        <path d="M 124 87 Q 128 78 123 70 Q 120 63 124 56" />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 220 164"
      fill="none"
      className={className}
      aria-label={`${p.variantLabel} ${viewMode} ${emergenceFrame} sprite`}
    >
      <defs>
        {/* Soft Bathroom-Adjacent Ambient Lighting & Radial Cheek Volume */}
        <radialGradient id={`${uid}-cheek-l`} cx="44%" cy="36%" r="62%">
          <stop offset="0%" stopColor={p.highlight} />
          <stop offset="56%" stopColor={p.mid} />
          <stop offset="88%" stopColor={p.shadow} />
          <stop offset="100%" stopColor={p.deepShadow} />
        </radialGradient>

        <radialGradient id={`${uid}-cheek-r`} cx="56%" cy="36%" r="62%">
          <stop offset="0%" stopColor={p.highlight} />
          <stop offset="56%" stopColor={p.mid} />
          <stop offset="88%" stopColor={p.shadow} />
          <stop offset="100%" stopColor={p.deepShadow} />
        </radialGradient>

        <linearGradient id={`${uid}-waist`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.mid} />
          <stop offset="50%" stopColor={p.highlight} />
          <stop offset="100%" stopColor={p.mid} />
        </linearGradient>

        {/* Subsurface Scattering Soft Peach-to-Muted-Rose Entrance Gradient */}
        <radialGradient id={`${uid}-entrance`} cx="50%" cy="46%" r="60%">
          <stop offset="0%" stopColor={p.entranceDeep} />
          <stop offset="38%" stopColor={p.entranceMid} />
          <stop offset="72%" stopColor={p.entranceOuter} />
          <stop offset="92%" stopColor={p.entranceSubsurface} stopOpacity="0.88" />
          <stop offset="100%" stopColor={p.shadow} stopOpacity="0.2" />
        </radialGradient>

        {/* Macro Close-Up Warm Subsurface Halation */}
        <radialGradient id={`${uid}-subsurface-halo`} cx="50%" cy="48%" r="54%">
          <stop offset="0%" stopColor={p.entranceOuter} stopOpacity="0.55" />
          <stop offset="55%" stopColor={p.entranceSubsurface} stopOpacity="0.34" />
          <stop offset="100%" stopColor={p.mid} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`${uid}-turd-grad`} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0%" stopColor={turdColors[0]} />
          <stop offset="48%" stopColor={turdColors[1]} />
          <stop offset="100%" stopColor={turdColors[2]} />
        </linearGradient>

        <radialGradient id={`${uid}-ao`} cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="rgba(96, 58, 42, 0.24)" />
          <stop offset="65%" stopColor="rgba(96, 58, 42, 0.08)" />
          <stop offset="100%" stopColor="rgba(96, 58, 42, 0)" />
        </radialGradient>

        <linearGradient id={`${uid}-hand-l`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.handShadow} />
          <stop offset="48%" stopColor={p.handMid} />
          <stop offset="100%" stopColor={p.handLight} />
        </linearGradient>

        <linearGradient id={`${uid}-hand-r`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.handShadow} />
          <stop offset="48%" stopColor={p.handMid} />
          <stop offset="100%" stopColor={p.handLight} />
        </linearGradient>

        <filter id={`${uid}-soft-blur`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      <g transform={sceneTransform}>
        {/* Close-up soft cheek flesh cushion backdrop */}
        {isCloseUp && (
          <rect x="0" y="0" width="220" height="164" fill={p.mid} opacity="0.26" />
        )}

        {/* Subtle Soft Ambient Ground Shadow */}
        {!isCloseUp && (
          <ellipse cx="110" cy="144" rx={isFlabby ? 76 : 68} ry="11" fill={`url(#${uid}-ao)`} />
        )}

        {/* Lower Back / Waist Transition (No harsh seams) */}
        <path
          d={`M ${64 - shift * 0.3 - flabExtraW * 0.4} 24 Q ${60 - shift * 0.4} 46 ${50 - shift * 0.5 - flabExtraW * 0.5} 66 L ${170 + shift * 0.5 + flabExtraW * 0.5} 66 Q ${160 + shift * 0.4} 46 ${156 + shift * 0.3 + flabExtraW * 0.4} 24`}
          fill={`url(#${uid}-waist)`}
          stroke={p.contour}
          strokeWidth="1.9"
          strokeLinecap="round"
        />

        {/* Soft Upper Thighs */}
        <path
          d={`M ${58 - shift * 0.4 - flabExtraW * 0.3} 118 L ${63 - shift * 0.35} 148 Q 84 152 96 146 L ${101 - gapHalf * 0.2} 118 Z`}
          fill={p.shadow}
          stroke={p.contour}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d={`M ${162 + shift * 0.4 + flabExtraW * 0.3} 118 L ${157 + shift * 0.35} 148 Q 136 152 124 146 L ${119 + gapHalf * 0.2} 118 Z`}
          fill={p.shadow}
          stroke={p.contour}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Mild Gap Inner Shadow & Stylized Gaping Entrance Area */}
        <g>
          <ellipse
            cx="110"
            cy="94"
            rx={isSpread || isCloseUp ? 25 : 13}
            ry={isSpread || isCloseUp ? 26 : 18}
            fill={p.deepShadow}
            opacity="0.72"
          />
          {/* Subsurface scattering warm pastel halo */}
          <ellipse
            cx="110"
            cy="95"
            rx={rimRx + 6}
            ry={rimRy + 5}
            fill={`url(#${uid}-subsurface-halo)`}
          />
          {/* Soft peach-to-muted-rose cushioned rim */}
          <ellipse
            cx="110"
            cy="95"
            rx={rimRx}
            ry={rimRy}
            fill={`url(#${uid}-entrance)`}
          />

          {/* Soft organic radial pucker folds */}
          {(isSpread || isCloseUp) && (
            <g stroke={p.crease} strokeWidth={isCloseUp ? '0.95' : '1.1'} strokeLinecap="round" opacity={emergenceFrame === 'afterglow' ? '0.78' : '0.62'}>
              <path d="M 98 90 Q 102 92 105 93" />
              <path d="M 122 90 Q 118 92 115 93" />
              <path d="M 97 96 Q 101 96 105 95.5" />
              <path d="M 123 96 Q 119 96 115 95.5" />
              <path d="M 100 101 Q 103.5 99.5 106 98.5" />
              <path d="M 120 101 Q 116.5 99.5 114 98.5" />
              <path d="M 107 85.5 Q 108 88.5 108.5 90" />
              <path d="M 113 85.5 Q 112 88.5 111.5 90" />
              <path d="M 110 104.5 L 110 100.5" />
            </g>
          )}

          {/* Gently dilated organic opening */}
          <path
            d={`M ${110 - apertureRx} 95.5
                C ${110 - apertureRx} ${95.5 - apertureRy * 0.92}, ${110 + apertureRx} ${95.5 - apertureRy * 0.92}, ${110 + apertureRx} 95.5
                C ${110 + apertureRx * 0.94} ${95.5 + apertureRy * 0.98}, ${110 - apertureRx * 0.94} ${95.5 + apertureRy * 0.98}, ${110 - apertureRx} 95.5 Z`}
            fill={p.entranceDeep}
          />

          {/* Soft inner depth rim lip */}
          <ellipse
            cx="110"
            cy="95.5"
            rx={apertureRx * 1.04}
            ry={apertureRy * 1.04}
            stroke={p.entranceOuter}
            strokeWidth={isCloseUp ? '1.15' : '0.9'}
            opacity="0.72"
          />

          {/* Residual wetness & rim wet sheen highlights */}
          <ellipse
            cx="106.5"
            cy={95.5 - apertureRy * 0.78}
            rx={isCloseUp ? 4.2 : 3.2}
            ry="1.25"
            transform="rotate(-8 106.5 91)"
            fill="#fff9f4"
            opacity={emergenceFrame === 'afterglow' ? 0.74 : 0.52}
          />
          <ellipse
            cx="114.2"
            cy={95.5 + apertureRy * 0.74}
            rx="2.6"
            ry="1.05"
            transform="rotate(8 114.2 98)"
            fill="#fff8f2"
            opacity={emergenceFrame === 'afterglow' ? 0.65 : 0.42}
          />
          {emergenceFrame === 'afterglow' && (
            <>
              <ellipse cx="110" cy="99.5" rx="7.2" ry="3.2" fill={juiceLight} opacity="0.58" />
              <circle cx="107.8" cy="102.5" r="1.25" fill={juiceLight} opacity="0.78" />
            </>
          )}
        </g>

        {/* LEFT CHEEK */}
        <g>
          <path
            d={`M 110 56
                Q ${86 - shift * 0.2} 44 ${56 - shift * 0.4 - flabExtraW * 0.4} 58
                C ${32 - shift - flabExtraW} 72, ${32 - shift - flabExtraW} 112, ${52 - shift * 0.8 - flabExtraW * 0.6} ${128 + flabDrop}
                C ${70 - shift * 0.5} ${138 + flabDrop * 1.1}, ${94 - gapHalf * 0.7} ${134 + flabDrop * 0.55}, ${110 - gapHalf} ${116 + flabDrop * 0.2}
                C ${110 - gapHalf * 1.05} 98, ${110 - gapHalf * 0.9} 74, 110 56 Z`}
            fill={`url(#${uid}-cheek-l)`}
            stroke={p.contour}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />

          <path
            d={`M ${55 - shift * 0.7 - flabExtraW * 0.5} ${124 + flabDrop * 0.85} Q ${78 - shift * 0.4} ${134 + flabDrop}, ${106 - gapHalf} ${118 + flabDrop * 0.25}`}
            stroke={p.deepShadow}
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.34"
            filter={`url(#${uid}-soft-blur)`}
          />

          <ellipse
            cx={73 - shift * 0.6}
            cy="78"
            rx={isFlabby ? 16 : 14}
            ry={isFlabby ? 9.5 : 8}
            transform={`rotate(-14 ${73 - shift * 0.6} 78)`}
            fill="#fffaf4"
            opacity={skinId === 'bubba_joe' ? 0.22 : 0.46}
          />
          <path
            d={`M ${58 - shift * 0.7} 74 Q ${72 - shift * 0.5} 67 ${88 - shift * 0.4} 73`}
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity={skinId === 'bubba_joe' ? 0.24 : 0.55}
          />
        </g>

        {/* RIGHT CHEEK */}
        <g>
          <path
            d={`M 110 56
                Q ${134 + shift * 0.2} 44 ${164 + shift * 0.4 + flabExtraW * 0.4} 58
                C ${188 + shift + flabExtraW} 72, ${188 + shift + flabExtraW} 112, ${168 + shift * 0.8 + flabExtraW * 0.6} ${128 + flabDrop}
                C ${150 + shift * 0.5} ${138 + flabDrop * 1.1}, ${126 + gapHalf * 0.7} ${134 + flabDrop * 0.55}, ${110 + gapHalf} ${116 + flabDrop * 0.2}
                C ${110 + gapHalf * 1.05} 98, ${110 + gapHalf * 0.9} 74, 110 56 Z`}
            fill={`url(#${uid}-cheek-r)`}
            stroke={p.contour}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />

          <path
            d={`M ${165 + shift * 0.7 + flabExtraW * 0.5} ${124 + flabDrop * 0.85} Q ${142 + shift * 0.4} ${134 + flabDrop}, ${114 + gapHalf} ${118 + flabDrop * 0.25}`}
            stroke={p.deepShadow}
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.34"
            filter={`url(#${uid}-soft-blur)`}
          />

          <ellipse
            cx={147 + shift * 0.6}
            cy="78"
            rx={isFlabby ? 16 : 14}
            ry={isFlabby ? 9.5 : 8}
            transform={`rotate(14 ${147 + shift * 0.6} 78)`}
            fill="#fffaf4"
            opacity={skinId === 'bubba_joe' ? 0.22 : 0.46}
          />
          <path
            d={`M ${162 + shift * 0.7} 74 Q ${148 + shift * 0.5} 67 ${132 + shift * 0.4} 73`}
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity={skinId === 'bubba_joe' ? 0.24 : 0.55}
          />
        </g>

        {/* Soft Upper Inner Crease & Spine Dimples */}
        <path
          d="M 110 38 L 110 58"
          stroke={p.crease}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.5"
        />
        <path
          d={`M 110 56 Q ${107 - gapHalf * 0.25} 68 ${110 - gapHalf} 82`}
          stroke={p.crease}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d={`M 110 56 Q ${113 + gapHalf * 0.25} 68 ${110 + gapHalf} 82`}
          stroke={p.crease}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M 92 48 Q 95 51 98 48 M 122 48 Q 125 51 128 48"
          stroke={p.crease}
          strokeWidth="1.35"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Gentle Stretch Lines Revealed Near Inner Crease When Spread */}
        {(isSpread || isCloseUp) && (
          <g stroke={p.stretchLine} strokeWidth="1.15" strokeLinecap="round">
            <path d={`M ${97 - gapHalf * 0.6} 85 Q ${89 - shift * 0.5} 87 ${82 - shift * 0.6} 85`} />
            <path d={`M ${95 - gapHalf * 0.6} 94 Q ${86 - shift * 0.5} 95 ${79 - shift * 0.6} 94`} />
            <path d={`M ${97 - gapHalf * 0.6} 103 Q ${89 - shift * 0.5} 104 ${83 - shift * 0.6} 105`} />
            <path d={`M ${123 + gapHalf * 0.6} 85 Q ${131 + shift * 0.5} 87 ${138 + shift * 0.6} 85`} />
            <path d={`M ${125 + gapHalf * 0.6} 94 Q ${134 + shift * 0.5} 95 ${141 + shift * 0.6} 94`} />
            <path d={`M ${123 + gapHalf * 0.6} 103 Q ${131 + shift * 0.5} 104 ${137 + shift * 0.6} 105`} />
          </g>
        )}

        {/* VARIANT 1: WRINKLED / ELDERLY */}
        {isWrinkled && (
          <g strokeLinecap="round">
            <g stroke={p.crease} strokeWidth="1.35" opacity="0.72">
              <path d={`M ${58 - shift * 0.6} 88 Q ${73 - shift * 0.5} 95 ${91 - gapHalf * 0.5} 89`} />
              <path d={`M ${54 - shift * 0.6} 103 Q ${73 - shift * 0.5} 112 ${94 - gapHalf * 0.5} 105`} />
              <path d={`M ${62 - shift * 0.5} 116 Q ${77 - shift * 0.4} 123 ${92 - gapHalf * 0.5} 118`} />
              <path d={`M ${162 + shift * 0.6} 88 Q ${147 + shift * 0.5} 95 ${129 + gapHalf * 0.5} 89`} />
              <path d={`M ${166 + shift * 0.6} 103 Q ${147 + shift * 0.5} 112 ${126 + gapHalf * 0.5} 105`} />
              <path d={`M ${158 + shift * 0.5} 116 Q ${143 + shift * 0.4} 123 ${128 + gapHalf * 0.5} 118`} />
            </g>
            <g stroke={p.highlight} strokeWidth="0.9" opacity="0.52">
              <path d={`M ${58 - shift * 0.6} 89.2 Q ${73 - shift * 0.5} 96.2 ${91 - gapHalf * 0.5} 90.2`} />
              <path d={`M ${54 - shift * 0.6} 104.2 Q ${73 - shift * 0.5} 113.2 ${94 - gapHalf * 0.5} 106.2`} />
              <path d={`M ${162 + shift * 0.6} 89.2 Q ${147 + shift * 0.5} 96.2 ${129 + gapHalf * 0.5} 90.2`} />
              <path d={`M ${166 + shift * 0.6} 104.2 Q ${147 + shift * 0.5} 113.2 ${126 + gapHalf * 0.5} 106.2`} />
            </g>
          </g>
        )}

        {/* VARIANT 2: FLABBY */}
        {isFlabby && (
          <g strokeLinecap="round">
            <path
              d={`M ${52 - shift * 0.7} 118 Q ${73 - shift * 0.5} 129 ${96 - gapHalf * 0.6} 120`}
              stroke={p.crease}
              strokeWidth="2"
              opacity="0.72"
            />
            <path
              d={`M ${168 + shift * 0.7} 118 Q ${147 + shift * 0.5} 129 ${124 + gapHalf * 0.6} 120`}
              stroke={p.crease}
              strokeWidth="2"
              opacity="0.72"
            />
            <path
              d={`M ${44 - shift * 0.85} 102 Q ${50 - shift * 0.75} 110 ${59 - shift * 0.65} 106`}
              stroke={p.crease}
              strokeWidth="1.5"
              opacity="0.55"
            />
            <path
              d={`M ${176 + shift * 0.85} 102 Q ${170 + shift * 0.75} 110 ${161 + shift * 0.65} 106`}
              stroke={p.crease}
              strokeWidth="1.5"
              opacity="0.55"
            />
            <path
              d={`M ${68 - shift * 0.5} 96 Q ${71 - shift * 0.5} 99 ${74 - shift * 0.5} 96 M ${146 + shift * 0.5} 96 Q ${149 + shift * 0.5} 99 ${152 + shift * 0.5} 96`}
              stroke={p.crease}
              strokeWidth="1.35"
              opacity="0.48"
            />
          </g>
        )}

        {/* VARIANT 3: SMOOTH / FIRM */}
        {isSmooth && (
          <g stroke="rgba(78, 44, 24, 0.42)" strokeWidth="1.15" strokeLinecap="round">
            <path d={`M ${60 - shift * 0.6} 88 c 1.5 -2.2 3 -2.2 4 0`} />
            <path d={`M ${54 - shift * 0.65} 102 c 1.4 -2 2.8 -2 3.8 0`} />
            <path d={`M ${69 - shift * 0.5} 110 c 1.4 -2 2.8 -2 3.8 0`} />
            <path d={`M ${156 + shift * 0.6} 88 c 1.5 -2.2 3 -2.2 4 0`} />
            <path d={`M ${162 + shift * 0.65} 102 c 1.4 -2 2.8 -2 3.8 0`} />
            <path d={`M ${147 + shift * 0.5} 110 c 1.4 -2 2.8 -2 3.8 0`} />
          </g>
        )}

        {/* EMERGING TURD & OVERLAPPING TOP RIM LIP (drawn after cheeks so turd hangs cleanly out over inner lower thighs while upper rim tucks it organically) */}
        {renderEmergingTurd()}

        {/* Soft upper rim tuck over emerging turd root */}
        {emergenceFrame !== 'none' && emergenceFrame !== 'afterglow' && (
          <path
            d={`M ${110 - apertureRx * 1.05} 93.5 Q 110 ${89 - (emergenceFrame === 'mid' ? 2.5 : 1)} ${110 + apertureRx * 1.05} 93.5`}
            stroke={p.entranceOuter}
            strokeWidth={isCloseUp ? '2.4' : '2.1'}
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* Gentle Rising Soft Steam Wisps */}
        {renderSteamWisps(emergenceFrame === 'afterglow' ? 0.72 : 0.58)}

        {/* Gentle Cartoon Hands Spreading Cheeks Apart (when rear view & spread) */}
        {!isCloseUp && isSpread && (
          <g>
            {/* Left Hand */}
            <g transform={`translate(${24 - shift - flabExtraW * 0.8}, 86)`}>
              <path
                d="M -10 -7 C -1 -14, 12 -12, 16 -2 C 18 6, 13 15, 2 14 C -6 13, -12 7, -10 -7 Z"
                fill={`url(#${uid}-hand-l)`}
                stroke={p.contour}
                strokeWidth="1.7"
              />
              <ellipse
                cx="11"
                cy="-11"
                rx="6.5"
                ry="3.6"
                transform="rotate(-24 11 -11)"
                fill={`url(#${uid}-hand-l)`}
                stroke={p.contour}
                strokeWidth="1.6"
              />
              {[-6, -1, 4, 9].map((fy) => (
                <g key={fy}>
                  <rect
                    x="11"
                    y={fy - 2.3}
                    width="11"
                    height="4.6"
                    rx="2.3"
                    fill={p.handLight}
                    stroke={p.contour}
                    strokeWidth="1.45"
                  />
                  <ellipse cx="19.2" cy={fy} rx="1.6" ry="1.1" fill="#fff7f3" opacity="0.85" />
                </g>
              ))}
            </g>

            {/* Right Hand */}
            <g transform={`translate(${196 + shift + flabExtraW * 0.8}, 86)`}>
              <path
                d="M 10 -7 C 1 -14, -12 -12, -16 -2 C -18 6, -13 15, -2 14 C 6 13, 12 7, 10 -7 Z"
                fill={`url(#${uid}-hand-r)`}
                stroke={p.contour}
                strokeWidth="1.7"
              />
              <ellipse
                cx="-11"
                cy="-11"
                rx="6.5"
                ry="3.6"
                transform="rotate(24 -11 -11)"
                fill={`url(#${uid}-hand-r)`}
                stroke={p.contour}
                strokeWidth="1.6"
              />
              {[-6, -1, 4, 9].map((fy) => (
                <g key={fy}>
                  <rect
                    x="-22"
                    y={fy - 2.3}
                    width="11"
                    height="4.6"
                    rx="2.3"
                    fill={p.handLight}
                    stroke={p.contour}
                    strokeWidth="1.45"
                  />
                  <ellipse cx="-19.2" cy={fy} rx="1.6" ry="1.1" fill="#fff7f3" opacity="0.85" />
                </g>
              ))}
            </g>
          </g>
        )}
      </g>
    </svg>
  );
};
