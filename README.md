# MealQuest

Offline-first Wochenplaner fürs iPhone. **UI auf Deutsch.** Kein Backend, kein App Store — als PWA zum Homescreen.

## Für euch beide

- Ein Gerät hält Plan + Daten (IndexedDB).
- **Liste teilen** → Klartext über WhatsApp/Signal ans andere Elternteil.
- **Backup exportieren/importieren** für Gerätewechsel.

## Start

```bash
npm install
npm run dev
```

Tests: `npm test` · Build: `npm run build`

iPhone: App unter HTTPS öffnen (z. B. Render Static Site) → Safari → Teilen → **Zum Home-Bildschirm**.

## Phase 1 (jetzt)

Wochenplan mit 3 Brot-Abenden · Eltern-Mittag automatisch (Reste/Schnitten) · Einkaufsliste nach Gang · Teilen · 6 Seed-Rezepte · Offline-PWA.

Siehe [ROADMAP.md](./ROADMAP.md) für Phase 2–4.

## Stack

Vite · React · TypeScript · Tailwind · idb-keyval · vite-plugin-pwa · Vitest
