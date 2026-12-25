import React from 'react';

interface CrabSpriteProps {
  variant?: 'coral' | 'gold';
  hit?: boolean;
  waving?: boolean;
  className?: string;
}

export const CrabSprite: React.FC<CrabSpriteProps> = ({
  variant = 'coral',
  hit = false,
  waving = true,
  className = '',
}) => {
  const isGold = variant === 'gold';

  const shellMain = isGold ? '#fbbf24' : '#fb5c68';
  const shellDark = isGold ? '#d97706' : '#d62847';
  const shellHighlight = isGold ? '#fef08a' : '#ffa4ab';
  const belly = isGold ? '#fffbeb' : '#ffe3e6';
  const cheek = isGold ? '#fb7185' : '#ff99a8';
  const clawMain = isGold ? '#f59e0b' : '#f43f5e';

  return (
    <svg
      viewBox="0 0 140 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Cute little legs (left) */}
      <g stroke={shellDark} strokeWidth="7" strokeLinecap="round">
        <path d="M36 74 Q22 80 18 93" />
        <path d="M40 84 Q28 92 26 103" />
        <path d="M48 90 Q40 99 40 107" />
      </g>
      <g stroke={shellMain} strokeWidth="3.5" strokeLinecap="round">
        <path d="M36 74 Q22 80 18 93" />
        <path d="M40 84 Q28 92 26 103" />
        <path d="M48 90 Q40 99 40 107" />
      </g>

      {/* Cute little legs (right) */}
      <g stroke={shellDark} strokeWidth="7" strokeLinecap="round">
        <path d="M104 74 Q118 80 122 93" />
        <path d="M100 84 Q112 92 114 103" />
        <path d="M92 90 Q100 99 100 107" />
      </g>
      <g stroke={shellMain} strokeWidth="3.5" strokeLinecap="round">
        <path d="M104 74 Q118 80 122 93" />
        <path d="M100 84 Q112 92 114 103" />
        <path d="M92 90 Q100 99 100 107" />
      </g>

      {/* Left Claw */}
      <g className={waving && !hit ? 'animate-claw-left' : ''}>
        <path
          d="M36 62 Q22 58 21 44"
          stroke={shellDark}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M36 62 Q22 58 21 44"
          stroke={shellMain}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M21 48 C6 45 4 24 19 20 C17 31 24 35 28 28 C33 34 32 45 21 48 Z"
          fill={clawMain}
          stroke={shellDark}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <ellipse cx="14" cy="31" rx="4" ry="2.2" transform="rotate(-25 14 31)" fill={shellHighlight} opacity="0.7" />
      </g>

      {/* Right Claw */}
      <g className={waving && !hit ? 'animate-claw-right' : ''}>
        <path
          d="M104 62 Q118 58 119 44"
          stroke={shellDark}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M104 62 Q118 58 119 44"
          stroke={shellMain}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M119 48 C134 45 136 24 121 20 C123 31 116 35 112 28 C107 34 108 45 119 48 Z"
          fill={clawMain}
          stroke={shellDark}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <ellipse cx="126" cy="31" rx="4" ry="2.2" transform="rotate(25 126 31)" fill={shellHighlight} opacity="0.7" />
      </g>

      {/* Eye Stalks */}
      <line x1="56" y1="45" x2="52" y2="27" stroke={shellDark} strokeWidth="7" strokeLinecap="round" />
      <line x1="56" y1="45" x2="52" y2="27" stroke={shellMain} strokeWidth="3.5" strokeLinecap="round" />
      <line x1="84" y1="45" x2="88" y2="27" stroke={shellDark} strokeWidth="7" strokeLinecap="round" />
      <line x1="84" y1="45" x2="88" y2="27" stroke={shellMain} strokeWidth="3.5" strokeLinecap="round" />

      {/* Main Round Shell */}
      <ellipse
        cx="70"
        cy="68"
        rx="40"
        ry="29"
        fill={shellMain}
        stroke={shellDark}
        strokeWidth="3.8"
      />

      {/* Shell Top Highlight */}
      <ellipse cx="70" cy="52" rx="22" ry="7" fill={shellHighlight} opacity="0.55" />

      {/* Warm Belly Curve */}
      <path
        d="M44 76 C52 91 88 91 96 76 C88 81 52 81 44 76 Z"
        fill={belly}
        opacity="0.88"
      />

      {/* Eyes */}
      {hit ? (
        <g stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round">
          {/* Happy bonked X / squint eyes */}
          <path d="M46 23 L57 31" />
          <path d="M57 23 L46 31" />
          <path d="M83 23 L94 31" />
          <path d="M94 23 L83 31" />
        </g>
      ) : (
        <g>
          <circle cx="51" cy="25" r="10.5" fill="#ffffff" stroke={shellDark} strokeWidth="3" />
          <circle cx="52.5" cy="24.5" r="5" fill="#0f2942" />
          <circle cx="54.5" cy="22.5" r="2" fill="#ffffff" />

          <circle cx="89" cy="25" r="10.5" fill="#ffffff" stroke={shellDark} strokeWidth="3" />
          <circle cx="87.5" cy="24.5" r="5" fill="#0f2942" />
          <circle cx="89.5" cy="22.5" r="2" fill="#ffffff" />
        </g>
      )}

      {/* Golden Crab Crown */}
      {isGold && (
        <g transform="translate(55, 29)">
          <path
            d="M3 16 L1 4 L9 10 L15 0 L21 10 L29 4 L27 16 Z"
            fill="#fde047"
            stroke="#b45309"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="15" cy="11" r="2" fill="#f43f5e" />
        </g>
      )}

      {/* Rosy Cheeks */}
      <ellipse cx="48" cy="69" rx="6.5" ry="3.8" fill={cheek} opacity="0.65" />
      <ellipse cx="92" cy="69" rx="6.5" ry="3.8" fill={cheek} opacity="0.65" />

      {/* Cute Mouth */}
      {hit ? (
        <ellipse cx="70" cy="70" rx="6.5" ry="5.5" fill="#7f1d1d" />
      ) : (
        <path
          d="M61 67 Q70 76 79 67"
          stroke="#4c0519"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Tiny sparkle stars for golden crab */}
      {isGold && !hit && (
        <g fill="#fef9c3">
          <path d="M18 10 L20 15 L25 17 L20 19 L18 24 L16 19 L11 17 L16 15 Z" />
          <path d="M122 8 L123.5 12 L127.5 13.5 L123.5 15 L122 19 L120.5 15 L116.5 13.5 L120.5 12 Z" />
        </g>
      )}
    </svg>
  );
};
