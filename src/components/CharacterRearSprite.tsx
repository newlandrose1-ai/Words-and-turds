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
