# GlassChat Web

Premium React chat UI inspired by iMessage and iOS glass design, built with Vite, React 19, and TypeScript.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Deploying to Vercel

This repository is configured so Vercel can deploy the app directly from the repository root.

- Build root: repository root
- Install command: `npm --prefix GlassChatWeb install`
- Build command: `npm --prefix GlassChatWeb run build`
- Output directory: `GlassChatWeb/dist`

### Option 1: Deploy the whole repository

1. Import the repository into Vercel.
2. Keep the default root directory as the repository root.
3. Vercel will read the root `vercel.json` and build the React app from `GlassChatWeb`.

### Option 2: Deploy only the app folder

1. In Vercel, set the project Root Directory to `GlassChatWeb`.
2. Vercel can auto-detect the Vite app from the app-level `package.json`.

## Notes

- The app requires Node `>=20.19.0`, matching Vite 8's engine requirement.
- Root-level `.vercelignore` excludes unrelated files so only the React app is uploaded when deploying from the repository root.
