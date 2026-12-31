import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { routeToPath } from '../lib/seo';
import type { RouteId } from '../lib/types';

interface HeaderProps {
  currentRoute: RouteId;
  onNavigate: (route: RouteId, opts?: { restart?: boolean }) => void;
}

const NAV_LINKS: Array<{ route: RouteId; label: string }> = [
  { route: 'home', label: 'Home' },
  { route: 'how-to-play', label: 'How to Play' },
  { route: 'calculator', label: 'Calculator' },
  { route: 'daily-puzzle', label: 'Daily Puzzle' },
  { route: 'strategy', label: 'Strategy' },
];

export const Header: React.FC<HeaderProps> = ({ currentRoute, onNavigate }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLink = (route: RouteId, restart = false) => {
    setMenuOpen(false);
    onNavigate(route, { restart });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#d4af37]/20 bg-[#082418]/92 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href={routeToPath('home')}
          onClick={(e) => {
            e.preventDefault();
            handleLink('home');
          }}
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#f6f1e6] hover:text-[#e6c968] transition-colors whitespace-nowrap shrink-0"
        >
          Cribbage Parlor
        </a>

        {/* Zone 2: 5 clean single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#c8c1b1]"
        >
          {NAV_LINKS.map((link) => {
            const active = currentRoute === link.route;
            return (
              <a
                key={link.route}
                href={routeToPath(link.route)}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(link.route);
                }}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  active
                    ? 'text-[#f6f1e6] border-[#d4af37]'
                    : 'border-transparent hover:text-[#f6f1e6] hover:border-[#d4af37]/50'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (plus mobile menu button on small viewports) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('play', currentRoute === 'play')}
            className="hidden md:inline-flex items-center justify-center px-5 py-2 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Play Now
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#f6f1e6] hover:bg-[#165239]/60 transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#d4af37]/15 bg-[#082418] px-5 py-4 space-y-2">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => {
              const active = currentRoute === link.route;
              return (
                <a
                  key={link.route}
                  href={routeToPath(link.route)}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLink(link.route);
                  }}
                  className={`px-3 py-2.5 rounded-lg text-base font-medium transition-colors ${
                    active
                      ? 'bg-[#165239]/55 text-[#e6c968]'
                      : 'text-[#f6f1e6] hover:bg-[#165239]/35'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href={routeToPath('cheat-sheet')}
              onClick={(e) => {
                e.preventDefault();
                handleLink('cheat-sheet');
              }}
              className="px-3 py-2.5 rounded-lg text-base font-medium text-[#f6f1e6] hover:bg-[#165239]/35 transition-colors"
            >
              Cheat Sheet
            </a>
            <a
              href={routeToPath('glossary')}
              onClick={(e) => {
                e.preventDefault();
                handleLink('glossary');
              }}
              className="px-3 py-2.5 rounded-lg text-base font-medium text-[#f6f1e6] hover:bg-[#165239]/35 transition-colors"
            >
              Glossary
            </a>
            <a
              href={routeToPath('faq')}
              onClick={(e) => {
                e.preventDefault();
                handleLink('faq');
              }}
              className="px-3 py-2.5 rounded-lg text-base font-medium text-[#f6f1e6] hover:bg-[#165239]/35 transition-colors"
            >
              FAQ
            </a>
          </nav>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleLink('play', currentRoute === 'play')}
              className="w-full py-2.5 px-4 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
            >
              Play Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
