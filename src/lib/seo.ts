import { ASSETS } from '../assets';
import { FAQ_ITEMS } from '../data/content';
import type { RouteId } from './types';

interface RouteMeta {
  title: string;
  description: string;
  breadcrumb: string;
}

export const ROUTE_META: Record<RouteId, RouteMeta> = {
  home: {
    title: 'Cribbage Parlor – Play Classic Two-Player Cribbage Online',
    description:
      'Play classic two-player Cribbage free on a walnut pegboard. Includes an instant Hand Calculator, Daily Discard Puzzle, Printable Cheat Sheet, and smart AI.',
    breadcrumb: 'Home',
  },
  play: {
    title: 'Play Cribbage Free Online – Cribbage Parlor Live Card Table',
    description:
      'Deal a free hand of classic 6-card Cribbage to 121 points. Interactive 121-hole walnut pegboard, 3 AI strengths, optional Muggins mode, and sound effects.',
    breadcrumb: 'Play Cribbage',
  },
  calculator: {
    title: 'Cribbage Hand Calculator – Score Any 5-Card Hand or Crib',
    description:
      'Free instant Cribbage score calculator. Pick four hand cards and a starter card to see itemized 15s, pairs, runs, flushes, His Nobs, and crib flush rules.',
    breadcrumb: 'Hand Calculator',
  },
  'daily-puzzle': {
    title: 'Daily Cribbage Discard Puzzle – Exact EV Challenge',
    description:
      'Solve a fresh daily Cribbage discard puzzle ranked by exact expected value across all 46 unseen starter cards. Build your daily streak and compare your pick.',
    breadcrumb: 'Daily Puzzle',
  },
  'cheat-sheet': {
    title: 'Printable Cribbage Scoring Cheat Sheet & Rules Card',
    description:
      'One-page printable Cribbage quick reference covering card values, pegging points, Show scoring, crib flush rules, famous hands, and the Theory of 26.',
    breadcrumb: 'Printable Cheat Sheet',
  },
  'how-to-play': {
    title: 'How to Play Cribbage – Complete Rules & Scoring Guide',
    description:
      'Learn two-player Cribbage step by step: cutting for deal, discarding to the crib, pegging to 31, scoring the Show, crib flushes, and a live 24-point example hand.',
    breadcrumb: 'How to Play',
  },
  strategy: {
    title: 'Cribbage Strategy – Discards, Pegging & Theory of 26',
    description:
      'Improve your Cribbage win rate with a 2-card discard matrix, defensive pegging leads, famous high-scoring hands, and the Theory of 26 endgame plan.',
    breadcrumb: 'Strategy',
  },
  glossary: {
    title: 'Cribbage Glossary – Searchable A–Z Card Terms',
    description:
      'Look up every classic Cribbage term from Baulk and Box to His Heels, His Nobs, Muggins, Nineteen, Pair Royal, Pone, Skunk, and Street.',
    breadcrumb: 'Glossary',
  },
  faq: {
    title: 'Cribbage FAQ – Rules, Scoring & Fair Play Questions',
    description:
      'Clear answers about playing Cribbage free, winning to 121, the 29-point hand, nineteen, crib flushes, Muggins mode, AI strength, and fair shuffling.',
    breadcrumb: 'FAQ',
  },
  about: {
    title: 'About Cribbage Parlor – Craft, Fair Rules & History',
    description:
      'Discover the craft behind Cribbage Parlor: fair Fisher-Yates shuffling, authentic English rules, privacy-first local storage, and Sir John Suckling.',
    breadcrumb: 'About Us',
  },
  contact: {
    title: 'Contact & Feedback – Cribbage Parlor',
    description:
      'Share rules questions, bug reports, or feature suggestions with Cribbage Parlor using our simple feedback form.',
    breadcrumb: 'Contact',
  },
  privacy: {
    title: 'Privacy Policy – Cribbage Parlor',
    description:
      'Read our plain-English privacy policy. Cribbage Parlor requires no account, sets no tracking cookies, and keeps all preferences and records in your browser.',
    breadcrumb: 'Privacy Policy',
  },
  terms: {
    title: 'Terms of Use – Cribbage Parlor',
    description:
      'Plain-English terms of use for playing classic Cribbage and reading rules guides at Cribbage Parlor.',
    breadcrumb: 'Terms of Use',
  },
  cookies: {
    title: 'Cookie & Storage Notice – Cribbage Parlor',
    description:
      'Learn how Cribbage Parlor avoids tracking cookies and uses only three browser localStorage keys for preferences, match stats, and Daily Puzzle streaks.',
    breadcrumb: 'Cookie & Storage Notice',
  },
};

const VALID_ROUTES = new Set<RouteId>([
  'home',
  'play',
  'calculator',
  'daily-puzzle',
  'cheat-sheet',
  'how-to-play',
  'strategy',
  'glossary',
  'faq',
  'about',
  'contact',
  'privacy',
  'terms',
  'cookies',
]);

export function routeToPath(route: RouteId): string {
  return route === 'home' ? '/' : `/${route}`;
}

export function parseCurrentRoute(pathname: string, hash: string): RouteId {
  // 1. Clean path routing (/how-to-play, /calculator/, etc.)
  const cleanPath = pathname.replace(/^\/+|\/+$/g, '').toLowerCase() as RouteId;
  if (VALID_ROUTES.has(cleanPath)) {
    return cleanPath;
  }
  // 2. Legacy hash fallback (#how-to-play -> how-to-play)
  if (hash) {
    const cleanHash = hash.replace(/^#\/?/, '').trim().toLowerCase() as RouteId;
    if (VALID_ROUTES.has(cleanHash)) {
      return cleanHash;
    }
  }
  return 'home';
}

function setMetaTag(selector: string, attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyRouteSeo(route: RouteId): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const meta = ROUTE_META[route];
  document.title = meta.title;

  const origin = window.location.origin;
  const path = routeToPath(route);
  const canonicalUrl = `${origin}${path}`;
  const ogImageUrl = `${origin}${ASSETS.heroTabletop}`;

  setMetaTag('meta[name="description"]', 'name', 'description', meta.description);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', meta.description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);

  let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  // Inject/update Schema.org JSON-LD tailored to the active route
  const scriptId = 'cribbage-parlor-jsonld';
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  const structuredData: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Cribbage Parlor',
      url: canonicalUrl,
      image: ogImageUrl,
      applicationCategory: 'GameApplication',
      genre: 'Card Game',
      inLanguage: 'en-US',
      operatingSystem: 'All',
      description: meta.description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
  ];

  // BreadcrumbList on every subpage for rich Google SERP display
  if (route !== 'home') {
    structuredData.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${origin}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: meta.breadcrumb,
          item: canonicalUrl,
        },
      ],
    });
  }

  // HowTo schema for How to Play & Printable Cheat Sheet
  if (route === 'how-to-play' || route === 'cheat-sheet') {
    structuredData.push({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'How to Play Classic Two-Player Cribbage',
      description: meta.description,
      image: `${origin}${ASSETS.howToPlayDeal}`,
      step: [
        {
          '@type': 'HowToStep',
          name: 'Cut for First Deal',
          text: 'Both players cut one card from the deck. The lower card (Ace low) deals first; ties re-cut.',
        },
        {
          '@type': 'HowToStep',
          name: 'Deal 6 and Discard 2 to the Crib',
          text: 'Deal six cards each, then discard two face-down cards to the dealer’s four-card crib.',
        },
        {
          '@type': 'HowToStep',
          name: 'Cut for Starter (His Heels)',
          text: 'Non-dealer cuts a shared starter card. If it is a Jack, the dealer immediately pegs 2 points.',
        },
        {
          '@type': 'HowToStep',
          name: 'Peg to Thirty-One',
          text: 'Alternate playing cards up to 31, scoring 15s (+2), 31s (+2), pairs (+2/+6/+12), runs (1 per card), and Go (+1).',
        },
        {
          '@type': 'HowToStep',
          name: 'Count the Show',
          text: 'Score non-dealer’s hand, dealer’s hand, and dealer’s crib with the starter card. First player to 121 wins immediately.',
        },
      ],
    });
  }

  // FAQPage schema on Home and FAQ routes
  if (route === 'home' || route === 'faq') {
    structuredData.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  script.textContent = JSON.stringify(structuredData);
}
