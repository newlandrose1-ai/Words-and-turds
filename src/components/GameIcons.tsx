import React from 'react';
import { PlayerSkinId, PoopQualityTier } from '../types/game';

interface IconProps {
  className?: string;
}

export const ToiletEmblem: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <rect x="8" y="3" width="16" height="10" rx="2.5" fill="#f5f5f4" stroke="#1c1917" strokeWidth="2" />
    <rect x="7" y="2.5" width="18" height="3.5" rx="1.5" fill="#fffbeb" stroke="#1c1917" strokeWidth="1.8" />
    <rect x="6" y="7" width="3" height="2" rx="1" fill="#f59e0b" stroke="#1c1917" strokeWidth="1.2" />
    <path d="M7 14h18c0 6-3.5 10-9 10s-9-4-9-10z" fill="#e7e5e4" stroke="#1c1917" strokeWidth="2" />
    <ellipse cx="16" cy="14" rx="9" ry="2.6" fill="#fffbeb" stroke="#1c1917" strokeWidth="1.8" />
    <ellipse cx="16" cy="14.2" rx="6" ry="1.4" fill="#38bdf8" />
    <path d="M11 23l-1 5.5h12L21 23" fill="#d6d3d1" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
    <rect x="8.5" y="27.5" width="15" height="2.5" rx="1.2" fill="#a8a29e" stroke="#1c1917" strokeWidth="1.5" />
  </svg>
);

export const SniperTargetIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <circle cx="16" cy="16" r="11" fill="#0c2438" stroke="#38bdf8" strokeWidth="2.2" />
    <circle cx="16" cy="16" r="6.5" fill="#075985" stroke="#7dd3fc" strokeWidth="1.8" />
    <circle cx="16" cy="16" r="2.6" fill="#ef4444" stroke="#fecaca" strokeWidth="1.2" />
    <path d="M16 2v5M16 25v5M2 16h5M25 16h5" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const CrownGoldIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M3 18L2 8l5.5 4.5L12 5l4.5 7.5L22 8l-1 10H3z"
      fill="#fbbf24"
      stroke="#1c1917"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <rect x="3" y="18" width="18" height="3" rx="1" fill="#d97706" stroke="#1c1917" strokeWidth="1.5" />
    <circle cx="12" cy="13" r="1.4" fill="#ef4444" />
    <circle cx="7.5" cy="14.5" r="1.1" fill="#38bdf8" />
    <circle cx="16.5" cy="14.5" r="1.1" fill="#38bdf8" />
  </svg>
);

export const TrophyPlungerIcon: React.FC<IconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M11 8h18v9c0 5-4 9-9 9s-9-4-9-9V8z" fill="#fbbf24" stroke="#1c1917" strokeWidth="2.2" />
    <path d="M11 10H6.5c-1 0-1.5 1-1.5 2 0 3.5 2.5 6 6 6M29 10h4.5c1 0 1.5 1 1.5 2 0 3.5-2.5 6-6 6" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" />
    <rect x="18" y="25" width="4" height="6" fill="#d97706" stroke="#1c1917" strokeWidth="1.8" />
    <rect x="12" y="31" width="16" height="4.5" rx="1.5" fill="#92400e" stroke="#1c1917" strokeWidth="2" />
    <path d="M15 12v6" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const WaterFlushIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2.5C12 2.5 5 10.2 5 14.8C5 18.8 8.1 21.5 12 21.5C15.9 21.5 19 18.8 19 14.8C19 10.2 12 2.5 12 2.5Z"
      fill="#38bdf8"
      stroke="#082f49"
      strokeWidth="1.8"
    />
    <path d="M9.5 15.5c.3 1.8 1.8 3 3.6 3" stroke="#e0f2fe" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const MealComponentIcon: React.FC<{ itemId: string; className?: string }> = ({
  itemId,
  className = 'w-6 h-6'
}) => {
  switch (itemId) {
    // === MAINS ===
    case 'oat_brioche':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 17c0-6 4.5-10 11-10s11 4 11 10v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5z" fill="#b45309" stroke="#1c1917" strokeWidth="2" />
          <path d="M6 17c2-4 5-6 10-6s8 2 10 6" fill="#d97706" stroke="#1c1917" strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="2.4" ry="1.2" transform="rotate(-18 12 12)" fill="#fde68a" />
          <ellipse cx="19" cy="11.5" rx="2.4" ry="1.2" transform="rotate(20 19 11.5)" fill="#fde68a" />
          <circle cx="15" cy="15" r="1.8" fill="#e11d48" />
          <circle cx="20.5" cy="15.5" r="1.5" fill="#312e81" />
        </svg>
      );
    case 'ghost_burrito':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M7 22L20 9c2.5-2.5 6.5 1.5 4 4L11 26c-2.5 2.5-6.5-1.5-4-4z" fill="#f5d0a9" stroke="#1c1917" strokeWidth="2" />
          <path d="M12 17l7 7c-2 2-5.5 2.5-8 .5s-2.5-5.5-.5-8z" fill="#a8a29e" stroke="#1c1917" strokeWidth="1.6" />
          <circle cx="19" cy="12" r="2.2" fill="#dc2626" />
          <path d="M23 7l2-2M25 10l2.5-.5" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'rye_braid':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="10" width="24" height="12" rx="6" fill="#78350f" stroke="#1c1917" strokeWidth="2" />
          <path d="M9 11l5 10M15 11l5 10M21 11l3 6" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M8 16h16" stroke="#84cc16" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="13" cy="14" r="1" fill="#fde68a" />
          <circle cx="20" cy="14.5" r="1" fill="#fde68a" />
        </svg>
      );
    case 'chili_mac':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 16h22v4.5a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V16z" fill="#92400e" stroke="#1c1917" strokeWidth="2" />
          <path d="M6 16c1-4.5 4.5-7 10-7s9 2.5 10 7H6z" fill="#eab308" stroke="#1c1917" strokeWidth="1.8" />
          <path d="M10 13.5c1-1.5 3-1.5 4 0M16 14.5c1-1.5 3-1.5 4 0" stroke="#7f1d1d" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="13" cy="11.5" r="1.4" fill="#fef08a" />
        </svg>
      );
    case 'espresso_bun':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="11" width="24" height="11" rx="5.5" fill="#292524" stroke="#1c1917" strokeWidth="2" />
          <path d="M7 16h18" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          <path d="M9 14l4 1.5M16 14.5l4-1M21 15.5l3-1" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    // === DRINKS ===
    case 'prune_fizz':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M13 4h6v4l3 4v14a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V12l3-4V4z" fill="#581c87" stroke="#1c1917" strokeWidth="2" />
          <rect x="12" y="3.5" width="8" height="2.5" rx="1" fill="#38bdf8" stroke="#1c1917" strokeWidth="1.4" />
          <circle cx="14.5" cy="17" r="1.4" fill="#bae6fd" />
          <circle cx="18" cy="21" r="1.2" fill="#bae6fd" />
          <circle cx="15.5" cy="23.5" r="1" fill="#e0f2fe" />
        </svg>
      );
    case 'triple_espresso':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M11 6c-1-2 1-3 0-4M16 6c-1-2 1-3 0-4M21 6c-1-2 1-3 0-4" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M7 11h14v8a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6v-8z" fill="#44403c" stroke="#1c1917" strokeWidth="2" />
          <path d="M21 13h3a2.5 2.5 0 0 1 0 5h-3" stroke="#1c1917" strokeWidth="2.2" />
          <ellipse cx="14" cy="11" rx="7" ry="2.2" fill="#92400e" stroke="#1c1917" strokeWidth="1.6" />
          <rect x="6" y="25.5" width="16" height="2.5" rx="1.2" fill="#78716c" stroke="#1c1917" strokeWidth="1.5" />
        </svg>
      );
    case 'chili_cooler':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M13 4h6v4l3 5v13a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V13l3-5V4z" fill="#dc2626" stroke="#1c1917" strokeWidth="2" />
          <rect x="12.5" y="3" width="7" height="2.5" rx="1" fill="#84cc16" stroke="#1c1917" strokeWidth="1.4" />
          <circle cx="15" cy="18" r="1.4" fill="#fef08a" />
          <circle cx="18" cy="22" r="1.2" fill="#fde047" />
          <path d="M24 8l2.5-2M24.5 12h3" stroke="#f97316" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'chia_shake':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 11l3-7 3.5-0.5" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 11h14l-2 16H11L9 11z" fill="#65a30d" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="16" cy="11" rx="7.5" ry="2.5" fill="#bef264" stroke="#1c1917" strokeWidth="1.8" />
          <circle cx="13" cy="17" r="1.1" fill="#1c1917" />
          <circle cx="18" cy="20" r="1.1" fill="#1c1917" />
          <circle cx="15" cy="22" r="1.1" fill="#fef3c7" />
        </svg>
      );
    case 'cheddar_malt':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M18 9l3-5" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M9 11h14l-2 16H11L9 11z" fill="#d97706" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <path d="M8.5 11.5c1-3.5 4-5.5 7.5-5.5s6.5 2 7.5 5.5H8.5z" fill="#fef3c7" stroke="#1c1917" strokeWidth="1.8" />
          <circle cx="15.5" cy="7.5" r="1.2" fill="#b45309" />
        </svg>
      );

    // === SIDES ===
    case 'corn_cup':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M8 14h16l-2.5 13h-11L8 14z" fill="#dc2626" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.3" fill="#facc15" stroke="#a16207" strokeWidth="1.1" />
          <circle cx="16.5" cy="10.5" r="2.4" fill="#fde047" stroke="#a16207" strokeWidth="1.1" />
          <circle cx="20.5" cy="12.5" r="2.2" fill="#facc15" stroke="#a16207" strokeWidth="1.1" />
          <circle cx="14.5" cy="14" r="2.2" fill="#eab308" stroke="#a16207" strokeWidth="1.1" />
          <circle cx="18.5" cy="14" r="2.1" fill="#facc15" stroke="#a16207" strokeWidth="1.1" />
        </svg>
      );
    case 'chili_crisps':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M6 19h20l-2.5 7h-15L6 19z" fill="#e7e5e4" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <path d="M9 17c1-4 4-6 7-5 2 .7 3.5-1 5-1s3.5 3 2 6H9z" fill="#dc2626" stroke="#1c1917" strokeWidth="1.8" />
          <path d="M12 14c1.5-2 4-2 5 0" stroke="#fca5a5" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="18" cy="15" r="1.2" fill="#fde047" />
        </svg>
      );
    case 'mac_cup':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M6 16h20l-2 10H8L6 16z" fill="#b45309" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <path d="M10 15c0-3 4-4 5-1M15 14c1-3 5-3 5 0M19 15c1-2.5 4-2.5 4.5 0" stroke="#fef08a" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M10 15c0-3 4-4 5-1" stroke="#a16207" strokeWidth="0.9" strokeLinecap="round" />
        </svg>
      );
    case 'oat_seeds':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 27V7" stroke="#65a30d" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="12" cy="12" rx="3.2" ry="1.8" transform="rotate(-35 12 12)" fill="#fde68a" stroke="#1c1917" strokeWidth="1.4" />
          <ellipse cx="20" cy="12" rx="3.2" ry="1.8" transform="rotate(35 20 12)" fill="#fde68a" stroke="#1c1917" strokeWidth="1.4" />
          <ellipse cx="11.5" cy="18" rx="3.5" ry="1.9" transform="rotate(-35 11.5 18)" fill="#84cc16" stroke="#1c1917" strokeWidth="1.4" />
          <ellipse cx="20.5" cy="18" rx="3.5" ry="1.9" transform="rotate(35 20.5 18)" fill="#84cc16" stroke="#1c1917" strokeWidth="1.4" />
          <ellipse cx="16" cy="7" rx="2" ry="3" fill="#facc15" stroke="#1c1917" strokeWidth="1.4" />
        </svg>
      );
    case 'crumble_tots':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M6 17h20l-2 9H8L6 17z" fill="#44403c" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <rect x="9" y="11" width="5.5" height="6" rx="1.5" fill="#fbbf24" stroke="#1c1917" strokeWidth="1.5" />
          <rect x="14" y="9" width="5.5" height="7" rx="1.5" fill="#f59e0b" stroke="#1c1917" strokeWidth="1.5" />
          <rect x="18.5" y="12" width="5" height="5.5" rx="1.5" fill="#eab308" stroke="#1c1917" strokeWidth="1.5" />
          <circle cx="15" cy="13" r="1.3" fill="#991b1b" />
          <circle cx="20" cy="14" r="1.2" fill="#7f1d1d" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 15h22c0 6.5-4.5 11.5-11 11.5S5 21.5 5 15z" fill="#92400e" stroke="#1c1917" strokeWidth="2" />
          <ellipse cx="16" cy="15" rx="11" ry="3.5" fill="#fde68a" stroke="#1c1917" strokeWidth="1.8" />
          <circle cx="12" cy="14.5" r="2" fill="#e11d48" />
          <circle cx="16.5" cy="15.5" r="1.8" fill="#facc15" />
          <circle cx="20" cy="14" r="1.7" fill="#312e81" />
        </svg>
      );
  }
};

export const MealIcon: React.FC<{ mealId: string; className?: string }> = ({
  mealId,
  className = 'w-6 h-6'
}) => {
  const mainPart = mealId.includes('+') ? mealId.split('+')[0] : mealId;
  const legacyMap: Record<string, string> = {
    balanced: 'oat_brioche',
    ghost_pepper: 'ghost_burrito',
    mega_fiber: 'rye_braid',
    cheesy_curry: 'chili_mac'
  };
  return <MealComponentIcon itemId={legacyMap[mainPart] || mainPart} className={className} />;
};

export const StallIcon: React.FC<{ nodeId: string; className?: string }> = ({
  nodeId,
  className = 'w-6 h-6'
}) => {
  switch (nodeId) {
    case 't0_tony': // Grease Pit Burgers
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M6 14c0-5 4.5-8 10-8s10 3 10 8H6z" fill="#d97706" stroke="#1c1917" strokeWidth="2" />
          <circle cx="12" cy="10" r="0.9" fill="#fef3c7" />
          <circle cx="17" cy="9" r="0.9" fill="#fef3c7" />
          <circle cx="20" cy="11" r="0.9" fill="#fef3c7" />
          <path d="M5 17h22" stroke="#84cc16" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="5" y="19" width="22" height="4" rx="2" fill="#78350f" stroke="#1c1917" strokeWidth="1.8" />
          <path d="M6 23h20v2a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-2z" fill="#b45309" stroke="#1c1917" strokeWidth="1.8" />
        </svg>
      );
    case 't0_chad': // Midnight Taco Stand
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M4 22c0-7.5 5.4-13 12-13s12 5.5 12 13H4z" fill="#eab308" stroke="#1c1917" strokeWidth="2" />
          <path d="M7 20c2-3 4-3 6-1s4 2 6-1 4-2 6 1" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="12" cy="16" r="1.4" fill="#84cc16" />
          <circle cx="20" cy="16" r="1.4" fill="#84cc16" />
        </svg>
      );
    case 't1_penny': // Wok & Noodle Cart
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M12 4l9 9M17 3l5 10" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
          <path d="M7 13h18l-2.5 13h-13L7 13z" fill="#dc2626" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <path d="M9 13c1.5-2.5 5-3 7-1.5s5-1 7 1.5" fill="#fde047" stroke="#1c1917" strokeWidth="1.6" />
          <rect x="11" y="17" width="10" height="5" rx="1" fill="#fef3c7" />
        </svg>
      );
    case 't1_jax': // Loaded Fry Shack
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="9" y="5" width="3" height="12" rx="1" fill="#facc15" stroke="#1c1917" strokeWidth="1.4" />
          <rect x="14.5" y="4" width="3" height="13" rx="1" fill="#fde047" stroke="#1c1917" strokeWidth="1.4" />
          <rect x="20" y="6" width="3" height="11" rx="1" fill="#eab308" stroke="#1c1917" strokeWidth="1.4" />
          <path d="M7 14h18l-2 13H9L7 14z" fill="#b91c1c" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="16" cy="20" r="2.2" fill="#facc15" />
        </svg>
      );
    case 't1_rigatoni': // Nonna's Pizza Stand
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M6 9c6.5-3 13.5-3 20 0L16 28 6 9z" fill="#facc15" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <path d="M5.5 9c7-3 14-3 21 0" stroke="#b45309" strokeWidth="4" strokeLinecap="round" />
          <circle cx="14" cy="14" r="2.2" fill="#dc2626" />
          <circle cx="19" cy="16" r="2" fill="#dc2626" />
          <circle cx="16" cy="21" r="1.8" fill="#dc2626" />
        </svg>
      );
    case 't2_fiona': // Green Smoothie Bar
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 11l3-7 3.5-0.5" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 11h14l-2 16H11L9 11z" fill="#65a30d" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="16" cy="11" rx="7.5" ry="2.5" fill="#bef264" stroke="#1c1917" strokeWidth="1.8" />
          <path d="M12 18h8" stroke="#d9f99d" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 't2_diablo': // El Diablo Wing Pit
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M18 14c3-5 8-5 9-2s-1 9-6 11-9-1-9-5 3-4 6-4z" fill="#b91c1c" stroke="#1c1917" strokeWidth="2" />
          <path d="M12 19L6 25" stroke="#fef3c7" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="5.5" cy="24.5" r="2" fill="#fef3c7" stroke="#1c1917" strokeWidth="1.2" />
          <circle cx="7.5" cy="26" r="2" fill="#fef3c7" stroke="#1c1917" strokeWidth="1.2" />
          <path d="M15 7l2-3M21 6l1-3" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default: // t3_boss: Royal Food Court
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 17L4 8l6 4 6-7 6 7 6-4-1 9H5z" fill="#fbbf24" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <rect x="6" y="17" width="20" height="10" rx="1.5" fill="#78350f" stroke="#1c1917" strokeWidth="2" />
          <path d="M13 27v-5a3 3 0 0 1 6 0v5" fill="#f59e0b" stroke="#1c1917" strokeWidth="1.6" />
        </svg>
      );
  }
};

export const RivalAvatar: React.FC<{ competitorId: string; className?: string }> = ({
  competitorId,
  className = 'w-7 h-7'
}) => {
  const palette: Record<string, { bg: string; cap: string; skin: string; detail: string }> = {
    big_tony: { bg: '#7f1d1d', cap: '#44403c', skin: '#fdba74', detail: '#1c1917' },
    taco_chad: { bg: '#854d0e', cap: '#ef4444', skin: '#f59e0b', detail: '#fef08a' },
    prune_penny: { bg: '#3f6212', cap: '#e7e5e4', skin: '#fed7aa', detail: '#84cc16' },
    gamer_jax: { bg: '#1e3a8a', cap: '#06b6d4', skin: '#fde68a', detail: '#38bdf8' },
    chef_rigatoni: { bg: '#78350f', cap: '#ffffff', skin: '#fdba74', detail: '#dc2626' },
    fiber_fiona: { bg: '#14532d', cap: '#65a30d', skin: '#fed7aa', detail: '#bef264' },
    chili_diablo: { bg: '#450a0a', cap: '#991b1b', skin: '#dc2626', detail: '#fde047' },
    sir_flushelot: { bg: '#422006', cap: '#fbbf24', skin: '#fed7aa', detail: '#f59e0b' }
  };
  const c = palette[competitorId] || palette.big_tony;

  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="28" height="28" rx="8" fill={c.bg} stroke="#1c1917" strokeWidth="2" />
      <circle cx="16" cy="18" r="7.5" fill={c.skin} stroke="#1c1917" strokeWidth="1.8" />
      {competitorId === 'gamer_jax' ? (
        <rect x="9.5" y="14.5" width="13" height="4" rx="1.5" fill="#0284c7" stroke="#1c1917" strokeWidth="1.4" />
      ) : (
        <>
          <circle cx="13.5" cy="17" r="1.2" fill="#1c1917" />
          <circle cx="18.5" cy="17" r="1.2" fill="#1c1917" />
        </>
      )}
      <path d="M13 21.5c1.5 1 4.5 1 6 0" stroke="#1c1917" strokeWidth="1.6" strokeLinecap="round" />
      {competitorId === 'sir_flushelot' ? (
        <path d="M9 12L8 6l4 2.5L16 5l4 3.5L24 6l-1 6H9z" fill={c.cap} stroke="#1c1917" strokeWidth="1.5" />
      ) : competitorId === 'chef_rigatoni' ? (
        <path d="M10 13c-1-3 1-6 6-6s7 3 6 6H10z" fill={c.cap} stroke="#1c1917" strokeWidth="1.5" />
      ) : competitorId === 'chili_diablo' ? (
        <>
          <path d="M9 13L7 6l5 4M23 13l2-7-5 4" fill="#fbbf24" stroke="#1c1917" strokeWidth="1.4" />
        </>
      ) : (
        <path d="M8.5 13.5c0-4 3.5-6.5 7.5-6.5s7.5 2.5 7.5 6.5H8.5z" fill={c.cap} stroke="#1c1917" strokeWidth="1.6" />
      )}
    </svg>
  );
};

export const QualityTierIcon: React.FC<{ tier: PoopQualityTier; className?: string }> = ({
  tier,
  className = 'w-4 h-4'
}) => {
  if (tier === 'transcendent') {
    return <CrownGoldIcon className={className} />;
  }
  const color =
    tier === 'sentient'
      ? '#38bdf8'
      : tier === 'artisanal'
      ? '#84cc16'
      : tier === 'smooth'
      ? '#f59e0b'
      : '#a8a29e';
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <polygon
        points="10,2 12.6,7.2 18.2,8 14.1,12 15.1,17.6 10,14.9 4.9,17.6 5.9,12 1.8,8 7.4,7.2"
        fill={color}
        stroke="#1c1917"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const AchievementIcon: React.FC<{ id: string; className?: string }> = ({
  id,
  className = 'w-5 h-5'
}) => {
  const colorMap: Record<string, string> = {
    artisanal_touch: '#84cc16',
    sentient_soul: '#38bdf8',
    golden_idol: '#fbbf24',
    fart_alchemist: '#a3e635',
    drama_queen: '#f472b6',
    grand_cru_pinch: '#fb923c',
    cheeky_gambler: '#f43f5e'
  };
  const fill = colorMap[id] || '#f59e0b';
  if (id === 'golden_idol') return <CrownGoldIcon className={className} />;
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#29221d" stroke={fill} strokeWidth="2" />
      <polygon
        points="12,5.5 13.8,9.8 18.4,10.2 14.9,13.2 16,17.7 12,15.3 8,17.7 9.1,13.2 5.6,10.2 10.2,9.8"
        fill={fill}
      />
    </svg>
  );
};

const MiniAvatarBum: React.FC<{
  skinId: PlayerSkinId;
  isPushing?: boolean;
  isFarting?: boolean;
}> = ({ skinId, isPushing = false, isFarting = false }) => {
  const isBrown = skinId === 'bubba_joe';
  const baseFill = isBrown
    ? isPushing
      ? '#b35c47'
      : '#9a5f3d'
    : skinId === 'ol_nancy'
    ? isPushing
      ? '#f7bfa8'
      : '#f5d5c0'
    : isPushing
    ? '#fcb89b'
    : '#fed7aa';
  const stroke = isBrown ? '#2e1508' : isPushing ? '#be123c' : '#9a3412';
  const bumAnimClass = isFarting
    ? 'avatar-bum-group avatar-bum-fart'
    : isPushing
    ? 'avatar-bum-group avatar-bum-push'
    : 'avatar-bum-group';

  return (
    <g className={bumAnimClass}>
      {isFarting && (
        <g className="avatar-bum-puff">
          <circle cx="15" cy="31.8" r="2.2" fill="#84cc16" fillOpacity="0.65" />
          <circle cx="21" cy="31.8" r="2.2" fill="#84cc16" fillOpacity="0.65" />
          <circle cx="18" cy="32.4" r="2.6" fill="#a3e635" fillOpacity="0.75" />
        </g>
      )}

      {skinId === 'tina_mae' ? (
        <>
          <path
            d="M18 24.4c-3.8-1.8-9.2-.3-9.2 3.8 0 3 2.8 4.6 6 4.2 1.6-.2 2.7-.8 3.2-1.7.5.9 1.6 1.5 3.2 1.7 3.2.4 6-1.2 6-4.2 0-4.1-5.4-5.6-9.2-3.8z"
            fill={baseFill}
            stroke={stroke}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M11 29.8c1.5 1 3.6 1 5 .2M20 30c1.4.8 3.5.8 5-.2"
            stroke={stroke}
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </>
      ) : (
        <path
          d="M18 24.6c-3.2-1.6-7.6-.1-7.6 3.5 0 2.7 2.2 4.1 4.9 3.7 1.3-.2 2.2-.8 2.7-1.6.5.8 1.4 1.4 2.7 1.6 2.7.4 4.9-1 4.9-3.7 0-3.6-4.4-5.1-7.6-3.5z"
          fill={baseFill}
          stroke={stroke}
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      )}

      <path d="M18 24.4v5.6" stroke={stroke} strokeWidth="1.05" strokeLinecap="round" />

      {skinId === 'big_pete' && (
        <g stroke="#3f2110" strokeWidth="0.85" strokeLinecap="round">
          <path d="M12.5 26.8c.5-.8 1.1-.8 1.4 0M13.5 29c.5-.8 1.1-.8 1.4 0" />
          <path d="M22.1 26.8c.5-.8 1.1-.8 1.4 0M21.1 29c.5-.8 1.1-.8 1.4 0" />
        </g>
      )}

      {(skinId === 'ol_nancy' || skinId === 'bubba_joe') && (
        <g stroke={isBrown ? '#2e1508' : '#b45309'} strokeWidth="0.8" strokeLinecap="round" opacity="0.75">
          <path d="M12 28.8c1.2.8 2.8.8 4 .2M20 29c1.2.6 2.8.6 4-.2" />
        </g>
      )}
    </g>
  );
};

export const PlayerSkinAvatar: React.FC<{
  skinId: PlayerSkinId;
  className?: string;
  isPushing?: boolean;
  isFarting?: boolean;
}> = ({ skinId, className = 'w-9 h-9', isPushing = false, isFarting = false }) => {
  const headAnimClass = isPushing || isFarting ? 'avatar-head-effort' : undefined;
  const activeStroke = isFarting ? '#84cc16' : isPushing ? '#f59e0b' : '#1c1917';

  switch (skinId) {
    case 'ol_nancy':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="32" height="32" rx="9" fill="#2c2521" stroke={activeStroke} strokeWidth="2" />
          <g className={headAnimClass}>
            {/* Silver bun */}
            <circle cx="18" cy="6.5" r="3.8" fill="#d6d3d1" stroke="#1c1917" strokeWidth="1.5" />
            <circle cx="18" cy="15.5" r="7.4" fill="#f5d5c0" stroke="#1c1917" strokeWidth="1.7" />
            {/* Silver curls */}
            <path d="M10.6 13c0-3.8 3.4-6 7.4-6s7.4 2.2 7.4 6" fill="#e7e5e4" stroke="#1c1917" strokeWidth="1.5" />
            {/* Glasses */}
            <circle cx="14.9" cy="15.5" r="2.4" fill="#fffbeb" fillOpacity="0.35" stroke="#78350f" strokeWidth="1.2" />
            <circle cx="21.1" cy="15.5" r="2.4" fill="#fffbeb" fillOpacity="0.35" stroke="#78350f" strokeWidth="1.2" />
            <path d="M17.3 15.5h1.4" stroke="#78350f" strokeWidth="1.2" />
            <circle cx="14.9" cy="15.5" r="0.8" fill="#1c1917" />
            <circle cx="21.1" cy="15.5" r="0.8" fill="#1c1917" />
            {/* Smile & cheek wrinkles */}
            <path d="M12.3 18.6c.7.4 1.3.4 1.7 0M22 18.6c.4.4 1 .4 1.7 0" stroke="#b45309" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M15.8 20c1.3.7 3.1.7 4.4 0" stroke="#1c1917" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <MiniAvatarBum skinId="ol_nancy" isPushing={isPushing} isFarting={isFarting} />
        </svg>
      );
    case 'bubba_joe':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="32" height="32" rx="9" fill="#2e1d11" stroke={activeStroke} strokeWidth="2" />
          <g className={headAnimClass}>
            {/* Brown face */}
            <circle cx="18" cy="15.2" r="7.4" fill="#9a5f3d" stroke="#1c1917" strokeWidth="1.7" />
            {/* Pork-pie hat */}
            <path d="M10 10.6h16l-1.8-4.6H11.8L10 10.6z" fill="#44403c" stroke="#1c1917" strokeWidth="1.5" />
            <path d="M8.5 10.6h19" stroke="#fbbf24" strokeWidth="1.7" strokeLinecap="round" />
            {/* Eyes & silver goatee */}
            <circle cx="15.3" cy="14.5" r="1.1" fill="#1c1917" />
            <circle cx="20.7" cy="14.5" r="1.1" fill="#1c1917" />
            <path d="M15 17.8c1.3 1 4.7 1 6 0" stroke="#1c1917" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M15.4 20.2h5.2l-.9 2.4h-3.4l-.9-2.4z" fill="#d6d3d1" stroke="#1c1917" strokeWidth="1" />
            {/* Tiny brass saxophone bell */}
            <path d="M25 18l3.5 4.4-2 1.2-2.2-2.8" fill="#fbbf24" stroke="#1c1917" strokeWidth="1.1" strokeLinejoin="round" />
          </g>
          <MiniAvatarBum skinId="bubba_joe" isPushing={isPushing} isFarting={isFarting} />
        </svg>
      );
    case 'tina_mae':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="32" height="32" rx="9" fill="#3a192c" stroke={activeStroke} strokeWidth="2" />
          <g className={headAnimClass}>
            {/* Pink anime hairbow + wide cheeks */}
            <ellipse cx="18" cy="15.5" rx="8.2" ry="7.2" fill="#fed7aa" stroke="#1c1917" strokeWidth="1.7" />
            <path d="M10 13.4c0-4.3 3.5-6.8 8-6.8s8 2.5 8 6.8c-2.2-2.1-5.2-2.5-8-2.5s-5.8.4-8 2.5z" fill="#78350f" stroke="#1c1917" strokeWidth="1.5" />
            <polygon points="23.2,6.4 27.8,4.6 26.8,9" fill="#f472b6" stroke="#1c1917" strokeWidth="1.1" />
            <circle cx="15" cy="14.8" r="1.1" fill="#1c1917" />
            <circle cx="21" cy="14.8" r="1.1" fill="#1c1917" />
            <circle cx="13.2" cy="17" r="1.2" fill="#fb7185" fillOpacity="0.6" />
            <circle cx="22.8" cy="17" r="1.2" fill="#fb7185" fillOpacity="0.6" />
            <path d="M15.8 18.4c1.3.8 3.1.8 4.4 0" stroke="#1c1917" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <MiniAvatarBum skinId="tina_mae" isPushing={isPushing} isFarting={isFarting} />
        </svg>
      );
    case 'big_pete':
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="32" height="32" rx="9" fill="#2c2015" stroke={activeStroke} strokeWidth="2" />
          <g className={headAnimClass}>
            {/* Wide face + trucker cap + stubble */}
            <ellipse cx="18" cy="15.6" rx="8" ry="7.3" fill="#fed7aa" stroke="#1c1917" strokeWidth="1.7" />
            <path d="M10 11.2c.9-3.4 4-5.4 8-5.4s7.1 2 8 5.4H10z" fill="#dc2626" stroke="#1c1917" strokeWidth="1.5" />
            <rect x="12.6" y="7.8" width="10.8" height="3" rx="1" fill="#fef3c7" />
            <path d="M9 11.2h18" stroke="#1c1917" strokeWidth="2" strokeLinecap="round" />
            <circle cx="15.3" cy="14.5" r="1.1" fill="#1c1917" />
            <circle cx="20.7" cy="14.5" r="1.1" fill="#1c1917" />
            {/* Grin + stubble */}
            <path d="M14.5 18c1.7 1.3 5.3 1.3 7 0" stroke="#1c1917" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="13.8" cy="19.8" r="0.55" fill="#78350f" />
            <circle cx="18" cy="20.6" r="0.55" fill="#78350f" />
            <circle cx="22.2" cy="19.8" r="0.55" fill="#78350f" />
          </g>
          <MiniAvatarBum skinId="big_pete" isPushing={isPushing} isFarting={isFarting} />
        </svg>
      );
  }
};

export const BumSkinPreviewIcon: React.FC<{ skinId: PlayerSkinId; className?: string }> = ({
  skinId,
  className = 'w-12 h-8'
}) => {
  const isBrown = skinId === 'bubba_joe';
  const fill = isBrown ? '#9a5f3d' : skinId === 'ol_nancy' ? '#f5d5c0' : '#fed7aa';
  const stroke = isBrown ? '#3b1908' : '#9a3412';

  return (
    <svg viewBox="0 0 48 32" fill="none" className={className} aria-hidden="true">
      {/* Left & Right Cheek Mini Silhouette */}
      {skinId === 'tina_mae' ? (
        <>
          <path
            d="M24 9C16 4 4 8 4 17c0 7 6 11 13 10 3.5-.4 6-2 7-4 1 2 3.5 3.6 7 4 7 1 13-3 13-10 0-9-12-13-20-8z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Extra lower flab folds */}
          <path d="M9 21c3 2.5 8 2.5 11 0.5M28 21.5c3 2 8 2 11-0.5" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" />
        </>
      ) : (
        <path
          d="M24 9C17 5 7 9 7 17c0 6 5 9.5 11 8.5 3-.5 5-2 6-3.5 1 1.5 3 3 6 3.5 6 1 11-2.5 11-8.5 0-8-10-12-17-8z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
        />
      )}
      <path d="M24 8v12" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />

      {/* Big Pete Hair */}
      {skinId === 'big_pete' && (
        <g stroke="#3f2110" strokeWidth="1.2" strokeLinecap="round">
          <path d="M12 13c1-1.5 2-1.5 2.5 0M15 17c1-1.5 2-1.5 2.5 0M11 20c1-1.2 2-1.2 2.5 0" />
          <path d="M33 13c1-1.5 2-1.5 2.5 0M30 17c1-1.5 2-1.5 2.5 0M34 20c1-1.2 2-1.2 2.5 0" />
        </g>
      )}

      {/* Ol' Nancy & Bubba Joe Wrinkles */}
      {(skinId === 'ol_nancy' || skinId === 'bubba_joe') && (
        <g stroke={isBrown ? '#3b1908' : '#b45309'} strokeWidth="1.1" strokeLinecap="round" opacity="0.75">
          <path d="M11 19c2.5 1.8 6 1.8 8.5 0.5M12 15.5c2 1 4.5 1 6.5 0" />
          <path d="M28.5 19.5c2.5 1.3 6 1.3 8.5-0.5M29.5 15.5c2 1 4.5 1 6.5 0" />
        </g>
      )}
    </svg>
  );
};
