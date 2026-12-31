# Cribbage Parlor

Free online classic two-player Cribbage game and multi-page SEO website featuring a 121-hole walnut wooden pegboard, three AI difficulty levels, optional Muggins manual counting, interactive hand/crib scoring breakdowns, Web Audio sound effects, and local career stats.

## Pages Included
- **Home** — Hero showcase, game overview, 4-step guide, 29-point hand math, and FAQ preview
- **Play Cribbage** — Full live 6-card Cribbage game vs Relaxed, Standard, or Expert AI
- **How to Play** — Complete rules, pegging & show scoring charts, and live example hand
- **Strategy** — Discard table, pegging tactics, famous high hands, and endgame positioning
- **Glossary** — Searchable A–Z Cribbage terminology dictionary
- **FAQ** — Common questions on rules, scoring, Muggins, AI strength, and privacy
- **About Us, Contact, Privacy Policy, Terms of Use & Cookie Notice**

## Deploy on GitHub Pages (2 Options)

### Option 1 — Instant Static Folder (no build needed)
This repository already includes a ready-to-serve production build inside `docs/`.
1. Go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select branch **`main`** and folder **`/docs`**, then click **Save**.

### Option 2 — Auto-Build with GitHub Actions
This repository also includes `.github/workflows/deploy.yml`.
1. Go to **Settings → Pages**.
2. Set **Source** to **GitHub Actions**.
Every push to `main` or `master` automatically builds and deploys the site.

## Local Development
```bash
npm install
npm run dev
npm run build
```
