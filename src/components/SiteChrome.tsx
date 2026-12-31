import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SiteRoute } from '../game/seo';

interface SiteHeaderProps {
  activeRoute: SiteRoute;
  onNavigate: (route: SiteRoute) => void;
  onPlayNow: () => void;
}

const PRIMARY_NAV: { route: SiteRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'how-to-play', label: 'How to Play' },
  { route: 'strategy', label: 'Strategy' },
  { route: 'glossary', label: 'Glossary' },
  { route: 'faq', label: 'FAQ' },
];

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  activeRoute,
  onNavigate,
  onPlayNow,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (route: SiteRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="w-full border-b border-[#d4af37]/20 bg-[#082016]/90 backdrop-blur-sm sticky top-0 z-40">
      <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-6 sm:gap-8 px-4 sm:px-6 h-14">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            go('home');
          }}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#fdf8ef] hover:text-[#e6c968] transition-colors whitespace-nowrap shrink-0"
        >
          Cribbage Parlor
        </a>

        {/* Zone 2: 5 clean single-line text nav links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#d9d0bd]">
          {PRIMARY_NAV.map((item) => {
            const active = activeRoute === item.route;
            return (
              <a
                key={item.route}
                href={`#${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(item.route);
                }}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 transition-colors underline-offset-8 ${
                  active
                    ? 'text-[#e6c968] underline decoration-[#e6c968]'
                    : 'hover:text-[#fdf8ef] hover:underline decoration-white/30'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA (+ mobile menu trigger) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onPlayNow();
            }}
            className="px-4 py-1.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-xs sm:text-sm font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap shrink-0"
          >
            {activeRoute === 'play' ? 'New Game' : 'Play Now'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-lg text-[#e8e0cf] hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/10 bg-[#071d14] px-4 py-3 flex flex-col gap-1"
        >
          {PRIMARY_NAV.map((item) => {
            const active = activeRoute === item.route;
            return (
              <a
                key={item.route}
                href={`#${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(item.route);
                }}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active ? 'bg-white/10 text-[#e6c968]' : 'text-[#e8e0cf] hover:bg-white/5'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <div className="border-t border-white/10 mt-2 pt-2 flex flex-col gap-1 text-xs text-[#cfc6b3]">
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                go('about');
              }}
              className="px-3 py-2 rounded-lg hover:bg-white/5"
            >
              About Us
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                go('contact');
              }}
              className="px-3 py-2 rounded-lg hover:bg-white/5"
            >
              Contact
            </a>
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                go('privacy');
              }}
              className="px-3 py-2 rounded-lg hover:bg-white/5"
            >
              Privacy Policy
            </a>
          </div>
        </nav>
      )}
    </header>
  );
};

interface SiteFooterProps {
  onNavigate: (route: SiteRoute) => void;
  onPlayNow: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ onNavigate, onPlayNow }) => {
  const link = (route: SiteRoute, label: string) => (
    <a
      href={`#${route}`}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(route);
      }}
      className="text-sm text-[#cfc6b3] hover:text-[#e6c968] transition-colors w-fit"
    >
      {label}
    </a>
  );

  return (
    <footer className="w-full border-t border-[#d4af37]/20 bg-[#071b13] text-[#e8e0cf]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Summary */}
          <div className="lg:col-span-5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="font-display text-xl font-semibold text-[#fdf8ef] hover:text-[#e6c968] transition-colors"
            >
              Cribbage Parlor
            </a>
            <p className="text-sm text-[#c7bc9f] leading-relaxed mt-3 max-w-sm">
              Free classic two-player Cribbage crafted for calm, accurate browser play. Complete with a 121-hole walnut pegboard, optional Muggins scoring, strategy guides, and local career records.
            </p>
            <button
              type="button"
              onClick={onPlayNow}
              className="mt-5 px-5 py-2 rounded-lg bg-[#d4af37] text-[#1a1308] text-xs font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap"
            >
              Deal a Free Hand
            </button>
          </div>

          {/* Column 1: Game & Guides */}
          <div className="lg:col-span-2 flex flex-col gap-2.5">
            <h3 className="text-xs font-semibold text-[#e6c968] tracking-wide mb-1">
              Play &amp; Guides
            </h3>
            {link('home', 'Home')}
            {link('play', 'Play Cribbage')}
            {link('how-to-play', 'How to Play')}
            {link('strategy', 'High-Score Strategy')}
            {link('glossary', 'Glossary')}
          </div>

          {/* Column 2: Help & Site */}
          <div className="lg:col-span-2 flex flex-col gap-2.5">
            <h3 className="text-xs font-semibold text-[#e6c968] tracking-wide mb-1">
              Resources
            </h3>
            {link('faq', 'FAQ')}
            {link('about', 'About Us')}
            {link('contact', 'Contact & Feedback')}
          </div>

          {/* Column 3: Legal */}
          <div className="lg:col-span-3 flex flex-col gap-2.5">
            <h3 className="text-xs font-semibold text-[#e6c968] tracking-wide mb-1">
              Legal &amp; Privacy
            </h3>
            {link('privacy', 'Privacy Policy')}
            {link('terms', 'Terms of Use')}
            {link('cookies', 'Cookie & Storage Notice')}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#bcae94]">
          <span>&copy; {new Date().getFullYear()} Cribbage Parlor. Free to play in your browser.</span>
          <span>No account required · Stats stored locally on your device.</span>
        </div>
      </div>
    </footer>
  );
};
