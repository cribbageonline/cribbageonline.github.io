import cardBackImg from '../assets/images/cribbage_card_back_1798712495758.jpg';
import React from 'react';
import { isRedSuit, rankLabel, suitName, suitSymbol } from '../game/cribbage';
import { Card, Suit } from '../game/types';

export type CardSize = 'sm' | 'md' | 'lg' | 'xl';

interface PlayingCardProps {
  card?: Card;
  faceDown?: boolean;
  selected?: boolean;
  highlighted?: boolean;
  dimmed?: boolean;
  playable?: boolean;
  starterBadge?: boolean;
  size?: CardSize;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

const SIZE_CLASSES: Record<CardSize, { box: string; rank: string; suitSm: string; centerSuit: string; faceTitle: string }> = {
  sm: {
    box: 'w-12 h-[68px] sm:w-14 sm:h-[78px] rounded-md',
    rank: 'text-[11px] sm:text-xs',
    suitSm: 'text-[9px] sm:text-[10px]',
    centerSuit: 'text-xl sm:text-2xl',
    faceTitle: 'text-sm sm:text-base',
  },
  md: {
    box: 'w-[68px] h-[96px] sm:w-[78px] sm:h-[110px] rounded-lg',
    rank: 'text-sm sm:text-[15px]',
    suitSm: 'text-[11px] sm:text-xs',
    centerSuit: 'text-3xl sm:text-[34px]',
    faceTitle: 'text-lg sm:text-xl',
  },
  lg: {
    box: 'w-[78px] h-[110px] sm:w-[92px] sm:h-[130px] rounded-lg',
    rank: 'text-base sm:text-lg',
    suitSm: 'text-xs sm:text-sm',
    centerSuit: 'text-4xl sm:text-[42px]',
    faceTitle: 'text-xl sm:text-2xl',
  },
  xl: {
    box: 'w-[86px] h-[122px] sm:w-[104px] sm:h-[146px] rounded-[10px]',
    rank: 'text-lg sm:text-xl',
    suitSm: 'text-sm sm:text-base',
    centerSuit: 'text-5xl',
    faceTitle: 'text-2xl sm:text-3xl',
  },
};

function SuitPip({ suit, className = '' }: { suit: Suit; className?: string }) {
  return <span className={`leading-none select-none ${className}`}>{suitSymbol(suit)}</span>;
}

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  faceDown = false,
  selected = false,
  highlighted = false,
  dimmed = false,
  playable = false,
  starterBadge = false,
  size = 'lg',
  onClick,
  className = '',
  style,
  ariaLabel,
}) => {
  const sz = SIZE_CLASSES[size];
  const interactive = Boolean(onClick);

  const wrapperTransform = selected
    ? '-translate-y-3.5 shadow-[0_14px_24px_rgba(0,0,0,0.48)] ring-2 ring-[#e6c968]'
    : highlighted
      ? '-translate-y-2 shadow-[0_10px_22px_rgba(212,175,55,0.45)] ring-2 ring-[#e6c968]'
      : playable
        ? 'hover:-translate-y-2 hover:shadow-[0_12px_22px_rgba(0,0,0,0.42)] hover:ring-1 hover:ring-[#e6c968]/80'
        : '';

  const baseBox = `${sz.box} relative shrink-0 select-none overflow-hidden transition-transform duration-150 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c968]`;

  if (faceDown || !card) {
    const CardTag = interactive ? 'button' : 'div';
    return (
      <CardTag
        type={interactive ? 'button' : undefined}
        onClick={onClick}
        aria-label={ariaLabel ?? 'Face-down playing card'}
        style={style}
        className={`${baseBox} bg-[#f5efe2] border border-[#d6c8aa] shadow-[0_6px_14px_rgba(0,0,0,0.42)] ${wrapperTransform} ${dimmed ? 'opacity-55' : ''} ${className}`}
      >
        <div className="absolute inset-[2px] rounded-[5px] overflow-hidden bg-[#420c14]">
          <img
            src={cardBackImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-[1.27] pointer-events-none"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="w-full h-full flex items-center justify-center border border-[#d4af37]/40 rounded-[3px]">
            <span className="text-[#d4af37]/60 text-xs font-display">♣</span>
          </div>
        </div>
      </CardTag>
    );
  }

  const red = isRedSuit(card.suit);
  const inkColor = red ? 'text-[#b91c1c]' : 'text-[#18181b]';
  const rankText = rankLabel(card.rank);
  const isFace = card.rank >= 11;
  const label = ariaLabel ?? `${rankText} of ${suitName(card.suit)}`;

  const CardTag = interactive ? 'button' : 'div';

  return (
    <CardTag
      type={interactive ? 'button' : undefined}
      onClick={onClick}
      aria-label={label}
      aria-pressed={interactive && selected ? true : undefined}
      style={style}
      className={`${baseBox} ${
        highlighted
          ? 'bg-[#fffdf6] border-[#e6c968]'
          : 'bg-[#fcf9f2] border-[#d7cebc]'
      } border shadow-[0_6px_14px_rgba(0,0,0,0.38)] ${wrapperTransform} ${
        dimmed ? 'opacity-45 grayscale-[30%]' : ''
      } ${className}`}
    >
      {/* Subtle parchment inner frame */}
      <div
        className={`absolute inset-[3px] rounded-[4px] border pointer-events-none ${
          isFace ? 'border-[#c8b896]/55' : 'border-transparent'
        }`}
      />

      {/* Top-left rank & suit */}
      <div className={`absolute top-[4px] left-[5px] sm:top-[5px] sm:left-[6px] flex flex-col items-center leading-none ${inkColor}`}>
        <span className={`${sz.rank} font-bold tracking-tight font-display leading-none`}>
          {rankText}
        </span>
        <SuitPip suit={card.suit} className={`${sz.suitSm} mt-[1px]`} />
      </div>

      {/* Bottom-right inverted rank & suit */}
      <div className={`absolute bottom-[4px] right-[5px] sm:bottom-[5px] sm:right-[6px] flex flex-col items-center leading-none rotate-180 ${inkColor}`}>
        <span className={`${sz.rank} font-bold tracking-tight font-display leading-none`}>
          {rankText}
        </span>
        <SuitPip suit={card.suit} className={`${sz.suitSm} mt-[1px]`} />
      </div>

      {/* Center artwork */}
      <div className={`w-full h-full flex flex-col items-center justify-center ${inkColor}`}>
        {isFace ? (
          <div className="flex flex-col items-center justify-center gap-0.5">
            <span className={`${sz.faceTitle} font-display font-bold leading-none tracking-tight`}>
              {rankText}
            </span>
            <SuitPip suit={card.suit} className={`${sz.suitSm} opacity-90`} />
          </div>
        ) : card.rank === 1 ? (
          <div className="relative flex items-center justify-center">
            <SuitPip suit={card.suit} className={`${sz.centerSuit} drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)]`} />
          </div>
        ) : (
          <SuitPip suit={card.suit} className={`${sz.centerSuit} opacity-90`} />
        )}
      </div>

      {/* Tiny subtle brass corner mark if starter card */}
      {starterBadge && (
        <span
          aria-hidden="true"
          className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#d4af37] ring-1 ring-[#2e1c14]/40"
        />
      )}
    </CardTag>
  );
};
