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

iPhone: App unter HTTPS öffnen (GitHub Pages oder Render) → Safari → Teilen → **Zum Home-Bildschirm**. Anleitung in der App unter `/iphone`.

## Am iPhone testen

1. Öffne in **Safari** (nicht Chrome): https://karljohnsonnn.github.io/mealquest/
2. Teilen → **Zum Home-Bildschirm**
3. App vom Icon starten. Danach Flugmodus-Test.

Lokal im gleichen WLAN (ohne PWA-Install, nur Browser):

```bash
npm run dev:phone
```

Dann auf dem iPhone `http://<LAN-IP>:5173` in Safari. Service Worker und Homescreen brauchen HTTPS — dafür GitHub Pages.

## Phase 1

Wochenplan mit 3 Brot-Abenden · Eltern-Mittag automatisch (Reste/Schnitten) · Einkaufsliste nach Gang · Teilen · Seed-Rezepte · Offline-PWA.

## Phase 2 (jetzt)

Brotdose (Mo–Fr Rotation) · Wochen-Wurf · Gekocht-Log · Abholtag nur `schnell`.

Siehe [ROADMAP.md](./ROADMAP.md) für Phase 3–4.

## Stack

Vite · React · TypeScript · Tailwind · idb-keyval · vite-plugin-pwa · Vitest
