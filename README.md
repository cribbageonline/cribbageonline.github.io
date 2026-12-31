# Cribbage Parlor

Classic two-player Cribbage game to 121 points with an heirloom walnut pegboard, smart 3-tier AI, optional Muggins mode, instant Hand Calculator, Daily Discard Puzzle, Printable Cheat Sheet, Rules, Strategy, Glossary, and FAQ.

## Deploy to GitHub Pages (`cribbageonline.github.io`)

1. Unzip this archive on your computer.
2. Upload the **extracted files and folders** (including `.github/workflows/deploy.yml`, `src/`, `public/`, `index.html`, `package.json`, `tsconfig.json`, and `vite.config.ts`) to the root of your `cribbageonline/cribbageonline.github.io` repository on the `main` branch.
   - *Tip:* GitHub's web uploader sometimes skips hidden folders like `.github`. Using GitHub Desktop or `git push` ensures `.github/workflows/deploy.yml` is included.
3. On GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
4. Push to `main` (or trigger the workflow manually from the **Actions** tab). Your site will build and go live at **`https://cribbageonline.github.io/`**.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

All 14 routes, `sitemap.xml`, `robots.txt`, `.nojekyll`, and `404.html` SPA fallback are automatically generated into `dist/`.
