import React from 'react';
import { PlayerSkinId } from '../types/game';

interface CharacterRearSpriteProps {
  skinId: PlayerSkinId;
  pose?: 'spread' | 'natural';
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
    crease: 'rgba(146, 88, 68, 0.44)',
    stretchLine: 'rgba(176, 114, 92, 0.34)',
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
    crease: 'rgba(138, 92, 72, 0.42)',
    stretchLine: 'rgba(164, 112, 90, 0.35)',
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
    handLight: '#d39a78',
    handMid: '#ac704e',
    handShadow: '#7f4a2f'
  },
  pride_percy: {
    variantLabel: 'Rainbow Undies · Float Captain',
    highlight: '#fff3e8',
    mid: '#f7c8ad',
    shadow: '#e19f81',
    deepShadow: '#c57c60',
    contour: 'rgba(136, 84, 66, 0.54)',
    crease: 'rgba(144, 86, 68, 0.44)',
    stretchLine: 'rgba(176, 114, 92, 0.34)',
    handLight: '#fff4ea',
    handMid: '#f6c8ad',
    handShadow: '#daa082'
  },
  norman_nomad: {
    variantLabel: 'Warts & Shit Stain · Street Nomad',
    highlight: '#f5e0ce',
    mid: '#e2b89a',
    shadow: '#c18e6f',
    deepShadow: '#9e6c50',
    contour: 'rgba(116, 72, 48, 0.56)',
    crease: 'rgba(122, 72, 46, 0.46)',
    stretchLine: 'rgba(148, 94, 66, 0.36)',
    handLight: '#f3decb',
    handMid: '#dfb597',
    handShadow: '#bc896a'
  }
};

export function getRearVariantLabel(skinId: PlayerSkinId): string {
  return (REAR_PALETTES[skinId] || REAR_PALETTES.big_pete).variantLabel;
}

export const CharacterRearSprite: React.FC<CharacterRearSpriteProps> = ({
  skinId,
  pose = 'natural',
  className = 'w-44 h-36'
}) => {
  const p = REAR_PALETTES[skinId] || REAR_PALETTES.big_pete;
  const uid = `rear-cheeks-${skinId}-${pose}`;
  const isSpread = pose === 'spread';
  const isFlabby = skinId === 'tina_mae';
  const isWrinkled = skinId === 'ol_nancy' || skinId === 'bubba_joe';
  const isSmooth = skinId === 'big_pete';
  const isPridePercy = skinId === 'pride_percy';
  const isNomad = skinId === 'norman_nomad';

  const shift = isSpread ? 7.5 : 1.4;
  const gapHalf = isSpread ? 4.2 : 1.1;
  const flabExtraW = isFlabby ? 6 : 0;
  const flabDrop = isFlabby ? 8 : isWrinkled ? 2 : 0;

  return (
    <svg
      viewBox="0 0 220 164"
      fill="none"
      className={className}
      aria-label={`${p.variantLabel} ${pose} ass cheeks sprite`}
    >
      <defs>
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

        <radialGradient id={`${uid}-ao`} cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="rgba(96, 58, 42, 0.22)" />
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

      <g>
        {/* Subtle Soft Ambient Ground Shadow */}
        <ellipse cx="110" cy="144" rx={isFlabby ? 76 : 68} ry="11" fill={`url(#${uid}-ao)`} />

        {/* Lower Back / Waist Transition */}
        <path
          d={`M ${64 - shift * 0.3 - flabExtraW * 0.4} 24 Q ${60 - shift * 0.4} 46 ${50 - shift * 0.5 - flabExtraW * 0.5} 66 L ${170 + shift * 0.5 + flabExtraW * 0.5} 66 Q ${160 + shift * 0.4} 46 ${156 + shift * 0.3 + flabExtraW * 0.4} 24`}
          fill={`url(#${uid}-waist)`}
          stroke={p.contour}
          strokeWidth="1.9"
          strokeLinecap="round"
        />

        {/* (Percy's rainbow briefs render over the sculpted cheeks below so they wrap around the bum realistically) */}

        {/* Soft Upper Thighs */}
        <path
          d={`M ${58 - shift * 0.4 - flabExtraW * 0.3} 118 L ${63 - shift * 0.35} 148 Q 84 152 96 146 L ${102 - gapHalf * 0.2} 118 Z`}
          fill={p.shadow}
          stroke={p.contour}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d={`M ${162 + shift * 0.4 + flabExtraW * 0.3} 118 L ${157 + shift * 0.35} 148 Q 136 152 124 146 L ${118 + gapHalf * 0.2} 118 Z`}
          fill={p.shadow}
          stroke={p.contour}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Clean Inner Crease Shading (Cheeks-Only, No Exposed Opening) */}
        <ellipse
          cx="110"
          cy="94"
          rx={isSpread ? 12 : 7}
          ry="24"
          fill={p.deepShadow}
          opacity="0.56"
        />

        {/* LEFT CHEEK */}
        <g>
          <path
            d={`M 110 56
                Q ${86 - shift * 0.2} 44 ${56 - shift * 0.4 - flabExtraW * 0.4} 58
                C ${32 - shift - flabExtraW} 72, ${32 - shift - flabExtraW} 112, ${52 - shift * 0.8 - flabExtraW * 0.6} ${128 + flabDrop}
                C ${70 - shift * 0.5} ${138 + flabDrop * 1.1}, ${94 - gapHalf * 0.6} ${134 + flabDrop * 0.55}, ${110 - gapHalf} ${116 + flabDrop * 0.2}
                C ${110 - gapHalf * 1.05} 98, ${110 - gapHalf * 0.85} 74, 110 56 Z`}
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
                C ${150 + shift * 0.5} ${138 + flabDrop * 1.1}, ${126 + gapHalf * 0.6} ${134 + flabDrop * 0.55}, ${110 + gapHalf} ${116 + flabDrop * 0.2}
                C ${110 + gapHalf * 1.05} 98, ${110 + gapHalf * 0.85} 74, 110 56 Z`}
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

        {/* Soft Inner Crease & Spine Dimples */}
        <path
          d="M 110 38 L 110 60"
          stroke={p.crease}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.52"
        />
        <path
          d="M 110 58 Q 110 88 110 118"
          stroke={p.crease}
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d={`M 110 58 Q ${108 - gapHalf * 0.25} 72 ${110 - gapHalf} 88`}
          stroke={p.crease}
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.6"
        />
        <path
          d={`M 110 58 Q ${112 + gapHalf * 0.25} 72 ${110 + gapHalf} 88`}
          stroke={p.crease}
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.6"
        />
        <path
          d="M 92 48 Q 95 51 98 48 M 122 48 Q 125 51 128 48"
          stroke={p.crease}
          strokeWidth="1.35"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Gentle Stretch Lines When Spread */}
        {isSpread && (
          <g stroke={p.stretchLine} strokeWidth="1.15" strokeLinecap="round">
            <path d={`M ${99 - gapHalf * 0.5} 85 Q ${90 - shift * 0.5} 87 ${83 - shift * 0.6} 85`} />
            <path d={`M ${97 - gapHalf * 0.5} 94 Q ${88 - shift * 0.5} 95 ${81 - shift * 0.6} 94`} />
            <path d={`M ${99 - gapHalf * 0.5} 103 Q ${90 - shift * 0.5} 104 ${84 - shift * 0.6} 105`} />
            <path d={`M ${121 + gapHalf * 0.5} 85 Q ${130 + shift * 0.5} 87 ${137 + shift * 0.6} 85`} />
            <path d={`M ${123 + gapHalf * 0.5} 94 Q ${132 + shift * 0.5} 95 ${139 + shift * 0.6} 94`} />
            <path d={`M ${121 + gapHalf * 0.5} 103 Q ${130 + shift * 0.5} 104 ${136 + shift * 0.6} 105`} />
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

        {/* VARIANT 3: SMOOTH / FIRM WITH CHEEK HAIR */}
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

        {/* VARIANT 5: NORMAN THE NOMAD — WARTS & SHIT STAIN ON ASS CHEEKS */}
        {isNomad && (
          <g>
            {/* Subtle drifting yeasty stench wisps near hips */}
            <g stroke="#9ca34c" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.52">
              <path d={`M ${34 - shift} 66 Q ${26 - shift} 56 ${33 - shift} 46 Q ${39 - shift} 37 ${32 - shift} 28`} />
              <path d={`M ${186 + shift} 70 Q ${195 + shift} 59 ${187 + shift} 48 Q ${181 + shift} 39 ${189 + shift} 30`} />
            </g>

            {/* Primary crusty shit stain smeared across right cheek + smudge on lower-inner left cheek */}
            <g>
              {/* Soft wide umber stain halo on right cheek */}
              <path
                d={`M ${122 + gapHalf * 0.6} 94
                    C ${134 + shift * 0.35} 84, ${156 + shift * 0.6} 92, ${162 + shift * 0.72} 107
                    C ${166 + shift * 0.7} 118, ${154 + shift * 0.55} 127, ${138 + shift * 0.35} 125
                    C ${126 + gapHalf * 0.65} 123, ${117 + gapHalf * 0.8} 111, ${122 + gapHalf * 0.6} 94 Z`}
                fill="rgba(116, 72, 38, 0.44)"
                filter={`url(#${uid}-soft-blur)`}
              />
              {/* Core dried fecal smear on right cheek */}
              <path
                d={`M ${124 + gapHalf * 0.6} 98
                    C ${132 + shift * 0.3} 89, ${149 + shift * 0.55} 93, ${156 + shift * 0.68} 105
                    C ${160 + shift * 0.65} 115, ${149 + shift * 0.5} 123, ${136 + shift * 0.32} 120
                    C ${129 + gapHalf * 0.6} 118, ${122 + gapHalf * 0.7} 108, ${124 + gapHalf * 0.6} 98 Z`}
                fill="rgba(96, 55, 24, 0.76)"
              />
              {/* Darker crusty smudge streaks + splatter flecks */}
              <path
                d={`M ${129 + shift * 0.25} 102 Q ${142 + shift * 0.42} 98 ${150 + shift * 0.58} 109
                    M ${133 + shift * 0.28} 112 Q ${144 + shift * 0.45} 115 ${152 + shift * 0.56} 111`}
                stroke="#4f2d14"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.72"
              />
              <circle cx={159 + shift * 0.68} cy="97" r="2.1" fill="#5e371a" opacity="0.78" />
              <circle cx={165 + shift * 0.74} cy="103" r="1.4" fill="#6b4020" opacity="0.72" />
              <circle cx={146 + shift * 0.45} cy="88" r="1.6" fill="#6b4020" opacity="0.68" />

              {/* Left cheek lower-inner smudge + flecks */}
              <path
                d={`M ${99 - gapHalf * 0.75} 107
                    C ${92 - shift * 0.25} 104, ${79 - shift * 0.4} 110, ${82 - shift * 0.42} 119
                    C ${85 - shift * 0.35} 125, ${96 - gapHalf * 0.65} 123, ${102 - gapHalf * 0.8} 116 Z`}
                fill="rgba(104, 60, 28, 0.64)"
              />
              <path
                d={`M ${96 - gapHalf * 0.7} 112 Q ${88 - shift * 0.32} 116 ${84 - shift * 0.38} 114`}
                stroke="#4f2d14"
                strokeWidth="1.9"
                strokeLinecap="round"
                opacity="0.65"
              />
              <circle cx={75 - shift * 0.48} cy="113" r="1.7" fill="#663d1e" opacity="0.72" />
              <circle cx={79 - shift * 0.44} cy="104" r="1.3" fill="#663d1e" opacity="0.65" />
            </g>

            {/* Raised Bumpy Warts Clustered Across Both Ass Cheeks */}
            {[
              // Left cheek warts
              { cx: 56 - shift * 0.7, cy: 76, r: 4.1 },
              { cx: 63 - shift * 0.62, cy: 81, r: 2.6 },
              { cx: 47 - shift * 0.82, cy: 96, r: 3.7 },
              { cx: 69 - shift * 0.55, cy: 95, r: 2.9 },
              { cx: 58 - shift * 0.68, cy: 118, r: 3.3 },
              // Right cheek warts
              { cx: 162 + shift * 0.7, cy: 74, r: 4.0 },
              { cx: 155 + shift * 0.62, cy: 79, r: 2.4 },
              { cx: 171 + shift * 0.82, cy: 92, r: 3.5 },
              { cx: 141 + shift * 0.46, cy: 70, r: 2.8 },
              { cx: 167 + shift * 0.74, cy: 117, r: 3.2 }
            ].map((w, idx) => (
              <g key={idx} transform={`translate(${w.cx}, ${w.cy})`}>
                {/* Drop shadow beneath raised wart */}
                <ellipse cx="0.6" cy="1.2" rx={w.r * 1.08} ry={w.r * 0.88} fill="rgba(78, 44, 24, 0.34)" />
                {/* Irregular bumpy wart dome */}
                <path
                  d={`M ${-w.r} 0
                      C ${-w.r * 1.05} ${-w.r * 0.72}, ${-w.r * 0.3} ${-w.r * 1.08}, ${w.r * 0.15} ${-w.r * 0.92}
                      C ${w.r * 0.78} ${-w.r * 0.98}, ${w.r * 1.08} ${-w.r * 0.32}, ${w.r * 0.96} ${w.r * 0.2}
                      C ${w.r * 0.88} ${w.r * 0.86}, ${-w.r * 0.1} ${w.r * 1.04}, ${-w.r * 0.74} ${w.r * 0.74}
                      C ${-w.r * 1.04} ${w.r * 0.48}, ${-w.r} 0, ${-w.r} 0 Z`}
                  fill="#b38268"
                  stroke="#5d3c2b"
                  strokeWidth="1.2"
                />
                {/* Rough speckled cap & highlight */}
                <circle cx={-w.r * 0.25} cy={-w.r * 0.25} r={w.r * 0.24} fill="#ecd1bc" opacity="0.72" />
                <circle cx={w.r * 0.28} cy={w.r * 0.15} r={w.r * 0.17} fill="#6b4430" opacity="0.68" />
                <circle cx={-w.r * 0.05} cy={w.r * 0.34} r={w.r * 0.15} fill="#6b4430" opacity="0.58" />
              </g>
            ))}
          </g>
        )}

        {/* PRIDE MONTH PERCY: Cheek-Wrapping Rainbow Briefs + Detailed Hanging Condom */}
        {isPridePercy && (
          <g>
            <defs>
              {/* Fitted brief silhouette wrapping around waist and ~70% down both cheeks */}
              <clipPath id={`${uid}-percy-briefs-clip`}>
                <path
                  d={`M ${61 - shift * 0.35} 27
                      Q 110 34 ${159 + shift * 0.35} 27
                      Q ${168 + shift * 0.45} 47 ${181 + shift * 0.85} 72
                      C ${187 + shift * 0.98} 88, ${184 + shift * 0.92} 102, ${174 + shift * 0.78} 106
                      C ${158 + shift * 0.55} 103, ${134 + gapHalf * 0.7} 106, ${110 + gapHalf * 0.45} 116
                      L ${110 - gapHalf * 0.45} 116
                      C ${86 - gapHalf * 0.7} 106, ${62 - shift * 0.55} 103, ${46 - shift * 0.78} 106
                      C ${36 - shift * 0.92} 102, ${33 - shift * 0.98} 88, ${39 - shift * 0.85} 72
                      Q ${52 - shift * 0.45} 47 ${61 - shift * 0.35} 27 Z`}
                />
              </clipPath>
              <linearGradient id={`${uid}-briefs-shade`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="rgba(54, 24, 34, 0.28)" />
                <stop offset="16%" stopColor="rgba(255, 255, 255, 0.14)" />
                <stop offset="47%" stopColor="rgba(54, 24, 34, 0.05)" />
                <stop offset="50%" stopColor="rgba(54, 24, 34, 0.30)" />
                <stop offset="53%" stopColor="rgba(54, 24, 34, 0.05)" />
                <stop offset="84%" stopColor="rgba(255, 255, 255, 0.14)" />
                <stop offset="100%" stopColor="rgba(54, 24, 34, 0.28)" />
              </linearGradient>
              <linearGradient id={`${uid}-briefs-vert`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.1)" />
                <stop offset="65%" stopColor="rgba(255, 255, 255, 0)" />
                <stop offset="100%" stopColor="rgba(42, 18, 28, 0.2)" />
              </linearGradient>
            </defs>

            {/* Under-leg-hem subtle skin compression shadow on lower cheeks */}
            <path
              d={`M ${46 - shift * 0.78} 108 C ${62 - shift * 0.55} 105, ${86 - gapHalf * 0.7} 108, ${110 - gapHalf * 0.45} 118
                  M ${174 + shift * 0.78} 108 C ${158 + shift * 0.55} 105, ${134 + gapHalf * 0.7} 108, ${110 + gapHalf * 0.45} 118`}
              stroke={p.deepShadow}
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.45"
              fill="none"
            />

            {/* Clipped 7-band curved rainbow fabric wrapping around both cheeks */}
            <g clipPath={`url(#${uid}-percy-briefs-clip)`}>
              {[
                { y: 26, h: 12.5, fill: '#f87171' },
                { y: 38.5, h: 12.5, fill: '#fb923c' },
                { y: 51, h: 12.5, fill: '#facc15' },
                { y: 63.5, h: 12.5, fill: '#4ade80' },
                { y: 76, h: 12.5, fill: '#38bdf8' },
                { y: 88.5, h: 12.5, fill: '#818cf8' },
                { y: 101, h: 19, fill: '#d946ef' }
              ].map((band) => (
                <path
                  key={band.y}
                  d={`M 24 ${band.y} Q 110 ${band.y + 8} 196 ${band.y} L 196 ${band.y + band.h + 1} Q 110 ${band.y + band.h + 9} 24 ${band.y + band.h + 1} Z`}
                  fill={band.fill}
                />
              ))}

              {/* Elastic athletic waistband overlay across top rim */}
              <path
                d={`M ${58 - shift * 0.35} 26 Q 110 33 ${162 + shift * 0.35} 26 L ${164 + shift * 0.38} 37 Q 110 44 ${56 - shift * 0.38} 37 Z`}
                fill="#2b211c"
                fillOpacity="0.86"
              />
              {/* 3D cheek curvature + cleft shadow + sheen across fabric */}
              <rect x="20" y="24" width="180" height="98" fill={`url(#${uid}-briefs-shade)`} />
              <rect x="20" y="24" width="180" height="98" fill={`url(#${uid}-briefs-vert)`} />
              <ellipse cx={74 - shift * 0.55} cy="72" rx="14" ry="7.5" transform={`rotate(-12 ${74 - shift * 0.55} 72)`} fill="#ffffff" opacity="0.2" />
              <ellipse cx={146 + shift * 0.55} cy="72" rx="14" ry="7.5" transform={`rotate(12 ${146 + shift * 0.55} 72)`} fill="#ffffff" opacity="0.2" />
              {/* Center brief cleft seam */}
              <path
                d="M 110 38 Q 110 78 110 116"
                stroke="rgba(43, 33, 28, 0.45)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>

            {/* Crisp outer garment outline + stitched leg-opening hems */}
            <path
              d={`M ${61 - shift * 0.35} 27
                  Q 110 34 ${159 + shift * 0.35} 27
                  Q ${168 + shift * 0.45} 47 ${181 + shift * 0.85} 72
                  C ${187 + shift * 0.98} 88, ${184 + shift * 0.92} 102, ${174 + shift * 0.78} 106
                  C ${158 + shift * 0.55} 103, ${134 + gapHalf * 0.7} 106, ${110 + gapHalf * 0.45} 116
                  L ${110 - gapHalf * 0.45} 116
                  C ${86 - gapHalf * 0.7} 106, ${62 - shift * 0.55} 103, ${46 - shift * 0.78} 106
                  C ${36 - shift * 0.92} 102, ${33 - shift * 0.98} 88, ${39 - shift * 0.85} 72
                  Q ${52 - shift * 0.45} 47 ${61 - shift * 0.35} 27 Z`}
              fill="none"
              stroke="#3b231d"
              strokeWidth="1.85"
              strokeLinejoin="round"
            />
            {/* Top & bottom elastic waistband stitching */}
            <path
              d={`M ${60 - shift * 0.35} 30.5 Q 110 37.5 ${160 + shift * 0.35} 30.5`}
              stroke="#fef08a"
              strokeOpacity="0.82"
              strokeWidth="1.05"
              strokeDasharray="3.2 2.4"
              strokeLinecap="round"
            />
            <path
              d={`M ${58 - shift * 0.38} 36.5 Q 110 43.5 ${162 + shift * 0.38} 36.5`}
              stroke="#3b231d"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Leg-opening double-stitch hem */}
            <path
              d={`M ${48 - shift * 0.75} 102.5 C ${64 - shift * 0.52} 99.5, ${87 - gapHalf * 0.65} 102.5, ${108 - gapHalf * 0.45} 111.5
                  M ${172 + shift * 0.75} 102.5 C ${156 + shift * 0.52} 99.5, ${133 + gapHalf * 0.65} 102.5, ${112 + gapHalf * 0.45} 111.5`}
              stroke="#fffaf0"
              strokeOpacity="0.6"
              strokeWidth="1.05"
              strokeDasharray="2.8 2.4"
              strokeLinecap="round"
              fill="none"
            />

            {/* Hanging translucent condom tucked into right hip waistband, draping prominently down past cheek edge */}
            <g transform={`translate(${162 + shift * 0.45}, 35) rotate(-7)`}>
              {/* Tucked gold-foil corner peeking above waistband */}
              <path
                d="M -6 -10 L 5 -11.5 L 6.5 -2 L -5 -1 Z"
                fill="#fde047"
                stroke="#5a463a"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
              <path d="M -3.5 -7.5 L 3 -8.2" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
              {/* Thick rolled latex rim tucked cleanly against waistband */}
              <ellipse cx="0" cy="2" rx="8.4" ry="3.3" fill="#fef3c7" stroke="#452923" strokeWidth="1.5" />
              <ellipse cx="0" cy="2" rx="5.6" ry="1.4" fill="rgba(217, 168, 120, 0.35)" />
              {/* Draped wavy translucent condom sheath */}
              <path
                d="M -6.2 3.2
                   C -7.4 17, -6.2 31, -6.8 44
                   C -7.2 53, -4.8 59.5, -2.5 62.5
                   C -2.3 65.5, -1.2 67.4, 0 67.6
                   C 1.2 67.4, 2.3 65.5, 2.5 62.5
                   C 4.8 59.5, 7.2 53, 6.8 44
                   C 6.2 31, 7.4 17, 6.2 3.2 Z"
                fill="rgba(255, 250, 236, 0.85)"
                stroke="#452923"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Subtle latex fold rings & reservoir tip distinction */}
              <path d="M -5.4 18 Q 0 20.5 5.4 18" stroke="rgba(120, 92, 74, 0.36)" strokeWidth="1.05" fill="none" />
              <path d="M -5.6 34 Q 0 36.8 5.6 34" stroke="rgba(120, 92, 74, 0.34)" strokeWidth="1.05" fill="none" />
              <path d="M -5.2 49 Q 0 51.6 5.2 49" stroke="rgba(120, 92, 74, 0.32)" strokeWidth="1.05" fill="none" />
              {/* Bulbous reservoir tip */}
              <ellipse cx="0" cy="64.5" rx="2.3" ry="3" fill="#fffdf5" stroke="#452923" strokeWidth="1.25" />
              {/* Glossy vertical latex highlights */}
              <path d="M -2.8 9 C -3.1 24, -2.6 40, -2.9 54" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.92" />
              <path d="M 2.3 14 L 2.5 32" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.65" />
            </g>
          </g>
        )}

        {/* Gentle Cartoon Hands Resting on Outer Cheeks When Spread Pose Selected */}
        {isSpread && (
          <g>
            {/* Left Hand */}
            <g transform={`translate(${25 - shift - flabExtraW * 0.8}, 86)`}>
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
            <g transform={`translate(${195 + shift + flabExtraW * 0.8}, 86)`}>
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
