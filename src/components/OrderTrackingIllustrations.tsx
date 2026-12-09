import React from 'react';
import type { TrackingStageId } from '../utils/orderTracking';

const INK = '#2D2226';
const PINK = '#F49EB8';
const PINK_LIGHT = '#FCE4EC';
const MUTED_SHADOW = '#E6DDE1';

/**
 * Cute closed gift box with pastel sakura pink ribbon & bow (Stage 1: PESANAN DIBUAT).
 */
export function GiftPlacedIllustration({ className = 'w-24 h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Dashed ground line */}
      <line x1="16" y1="84" x2="22" y2="84" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="28" y1="84" x2="94" y2="84" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="100" y1="84" x2="106" y2="84" stroke={INK} strokeWidth="2" strokeLinecap="round" />

      {/* Ribbon bow loops */}
      <path
        d="M57 25C48 14 35 16 37 25C39 31 50 30 57 28"
        fill={PINK}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M63 25C72 14 85 16 83 25C81 31 70 30 63 28"
        fill={PINK}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="54"
        y="21"
        width="12"
        height="9"
        rx="3.5"
        fill={PINK}
        stroke={INK}
        strokeWidth="2.4"
      />

      {/* Gift box body */}
      <rect
        x="32"
        y="42"
        width="56"
        height="41"
        rx="5"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="2.4"
      />
      {/* Subtle soft right-side inner shading */}
      <path d="M82 44V81H85C86.2 81 87 80.2 87 79V46C87 44.8 86.2 44 85 44H82Z" fill={MUTED_SHADOW} />

      {/* Gift box lid */}
      <rect
        x="27"
        y="29"
        width="66"
        height="15"
        rx="5"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="2.4"
      />

      {/* Vertical pink ribbon across lid & box */}
      <rect
        x="53.5"
        y="29"
        width="13"
        height="54"
        fill={PINK}
        stroke={INK}
        strokeWidth="2.4"
      />
      {/* Highlight shimmer on ribbon */}
      <line
        x1="57"
        y1="34"
        x2="57"
        y2="78"
        stroke={PINK_LIGHT}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Cute pastel pink delivery truck in motion (Stage 2: DALAM PENGIRIMAN).
 */
export function DeliveryTruckIllustration({ className = 'w-28 h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Motion speed lines on left */}
      <line x1="6" y1="31" x2="21" y2="31" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="12" y1="38" x2="21" y2="38" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="16" y1="45" x2="21" y2="45" stroke={INK} strokeWidth="2" strokeLinecap="round" />

      {/* Ground line */}
      <line x1="16" y1="84" x2="21" y2="84" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="27" y1="84" x2="122" y2="84" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="128" y1="84" x2="133" y2="84" stroke={INK} strokeWidth="2" strokeLinecap="round" />

      {/* Chassis under-bar */}
      <rect
        x="32"
        y="69"
        width="87"
        height="7"
        rx="2"
        fill={MUTED_SHADOW}
        stroke={INK}
        strokeWidth="2.2"
      />

      {/* Pastel pink cargo container */}
      <rect
        x="26"
        y="27"
        width="55"
        height="43"
        rx="6"
        fill={PINK}
        stroke={INK}
        strokeWidth="2.4"
      />
      {/* White decorative label panel on cargo */}
      <rect
        x="38"
        y="38"
        width="31"
        height="19"
        rx="4"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="2"
      />
      <path
        d="M44 48C46 45.5 48.5 49.5 51 47.2C53 45.5 55.5 49.2 58 47.4C60 46 61.5 48.5 63.5 47.5"
        stroke={INK}
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Truck cabin */}
      <path
        d="M81 40H96C101 40 105.5 43.2 107.2 48L109.5 54H115C118.5 54 121 56.8 121 60.5V70H81V40Z"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Cabin window */}
      <path
        d="M87 45.5H96.5C99.5 45.5 102.2 47.4 103.3 50.2L104.7 54H87V45.5Z"
        fill={PINK_LIGHT}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Cute small headlight */}
      <circle cx="116" cy="61" r="2.2" fill={PINK} stroke={INK} strokeWidth="1.5" />

      {/* Rear wheel */}
      <circle cx="48" cy="74" r="9" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
      <circle cx="48" cy="74" r="4" fill={MUTED_SHADOW} stroke={INK} strokeWidth="1.8" />

      {/* Front wheel */}
      <circle cx="104" cy="74" r="9" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
      <circle cx="104" cy="74" r="4" fill={MUTED_SHADOW} stroke={INK} strokeWidth="1.8" />
    </svg>
  );
}

/**
 * Cute opened gift box with tilted lid & floating pastel pink hearts (Stage 3: PESANAN DITERIMA).
 */
export function GiftDeliveredIllustration({ className = 'w-28 h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 132 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Floating pastel sakura hearts */}
      <path
        d="M83 22C83 18.7 85.8 16.5 88.5 18.2C89.4 18.8 90 19.6 90 19.6C90 19.6 90.6 18.8 91.5 18.2C94.2 16.5 97 18.7 97 22C97 26.2 90 30.2 90 30.2C90 30.2 83 26.2 83 22Z"
        fill={PINK}
      />
      <path
        d="M95 35C95 32.8 96.9 31.4 98.7 32.5C99.3 32.9 99.7 33.4 99.7 33.4C99.7 33.4 100.1 32.9 100.7 32.5C102.5 31.4 104.4 32.8 104.4 35C104.4 37.8 99.7 40.5 99.7 40.5C99.7 40.5 95 37.8 95 35Z"
        fill="#F8BDD0"
      />
      <circle cx="77" cy="31" r="2.2" fill="#F8BDD0" />

      {/* Ground line */}
      <line x1="18" y1="84" x2="23" y2="84" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="29" y1="84" x2="112" y2="84" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="118" y1="84" x2="123" y2="84" stroke={INK} strokeWidth="2" strokeLinecap="round" />

      {/* Tilted opened lid leaning on left */}
      <g transform="rotate(-48 44 60)">
        {/* Bow on tilted lid */}
        <path
          d="M41 44C35 37 26 39 28 45C29.5 48.5 36.5 48 41 46.5"
          fill={PINK}
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M47 44C53 37 62 39 60 45C58.5 48.5 51.5 48 47 46.5"
          fill={PINK}
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <rect
          x="16"
          y="46"
          width="56"
          height="13"
          rx="4"
          fill="#FFFFFF"
          stroke={INK}
          strokeWidth="2.4"
        />
        <rect
          x="38.5"
          y="46"
          width="11"
          height="13"
          fill={PINK}
          stroke={INK}
          strokeWidth="2.2"
        />
      </g>

      {/* Open gift box base on right */}
      <rect
        x="62"
        y="49"
        width="50"
        height="34"
        rx="5"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="2.4"
      />
      <path d="M106 51V81H109C110.2 81 111 80.2 111 79V53C111 51.8 110.2 51 109 51H106Z" fill={MUTED_SHADOW} />
      <rect
        x="81"
        y="49"
        width="12"
        height="34"
        fill={PINK}
        stroke={INK}
        strokeWidth="2.4"
      />
      <line
        x1="84.5"
        y1="54"
        x2="84.5"
        y2="78"
        stroke={PINK_LIGHT}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TrackingStageIllustration({
  stageId,
  className,
}: {
  stageId: TrackingStageId;
  className?: string;
}) {
  switch (stageId) {
    case 'placed':
      return <GiftPlacedIllustration className={className} />;
    case 'on_the_way':
      return <DeliveryTruckIllustration className={className} />;
    case 'delivered':
      return <GiftDeliveredIllustration className={className} />;
  }
}
