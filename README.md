# MealQuest

Gamified meal-habit PWA. **Phase 1** foundation: installable offline shell, daily quest (breakfast / lunch / dinner), XP + streak, local save.

## Quick start

```bash
npm install
npm run dev
```

Open the local URL Vite prints. Progress lives in `localStorage` (`mealquest.v1`).

```bash
npm run build
npm run preview
```

## Phase 1 scope

- Vite + React + TypeScript
- PWA via `vite-plugin-pwa` (manifest + service worker, auto-update)
- Hub with brand-first hero + daily quest track
- Meal logging from a small curated food list
- Trail screen: XP / streak / rename / reset
- No backend — browser-only

## Later phases (not in this PR)

Macros, custom foods, recipes, sync, accounts.

## Note on provenance

Prior agent run `bc-019fa3b2-7478-79a6-bca6-ae86287bc988` produced `mealquest-phase1.zip`, but that artifact was not reachable from this environment. This branch recreates Phase 1 from the stated stack (Vite + React PWA) and product intent.
