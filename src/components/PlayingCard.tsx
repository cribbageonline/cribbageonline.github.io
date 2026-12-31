import React from 'react';
import { ASSETS } from '../assets';
import { cardFullName, isRedSuit, RANK_LABEL, SUIT_SYMBOL } from '../lib/cards';
import type { Card } from '../lib/types';

interface PlayingCardProps {
  card?: Card;
  faceDown?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  highlighted?: boolean;
  suggested?: boolean;
  disabled?: boolean;
  interactive?: boolean;
  keyHint?: number | string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  className?: string;
  ariaLabel?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<PlayingCardProps['size']>,
  {
    box: string;
    rank: string;
    cornerSuit: string;
    centerSuit: string;
    radius: string;
    pad: string;
  }
> = {
  xs: {
    box: 'w-11 h-16',
    rank: 'text-[11px] leading-none',
    cornerSuit: 'text-[10px] leading-none',
    centerSuit: 'text-lg',
    radius: 'rounded-md',
    pad: 'p-1',
  },
  sm: {
    box: 'w-14 h-20 sm:w-16 sm:h-[90px]',
    rank: 'text-xs sm:text-sm leading-none',
    cornerSuit: 'text-[11px] leading-none',
    centerSuit: 'text-2xl sm:text-[26px]',
    radius: 'rounded-lg',
    pad: 'p-1.5',
  },
  md: {
    box: 'w-[68px] h-[98px] sm:w-[78px] sm:h-[112px]',
    rank: 'text-sm sm:text-base leading-none',
    cornerSuit: 'text-xs sm:text-[13px] leading-none',
    centerSuit: 'text-3xl sm:text-[36px]',
    radius: 'rounded-lg',
    pad: 'p-1.5 sm:p-2',
  },
  lg: {
    box: 'w-[76px] h-[110px] sm:w-[92px] sm:h-[132px]',
    rank: 'text-base sm:text-lg leading-none',
    cornerSuit: 'text-xs sm:text-sm leading-none',
    centerSuit: 'text-[34px] sm:text-[42px]',
    radius: 'rounded-xl',
    pad: 'p-2',
  },
};

function FaceEmblem({ rank, color }: { rank: 11 | 12 | 13; color: string }) {
  const stroke = color;
  const accent = '#d4af37';

  return (
    <svg
      viewBox="0 0 40 48"
      className="w-[62%] h-[62%] opacity-90"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="34"
        height="42"
        rx="3"
        fill="none"
        stroke={accent}
        strokeWidth="1.2"
        strokeOpacity="0.7"
      />
      {rank === 13 && (
        <path
          d="M11 26 L13 15 L17.5 21 L20 12 L22.5 21 L27 15 L29 26 Z"
          fill={accent}
          fillOpacity="0.28"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}
      {rank === 12 && (
        <path
          d="M12 26 L14 17 L17.5 22 L20 14 L22.5 22 L26 17 L28 26 Z M20 11.5 L20 14"
          fill={accent}
          fillOpacity="0.22"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      {rank === 11 && (
        <path
          d="M15 26 L15 17 C15 13 25 13 25 17 L25 26 M13 26 L27 26"
          fill={accent}
          fillOpacity="0.18"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <text
        x="20"
        y="38"
        textAnchor="middle"
        fontSize="12"
        fontFamily="Fraunces, Georgia, serif"
        fontWeight="700"
        fill={stroke}
      >
        {rank === 13 ? 'K' : rank === 12 ? 'Q' : 'J'}
      </text>
    </svg>
  );
}

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  faceDown = false,
  size = 'md',
  selected = false,
  highlighted = false,
  suggested = false,
  disabled = false,
  interactive = false,
  keyHint,
  onClick,
  onMouseEnter,
  onMouseLeave,
  className = '',
  ariaLabel,
}) => {
  const s = SIZE_CLASSES[size];
  const isFaceDown = faceDown || !card;
  const red = card ? isRedSuit(card.suit) : false;
  const suitColor = red ? '#b91c1c' : '#18181b';

  const baseInteractive =
    interactive && !disabled
      ? 'cursor-pointer hover:-translate-y-1.5 hover:shadow-[0_12px_22px_rgba(0,0,0,0.45)] active:translate-y-0'
      : '';

  const stateClasses = [
    selected ? '-translate-y-3 ring-2 ring-[#e6c968] shadow-[0_14px_26px_rgba(0,0,0,0.55)]' : '',
    highlighted ? 'ring-2 ring-[#e6c968] shadow-[0_0_0_4px_rgba(212,175,55,0.28),0_10px_24px_rgba(0,0,0,0.48)] -translate-y-1' : '',
    suggested && !selected ? 'ring-2 ring-[#d4af37]/80 border-dashed' : '',
    disabled ? 'opacity-45 grayscale-[25%] cursor-not-allowed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const sharedClasses = [
    'relative select-none shrink-0 transition-transform transition-shadow duration-150 ease-out',
    s.box,
    s.radius,
    baseInteractive,
    stateClasses,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = isFaceDown ? (
    <div
      className={`w-full h-full ${s.radius} overflow-hidden border border-[#d4af37]/45 bg-[#3b1419] shadow-[0_6px_14px_rgba(0,0,0,0.42)]`}
    >
      <img
        src={ASSETS.cardBack}
        alt="Face-down playing card"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
        draggable={false}
      />
    </div>
  ) : (
    <div
      className={`w-full h-full ${s.radius} ${s.pad} flex flex-col justify-between border border-[#c9bfa7] bg-[#fcf9f2] shadow-[0_5px_12px_rgba(0,0,0,0.34)]`}
      style={{ color: suitColor }}
    >
      {/* Top-left rank + suit */}
      <div className="flex flex-col items-start gap-0.5 font-display font-bold">
        <span className={s.rank}>{RANK_LABEL[card.rank]}</span>
        <span className={s.cornerSuit}>{SUIT_SYMBOL[card.suit]}</span>
      </div>

      {/* Center suit pip or subtle face-card emblem */}
      <div className="flex items-center justify-center flex-1 -my-1">
        {card.rank >= 11 ? (
          <FaceEmblem rank={card.rank as 11 | 12 | 13} color={suitColor} />
        ) : (
          <span className={`${s.centerSuit} leading-none font-serif`}>
            {SUIT_SYMBOL[card.suit]}
          </span>
        )}
      </div>

      {/* Bottom-right inverted rank + suit */}
      <div className="flex flex-col items-end gap-0.5 font-display font-bold rotate-180 self-end">
        <span className={s.rank}>{RANK_LABEL[card.rank]}</span>
        <span className={s.cornerSuit}>{SUIT_SYMBOL[card.suit]}</span>
      </div>
    </div>
  );

  const label =
    ariaLabel || (isFaceDown ? 'Face-down card' : cardFullName(card));

  if (interactive || onClick) {
    return (
      <button
        type="button"
        onClick={disabled ? undefined : onClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        disabled={disabled}
        aria-label={label}
        aria-pressed={selected ? true : undefined}
        className={`${sharedClasses} bg-transparent border-0 p-0 text-left focus-visible:outline-2 focus-visible:outline-[#e6c968] focus-visible:outline-offset-2`}
      >
        {content}
        {keyHint !== undefined && (
          <span
            aria-hidden="true"
            className="absolute -bottom-5 left-1/2 -translate-x-1/2 font-mono-tabular text-[10px] text-[#c8c1b1]/80 hidden sm:inline"
          >
            {keyHint}
          </span>
        )}
      </button>
    );
  }

  return (
    <div
      className={sharedClasses}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      aria-label={label}
      role="img"
    >
      {content}
    </div>
  );
};
