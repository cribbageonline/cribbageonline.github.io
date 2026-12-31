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

## Deploy on GitHub Pages

1. Create a new repository and push all these files to the `main` branch, including the hidden `.github` folder.
2. Go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Open the **Actions** tab. If there is no successful run, choose the deploy workflow and click **Run workflow**.

Every later push to `main` rebuilds and publishes the site.

## Local Development

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev      # local server
npm run lint     # type check
npm run build    # production build in dist/
```

## Known limitation

The contact form only shows a confirmation message. It does not send or save anything yet.
