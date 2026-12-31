import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const PRERENDER_ROUTES: Array<{
  route: string;
  title: string;
  description: string;
}> = [
  {
    route: 'play',
    title: 'Play Cribbage Free Online – Cribbage Parlor Live Card Table',
    description:
      'Deal a free hand of classic 6-card Cribbage to 121 points. Interactive 121-hole walnut pegboard, 3 AI strengths, optional Muggins mode, and sound effects.',
  },
  {
    route: 'calculator',
    title: 'Cribbage Hand Calculator – Score Any 5-Card Hand or Crib',
    description:
      'Free instant Cribbage score calculator. Pick four hand cards and a starter card to see itemized 15s, pairs, runs, flushes, His Nobs, and crib flush rules.',
  },
  {
    route: 'daily-puzzle',
    title: 'Daily Cribbage Discard Puzzle – Exact EV Challenge',
    description:
      'Solve a fresh daily Cribbage discard puzzle ranked by exact expected value across all 46 unseen starter cards. Build your daily streak and compare your pick.',
  },
  {
    route: 'cheat-sheet',
    title: 'Printable Cribbage Scoring Cheat Sheet & Rules Card',
    description:
      'One-page printable Cribbage quick reference covering card values, pegging points, Show scoring, crib flush rules, famous hands, and the Theory of 26.',
  },
  {
    route: 'how-to-play',
    title: 'How to Play Cribbage – Complete Rules & Scoring Guide',
    description:
      'Learn two-player Cribbage step by step: cutting for deal, discarding to the crib, pegging to 31, scoring the Show, crib flushes, and a live 24-point example hand.',
  },
  {
    route: 'strategy',
    title: 'Cribbage Strategy – Discards, Pegging & Theory of 26',
    description:
      'Improve your Cribbage win rate with a 2-card discard matrix, defensive pegging leads, famous high-scoring hands, and the Theory of 26 endgame plan.',
  },
  {
    route: 'glossary',
    title: 'Cribbage Glossary – Searchable A–Z Card Terms',
    description:
      'Look up every classic Cribbage term from Baulk and Box to His Heels, His Nobs, Muggins, Nineteen, Pair Royal, Pone, Skunk, and Street.',
  },
  {
    route: 'faq',
    title: 'Cribbage FAQ – Rules, Scoring & Fair Play Questions',
    description:
      'Clear answers about playing Cribbage free, winning to 121, the 29-point hand, nineteen, crib flushes, Muggins mode, AI strength, and fair shuffling.',
  },
  {
    route: 'about',
    title: 'About Cribbage Parlor – Craft, Fair Rules & History',
    description:
      'Discover the craft behind Cribbage Parlor: fair Fisher-Yates shuffling, authentic English rules, privacy-first local storage, and Sir John Suckling.',
  },
  {
    route: 'contact',
    title: 'Contact & Feedback – Cribbage Parlor',
    description:
      'Share rules questions, bug reports, or feature suggestions with Cribbage Parlor using our simple feedback form.',
  },
  {
    route: 'privacy',
    title: 'Privacy Policy – Cribbage Parlor',
    description:
      'Read our plain-English privacy policy. Cribbage Parlor requires no account, sets no tracking cookies, and keeps all preferences and records in your browser.',
  },
  {
    route: 'terms',
    title: 'Terms of Use – Cribbage Parlor',
    description:
      'Plain-English terms of use for playing classic Cribbage and reading rules guides at Cribbage Parlor.',
  },
  {
    route: 'cookies',
    title: 'Cookie & Storage Notice – Cribbage Parlor',
    description:
      'Learn how Cribbage Parlor avoids tracking cookies and uses only three browser localStorage keys for preferences, match stats, and Daily Puzzle streaks.',
  },
];

function escapeAttr(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // Generate per-route static HTML entry points with unique SEO meta tags
          const baseHtmlPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(baseHtmlPath)) return;
          const baseHtml = fs.readFileSync(baseHtmlPath, 'utf-8');

          // Ensure root dist/index.html has canonical link
          if (!baseHtml.includes('rel="canonical"')) {
            const rootWithCanonical = baseHtml.replace(
              '</head>',
              '  <link rel="canonical" href="https://cribbageonline.github.io/" />\n  </head>'
            );
            fs.writeFileSync(baseHtmlPath, rootWithCanonical, 'utf-8');
          }

          // GitHub Pages helpers: disable Jekyll processing and provide SPA 404 fallback
          fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf-8');
          fs.writeFileSync(path.join(distDir, '404.html'), baseHtml, 'utf-8');

          for (const entry of PRERENDER_ROUTES) {
            const safeTitle = escapeAttr(entry.title);
            const safeDesc = escapeAttr(entry.description);
            const routePath = `https://cribbageonline.github.io/${entry.route}`;

            let html = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${entry.title}</title>`)
              .replace(
                /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
                `<meta name="description" content="${safeDesc}" />`
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
                `<meta property="og:title" content="${safeTitle}" />`
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
                `<meta property="og:description" content="${safeDesc}" />`
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
                `<meta name="twitter:title" content="${safeTitle}" />`
              )
              .replace(
                /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
                `<meta name="twitter:description" content="${safeDesc}" />`
              );

            if (html.includes('rel="canonical"')) {
              html = html.replace(
                /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
                `<link rel="canonical" href="${routePath}" />`
              );
            } else {
              html = html.replace(
                '</head>',
                `  <link rel="canonical" href="${routePath}" />\n  </head>`
              );
            }

            const targetDir = path.join(distDir, entry.route);
            fs.mkdirSync(targetDir, {recursive: true});
            fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
