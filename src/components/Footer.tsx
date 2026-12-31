import React from 'react';
import { routeToPath } from '../lib/seo';
import type { RouteId } from '../lib/types';

interface FooterProps {
  onNavigate: (route: RouteId, opts?: { restart?: boolean }) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const go = (route: RouteId, restart = false) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(route, { restart });
  };

  return (
    <footer className="border-t border-[#d4af37]/20 bg-[#061c12] text-[#c8c1b1]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand column */}
        <div className="space-y-4">
          <a
            href={routeToPath('home')}
            onClick={go('home')}
            className="font-display text-2xl font-semibold text-[#f6f1e6] inline-block"
          >
            Cribbage Parlor
          </a>
          <p className="text-sm leading-relaxed text-[#c8c1b1] max-w-xs">
            Timeless two-player Cribbage crafted for unhurried focus: fair
            shuffling, exact English rules, a switchback walnut pegboard, and
            private local stats.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('play', { restart: true })}
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            Deal a Free Hand
          </button>
        </div>

        {/* Play & Tools */}
        <div>
          <h3 className="text-sm font-semibold text-[#f6f1e6] mb-4">
            Play &amp; Tools
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a href={routeToPath('home')} onClick={go('home')} className="hover:text-[#e6c968] transition-colors">
                Home
              </a>
            </li>
            <li>
              <a href={routeToPath('play')} onClick={go('play')} className="hover:text-[#e6c968] transition-colors">
                Play Cribbage
              </a>
            </li>
            <li>
              <a href={routeToPath('calculator')} onClick={go('calculator')} className="hover:text-[#e6c968] transition-colors">
                Hand Calculator
              </a>
            </li>
            <li>
              <a href={routeToPath('daily-puzzle')} onClick={go('daily-puzzle')} className="hover:text-[#e6c968] transition-colors">
                Daily Discard Puzzle
              </a>
            </li>
            <li>
              <a href={routeToPath('cheat-sheet')} onClick={go('cheat-sheet')} className="hover:text-[#e6c968] transition-colors">
                Printable Cheat Sheet
              </a>
            </li>
          </ul>
        </div>

        {/* Guides & Resources */}
        <div>
          <h3 className="text-sm font-semibold text-[#f6f1e6] mb-4">
            Guides &amp; Resources
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a href={routeToPath('how-to-play')} onClick={go('how-to-play')} className="hover:text-[#e6c968] transition-colors">
                How to Play
              </a>
            </li>
            <li>
              <a href={routeToPath('strategy')} onClick={go('strategy')} className="hover:text-[#e6c968] transition-colors">
                High-Score Strategy
              </a>
            </li>
            <li>
              <a href={routeToPath('glossary')} onClick={go('glossary')} className="hover:text-[#e6c968] transition-colors">
                Glossary
              </a>
            </li>
            <li>
              <a href={routeToPath('faq')} onClick={go('faq')} className="hover:text-[#e6c968] transition-colors">
                FAQ
              </a>
            </li>
            <li>
              <a href={routeToPath('about')} onClick={go('about')} className="hover:text-[#e6c968] transition-colors">
                About Us
              </a>
            </li>
            <li>
              <a href={routeToPath('contact')} onClick={go('contact')} className="hover:text-[#e6c968] transition-colors">
                Contact &amp; Feedback
              </a>
            </li>
          </ul>
        </div>

        {/* Legal & Privacy */}
        <div>
          <h3 className="text-sm font-semibold text-[#f6f1e6] mb-4">
            Legal &amp; Privacy
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a href={routeToPath('privacy')} onClick={go('privacy')} className="hover:text-[#e6c968] transition-colors">
                Privacy Policy
              </a>
            </li>
            <li>
              <a href={routeToPath('terms')} onClick={go('terms')} className="hover:text-[#e6c968] transition-colors">
                Terms of Use
              </a>
            </li>
            <li>
              <a href={routeToPath('cookies')} onClick={go('cookies')} className="hover:text-[#e6c968] transition-colors">
                Cookie &amp; Storage Notice
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#d4af37]/12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#c8c1b1]/80">
          <span>© {new Date().getFullYear()} Cribbage Parlor. Free classic two-player Cribbage.</span>
          <span>No accounts · No tracking · Saved locally in your browser</span>
        </div>
      </div>
    </footer>
  );
};
