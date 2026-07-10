# 🚊 TARC Trainz v1.0

A playful, data-driven Louisville mobility demo built for GitHub Pages.

## Development Setup

If you need to rebuild the JavaScript bundle (e.g., after modifying `app.js`):

```bash
npm install
npm run build
```

This bundles `app.js` with Vercel Web Analytics into `app.bundle.js`.

## Run locally

1. Unzip the folder.
2. Open Terminal inside the folder.
3. Run:

```bash
python3 -m http.server 8000
```

4. Open <http://localhost:8000>

Do not double-click `index.html`; browsers may block local GeoJSON files.

## Put it on GitHub Pages

```bash
git init
git add .
git commit -m "Launch TARC Trainz v1.0"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/tarc-trainz.git
git push -u origin main
```

Then open the repository on GitHub:

**Settings → Pages → Deploy from a branch → main → /(root) → Save**

Your site will be:

`https://YOUR-USERNAME.github.io/tarc-trainz/`

## Demo in 60 seconds

1. Click **Play the 3-minute story**.
2. Explain that the moving points are a saved TARC vehicle snapshot.
3. Toggle the High Injury Network.
4. Click the West End and NuLu + Highlands stories.
5. Click **Screenshot mode** for a clean social image.

## Important

This is a community concept, not an official TARC or Louisville Metro plan.
The live map background uses OpenStreetMap tiles, so internet access is needed for the basemap.
All planning layers are bundled locally.
