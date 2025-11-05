# Claim Demo (SPA)

A UI-only demo for reference lab claim workflows built with Vite + React + Tailwind.

## Local development

```bash
npm install
npm run dev
```

## Build & preview

```bash
npm run build
npm run preview
```

## GitHub Pages deployment

- Configured with `HashRouter` and `base: './'` in `vite.config.ts` so deep links/refresh work on Pages.
- Includes CI workflow: `.github/workflows/deploy.yml`.

### Steps
1. Push to GitHub (default branch: `main`).
2. Go to Settings → Pages → Source: GitHub Actions.
3. Each push builds and deploys automatically; open the Pages URL.

## Scenario routes
- `#/demo/provider`
- `#/demo/orders`
- `#/demo/loinc-validate`
- `#/demo/cpt-coverage`
- `#/demo/medical-necessity`
- `#/demo/claim-submit`

> This demo renders mock data only. No backend/network calls.


