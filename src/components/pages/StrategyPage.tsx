import perfectHand29Img from '../../assets/images/cribbage_perfect_hand_29_1798713093132.jpg';
import peggingCloseUpImg from '../../assets/images/cribbage_pegging_close_up_1798713092865.jpg';
import React from 'react';
import { SiteRoute } from '../../game/seo';

interface StrategyPageProps {
  onPlayNow: () => void;
  onNavigate: (route: SiteRoute) => void;
}

const DISCARD_TIPS = [
  {
    combo: '5 – 5',
    ownCrib: 'Strongest possible toss (+8.7 avg)',
    oppCrib: 'Almost never discard — huge gift',
  },
  {
    combo: '5 – 10 / J / Q / K',
    ownCrib: 'Guaranteed 2+ pts & strong run links',
    oppCrib: 'Avoid unless forced to keep a monster',
  },
  {
    combo: '7 – 8 / 6 – 9',
    ownCrib: 'Instant 15 plus central run power',
    oppCrib: 'High danger; keep or split when able',
  },
  {
    combo: '2 – 3',
    ownCrib: 'Pairs with any 10-card for 15 and low runs',
    oppCrib: 'Dangerous—gives easy 15s and 2-3-4 runs',
  },
  {
    combo: 'K – 9 / K – 8 / Q – 8',
    ownCrib: 'Weak connection—low crib yield',
    oppCrib: 'Safest defensive discards to throw away',
  },
  {
    combo: 'A – K / A – Q / K – 4',
    ownCrib: 'Below-average crib value',
    oppCrib: 'Solid safe baulk when defending',
  },
];

export const StrategyPage: React.FC<StrategyPageProps> = ({ onPlayNow, onNavigate }) => {
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <header className="pb-8 border-b border-[#d4af37]/25">
        <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Win more matches &amp; score bigger hands</p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#fdf8ef] leading-tight [text-wrap:balance]">
          Cribbage Strategy: How to Achieve High Scores
        </h1>
        <p className="text-base text-[#d4c9b2] leading-relaxed mt-4 max-w-2xl">
          Strong Cribbage players win games not just through lucky cuts, but by treating every discard, lead, and board milestone as a probability decision.
        </p>
      </header>

      {/* Two side-by-side editorial photographs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-10">
        <figure>
          <div className="rounded-xl overflow-hidden border border-[#d4af37]/25 aspect-[4/3] bg-[#142c21]">
            <img
              src={perfectHand29Img}
              alt="The famous 29-point perfect cribbage hand with three fives, Jack of clubs, and five of clubs starter"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <figcaption className="text-xs text-[#bcae94] mt-2">
            The legendary 29-point hand: 16 for fifteens, 12 for four fives, and 1 for His Nobs.
          </figcaption>
        </figure>
        <figure>
          <div className="rounded-xl overflow-hidden border border-[#d4af37]/25 aspect-[4/3] bg-[#142c21]">
            <img
              src={peggingCloseUpImg}
              alt="Crimson and brass cribbage pegs placed tightly along a walnut cribbage board curve"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <figcaption className="text-xs text-[#bcae94] mt-2">
            Consistent pegging often swings 4 to 8 points per hand—enough to clinch close races to 121.
          </figcaption>
        </figure>
      </div>

      <div className="space-y-12 text-[15px] leading-relaxed text-[#e4dcc9]">
        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef] mb-3">
            1. Master the Two-Card Discard
          </h2>
          <p>
            Every round presents 15 possible ways to discard 2 cards from your 6-card hand. Rather than looking solely at the points currently in your hand, evaluate your <strong>expected hand average across all 46 unseen starter cards</strong>—plus or minus the crib value depending on whose deal it is.
          </p>
          <p className="mt-3 text-[#d4c9b2]">
            On <strong>your own deal</strong>, you collect the crib too, so throwing connected cards (like 7–8, 2–3, or a pair) pays off nicely. On your <strong>opponent’s deal</strong>, every point you throw away counts against you; favor disconnected wide-gap &ldquo;baulk&rdquo; discards like K–9, Q–8, or K–4.
          </p>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#d4af37]/35 text-left text-[#e6c968]">
                  <th className="py-2.5 pr-4 font-semibold">Discard Pair</th>
                  <th className="py-2.5 pr-4 font-semibold">When It’s Your Crib</th>
                  <th className="py-2.5 font-semibold">When It’s Opponent’s Crib</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {DISCARD_TIPS.map((row) => (
                  <tr key={row.combo}>
                    <td className="py-2.5 pr-4 font-mono text-[#fdf8ef] whitespace-nowrap">{row.combo}</td>
                    <td className="py-2.5 pr-4 text-[#e8e0cf]">{row.ownCrib}</td>
                    <td className="py-2.5 text-[#d4c9b2]">{row.oppCrib}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef] mb-3">
            2. Pegging Rules That Consistently Add Points
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div className="border-t border-[#d4af37]/25 pt-4">
              <h3 className="font-display text-lg font-semibold text-[#fdf8ef]">Never Lead a Five</h3>
              <p className="text-sm text-[#d4c9b2] mt-1.5">
                Nearly one-third of all cards in the deck are worth 10 (10, J, Q, K). Leading a 5 hands your opponent an easy 15 for 2 almost immediately.
              </p>
            </div>
            <div className="border-t border-[#d4af37]/25 pt-4">
              <h3 className="font-display text-lg font-semibold text-[#fdf8ef]">Lead from Pairs &amp; Low Cards</h3>
              <p className="text-sm text-[#d4c9b2] mt-1.5">
                Leading a 4 or lower prevents an immediate 15. Leading one card from a pair (such as 7–7 or 4–4) invites your opponent to pair you so you can answer with a 6-point Pair Royal.
              </p>
            </div>
            <div className="border-t border-[#d4af37]/25 pt-4">
              <h3 className="font-display text-lg font-semibold text-[#fdf8ef]">Avoid Leaving Count at 5, 11, or 21</h3>
              <p className="text-sm text-[#d4c9b2] mt-1.5">
                Leaving the running count at 5 invites 15; leaving it at 21 invites 31. Leaving 11 invites a 10-card down to 21 and tight squeeze. Aim for safe counts like 4, 6, 7, or 27–30 instead.
              </p>
            </div>
            <div className="border-t border-[#d4af37]/25 pt-4">
              <h3 className="font-display text-lg font-semibold text-[#fdf8ef]">Save Aces &amp; Twos for the Finish</h3>
              <p className="text-sm text-[#d4c9b2] mt-1.5">
                Low cards win Go points and hit exact 31s late in the sequence. When not scoring points, play mid-range or high cards earlier and hold an Ace or 2 in reserve.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef] mb-3">
            3. Famous High-Scoring Hands
          </h2>
          <p className="text-[#d4c9b2] mb-4">
            Knowing the rare ceiling hands makes counting faster and helps you spot hidden fifteens and double-double runs:
          </p>
          <div className="divide-y divide-white/10 text-sm border-y border-white/10">
            <div className="flex flex-wrap justify-between gap-2 py-3">
              <span className="font-mono text-[#e6c968]">29 pts</span>
              <span className="text-[#fdf8ef]">5–5–5–J with matching 5 starter</span>
              <span className="text-[#bcae94]">16 (15s) + 12 (quads) + 1 (nobs)</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 py-3">
              <span className="font-mono text-[#e6c968]">28 pts</span>
              <span className="text-[#fdf8ef]">5–5–5–5 with any 10/J/Q/K starter</span>
              <span className="text-[#bcae94]">16 (15s) + 12 (quads)</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 py-3">
              <span className="font-mono text-[#e6c968]">24 pts</span>
              <span className="text-[#fdf8ef]">7–7–8–8–9, 6–7–7–8–8, or 4–4–5–6–6</span>
              <span className="text-[#bcae94]">8 (15s) + 4 (pairs) + 12 (double-double run)</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 py-3">
              <span className="font-mono text-[#e6c968]">21 pts</span>
              <span className="text-[#fdf8ef]">7–7–7–8–9 or 6–7–7–7–8</span>
              <span className="text-[#bcae94]">6 (15s) + 6 (trips) + 9 (triple run)</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 py-3">
              <span className="font-mono text-[#e6c968]">20 pts</span>
              <span className="text-[#fdf8ef]">Four matching 10-value cards + 5</span>
              <span className="text-[#bcae94]">8 (15s) + 12 (quads)</span>
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef] mb-3">
            4. Endgame Awareness &amp; The Theory of 26
          </h2>
          <p>
            Average scoring across a full round is roughly <strong>16 points for the dealer</strong> (hand + crib + pegging) and <strong>10 points for the non-dealer</strong> (hand + pegging)—hence the famous <em>Theory of 26</em>. In the final hand, when both players sit past hole 110, <strong>pegging first and counting first</strong> beats holding a giant hand you never get to count. Discard aggressively to keep nimble pegging cards (low ranks and pairs) whenever you need just a handful of points to cross 121.
          </p>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-5 pt-4 border-t border-white/10">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#fdf8ef]">
              Test these tactics against Expert AI
            </h3>
            <p className="text-sm text-[#cfc6b3] mt-0.5">
              Compare your own discards with the table’s built-in Suggest Discard tool.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="#glossary"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('glossary');
              }}
              className="text-sm text-[#e6c968] hover:underline underline-offset-4 whitespace-nowrap"
            >
              View Glossary
            </a>
            <button
              type="button"
              onClick={onPlayNow}
              className="px-6 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap"
            >
              Play Now
            </button>
          </div>
        </section>
      </div>
    </article>
  );
};
