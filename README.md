# Saaketh S Hegde — Portfolio

Modern portfolio web app built with **Vite + React + TypeScript + Tailwind CSS v4**,
**shadcn/ui** components (Button, Badge, Card), and free 3D via **React Three Fiber + drei**.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy to GitHub Pages (automatic)

This repo includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that
builds and publishes the site on every push to `main`.

One-time setup:

1. Push this folder to a GitHub repository.
2. In the repo, go to **Settings → Pages**.
3. Under "Build and deployment", choose **GitHub Actions** as the source.
4. Push to `main` (or run the workflow manually from the **Actions** tab).

The site will be live at `https://<your-username>.github.io/<repository>/`.
A relative base path (`base: './'` in `vite.config.ts`) makes this work for
project sites without extra configuration.

## Customize

- **Content:** edit `src/App.tsx` and `src/components/Projects.tsx`.
  Search for `{{` to find placeholders (email, university, dates).
- **Resume:** drop a PDF at `public/resume.pdf`, then uncomment the Resume button in `src/App.tsx`.
- **Photo:** add `public/photo.jpg` and uncomment the photo block in `src/App.tsx`.
- **Theme:** design tokens live in `src/index.css` (`:root` variables).
