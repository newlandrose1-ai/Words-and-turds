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
    <circle cx="16" cy="16" r="11" fill="#d9eef5" stroke="#2b211c" strokeWidth="2.2" />
    <circle cx="16" cy="16" r="6.5" fill="#9bcfe2" stroke="#2b211c" strokeWidth="1.6" />
    <circle cx="16" cy="16" r="2.8" fill="#e97767" stroke="#2b211c" strokeWidth="1.2" />
    <path d="M16 2v5M16 25v5M2 16h5M25 16h5" stroke="#2b211c" strokeWidth="2" strokeLinecap="round" />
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
    case 'double_burger':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M6 12c0-4 4.5-6.5 10-6.5s10 2.5 10 6.5H6z" fill="#e59a4c" stroke="#1c1917" strokeWidth="1.8" />
          <circle cx="12" cy="8.5" r="0.9" fill="#fef3c7" />
          <circle cx="17" cy="7.8" r="0.9" fill="#fef3c7" />
          <circle cx="21" cy="9.2" r="0.9" fill="#fef3c7" />
          <rect x="5" y="12.5" width="22" height="3.2" rx="1.4" fill="#6b3416" stroke="#1c1917" strokeWidth="1.5" />
          <path d="M7 15.6l4 2.2 4-2.2 5 2.4 5-2.4" fill="#facc15" stroke="#b45309" strokeWidth="1.2" />
          <rect x="5" y="17.8" width="22" height="3.2" rx="1.4" fill="#6b3416" stroke="#1c1917" strokeWidth="1.5" />
          <path d="M6 21.5h20v2.5a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-2.5z" fill="#d9893d" stroke="#1c1917" strokeWidth="1.8" />
        </svg>
      );
    case 'truffle_melt':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 17c0-5.5 4.5-9 11-9s11 3.5 11 9v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5z" fill="#8c6d5a" stroke="#1c1917" strokeWidth="2" />
          <path d="M6 16c4 2.5 16 2.5 20 0" stroke="#fef3c7" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M10 12c0-2 3-2 3 0M17 11.5c0-2 3-2 3 0" stroke="#3f2d23" strokeWidth="2" strokeLinecap="round" />
          <circle cx="14" cy="14" r="1.2" fill="#292524" />
        </svg>
      );
    case 'squid_dog':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="11" width="24" height="11" rx="5.5" fill="#d6b48a" stroke="#1c1917" strokeWidth="1.8" />
          <rect x="3" y="13" width="26" height="6.5" rx="3.2" fill="#31224d" stroke="#1c1917" strokeWidth="1.8" />
          <path d="M7 16q3-2.5 6 0t6 0 6 0" stroke="#84cc16" strokeWidth="2" strokeLinecap="round" />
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
    case 'blue_slushie':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M18 8l3.5-4.5" stroke="#e97767" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M8.5 13c1-4 4-6 7.5-6s6.5 2 7.5 6H8.5z" fill="#7dd3fc" stroke="#1c1917" strokeWidth="1.7" />
          <path d="M9 13h14l-2 14H11L9 13z" fill="#0284c7" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="14" cy="19" r="1.4" fill="#e0f2fe" />
          <circle cx="18" cy="22" r="1.1" fill="#bae6fd" />
        </svg>
      );
    case 'boba_milk_tea':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 9V3.5" stroke="#2b211c" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M9 10h14l-2 17H11L9 10z" fill="#e7bc86" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="16" cy="10" rx="7.2" ry="2.2" fill="#fff7e6" stroke="#1c1917" strokeWidth="1.7" />
          <circle cx="13" cy="24" r="1.5" fill="#292524" />
          <circle cx="16.5" cy="24.6" r="1.5" fill="#292524" />
          <circle cx="19.5" cy="23.5" r="1.4" fill="#292524" />
          <circle cx="14.5" cy="21" r="1.3" fill="#451a03" />
        </svg>
      );
    case 'garlic_ramen':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M12 7c-1-2 1-3 0-4M17 7c-1-2 1-3 0-4" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M8 12h16l-2 14H10L8 12z" fill="#faf3e6" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="16" cy="12" rx="8" ry="2.6" fill="#eab308" stroke="#1c1917" strokeWidth="1.7" />
          <circle cx="13.5" cy="12" r="1.2" fill="#65a30d" />
          <circle cx="18.5" cy="12.2" r="1.2" fill="#65a30d" />
          <path d="M12 19h8" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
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
    case 'popcorn_bucket':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M8 14h16l-2.2 13H10.2L8 14z" fill="#e97767" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <path d="M12.5 14l.8 13M19.5 14l-.8 13" stroke="#fffaf0" strokeWidth="2.5" />
          <circle cx="11.5" cy="11.5" r="2.6" fill="#fef9c3" stroke="#b45309" strokeWidth="1.2" />
          <circle cx="16" cy="9.8" r="2.8" fill="#fef08a" stroke="#b45309" strokeWidth="1.2" />
          <circle cx="20.5" cy="11.5" r="2.6" fill="#fef9c3" stroke="#b45309" strokeWidth="1.2" />
        </svg>
      );
    case 'sesame_fries':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="9" y="7" width="3.2" height="12" rx="1" transform="rotate(-8 9 7)" fill="#facc15" stroke="#78350f" strokeWidth="1.2" />
          <rect x="14" y="5.5" width="3.2" height="13" rx="1" fill="#fde047" stroke="#78350f" strokeWidth="1.2" />
          <rect x="19" y="7" width="3.2" height="12" rx="1" transform="rotate(8 19 7)" fill="#facc15" stroke="#78350f" strokeWidth="1.2" />
          <path d="M7 16h18l-2 10H9L7 16z" fill="#dc2626" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="15" cy="11" r="0.8" fill="#1c1917" />
          <circle cx="20" cy="13" r="0.8" fill="#65a30d" />
        </svg>
      );
    case 'pickle_rings':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M6 18h20l-2 8H8L6 18z" fill="#e7e5e4" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="12" cy="14" r="4.2" fill="#84cc16" stroke="#365314" strokeWidth="1.5" />
          <circle cx="12" cy="14" r="1.4" fill="#d9f99d" />
          <circle cx="20" cy="14" r="4.4" fill="none" stroke="#f59e0b" strokeWidth="3.2" />
          <circle cx="20" cy="14" r="4.4" fill="none" stroke="#78350f" strokeWidth="1.1" />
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
    case 't2_boba': // Boba Lounge WC
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 9V3.5" stroke="#2b211c" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M9 10h14l-2 17H11L9 10z" fill="#e7bc86" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="16" cy="10" rx="7.2" ry="2.2" fill="#fff7e6" stroke="#1c1917" strokeWidth="1.7" />
          <circle cx="13" cy="23.5" r="1.5" fill="#292524" />
          <circle cx="16.5" cy="24.2" r="1.5" fill="#292524" />
          <circle cx="19.5" cy="23" r="1.4" fill="#292524" />
        </svg>
      );
    case 't2_barista': // Espresso Booth WC
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M11 6c-1-2 1-3 0-4M16 6c-1-2 1-3 0-4M21 6c-1-2 1-3 0-4" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M7 11h14v8a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6v-8z" fill="#44403c" stroke="#1c1917" strokeWidth="2" />
          <path d="M21 13h3a2.5 2.5 0 0 1 0 5h-3" stroke="#1c1917" strokeWidth="2.2" />
          <ellipse cx="14" cy="11" rx="7" ry="2.2" fill="#92400e" stroke="#1c1917" strokeWidth="1.6" />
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
    big_tony: { bg: '#f6c5af', cap: '#8c7a6b', skin: '#fed7aa', detail: '#2b211c' },
    taco_chad: { bg: '#f6e59d', cap: '#e97767', skin: '#f5b864', detail: '#fff8dc' },
    prune_penny: { bg: '#b8dbd0', cap: '#faf3e6', skin: '#fed7aa', detail: '#6fa87a' },
    gamer_jax: { bg: '#cdc1db', cap: '#78b8d6', skin: '#fde68a', detail: '#38bdf8' },
    chef_rigatoni: { bg: '#f6c5af', cap: '#ffffff', skin: '#fed7aa', detail: '#e97767' },
    boba_bella: { bg: '#f7dec4', cap: '#d98a5f', skin: '#fde6d2', detail: '#451a03' },
    fiber_fiona: { bg: '#b8dbd0', cap: '#84b878', skin: '#fed7aa', detail: '#d9f99d' },
    roast_milo: { bg: '#dfd3c5', cap: '#3b2c25', skin: '#d8a684', detail: '#f59e0b' },
    chili_diablo: { bg: '#f2aba0', cap: '#d96152', skin: '#e97767', detail: '#f6e59d' },
    sir_flushelot: { bg: '#f6e59d', cap: '#f5c242', skin: '#fed7aa', detail: '#d97706' }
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
      ) : competitorId === 'boba_bella' ? (
        <>
          <circle cx="10.5" cy="10.5" r="3" fill="#451a03" stroke="#1c1917" strokeWidth="1.4" />
          <circle cx="21.5" cy="10.5" r="3" fill="#451a03" stroke="#1c1917" strokeWidth="1.4" />
          <path d="M9.5 13.5c2-3.5 11-3.5 13 0H9.5z" fill={c.cap} stroke="#1c1917" strokeWidth="1.5" />
        </>
      ) : competitorId === 'roast_milo' ? (
        <>
          <path d="M8.5 13.5c0-3.5 3.5-6 7.5-6s7.5 2.5 7.5 6H8.5z" fill={c.cap} stroke="#1c1917" strokeWidth="1.5" />
          <rect x="7.5" y="12.5" width="17" height="2.2" rx="1" fill="#b45309" stroke="#1c1917" strokeWidth="1.1" />
        </>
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
      <circle cx="12" cy="12" r="9" fill="#faf3e6" stroke="#2b211c" strokeWidth="2" />
      <polygon
        points="12,5.5 13.8,9.8 18.4,10.2 14.9,13.2 16,17.7 12,15.3 8,17.7 9.1,13.2 5.6,10.2 10.2,9.8"
        fill={fill}
        stroke="#2b211c"
        strokeWidth="1.1"
        strokeLinejoin="round"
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

      {skinId === 'pride_percy' && (
        <g>
          {/* Cheek-wrapping rainbow briefs covering upper/mid cheeks */}
          <path
            d="M11 24.4Q18 25.4 25 24.4L25.6 28.4Q22 28 18 29.6Q14 28 10.4 28.4Z"
            fill="#f87171"
            stroke="#3b231d"
            strokeWidth="0.7"
          />
          <path d="M10.7 25.8Q18 26.8 25.3 25.8" stroke="#facc15" strokeWidth="1.2" />
          <path d="M10.6 27.1Q18 28.1 25.4 27.1" stroke="#4ade80" strokeWidth="1.15" />
          <path d="M11 28.2Q14.5 28 18 29.3Q21.5 28 25 28.2" stroke="#60a5fa" strokeWidth="1.15" />
          <path d="M11 24.4Q18 25.4 25 24.4" stroke="#2b211c" strokeWidth="1.1" strokeLinecap="round" />
          {/* Clear dangling condom on right hip */}
          <g transform="translate(25.2, 25.2) rotate(-8)">
            <ellipse cx="0" cy="0.3" rx="1.6" ry="0.75" fill="#fef3c7" stroke="#452923" strokeWidth="0.6" />
            <path
              d="M-1.1 0.8C-1.3 3.2-1 5.6-.7 7.1C-.4 8.2.4 8.2.7 7.1C1 5.6 1.3 3.2 1.1 0.8Z"
              fill="#fffaf0"
              fillOpacity="0.92"
              stroke="#452923"
              strokeWidth="0.65"
            />
            <circle cx="0" cy="7.7" r="0.6" fill="#fffdf5" stroke="#452923" strokeWidth="0.5" />
          </g>
        </g>
      )}

      {skinId === 'norman_nomad' && (
        <g>
          {/* Dried shit stain smear + flecks on cheeks */}
          <path d="M19 28.4c1.3-.9 3.4-.5 3.9.9.4 1.1-.8 2.1-2.2 1.8-1-.2-1.8-1.4-1.7-2.7z" fill="#6b3e1e" opacity="0.82" />
          <path d="M14.2 29.4c1 .1 1.8.8 1.5 1.6-.3.6-1.5.5-2-.2-.3-.5 0-1.3.5-1.4z" fill="#6b3e1e" opacity="0.7" />
          {/* Raised warts */}
          <circle cx="12.6" cy="27" r="1.05" fill="#b38268" stroke="#5c3b2a" strokeWidth="0.65" />
          <circle cx="23.4" cy="26.8" r="1" fill="#b38268" stroke="#5c3b2a" strokeWidth="0.65" />
          <circle cx="14.2" cy="25.6" r="0.75" fill="#b38268" stroke="#5c3b2a" strokeWidth="0.55" />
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
  const activeStroke = isFarting ? '#65a30d' : isPushing ? '#e97767' : '#2b211c';

  switch (skinId) {
    case 'ol_nancy':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="32" height="32" rx="9" fill="#cdc1db" stroke={activeStroke} strokeWidth="2" />
          <g className={headAnimClass}>
            {/* Silver bun */}
            <circle cx="18" cy="6.5" r="3.8" fill="#e7e5e4" stroke="#2b211c" strokeWidth="1.5" />
            <circle cx="18" cy="15.5" r="7.4" fill="#f5d5c0" stroke="#2b211c" strokeWidth="1.7" />
            {/* Silver curls */}
            <path d="M10.6 13c0-3.8 3.4-6 7.4-6s7.4 2.2 7.4 6" fill="#f5f5f4" stroke="#2b211c" strokeWidth="1.5" />
            {/* Glasses */}
            <circle cx="14.9" cy="15.5" r="2.4" fill="#fffbeb" fillOpacity="0.55" stroke="#78350f" strokeWidth="1.2" />
            <circle cx="21.1" cy="15.5" r="2.4" fill="#fffbeb" fillOpacity="0.55" stroke="#78350f" strokeWidth="1.2" />
            <path d="M17.3 15.5h1.4" stroke="#78350f" strokeWidth="1.2" />
            <circle cx="14.9" cy="15.5" r="0.8" fill="#2b211c" />
            <circle cx="21.1" cy="15.5" r="0.8" fill="#2b211c" />
            {/* Smile & cheek wrinkles */}
            <path d="M12.3 18.6c.7.4 1.3.4 1.7 0M22 18.6c.4.4 1 .4 1.7 0" stroke="#b45309" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M15.8 20c1.3.7 3.1.7 4.4 0" stroke="#2b211c" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <MiniAvatarBum skinId="ol_nancy" isPushing={isPushing} isFarting={isFarting} />
        </svg>
      );
    case 'bubba_joe':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="32" height="32" rx="9" fill="#b8dbd0" stroke={activeStroke} strokeWidth="2" />
          <g className={headAnimClass}>
            {/* Brown face */}
            <circle cx="18" cy="15.2" r="7.4" fill="#9a5f3d" stroke="#2b211c" strokeWidth="1.7" />
            {/* Pork-pie hat */}
            <path d="M10 10.6h16l-1.8-4.6H11.8L10 10.6z" fill="#574a42" stroke="#2b211c" strokeWidth="1.5" />
            <path d="M8.5 10.6h19" stroke="#f6e59d" strokeWidth="1.7" strokeLinecap="round" />
            {/* Eyes & silver goatee */}
            <circle cx="15.3" cy="14.5" r="1.1" fill="#1c1917" />
            <circle cx="20.7" cy="14.5" r="1.1" fill="#1c1917" />
            <path d="M15 17.8c1.3 1 4.7 1 6 0" stroke="#1c1917" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M15.4 20.2h5.2l-.9 2.4h-3.4l-.9-2.4z" fill="#e7e5e4" stroke="#2b211c" strokeWidth="1" />
            {/* Tiny brass saxophone bell */}
            <path d="M25 18l3.5 4.4-2 1.2-2.2-2.8" fill="#fbbf24" stroke="#2b211c" strokeWidth="1.1" strokeLinejoin="round" />
          </g>
          <MiniAvatarBum skinId="bubba_joe" isPushing={isPushing} isFarting={isFarting} />
        </svg>
      );
    case 'tina_mae':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="32" height="32" rx="9" fill="#f6c5af" stroke={activeStroke} strokeWidth="2" />
          <g className={headAnimClass}>
            {/* Pink anime hairbow + wide cheeks */}
            <ellipse cx="18" cy="15.5" rx="8.2" ry="7.2" fill="#fed7aa" stroke="#2b211c" strokeWidth="1.7" />
            <path d="M10 13.4c0-4.3 3.5-6.8 8-6.8s8 2.5 8 6.8c-2.2-2.1-5.2-2.5-8-2.5s-5.8.4-8 2.5z" fill="#78350f" stroke="#2b211c" strokeWidth="1.5" />
            <polygon points="23.2,6.4 27.8,4.6 26.8,9" fill="#f472b6" stroke="#2b211c" strokeWidth="1.1" />
            <circle cx="15" cy="14.8" r="1.1" fill="#2b211c" />
            <circle cx="21" cy="14.8" r="1.1" fill="#2b211c" />
            <circle cx="13.2" cy="17" r="1.2" fill="#e97767" fillOpacity="0.65" />
            <circle cx="22.8" cy="17" r="1.2" fill="#e97767" fillOpacity="0.65" />
            <path d="M15.8 18.4c1.3.8 3.1.8 4.4 0" stroke="#2b211c" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <MiniAvatarBum skinId="tina_mae" isPushing={isPushing} isFarting={isFarting} />
        </svg>
      );
    case 'pride_percy':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="32" height="32" rx="9" fill="#fde2ef" stroke={activeStroke} strokeWidth="2" />
          <g className={headAnimClass}>
            {/* Swept blond/caramel hair + Rainbow sweatband */}
            <circle cx="17.5" cy="15.5" r="7.2" fill="#fed7aa" stroke="#2b211c" strokeWidth="1.7" />
            <path d="M10.4 13.4c.5-4.4 3.4-7 7.4-7 3.6 0 6.2 2.2 6.8 5.6" fill="#d97706" stroke="#2b211c" strokeWidth="1.4" />
            <path d="M10.8 11.4h13.4" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M11 12.6h13" stroke="#4ade80" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M11.4 13.7h12.2" stroke="#60a5fa" strokeWidth="1.1" strokeLinecap="round" />
            <circle cx="15" cy="15.3" r="1.05" fill="#2b211c" />
            <circle cx="20.1" cy="15.3" r="1.05" fill="#2b211c" />
            <path d="M14.8 18.6c1.5 1.2 4 1.2 5.4 0" stroke="#2b211c" strokeWidth="1.35" strokeLinecap="round" />
            {/* Tiny Megaphone */}
            <path d="M22.5 18l7.5-3.4v6.8l-7.5-3.4z" fill="#e97767" stroke="#2b211c" strokeWidth="1.2" strokeLinejoin="round" />
            <rect x="21.5" y="16.8" width="2.2" height="2.4" rx="0.7" fill="#fffaf0" stroke="#2b211c" strokeWidth="1" />
          </g>
          <MiniAvatarBum skinId="pride_percy" isPushing={isPushing} isFarting={isFarting} />
        </svg>
      );
    case 'norman_nomad':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="32" height="32" rx="9" fill="#d7d4be" stroke={activeStroke} strokeWidth="2" />
          <g className={headAnimClass}>
            {/* Subtle yeasty wisp */}
            <path d="M6.5 16c-1.1-1.5.9-3-.2-4.6M29.5 15c1.1-1.5-.9-3 .2-4.6" stroke="#8c9442" strokeWidth="1.05" strokeLinecap="round" opacity="0.65" />
            {/* Face & bushy scruffy beard */}
            <ellipse cx="18" cy="15.8" rx="7.2" ry="7" fill="#edd0b6" stroke="#2b211c" strokeWidth="1.65" />
            <path d="M11.2 17c.5 4.2 3.3 6.2 6.8 6.2s6.3-2 6.8-6.2c-1.7 1.3-4.1 1.8-6.8 1.8s-5.1-.5-6.8-1.8z" fill="#7c634f" stroke="#2b211c" strokeWidth="1.35" strokeLinejoin="round" />
            {/* Slouchy olive knit beanie */}
            <path d="M10.5 12c.7-4.5 3.6-6.8 7.6-6.8 4.2 0 7 2.4 7.4 6.8H10.5z" fill="#6b7b5c" stroke="#2b211c" strokeWidth="1.5" />
            <rect x="9.8" y="10.4" width="16.4" height="2.6" rx="1.2" fill="#829270" stroke="#2b211c" strokeWidth="1.2" />
            {/* Kind eyes & friendly smile through beard */}
            <circle cx="15.2" cy="15" r="1.05" fill="#2b211c" />
            <circle cx="20.8" cy="15" r="1.05" fill="#2b211c" />
            <path d="M15.8 18.2c1.4.9 3 .9 4.4 0" stroke="#fff7eb" strokeWidth="1.15" strokeLinecap="round" />
          </g>
          <MiniAvatarBum skinId="norman_nomad" isPushing={isPushing} isFarting={isFarting} />
        </svg>
      );
    case 'big_pete':
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="32" height="32" rx="9" fill="#f6e59d" stroke={activeStroke} strokeWidth="2" />
          <g className={headAnimClass}>
            {/* Wide face + trucker cap + stubble */}
            <ellipse cx="18" cy="15.6" rx="8" ry="7.3" fill="#fed7aa" stroke="#2b211c" strokeWidth="1.7" />
            <path d="M10 11.2c.9-3.4 4-5.4 8-5.4s7.1 2 8 5.4H10z" fill="#e97767" stroke="#2b211c" strokeWidth="1.5" />
            <rect x="12.6" y="7.8" width="10.8" height="3" rx="1" fill="#fffaf0" />
            <path d="M9 11.2h18" stroke="#2b211c" strokeWidth="2" strokeLinecap="round" />
            <circle cx="15.3" cy="14.5" r="1.1" fill="#2b211c" />
            <circle cx="20.7" cy="14.5" r="1.1" fill="#2b211c" />
            {/* Grin + stubble */}
            <path d="M14.5 18c1.7 1.3 5.3 1.3 7 0" stroke="#2b211c" strokeWidth="1.4" strokeLinecap="round" />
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
  const isSenior = skinId === 'ol_nancy';
  const isFlabby = skinId === 'tina_mae';
  const isNomad = skinId === 'norman_nomad';
  const uid = `bum-mini-${skinId}`;

  const hi = isBrown ? '#d69d7b' : isSenior ? '#fdf5ec' : isNomad ? '#f5e0ce' : '#fff1e5';
  const mid = isBrown ? '#b07452' : isSenior ? '#f1d4be' : isNomad ? '#e2b89a' : '#f7c8ad';
  const shadow = isBrown ? '#854e32' : isSenior ? '#d8ab90' : isNomad ? '#c18e6f' : '#e2a384';
  const contour = isBrown ? 'rgba(66, 34, 20, 0.6)' : isNomad ? 'rgba(116, 72, 48, 0.56)' : 'rgba(136, 86, 68, 0.52)';

  return (
    <svg viewBox="0 0 48 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={uid} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="60%" stopColor={mid} />
          <stop offset="100%" stopColor={shadow} />
        </radialGradient>
      </defs>

      {/* Left & Right Cheek Silhouette */}
      {isFlabby ? (
        <>
          <path
            d="M24 9C16 4 4 8 4 17c0 7 6 11 13 10 3.5-.4 5.4-1.8 6.4-3.8.3.1.9.1 1.2 0 1 2 2.9 3.4 6.4 3.8 7 1 13-3 13-10 0-9-12-13-20-8z"
            fill={`url(#${uid})`}
            stroke={contour}
            strokeWidth="1.45"
          />
          <path
            d="M9 21.2c3 2.3 8 2.3 11 0.5M28 21.7c3 1.8 8 1.8 11-0.5"
            stroke={contour}
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </>
      ) : (
        <path
          d="M24 9C17 5 7 9 7 17c0 6 5 9.5 11 8.5 2.7-.4 4.4-1.7 5.4-3.2.4.1.8.1 1.2 0 1 1.5 2.7 2.8 5.4 3.2 6 1 11-2.5 11-8.5 0-8-10-12-17-8z"
          fill={`url(#${uid})`}
          stroke={contour}
          strokeWidth="1.45"
        />
      )}

      {/* Soft inner crease */}
      <path d="M24 8.5v9.5" stroke={contour} strokeWidth="1.2" strokeLinecap="round" />

      {/* Wet sheen highlights */}
      <ellipse cx="15.5" cy="13.2" rx="3.4" ry="1.8" transform="rotate(-14 15.5 13.2)" fill="#fffaf4" opacity={isBrown ? 0.22 : 0.45} />
      <ellipse cx="32.5" cy="13.2" rx="3.4" ry="1.8" transform="rotate(14 32.5 13.2)" fill="#fffaf4" opacity={isBrown ? 0.22 : 0.45} />

      {/* Big Pete subtle hair */}
      {skinId === 'big_pete' && (
        <g stroke="rgba(78, 44, 24, 0.45)" strokeWidth="1" strokeLinecap="round">
          <path d="M12 14c.9-1.3 1.8-1.3 2.2 0M15 18c.9-1.3 1.8-1.3 2.2 0" />
          <path d="M33.8 14c.9-1.3 1.8-1.3 2.2 0M30.8 18c.9-1.3 1.8-1.3 2.2 0" />
        </g>
      )}

      {/* Ol' Nancy & Bubba Joe soft wrinkles */}
      {(isSenior || isBrown) && (
        <g stroke={contour} strokeWidth="0.95" strokeLinecap="round" opacity="0.72">
          <path d="M11 19c2.5 1.6 6 1.6 8.5 0.4M12 15.6c2 .9 4.5.9 6.5 0" />
          <path d="M28.5 19.4c2.5 1.2 6 1.2 8.5-0.4M29.5 15.6c2 .9 4.5.9 6.5 0" />
        </g>
      )}

      {/* Pride Month Percy cheek-wrapping rainbow briefs & prominent dangling condom */}
      {skinId === 'pride_percy' && (
        <g>
          <defs>
            <clipPath id={`${uid}-briefs`}>
              <path d="M10.5 7.4Q24 9.5 37.5 7.4C40.5 11.4 41.4 16.2 39.2 19.6C35 19.1 29.5 19.6 24 22.3C18.5 19.6 13 19.1 8.8 19.6C6.6 16.2 7.5 11.4 10.5 7.4Z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${uid}-briefs)`}>
            <path d="M6 7.4Q24 9.5 42 7.4L42 10.6Q24 12.7 6 10.6Z" fill="#f87171" />
            <path d="M6 10.4Q24 12.5 42 10.4L42 13.4Q24 15.5 6 13.4Z" fill="#fb923c" />
            <path d="M6 13.2Q24 15.3 42 13.2L42 16.2Q24 18.3 6 16.2Z" fill="#facc15" />
            <path d="M6 16Q24 18.1 42 16L42 19Q24 21.1 6 19Z" fill="#4ade80" />
            <path d="M6 18.8Q24 20.9 42 18.8L42 23.2Q24 25.3 6 23.2Z" fill="#60a5fa" />
            <path d="M10 7.2Q24 9.3 38 7.2L38.6 9.5Q24 11.6 9.4 9.5Z" fill="#2b211c" fillOpacity="0.88" />
            <path d="M24 9.2v13" stroke="rgba(43,33,28,0.42)" strokeWidth="0.9" />
          </g>
          <path
            d="M10.5 7.4Q24 9.5 37.5 7.4C40.5 11.4 41.4 16.2 39.2 19.6C35 19.1 29.5 19.6 24 22.3C18.5 19.6 13 19.1 8.8 19.6C6.6 16.2 7.5 11.4 10.5 7.4Z"
            fill="none"
            stroke="#3b231d"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          <g transform="translate(38.5, 9.2) rotate(-7)">
            <path d="M-1.8-2.6L1.7-3L2.1-.3L-1.7 0Z" fill="#fde047" stroke="#452923" strokeWidth="0.6" />
            <ellipse cx="0" cy="0.6" rx="2.5" ry="1.05" fill="#fef3c7" stroke="#452923" strokeWidth="0.75" />
            <path
              d="M-1.75 1.2C-2.1 5.6-1.9 10.5-1.1 13.8C-.9 15.2.9 15.2 1.1 13.8C1.9 10.5 2.1 5.6 1.75 1.2Z"
              fill="#fffaf0"
              fillOpacity="0.9"
              stroke="#452923"
              strokeWidth="0.8"
            />
            <ellipse cx="0" cy="14.5" rx="0.9" ry="1.15" fill="#fffdf5" stroke="#452923" strokeWidth="0.65" />
            <path d="M-.7 3L-.7 11.5" stroke="#ffffff" strokeWidth="0.75" strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* Norman the Nomad warts & dried shit stain */}
      {skinId === 'norman_nomad' && (
        <g>
          {/* Dried fecal smear on right inner-lower cheek + smudge on left */}
          <path
            d="M27 16.5c2.2-1.8 6.4-.8 7.5 1.8.8 2-1.3 4.2-4.2 3.8-2.2-.3-3.6-2.5-3.3-5.6z"
            fill="#663a1c"
            fillOpacity="0.82"
          />
          <path d="M28.6 18.8c1.5-.8 3.2-.2 4.1 1" stroke="#45240e" strokeWidth="1" strokeLinecap="round" opacity="0.75" />
          <path d="M16.5 18.8c2 .2 3.4 1.6 2.8 3.1-.5 1.2-2.6 1.1-3.6-.3-.6-.9-.2-2.6.8-2.8z" fill="#6e4020" fillOpacity="0.7" />
          <circle cx="35.6" cy="16" r="0.8" fill="#5e361a" opacity="0.8" />
          {/* Raised bumpy warts */}
          <circle cx="12.2" cy="14.2" r="1.5" fill="#b38268" stroke="#5c3b2a" strokeWidth="0.75" />
          <circle cx="15" cy="15.5" r="1" fill="#b38268" stroke="#5c3b2a" strokeWidth="0.65" />
          <circle cx="11.8" cy="20.4" r="1.35" fill="#b38268" stroke="#5c3b2a" strokeWidth="0.75" />
          <circle cx="36" cy="12.8" r="1.45" fill="#b38268" stroke="#5c3b2a" strokeWidth="0.75" />
          <circle cx="38.2" cy="19.6" r="1.25" fill="#b38268" stroke="#5c3b2a" strokeWidth="0.7" />
        </g>
      )}
    </svg>
  );
};

export const CharacterPortraitCircle: React.FC<{
  skinId: PlayerSkinId;
  className?: string;
}> = ({ skinId, className = 'w-16 h-16' }) => {
  const paletteBySkin: Record<
    PlayerSkinId,
    { bgTop: string; bgBottom: string; glow: string; shirt: string; shirtShade: string }
  > = {
    ol_nancy: {
      bgTop: '#ece4f4',
      bgBottom: '#c6b6d8',
      glow: '#fff7ea',
      shirt: '#b8a8cf',
      shirtShade: '#8b79a6'
    },
    bubba_joe: {
      bgTop: '#e3f3ed',
      bgBottom: '#acd2c4',
      glow: '#fff9e6',
      shirt: '#4d7c6b',
      shirtShade: '#35594c'
    },
    tina_mae: {
      bgTop: '#fde9df',
      bgBottom: '#f2bca6',
      glow: '#fffaf0',
      shirt: '#f48fb1',
      shirtShade: '#c95c84'
    },
    big_pete: {
      bgTop: '#fdf3c7',
      bgBottom: '#ebd07a',
      glow: '#fffdf2',
      shirt: '#e97767',
      shirtShade: '#b84b3c'
    },
    pride_percy: {
      bgTop: '#fde8f3',
      bgBottom: '#f2c3dc',
      glow: '#fffaf5',
      shirt: '#f472b6',
      shirtShade: '#db2777'
    },
    norman_nomad: {
      bgTop: '#ece9d8',
      bgBottom: '#c9c2a4',
      glow: '#fcf9eb',
      shirt: '#7a6c5a',
      shirtShade: '#54483a'
    }
  };

  const p = paletteBySkin[skinId] || paletteBySkin.big_pete;
  const gradId = `portrait-bg-${skinId}`;
  const glowId = `portrait-light-${skinId}`;
  const clipId = `portrait-clip-${skinId}`;

  return (
    <div
      className={`rounded-full overflow-hidden border-2 border-[#5a463a] shadow-[0_4px_12px_rgba(59,44,34,0.18),inset_0_2px_6px_rgba(255,255,255,0.7)] shrink-0 ${className}`}
    >
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full block" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.bgTop} />
            <stop offset="100%" stopColor={p.bgBottom} />
          </linearGradient>
          <radialGradient id={glowId} cx="34%" cy="24%" r="65%">
            <stop offset="0%" stopColor={p.glow} stopOpacity="0.92" />
            <stop offset="55%" stopColor={p.glow} stopOpacity="0.24" />
            <stop offset="100%" stopColor="#2b211c" stopOpacity="0.12" />
          </radialGradient>
          <clipPath id={clipId}>
            <circle cx="32" cy="32" r="32" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <rect width="64" height="64" fill={`url(#${gradId})`} />
          <rect width="64" height="64" fill={`url(#${glowId})`} />

          {/* Soft Grounded Shoulder Bust */}
          <path
            d="M11 66c2-11 10-17 21-17s19 6 21 17H11z"
            fill={p.shirt}
            stroke="#2b211c"
            strokeWidth="2"
          />
          <path
            d="M16 66c2.5-8 8.5-12 16-12s13.5 4 16 12"
            fill={p.shirtShade}
            fillOpacity="0.3"
          />

          {skinId === 'ol_nancy' && (
            <g>
              {/* Neck */}
              <rect x="27" y="42" width="10" height="9" rx="4" fill="#eed0bc" stroke="#2b211c" strokeWidth="1.6" />
              {/* Pearl necklace */}
              <circle cx="27" cy="50" r="1.5" fill="#fffaf0" stroke="#7c6556" strokeWidth="0.7" />
              <circle cx="30.3" cy="51.2" r="1.5" fill="#fffaf0" stroke="#7c6556" strokeWidth="0.7" />
              <circle cx="33.7" cy="51.2" r="1.5" fill="#fffaf0" stroke="#7c6556" strokeWidth="0.7" />
              <circle cx="37" cy="50" r="1.5" fill="#fffaf0" stroke="#7c6556" strokeWidth="0.7" />
              {/* Silver bun */}
              <circle cx="32" cy="11.5" r="7.5" fill="#e7e5e4" stroke="#2b211c" strokeWidth="1.8" />
              <path d="M27.5 9.5c2.5-2 6.5-2 9 0" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.75" />
              {/* Face */}
              <ellipse cx="32" cy="30" rx="13.5" ry="14" fill="#f5d5c0" stroke="#2b211c" strokeWidth="1.9" />
              {/* Soft cheek highlight */}
              <ellipse cx="26.5" cy="24.5" rx="4.5" ry="2.6" fill="#ffffff" fillOpacity="0.32" />
              {/* Silver curled hair */}
              <path
                d="M18.2 27.5c0-8.2 6.2-13.5 13.8-13.5s13.8 5.3 13.8 13.5c-2.6-3.8-7-5.5-13.8-5.5s-11.2 1.7-13.8 5.5z"
                fill="#f5f5f4"
                stroke="#2b211c"
                strokeWidth="1.8"
              />
              {/* Round spectacles */}
              <circle cx="26" cy="29.5" r="4.6" fill="#fffbeb" fillOpacity="0.52" stroke="#78350f" strokeWidth="1.7" />
              <circle cx="38" cy="29.5" r="4.6" fill="#fffbeb" fillOpacity="0.52" stroke="#78350f" strokeWidth="1.7" />
              <path d="M30.6 29.5h2.8" stroke="#78350f" strokeWidth="1.6" />
              <circle cx="26" cy="29.5" r="1.4" fill="#2b211c" />
              <circle cx="38" cy="29.5" r="1.4" fill="#2b211c" />
              <circle cx="25.2" cy="28.7" r="0.55" fill="#ffffff" />
              <circle cx="37.2" cy="28.7" r="0.55" fill="#ffffff" />
              {/* Rosy cheeks & gentle laugh wrinkles */}
              <ellipse cx="22.5" cy="34.2" rx="2.6" ry="1.5" fill="#e97767" fillOpacity="0.45" />
              <ellipse cx="41.5" cy="34.2" rx="2.6" ry="1.5" fill="#e97767" fillOpacity="0.45" />
              <path d="M24.5 36.2c.8.8 1.4 1.3 2 1.5M39.5 36.2c-.8.8-1.4 1.3-2 1.5" stroke="#b47858" strokeWidth="1.1" strokeLinecap="round" />
              {/* Smile */}
              <path d="M27.8 37.8c2.2 1.7 6.2 1.7 8.4 0" stroke="#2b211c" strokeWidth="1.7" strokeLinecap="round" />
            </g>
          )}

          {skinId === 'bubba_joe' && (
            <g>
              {/* Neck */}
              <rect x="26.5" y="42" width="11" height="9" rx="4" fill="#8b5233" stroke="#2b211c" strokeWidth="1.6" />
              {/* Face */}
              <ellipse cx="32" cy="30.5" rx="13.8" ry="14" fill="#9a5f3d" stroke="#2b211c" strokeWidth="1.9" />
              {/* Soft overhead light on forehead/cheek */}
              <ellipse cx="26.8" cy="25.5" rx="4.6" ry="2.6" fill="#ffd9b3" fillOpacity="0.28" />
              {/* Pork-pie hat */}
              <path d="M17.5 21.5h29l-3.4-9.5H20.9l-3.4 9.5z" fill="#574a42" stroke="#2b211c" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M18.8 19.2h26.4" stroke="#f6e59d" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M14 21.8h36" stroke="#2b211c" strokeWidth="2.8" strokeLinecap="round" />
              {/* Brows & eyes */}
              <path d="M22.5 26.2c1.8-1 3.8-1 5.4 0M36.1 26.2c1.6-1 3.6-1 5.4 0" stroke="#1c1917" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="26.2" cy="29.5" r="1.7" fill="#1c1917" />
              <circle cx="37.8" cy="29.5" r="1.7" fill="#1c1917" />
              <circle cx="25.6" cy="28.9" r="0.6" fill="#ffffff" />
              <circle cx="37.2" cy="28.9" r="0.6" fill="#ffffff" />
              {/* Smile & silver goatee */}
              <path d="M27.2 35.8c2.6 1.8 7 1.8 9.6 0" stroke="#1c1917" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M27 39.2h10l-1.8 4.8h-6.4L27 39.2z" fill="#e7e5e4" stroke="#2b211c" strokeWidth="1.4" strokeLinejoin="round" />
              {/* Brass saxophone bell */}
              <path d="M47 41l7 8.5-4.4 2.6-4.4-5.8" fill="#fbbf24" stroke="#2b211c" strokeWidth="1.6" strokeLinejoin="round" />
            </g>
          )}

          {skinId === 'tina_mae' && (
            <g>
              {/* Neck */}
              <rect x="26.5" y="42" width="11" height="9" rx="4" fill="#f7c89c" stroke="#2b211c" strokeWidth="1.6" />
              {/* Back hair bob */}
              <path d="M16 28c0-9 7-15 16-15s16 6 16 15v10c-3 2-7 3-16 3s-13-1-16-3V28z" fill="#78350f" stroke="#2b211c" strokeWidth="1.8" />
              {/* Face */}
              <ellipse cx="32" cy="31" rx="14.6" ry="13.2" fill="#fed7aa" stroke="#2b211c" strokeWidth="1.9" />
              {/* Soft forehead highlight */}
              <ellipse cx="27" cy="25.5" rx="4.8" ry="2.4" fill="#ffffff" fillOpacity="0.34" />
              {/* Bangs */}
              <path
                d="M17.4 27.2c1-7 6.8-11.2 14.6-11.2s13.6 4.2 14.6 11.2c-4.2-3.4-9.2-4.2-14.6-4.2s-10.4.8-14.6 4.2z"
                fill="#78350f"
                stroke="#2b211c"
                strokeWidth="1.7"
              />
              {/* Pink anime hairbow */}
              <polygon points="41.5,14.5 50.5,10.5 48.2,19" fill="#f472b6" stroke="#2b211c" strokeWidth="1.5" strokeLinejoin="round" />
              <circle cx="42" cy="15.8" r="2.1" fill="#fbcfe8" stroke="#2b211c" strokeWidth="1.2" />
              {/* Bright eyes & rosy wide cheeks */}
              <circle cx="26" cy="30" r="1.8" fill="#2b211c" />
              <circle cx="38" cy="30" r="1.8" fill="#2b211c" />
              <circle cx="25.3" cy="29.2" r="0.65" fill="#ffffff" />
              <circle cx="37.3" cy="29.2" r="0.65" fill="#ffffff" />
              <ellipse cx="21.8" cy="34.2" rx="3" ry="1.8" fill="#e97767" fillOpacity="0.58" />
              <ellipse cx="42.2" cy="34.2" rx="3" ry="1.8" fill="#e97767" fillOpacity="0.58" />
              <path d="M27.8 36.8c2.3 1.8 6.1 1.8 8.4 0" stroke="#2b211c" strokeWidth="1.7" strokeLinecap="round" />
            </g>
          )}

          {skinId === 'big_pete' && (
            <g>
              {/* Neck */}
              <rect x="25.5" y="42" width="13" height="9" rx="4" fill="#f7c89c" stroke="#2b211c" strokeWidth="1.6" />
              {/* Face */}
              <ellipse cx="32" cy="31" rx="14.5" ry="13.5" fill="#fed7aa" stroke="#2b211c" strokeWidth="1.9" />
              {/* Soft cheek highlight */}
              <ellipse cx="26.5" cy="25.5" rx="4.5" ry="2.4" fill="#ffffff" fillOpacity="0.3" />
              {/* Trucker cap */}
              <path d="M17.2 22.5c1.5-6.6 7-10.5 14.8-10.5s13.3 3.9 14.8 10.5H17.2z" fill="#e97767" stroke="#2b211c" strokeWidth="1.8" />
              <rect x="22.5" y="15.2" width="19" height="6" rx="2" fill="#fffaf0" stroke="#2b211c" strokeWidth="1.2" />
              <path d="M15 22.5h34" stroke="#2b211c" strokeWidth="3" strokeLinecap="round" />
              {/* Eyes */}
              <circle cx="26.2" cy="29.2" r="1.75" fill="#2b211c" />
              <circle cx="37.8" cy="29.2" r="1.75" fill="#2b211c" />
              <circle cx="25.6" cy="28.6" r="0.6" fill="#ffffff" />
              <circle cx="37.2" cy="28.6" r="0.6" fill="#ffffff" />
              {/* Shameless grin + stubble */}
              <path d="M25.5 35.8c3.2 2.4 9.8 2.4 13 0" stroke="#2b211c" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="24" cy="39.5" r="0.85" fill="#78350f" />
              <circle cx="28" cy="40.8" r="0.85" fill="#78350f" />
              <circle cx="32" cy="41.2" r="0.85" fill="#78350f" />
              <circle cx="36" cy="40.8" r="0.85" fill="#78350f" />
              <circle cx="40" cy="39.5" r="0.85" fill="#78350f" />
            </g>
          )}

          {skinId === 'pride_percy' && (
            <g>
              {/* Rainbow shoulder strap accents */}
              <rect x="17" y="51" width="5" height="14" fill="#facc15" stroke="#2b211c" strokeWidth="1.2" />
              <rect x="42" y="51" width="5" height="14" fill="#60a5fa" stroke="#2b211c" strokeWidth="1.2" />
              {/* Neck */}
              <rect x="26" y="41.5" width="11" height="9" rx="4" fill="#f7c89c" stroke="#2b211c" strokeWidth="1.6" />
              {/* Hair & Face */}
              <path d="M18 25c0-8.8 6-14 13.5-14 6.5 0 12 4 13 11.5" fill="#d97706" stroke="#2b211c" strokeWidth="1.8" />
              <ellipse cx="31" cy="30.5" rx="13" ry="13.5" fill="#fed7aa" stroke="#2b211c" strokeWidth="1.9" />
              <ellipse cx="26" cy="25" rx="4.2" ry="2.2" fill="#ffffff" fillOpacity="0.32" />
              {/* Rainbow Parade Headband */}
              <path d="M18.2 21.5c4-1.5 21.5-1.5 25.5 0" stroke="#f87171" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M18.4 23.6c4-1.4 21-1.4 25 0" stroke="#4ade80" strokeWidth="2.3" strokeLinecap="round" />
              <path d="M18.8 25.4c3.8-1.2 20-1.2 24.2 0" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" />
              {/* Bright Eyes & Parade Smile */}
              <circle cx="25.5" cy="29.8" r="1.7" fill="#2b211c" />
              <circle cx="35.8" cy="29.8" r="1.7" fill="#2b211c" />
              <circle cx="25" cy="29.1" r="0.6" fill="#ffffff" />
              <circle cx="35.3" cy="29.1" r="0.6" fill="#ffffff" />
              <path d="M25.5 35.8c2.6 2.2 7.8 2.2 10.4 0" stroke="#2b211c" strokeWidth="1.8" strokeLinecap="round" />
              {/* Signature Megaphone held up on right */}
              <g transform="translate(40, 32) rotate(-14)">
                <rect x="-2" y="2" width="4.5" height="6.5" rx="1.4" fill="#fffaf0" stroke="#2b211c" strokeWidth="1.3" />
                <path d="M1 -2L15 -8.5V9.5L1 3Z" fill="#e97767" stroke="#2b211c" strokeWidth="1.5" strokeLinejoin="round" />
                <ellipse cx="15" cy="0.5" rx="2.4" ry="8.8" fill="#fcf4ce" stroke="#2b211c" strokeWidth="1.4" />
                <path d="M18 -3.5c1.8 1.6 1.8 6.4 0 8" stroke="#ec4899" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            </g>
          )}

          {skinId === 'norman_nomad' && (
            <g>
              {/* Patched flannel coat lapel / collar */}
              <path d="M18 51l6 7h16l6-7" fill="#6b7b5c" stroke="#2b211c" strokeWidth="1.5" strokeLinejoin="round" />
              <rect x="17" y="57" width="6.5" height="5" rx="1" transform="rotate(-12 17 57)" fill="#b89f78" stroke="#2b211c" strokeWidth="1.1" />
              {/* Subtle drifting yeasty stink wisps */}
              <g stroke="#929a44" strokeWidth="1.6" strokeLinecap="round" opacity="0.62">
                <path d="M10.5 41c-2.2-3.4 1.6-6.2-.8-9.8" />
                <path d="M53.5 39c2.2-3.4-1.6-6.2.8-9.8" />
                <path d="M51 22c1.8-2.6-1-4.8.6-7.4" />
              </g>
              {/* Neck */}
              <rect x="26.5" y="42" width="11" height="9" rx="4" fill="#dfc0a4" stroke="#2b211c" strokeWidth="1.6" />
              {/* Scruffy side hair tufts peeking out of beanie */}
              <path d="M17.5 24c-2.4 2-2.6 5.6-1 8M46.5 24c2.4 2 2.6 5.6 1 8" stroke="#6c5644" strokeWidth="2.4" strokeLinecap="round" />
              {/* Face */}
              <ellipse cx="32" cy="30.5" rx="13.8" ry="13.5" fill="#edd0b6" stroke="#2b211c" strokeWidth="1.9" />
              <ellipse cx="26.5" cy="25.5" rx="4.2" ry="2.2" fill="#ffffff" fillOpacity="0.28" />
              {/* Bushy scruffy beard + mustache */}
              <path
                d="M18.6 32.5c.8 7.8 6.4 11.8 13.4 11.8s12.6-4 13.4-11.8c-3.2 2.4-7.8 3.2-13.4 3.2s-10.2-.8-13.4-3.2z"
                fill="#7c634f"
                stroke="#2b211c"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              {/* Salt-and-pepper scruff speckles in beard */}
              <path d="M23 39l1.2 1.8M31 41.5v2M40 38.5l-1 1.8" stroke="#d6cfc2" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
              {/* Slouchy moss-green knit beanie with ribbed brim */}
              <path
                d="M17.5 22.5c1-8.5 6.8-13 14.5-13 8.2 0 13.8 4.8 14.5 13H17.5z"
                fill="#6b7b5c"
                stroke="#2b211c"
                strokeWidth="1.85"
                strokeLinejoin="round"
              />
              <rect x="16.5" y="19" width="31" height="5.2" rx="2.4" fill="#829270" stroke="#2b211c" strokeWidth="1.6" />
              <path d="M22 19.2v4.8M27 19.2v4.8M32 19.2v4.8M37 19.2v4.8M42 19.2v4.8" stroke="#4c5940" strokeWidth="1.05" opacity="0.7" />
              {/* Warm, kind eyes + crooked friendly smile */}
              <path d="M23 26.2c1.8-.9 3.8-.9 5.4 0M35.6 26.2c1.6-.9 3.6-.9 5.4 0" stroke="#4a382b" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="26" cy="29.4" r="1.7" fill="#2b211c" />
              <circle cx="38" cy="29.4" r="1.7" fill="#2b211c" />
              <circle cx="25.4" cy="28.7" r="0.6" fill="#ffffff" />
              <circle cx="37.4" cy="28.7" r="0.6" fill="#ffffff" />
              {/* Gentle nose & warm grin peeking through beard */}
              <ellipse cx="32" cy="31.8" rx="2.4" ry="1.6" fill="#dfb392" stroke="#2b211c" strokeWidth="1.2" />
              <path d="M27.6 35.6c2.6 1.7 6.4 1.7 9 0" stroke="#fff7eb" strokeWidth="1.7" strokeLinecap="round" />
            </g>
          )}

          {/* Soft circular inner highlight vignette */}
          <circle cx="32" cy="32" r="31" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  );
};
