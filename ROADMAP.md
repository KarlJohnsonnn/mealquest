# MealQuest — Roadmap

Offline-first Wochenplaner-PWA für iPhone (Homescreen). UI: Deutsch. Kein Backend, kein App Store.

**Partner-Modell:** Ein Gerät führt Plan + Vorrat. Einkaufsliste als Klartext teilen (WhatsApp/Signal). JSON-Export/Import für Backup und Gerätewechsel.

**Kita:** 5 Tage/Woche → Brotdose Mo–Fr (Phase 2).

## Architektur

```
Vite + React + TypeScript + Tailwind
IndexedDB (idb-keyval) · Service Worker (vite-plugin-pwa)
Vitest nur für Planer-/Einkaufslogik
Host: HTTPS Static Site (Render) → Safari → Zum Homescreen
```

iOS: Homescreen-PWA ist von ITP-7-Tage-Löschung ausgenommen. Trotzdem JSON-Backup.

## Phase 1 — Wochenende-MVP (erledigt)

- Typen laut Spec
- 6 Seed-Rezepte + Zutaten (erweitert in Phase 2)
- Wochenplan: 3 Brot-Abende vorbelegt, Kochabende manuell
- Eltern-Mittag auto: `reste` / `schnitten`
- Einkaufsliste aggregiert nach Aisle, abhakbar
- Teilen als Klartext
- Screens: Heute / Wochenplan / Einkauf / Rezepte
- PWA + Homescreen-Hinweis + JSON Export/Import
- Portionen 4,5 pro Kochabend

## Phase 2 — Täglicher Nutzen (diese Iteration)

Brotdosen-Rotation (5 Kita-Tage, Cooldown 3 Tage), Wochen-Wurf (3 Kandidaten: Nehmen / Neu / Nie wieder), CookLog, Abholtag → nur `effort: schnell`. Brotdose fließt in die Einkaufsliste.

**Nicht in Phase 2:** Vorrat, Constraint-Hints, Rezeptformular.

## Phase 3 — Einkauf

Vorrat +/−, Staples-Schnellhaken, Frische-Nachkauf vs. Wocheneinkauf, verderblich → Mo–Mi.

## Phase 4 — Feinschliff

Constraint-Hinweise (Wochen-Summen), Rezeptformular in der App, `kid.verdict`-Filter.

## Akzeptanz (Phase 1)

Wochenplan → Einkauf unter 10 Min · Aisle-sortiert · 3× Brot vorbelegt · Flugmodus OK · Export getestet · Mittag nie manuell · 4,5 Portionen · Klartext-Share.
