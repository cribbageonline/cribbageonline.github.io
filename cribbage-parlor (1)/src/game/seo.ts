export type SiteRoute =
  | 'home'
  | 'play'
  | 'how-to-play'
  | 'strategy'
  | 'glossary'
  | 'faq'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'cookies';

export interface RouteMeta {
  route: SiteRoute;
  hash: string;
  title: string;
  description: string;
}

export const ROUTE_META: Record<SiteRoute, RouteMeta> = {
  home: {
    route: 'home',
    hash: '',
    title: 'Cribbage Parlor — Free Online Cribbage Game & Guide',
    description:
      'Play free classic Cribbage online on a 121-hole walnut pegboard. Master the rules, 29-point hand math, discard strategy, glossary, and optional Muggins scoring.',
  },
  play: {
    route: 'play',
    hash: '#play',
    title: 'Play Cribbage Online — Cribbage Parlor',
    description:
      'Deal a live game of classic Cribbage against Relaxed, Standard, or Expert computer opponents with exact pegging, interactive card highlighting, and saved stats.',
  },
  'how-to-play': {
    route: 'how-to-play',
    hash: '#how-to-play',
    title: 'How to Play Cribbage — Rules & Scoring | Cribbage Parlor',
    description:
      'Complete step-by-step Cribbage rules: deal and crib setup, His Heels, pegging to 31, Go calls, hand counting order, crib flush rules, and scoring charts.',
  },
  strategy: {
    route: 'strategy',
    hash: '#strategy',
    title: 'Cribbage Strategy & High-Score Guide | Cribbage Parlor',
    description:
      'Learn how to achieve high scores in Cribbage: smart crib discarding, defensive pegging leads, the 29-point hand breakdown, skunk defense, and endgame counting.',
  },
  glossary: {
    route: 'glossary',
    hash: '#glossary',
    title: 'Cribbage Glossary — Terms & Definitions | Cribbage Parlor',
    description:
      'Search every classic Cribbage term from Pone and His Nobs to Pair Royal, Muggins, Nineteen, Skunk, and Double Skunk with plain-English examples.',
  },
  faq: {
    route: 'faq',
    hash: '#faq',
    title: 'Cribbage FAQ — Common Questions | Cribbage Parlor',
    description:
      'Answers to common questions about Cribbage Parlor, rules edge cases, scoring, AI difficulty, Muggins mode, local stat saving, and mobile play.',
  },
  about: {
    route: 'about',
    hash: '#about',
    title: 'About Us — Cribbage Parlor',
    description:
      'Learn about Cribbage Parlor, our fair-play random shuffling, exact expected-value computer opponent, and distraction-free classic card game design.',
  },
  contact: {
    route: 'contact',
    hash: '#contact',
    title: 'Contact & Feedback — Cribbage Parlor',
    description:
      'Send feedback, report a rules question or issue, or suggest new features for Cribbage Parlor using our simple contact form.',
  },
  privacy: {
    route: 'privacy',
    hash: '#privacy',
    title: 'Privacy Policy — Cribbage Parlor',
    description:
      'Read how Cribbage Parlor protects your privacy. No account or personal tracking is required; game stats and preferences stay in your own browser.',
  },
  terms: {
    route: 'terms',
    hash: '#terms',
    title: 'Terms of Use — Cribbage Parlor',
    description:
      'Review the plain-English terms of use, acceptable play guidelines, and intellectual property notices for Cribbage Parlor.',
  },
  cookies: {
    route: 'cookies',
    hash: '#cookies',
    title: 'Cookie & Storage Notice — Cribbage Parlor',
    description:
      'Understand how Cribbage Parlor uses browser local storage strictly for saving your difficulty preferences, sound toggle, and match record.',
  },
};

export function parseHashRoute(hash: string): SiteRoute {
  const clean = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (clean in ROUTE_META) {
    return clean as SiteRoute;
  }
  return 'home';
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function applyRouteSeo(route: SiteRoute): void {
  if (typeof document === 'undefined') return;
  const meta = ROUTE_META[route];
  document.title = meta.title;
  setMetaTag('meta[name="description"]', 'name', 'description', meta.description);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', meta.description);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);

  const canonicalUrl = `${window.location.origin}${window.location.pathname}${meta.hash}`;
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
}
