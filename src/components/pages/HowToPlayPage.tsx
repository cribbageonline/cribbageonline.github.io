import howToPlayDealImg from '../../assets/images/cribbage_how_to_play_deal_1798713091972.jpg';
import React from 'react';
import { PlayingCard } from '../PlayingCard';
import { SiteRoute } from '../../game/seo';

interface HowToPlayPageProps {
  onPlayNow: () => void;
  onNavigate: (route: SiteRoute) => void;
}

export const HowToPlayPage: React.FC<HowToPlayPageProps> = ({ onPlayNow, onNavigate }) => {
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <header className="pb-8 border-b border-[#d4af37]/25">
        <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Complete beginners &amp; reference guide</p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#fdf8ef] leading-tight [text-wrap:balance]">
          How to Play Cribbage: Rules, Pegging &amp; Scoring
        </h1>
        <p className="text-base text-[#d4c9b2] leading-relaxed mt-4 max-w-2xl">
          Cribbage is a classic two-player card game using a standard 52-card deck and a 121-hole wooden pegboard. Each round blends live tactical play (pegging) with careful hand building (the show).
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#cfc6b3]">
          <span>2 Players</span>
          <span aria-hidden="true">·</span>
          <span>52-Card Deck</span>
          <span aria-hidden="true">·</span>
          <span>First to 121 Points</span>
          <span aria-hidden="true">·</span>
          <span>10–15 min per game</span>
        </div>
      </header>

      {/* Visual Header Photo */}
      <figure className="my-10">
        <div className="rounded-2xl overflow-hidden border border-[#d4af37]/25 aspect-[4/3] max-h-[420px] bg-[#142c21]">
          <img
            src={howToPlayDealImg}
            alt="Cribbage setup showing dealt hand, crib stack, starter card, and wooden scoring board on emerald felt"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <figcaption className="text-xs text-[#bcae94] mt-2.5">
          A round of six-card Cribbage includes each player’s 4-card kept hand, the 4-card crib belonging to the dealer, and the single turned starter card.
        </figcaption>
      </figure>

      <div className="space-y-12 text-[15px] leading-relaxed text-[#e4dcc9]">
        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef] mb-3">
            01. Card Values &amp; Objective
          </h2>
          <p>
            The goal is straightforward: be the first player to peg <strong>121 points</strong> around the cribbage board. Winning before your opponent crosses hole <strong>91</strong> counts as a <strong>skunk</strong> (worth two games in traditional matches). Finishing before hole <strong>61</strong> is a <strong>double skunk</strong>.
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-white/10 py-4 text-sm">
            <div>
              <span className="font-mono text-[#e6c968]">A</span>
              <p className="text-[#d4c9b2] mt-1">Always counts as <strong>1</strong> (low only — Q-K-A is not a run).</p>
            </div>
            <div>
              <span className="font-mono text-[#e6c968]">2 – 9</span>
              <p className="text-[#d4c9b2] mt-1">Count at their <strong>face value</strong> for fifteens and 31.</p>
            </div>
            <div>
              <span className="font-mono text-[#e6c968]">10, J, Q, K</span>
              <p className="text-[#d4c9b2] mt-1">All count as <strong>10</strong> for sums, while keeping distinct ranks for pairs and runs.</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef] mb-3">
            02. Cut for Deal, The Crib &amp; His Heels
          </h2>
          <p>
            To begin a game, both players cut a card from the deck. The player with the <strong>lower card</strong> deals first and gets the first crib (ties re-cut). Dealing alternates between players each round.
          </p>
          <ul className="list-disc pl-5 mt-3 space-y-2 text-[#ddd4c1]">
            <li><strong>The Deal:</strong> Six cards are dealt alternately to each player.</li>
            <li><strong>Forming the Crib:</strong> Both players choose <strong>2 cards</strong> to discard face-down into the dealer’s <em>crib</em> (also called the <em>box</em>), creating a 4-card bonus hand for the dealer.</li>
            <li><strong>Cutting the Starter:</strong> The non-dealer cuts the remaining deck to turn up one shared card—the <em>starter</em>.</li>
            <li><strong>His Heels:</strong> If the starter card is a <strong>Jack</strong>, the dealer immediately pegs <strong>2 points</strong>.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef] mb-3">
            03. The Play (Pegging to 31)
          </h2>
          <p>
            Starting with the non-dealer (the <em>pone</em>), players take turns placing one card face-up while announcing the running sum, never exceeding <strong>31</strong>. If you have no card that fits at or under 31, you call <strong>&ldquo;Go.&rdquo;</strong> Your opponent continues playing any legal cards until neither can play, then the count resets to zero and the player who did <em>not</em> play the last card leads next.
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#d4af37]/35 text-left text-[#e6c968]">
                  <th className="py-2.5 pr-4 font-semibold">Pegging Event</th>
                  <th className="py-2.5 pr-4 font-semibold">Condition</th>
                  <th className="py-2.5 text-right font-semibold">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Fifteen</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">Running count lands exactly on 15</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">+2</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Thirty-One</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">Running count lands exactly on 31 (no extra Go point)</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">+2</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Pair</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">2 consecutive cards of matching rank</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">+2</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Pair Royal</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">3 consecutive cards of matching rank</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">+6</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Double Pair Royal</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">4 consecutive cards of matching rank</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">+12</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Run of 3+</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">Last 3+ cards form consecutive ranks in <em>any order</em> (e.g., 5–3–4)</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">1 per card</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Go / Last Card</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">Last card played when count finishes under 31</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">+1</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef] mb-3">
            04. The Show (Counting Hands)
          </h2>
          <p>
            Once all 8 cards have been pegged, players take back their 4 cards and score them together with the shared starter card. Counting order is critical in close games: <strong>non-dealer’s hand first</strong>, then <strong>dealer’s hand</strong>, then <strong>dealer’s crib</strong>. The moment any player reaches 121, the game ends instantly.
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#d4af37]/35 text-left text-[#e6c968]">
                  <th className="py-2.5 pr-4 font-semibold">Combination</th>
                  <th className="py-2.5 pr-4 font-semibold">Rule</th>
                  <th className="py-2.5 text-right font-semibold">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Fifteens</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">Every distinct subset of 2–5 cards summing to 15</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">2 each</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Pairs</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">Each matching pair (3-of-a-kind = 6, 4-of-a-kind = 12)</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">2 each</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Runs</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">Longest consecutive rank sequence of 3+ cards (duplicates multiply runs)</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">1 per card</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Hand Flush</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">All 4 hand cards share suit (5 points if starter also matches)</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">4 or 5</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">Crib Flush</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">All 5 cards (crib + starter) must share the same suit</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">5 only</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#fdf8ef]">His Nobs</td>
                  <td className="py-2.5 pr-4 text-[#d4c9b2]">Jack in the hand/crib matching the starter card’s suit</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#e6c968]">+1</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Live Rendered Example Hand */}
        <section className="rounded-2xl bg-[#0e2d21]/90 border border-[#d4af37]/30 p-6 sm:p-8">
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#fdf8ef]">
            Example Hand: Double-Double Run (24 Points)
          </h3>
          <p className="text-sm text-[#cfc6b3] mt-1">
            Counted with the real playing cards used on the Cribbage Parlor table:
          </p>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 my-5">
            <PlayingCard card={{ id: 'ex-1', suit: 'H', rank: 6 }} size="md" />
            <PlayingCard card={{ id: 'ex-2', suit: 'C', rank: 7 }} size="md" />
            <PlayingCard card={{ id: 'ex-3', suit: 'D', rank: 7 }} size="md" />
            <PlayingCard card={{ id: 'ex-4', suit: 'S', rank: 8 }} size="md" />
            <span className="h-14 w-px bg-[#d4af37]/30 mx-1" aria-hidden="true" />
            <div className="flex flex-col items-center gap-1">
              <PlayingCard card={{ id: 'ex-st', suit: 'H', rank: 8 }} size="md" starterBadge />
              <span className="text-[10px] text-[#e6c968]">Starter</span>
            </div>
          </div>
          <p className="text-sm text-[#e8e0cf]">
            <strong>Fifteens (8 pts):</strong> 7♣+8♠, 7♣+8♥, 7♦+8♠, 7♦+8♥.{' '}
            <strong>Pairs (4 pts):</strong> pair of 7s (+2) and pair of 8s (+2).{' '}
            <strong>Double-double run (12 pts):</strong> four distinct 6–7–8 runs (+3 each).{' '}
            Total = <strong className="font-mono text-[#e6c968]">24 points</strong>!
          </p>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-5 pt-4 border-t border-white/10">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#fdf8ef]">
              Ready to practice these rules?
            </h3>
            <p className="text-sm text-[#cfc6b3] mt-0.5">
              Try Relaxed mode with Discard Hints enabled, or read our strategy guide next.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="#strategy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('strategy');
              }}
              className="text-sm text-[#e6c968] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Read strategy guide
            </a>
            <button
              type="button"
              onClick={onPlayNow}
              className="px-6 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap"
            >
              Play Cribbage
            </button>
          </div>
        </section>
      </div>
    </article>
  );
};
