export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const HOME_FEATURES = [
  {
    title: 'Heirloom Walnut Pegboard',
    description:
      'A classic 121-hole switchback track with brass 5-hole street dividers, double skunk and skunk markers, and dual leaping pegs for each player.',
  },
  {
    title: 'Exact Scoring Breakdowns',
    description:
      'Every Show hand and crib itemizes 15s, pairs, runs, flushes, and His Nobs. Hover or tap any scoring line to illuminate the exact cards responsible.',
  },
  {
    title: 'Three AI Playing Strengths',
    description:
      'Face Relaxed for a casual evening, Standard for balanced defense, or Expert for full 46-starter expected-value discarding and endgame pegging.',
  },
  {
    title: 'Authentic Muggins Mode',
    description:
      'Switch on manual counting to claim your own hand and crib totals between 0 and 29. Miss points and the computer politely calls Muggins to peg them.',
  },
  {
    title: 'Parlor Audio & Shortcuts',
    description:
      'Soft Web Audio card slides, wooden peg taps, brass chimes on 15s and runs, and full keyboard play using keys 1–6, Space, Enter, and Escape.',
  },
  {
    title: 'Private Career Record',
    description:
      'Track wins, skunks, double skunks, streaks, highest hands, and your last 25 matches locally in your browser—no account or tracking required.',
  },
];

export const DISCARD_MATRIX_OWN_CRIB = [
  { cards: '5–5', note: 'Guaranteed 2 plus massive 15 and run potential. Only break for a stronger 4-card hand like triple 5s.' },
  { cards: '5–J / 5–10 / 5–Q / 5–K', note: 'Instant 15 in the box; every extra 5 or 10 cut multiplies the payoff.' },
  { cards: '7–8', note: 'Premier middle connectors that hit both 15s and double runs across 6s, 7s, 8s, and 9s.' },
  { cards: '2–3', note: 'Flexible low pair of connectors combining effortlessly with tens, faces, and fours.' },
  { cards: 'Same-rank pairs', note: 'High floors (especially 5s, 7s, 8s, and 4s) since the opponent frequently drops matching ranks or 10-cards.' },
  { cards: '4–6 / 6–7', note: 'Steady mid-range combinations that frequently build 15s and 3- or 4-card runs.' },
];

export const DISCARD_MATRIX_OPP_CRIB = [
  { cards: 'K–9 / Q–8 / K–6 / J–6', note: 'Wide, awkward gaps with mismatched suits minimize 15 and run threats.' },
  { cards: 'K–3 / K–2 / Q–3 / Q–2', note: 'Safe high-low splits that resist forming runs or easy fifteens with common tens.' },
  { cards: '9–4 / 10–3 / 9–2', note: 'Reliable "baulk" discards that hold the opponent’s crib average near its lowest tier.' },
  { cards: 'Never 5–5 or 5–10', note: 'Feeding a five or built-in 15 hands your opponent free points on nearly every cut.' },
  { cards: 'Avoid 7–8 or 6–9', note: 'Middle connectors turn modest cuts into 12- to 24-point cribs for the dealer.' },
  { cards: 'Avoid matching pairs', note: 'Even small pairs like 2–2 or 3–3 raise the opponent’s average box by more than two full points.' },
];

export const FAMOUS_HANDS = [
  {
    score: '29 Points',
    cards: '5♥  5♦  5♠  J♣  +  5♣ starter',
    detail:
      'The rarest hand in Cribbage (1 in 216,580): eight 15s (16), four fives / six pairs (12), and His Nobs for the matching Jack (1).',
  },
  {
    score: '28 Points',
    cards: '5♥  5♦  5♠  10♣  +  5♣ starter',
    detail:
      'Four fives paired with any ten-value card except the matching-suit Jack. Eight 15s (16) plus twelve for the four-of-a-kind (12).',
  },
  {
    score: '24 Points',
    cards: '6♥  7♣  7♦  8♠  +  8♥ starter',
    detail:
      'The classic double-double run (quadruple run of 3): four 15s (8), two pairs (4), and four runs of 3 (12). Also achievable with 4-4-5-6-6 or 3-3-3-4-5.',
  },
  {
    score: '21 Points',
    cards: '7♥  7♦  7♠  8♣  +  9♥ starter',
    detail:
      'Three runs of 3 (9), a pair royal of 7s (6), and three 15s using each 7 with the 8 (6). A striking combination that catches newcomers by surprise.',
  },
  {
    score: '20 Points',
    cards: '5♥  5♦  5♠  10♣  +  Q♦ starter',
    detail:
      'Seven 15s—six pairing a five with the ten or queen, plus 5+5+5 (14)—together with a pair royal of fives (6) for exactly 20 points.',
  },
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Baulk',
    definition:
      'A defensive two-card discard chosen specifically to avoid giving easy points to the opponent’s crib (for example, a King and a Three of different suits).',
  },
  {
    term: 'Box / Crib',
    definition:
      'The extra four-card hand formed from two discards by each player. It belongs to the dealer and is scored last during the Show using the shared starter card.',
  },
  {
    term: 'Cut',
    definition:
      'Dividing the deck cleanly so the top card of the lower stack is revealed—used both before the first deal (lowest card deals) and to turn the starter card each round.',
  },
  {
    term: 'Dead Hole',
    definition:
      'Hole 120—the final hole just before the game-winning finish hole 121. A player pegged here needs only a single point (such as a Go or His Nobs) to win.',
  },
  {
    term: 'Double Pair Royal',
    definition:
      'Four cards of the same rank played consecutively during Pegging, scoring 12 points in a single play.',
  },
  {
    term: 'Double Run',
    definition:
      'A run containing one duplicate rank (for example, 4-5-5-6). It counts as two distinct runs plus one pair, totaling 8 points for a double run of 3 or 10 for a double run of 4.',
  },
  {
    term: 'Double Skunk',
    definition:
      'Winning the match at 121 points while the opponent remains behind the 61-hole line (60 or fewer points).',
  },
  {
    term: 'Fifteen',
    definition:
      'Any combination of cards whose pip values add up to exactly 15 (face cards count as 10, Aces as 1). Worth 2 points in both Pegging and the Show.',
  },
  {
    term: 'First Count',
    definition:
      'The non-dealer’s right to count and peg their hand before the dealer counts either their own hand or the crib. Crucial in close endgames near 121.',
  },
  {
    term: 'Flush',
    definition:
      'Four cards in a hand of the same suit score 4 points; matching the starter too scores 5. In the crib, only a five-card flush scores (5 points).',
  },
  {
    term: 'Go',
    definition:
      'Declared during Pegging when a player has no card that can keep the running count at 31 or lower. The opponent plays any remaining legal cards and pegs 1 point for the last card under 31.',
  },
  {
    term: 'His Heels',
    definition:
      'Two points pegged immediately by the dealer when the cut starter card turns out to be a Jack (also traditionally called "Two for his heels").',
  },
  {
    term: 'His Nobs',
    definition:
      'One point scored during the Show for holding a Jack in your hand or crib whose suit matches the starter card.',
  },
  {
    term: 'Muggins',
    definition:
      'An optional rule requiring players to count their own hands accurately. Any points left uncounted may be claimed and pegged immediately by the opponent.',
  },
  {
    term: 'Nineteen',
    definition:
      'Traditional parlor slang for a zero-point hand or crib. Because 19 is mathematically impossible to score in Cribbage, players wryly announce "nineteen" for a worthless hand.',
  },
  {
    term: 'Pair Royal',
    definition:
      'Three cards of the same rank—worth 6 points (three distinct pairs) in the Show or when played consecutively during Pegging.',
  },
  {
    term: 'Pegging',
    definition:
      'The active play phase before the Show, where players alternate laying cards up to a running count of 31 and immediately peg points for 15s, 31s, pairs, runs, and Go.',
  },
  {
    term: 'Pone',
    definition:
      'The non-dealer in a given round. The pone cuts for the starter, leads the first card in Pegging, and scores first during the Show.',
  },
  {
    term: 'Run',
    definition:
      'Three or more cards of consecutive rank (regardless of suit, Ace low, King high). Scores 1 point per card; in Pegging, the cards may be played in any order.',
  },
  {
    term: 'Skunk',
    definition:
      'Winning a match at 121 points before the opponent reaches hole 91 (90 or fewer points). The skunk line is marked in brass on the pegboard.',
  },
  {
    term: 'Street',
    definition:
      'One quarter of the 120-hole track, containing 30 holes divided into groups of five by brass markers. First Street (1–30), Second (31–60), Third (61–90), Fourth (91–120).',
  },
  {
    term: 'Thirty-One',
    definition:
      'Hitting a running count of exactly 31 during Pegging. Scores 2 points and resets the count to 0; no extra Go point is awarded for reaching 31.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Is Cribbage Parlor completely free to play?',
    answer:
      'Yes. Every feature—including the live game, all three AI strengths, Muggins mode, discard hints, rules guides, and career record tracking—is completely free with no sign-up or paywall.',
  },
  {
    question: 'What score wins a standard game of Cribbage?',
    answer:
      'The first player to reach or pass 121 points wins immediately, even mid-pegging or before the dealer counts their hand or crib. Reaching 121 while your opponent has 90 or fewer is a Skunk; 60 or fewer is a Double Skunk.',
  },
  {
    question: 'What is the famous 29-point hand?',
    answer:
      'The highest possible hand in Cribbage is three Fives and a Jack, plus the fourth Five turned as the starter card matching the Jack’s suit. It scores 16 for eight fifteens, 12 for six pairs of fives, and 1 for His Nobs.',
  },
  {
    question: 'Why do Cribbage players call a zero-point hand "nineteen"?',
    answer:
      'Because no combination of five cards can legally score 19 points (nor 25, 26, or 27), players traditionally announce "nineteen" as dry parlor humor whenever a hand or crib scores zero.',
  },
  {
    question: 'Does a four-card flush count in the crib?',
    answer:
      'No. In a player’s hand, four cards of the same suit score 4 points (or 5 if the starter matches). In the crib, only a five-card flush—all four crib cards plus the starter matching suit—scores 5 points.',
  },
  {
    question: 'How does optional Muggins mode work?',
    answer:
      'When Muggins is turned on, you select your claimed score (0–29) during your hand and crib Show phases before seeing the breakdown. If you undercount, the computer calls Muggins and pegs the missed points. If you overcount, you are awarded only your true score.',
  },
  {
    question: 'How strong is the computer opponent?',
    answer:
      'Relaxed makes approachable discards and mostly greedy pegging plays. Standard balances hand value with crib adjustments and safe leads. Expert runs exact expected-value math across all 46 unseen starter cards for every discard and applies defensive pegging heuristics.',
  },
  {
    question: 'Where are my preferences and match stats stored?',
    answer:
      'Only in your own browser’s localStorage under two keys: cribbage_parlor_preferences and cribbage_parlor_stats. Nothing is sent to a server, no account is needed, and you can reset your career record anytime from the Record modal.',
  },
  {
    question: 'Can I play Cribbage Parlor on a phone or tablet?',
    answer:
      'Yes. The walnut pegboard scales crisply, playing cards stay large enough for comfortable tapping, and the mobile navigation drawer keeps every guide one tap away. Desktop players can also use keys 1–6, Space, Enter, and Escape.',
  },
  {
    question: 'Is the card shuffle fair?',
    answer:
      'Yes. Every deal uses an unbiased Fisher-Yates shuffle backed by the browser’s cryptographic random number generator (window.crypto.getRandomValues) with rejection sampling to eliminate modulo bias.',
  },
];
