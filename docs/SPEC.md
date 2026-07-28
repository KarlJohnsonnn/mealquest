# Kontext & Spezifikation — Wochenplaner-App („MealQuest")

> **Zweck dieser Datei:** Kontext für Cursor. Teil 1 fasst die Ernährungsberatung zusammen, aus der die Regeln stammen. Teil 2 ist die eigentliche Spezifikation. Teil 1 nicht löschen — die Constraints in Abschnitt 3 sind aus ihm abgeleitet und die App soll sie durchsetzen.

---

# TEIL 1 — Kontext aus der vorangegangenen Beratung

## 1.1 Person

| Feld | Wert |
|---|---|
| Profil | männlich, 182 cm, 80 kg, Ziel ~70 kg (BMI 24,2 → 21,1), Europa/Deutschland |
| Beruf | Postdoc, Atmosphärenmodellierung, **6 h Arbeitszeit/Tag** |
| Haushalt | zwei Elternteile + ein Kita-Kind; **abends wird gemeinsam gegessen** |
| Bewegung | Rad 3×/Woche, 16 km/Tag (mal Rad, mal Auto); Bewegungssnacks über den Tag |
| Einschränkung | Handgelenksbeschwerden rechts (Physiotherapie, Umstellung auf Kinesis Advantage360) |
| Ausgangslage | aktuell viel Junkfood und Süßes; ca. 1 Bier/Tag (Ziel: 2/Woche) |
| Getränke | Kaffee schwarz, Mate/Cola zuckerfrei, Koffein-Stopp 11:00 |

## 1.2 Tagesstruktur (hart, nicht verhandelbar)

```
05:30  Kind wach                      → Aufstehzeit fixiert, nicht wählbar
06:15  Frühstück mit Kind             → Essfenster öffnet
07:45  Kita bringen
08:00  Arbeitsweg 20–30 min (Rad oder Auto) | oder Homeoffice (2×/Woche)
08:30  Fokusblock 1 (90 min)          → 25 % des Arbeitstages
11:00  Koffein-Stopp
12:00  Mittagessen
14:30  Arbeitsende
15:30  Kita abholen (2×/Woche)        → an diesen Tagen wenig Kochzeit
17:30  Abendessen mit Kind            → Essfenster schließt
20:00  Einschlafen (oft beim Kind)    → ~9,5 h Schlaf, völlig in Ordnung
```

**Kochzeitfenster:** normal 14:30–17:30 (komfortabel), an Abholtagen ca. 15:45–17:30 (knapp).
**Essfenster:** 6:15–17:30 ≈ 11 h → faktisch bereits frühes Intervallfasten, keine weitere Verkürzung nötig.

## 1.3 Mahlzeiten-Realität im Haushalt

| Mahlzeit | Kind | Eltern |
|---|---|---|
| Frühstück ~6:15 | zu Hause | zu Hause |
| 2. Frühstück + Nachmittagssnack | **Brotdose**, am Vorabend vorbereitet (Schnitte + Gemüse/Obst) | — |
| Mittag | **Kita-Essen** — nicht zu planen | **Reste vom Vorabend** oder Schnitten |
| Abend 17:30 | **isst mit** | gemeinsames Abendessen |

**Daraus folgen drei harte Konsequenzen für die App:**

1. **Die Brotdose ist eine tägliche Aufgabe**, die heute genauso Nerven kostet wie die Rezeptsuche — sie gehört in die App und in die Einkaufsliste (siehe Abschnitt 7b).
2. **Jedes gekochte Abendessen muss Reste für zwei Erwachsenen-Mittagessen liefern.** Portionsrechnung: 2 Erwachsene + 1 Kind abends + 2 Erwachsenenportionen Reste ≈ **4,5 Portionen**.
3. **Nur an Kochabenden gibt es Reste.** Nach den 3 Brot-Abenden ist das Mittagessen am Folgetag automatisch „Schnitten" — das kann der Planer selbst ableiten, es muss niemand eintragen.

## 1.4 Ist-Zustand Ernährung

- **3× pro Woche abends Brot mit Aufstrich** — bleibt so, ist eingeplant, nicht „wegoptimieren".
- Kocht gern, aber: keine Lust auf Wiederholung, weiß nicht, worauf er Lust hat → **Auswahlparalyse ist das Kernproblem, nicht Rezeptmangel.**
- Einkaufen und Rezeptsuche sind die eigentlichen Zeit- und Nervenfresser.

---

# TEIL 2 — Spezifikation

## 2. Problem, Ziel, Nicht-Ziele

**Problem:** Die Entscheidung „was koche ich" kostet mehr Energie als das Kochen selbst. Einkaufen ist unstrukturiert und passiert zu oft.

**Ziel:** Am Wochenende in **unter 10 Minuten** einen Wochenplan zusammenklicken, aus dem automatisch **eine** Einkaufsliste entsteht. Unter der Woche: nur noch kochen, nicht mehr entscheiden.

**Nicht-Ziele (bewusst ausgeschlossen, damit das Projekt fertig wird):**

- Kein Kalorienzählen, kein Nährwert-Tracking pro Gramm. Die Constraints wirken über die Rezeptauswahl, nicht über Buchhaltung.
- Kein Backend, keine Accounts, keine Cloud-Synchronisation.
- Kein App-Store-Release.
- Keine Rezept-Community, kein Teilen, keine Bewertungen von Fremden.
- Kein Rezept-Import per Scraping (siehe 6.2).

## 3. Ernährungs-Constraints (maschinenlesbar)

Diese Werte stammen aus DGE/ÖGE-Referenzwerten (3. Aufl. 2025), EFSA und der Beratung. Als `constraints.json` ablegen und im Wochenplan-Validator verwenden.

```json
{
  "person": { "weight_kg": 80, "target_weight_kg": 70, "sex": "m", "height_cm": 182 },
  "daily": {
    "energy_kcal": { "min": 2100, "max": 2300, "hard_floor": 1800 },
    "protein_g":   { "min": 95,  "max": 130 },
    "fiber_g":     { "min": 30 },
    "nuts_g":      { "target": 25 },
    "veg_fruit_portions": { "min": 5, "portion_g": 110 }
  },
  "household": {
    "adults": 2,
    "kids": 1,
    "portions_per_cooked_dinner": 4.5,
    "kid_lunch": "kita",
    "kid_lunchbox_per_kita_day": ["schnitte", "gemuese", "obst"],
    "adult_lunch": ["reste", "schnitten"]
  },
  "weekly": {
    "oily_fish_portions":  { "min": 1, "max": 2, "portion_g": 140 },
    "legume_portions":     { "min": 3, "portion_g_cooked": 125 },
    "meat_and_sausage_g":  { "max": 300 },
    "bread_dinners":       { "fixed": 3 },
    "cooked_dinners":      { "target": 4 },
    "shopping_trips":      { "max": 1, "plus_fresh_topup": 1 }
  },
  "always": {
    "salt": "jodiert",
    "grain_default": "vollkorn",
    "fat_default": ["rapsoel", "olivenoel"]
  },
  "supplements": { "vitamin_d_iu": 800, "months": ["10","11","12","01","02","03"] }
}
```

**Wichtig für die Implementierung:** Die Constraints sind **Wochensummen, keine Tagesregeln.** Ein Tag ohne Gemüse ist egal, wenn die Woche stimmt. Der Validator soll deshalb nie eine einzelne Mahlzeit ablehnen, sondern nur am Ende der Wochenplanung Hinweise geben („diese Woche noch keine Fischmahlzeit").

## 4. Kernidee gegen die Auswahlparalyse

**Nicht** eine durchsuchbare Rezeptdatenbank bauen. Das ist genau das Interface, an dem er heute scheitert.

Stattdessen: **Der „Wochen-Wurf".** Die App schlägt pro Kochabend **3 Kandidaten** vor. Für jeden gibt es genau drei Aktionen: `Nehmen` · `Neu würfeln` · `Nie wieder`. Das reduziert eine offene Entscheidung auf eine binäre.

Gesteuert wird der Wurf über **Stimmungsfilter statt Kategorien** — die Frage „worauf habe ich Lust" wird beantwortbar, wenn man sie in Achsen zerlegt:

| Achse | Werte |
|---|---|
| `effort` | `schnell` (≤25 min) · `normal` (≤45 min) · `projekt` (Wochenende) |
| `vibe` | `ofen` · `pfanne` · `topf/suppe` · `bowl` · `auflauf` · `roh/salat` |
| `comfort` | `leicht` · `deftig` |
| `origin` | `mediterran` · `asiatisch` · `orientalisch` · `deutsch` · `mexikanisch` |

**Portions- und Reste-Regel (zentral):** Jedes gekochte Abendessen wird für **4,5 Portionen** angesetzt — 2 Erwachsene + 1 Kind am Abend, plus 2 Erwachsenenportionen als Mittagessen am Folgetag. Der Planer trägt den Folgetag-Mittag automatisch als `reste` ein und markiert ihn als nicht editierbar. Nach einem Brot-Abend wird der Folgetag-Mittag automatisch `schnitten`. **Das ist der größte Hebel des ganzen Planers:** Von 14 Wochenmahlzeiten der Eltern müssen so nur 4 aktiv entschieden werden.

Rezepte mit `leftoverQuality: 'schlecht'` (z. B. knuspriges Gebratenes, Blattsalat als Hauptkomponente) werden nur auf **Freitag** gelegt oder gar nicht gezogen, wenn am Folgetag ein Arbeitstag ansteht.

**Cooldown-Regel:** Ein Rezept, das in den letzten `cooldown_weeks` (Default 4) gekocht wurde, wird nicht vorgeschlagen. Das ist die technische Antwort auf „keine Lust auf das Gleiche" — sie muss nicht vom Nutzer erinnert werden.

**Gewichtung beim Ziehen:**

```
score = base_random
      × 1.6  wenn Rezept einen offenen Wochen-Constraint erfüllt (z. B. Fisch fehlt noch)
      × 1.4  wenn Zutaten größtenteils schon im Vorrat sind
      × 1.3  wenn effort zum Wochentag passt (Abholtag → nur "schnell")
      × 0.0  wenn im Cooldown oder als "nie wieder" markiert
      × 0.5  wenn favorit_count == 0 und schon 2× übersprungen
```

## 5. Datenmodell

```ts
type Unit = 'g' | 'ml' | 'stk' | 'el' | 'tl' | 'prise' | 'bund' | 'dose';

type Aisle =                       // Reihenfolge = Laufweg im Supermarkt
  | 'obst_gemuese' | 'kuehlregal' | 'fleisch_fisch' | 'trockenware'
  | 'konserven' | 'tiefkuehl' | 'backwaren' | 'gewuerze' | 'getraenke' | 'sonstiges';

interface Ingredient {
  id: string;
  name: string;                    // "Rote Linsen"
  aisle: Aisle;
  perishable: boolean;             // true → nur in der Frische-Nachkaufliste
  pantryStaple: boolean;           // true → Vorratskauf, selten nachkaufen
  defaultUnit: Unit;
  packSize?: number;               // z. B. 500 (g) → Aufrundung auf Packungen
  tags?: ('protein'|'legume'|'fish_oily'|'nuts'|'veg'|'wholegrain'|'meat')[];
}

interface RecipeIngredient { ingredientId: string; qty: number; unit: Unit; optional?: boolean; }

interface Recipe {
  id: string;
  title: string;
  servings: number;                // Basis 2 Erwachsene + 1 Kind = 2.5
  minutesActive: number;
  minutesTotal: number;
  effort: 'schnell' | 'normal' | 'projekt';
  vibe: string[];
  comfort: 'leicht' | 'deftig';
  origin: string;
  kid: {                           // siehe 6.3 — bewusst mehrere Achsen statt einem Boolean
    spicy: 'nein' | 'anpassbar' | 'scharf';   // 'anpassbar' = Schärfe erst am Teller
    saltLevel: 'niedrig' | 'anpassbar' | 'hoch';
    sugarAdded: boolean;
    verdict: 'ok' | 'mit_anpassung' | 'nur_erwachsene';
  };
  mealSlot: ('mittag' | 'abend')[];
  batchable: boolean;              // für Sonntags-Vorkochen geeignet
  leftoverQuality: 'gut' | 'ok' | 'schlecht';   // taugt es am nächsten Tag kalt/aufgewärmt?
  freezable: boolean;
  ingredients: RecipeIngredient[];
  steps: string[];                 // eigene Formulierung, siehe 6.2
  nutrition?: { kcal: number; protein_g: number; fiber_g: number };  // pro Portion, optional
  source?: string;                 // Herkunft/Notiz, für eigene Nachvollziehbarkeit
}

interface PantryItem { ingredientId: string; qty: number; unit: Unit; updatedAt: string; }

interface PlanSlot {
  date: string;                    // ISO
  slot: 'mittag' | 'abend';
  kind: 'recipe' | 'brot' | 'reste' | 'schnitten' | 'auswaerts';
  autoDerived?: boolean;           // true bei 'reste'/'schnitten' — vom Planer gesetzt
  recipeId?: string;
  locked?: boolean;                // beim Neuwürfeln des Plans nicht anfassen
}

interface WeekPlan { weekStart: string; slots: PlanSlot[]; generatedAt: string; }

interface ShoppingList {
  weekStart: string;
  main: ShoppingLine[];            // ein Großeinkauf
  freshTopUp: ShoppingLine[];      // Mitte der Woche, nur Verderbliches
  checked: string[];
}

interface ShoppingLine {
  ingredientId: string; name: string; aisle: Aisle;
  qty: number; unit: Unit;
  fromRecipes: string[];           // Nachvollziehbarkeit: wofür ist das?
  coveredByPantry: number;         // wie viel schon da ist
}

interface CookLog { recipeId: string; date: string; rating?: 1|2|3; note?: string; }
```

## 6. Rezeptdaten

### 6.1 Menge und Herkunft

**Zielgröße für den Start: 40–60 Rezepte.** Das reicht bei 4 Kochabenden/Woche und 4 Wochen Cooldown vollkommen aus und fühlt sich schon wie „große Auswahl" an. Mehr ist am Anfang schädlich, weil das Pflegen der Datenbank dann selbst zur Arbeit wird.

Realistischer Weg zum Seed-Datensatz:

1. **20 Rezepte, die er ohnehin kann**, einmalig eintippen — das sind die verlässlichen.
2. **20–40 generierte Rezepte** über ein LLM erzeugen lassen, mit den Constraints aus Abschnitt 3 als Prompt-Vorgabe und dem JSON-Schema als Ausgabeformat. Danach **einmal durchsehen** — generierte Rezepte haben oft plausible, aber falsche Garzeiten und Mengen.
3. Wachstum danach nur noch über den Weg „gekocht und gut gewesen → eintragen".

### 6.2 Rechtlicher Hinweis (bitte ernst nehmen)

Zutatenlisten als reine Aufzählung von Fakten sind in der Regel nicht urheberrechtlich geschützt — **die Formulierung der Zubereitungsschritte, Fotos und Einleitungstexte dagegen schon.** Für eine private App auf dem eigenen Gerät ist das praktisch folgenlos, aber:

- **Kein Scraping von Rezeptportalen** in den Code einbauen. Das verstößt zusätzlich meist gegen die Nutzungsbedingungen.
- Wenn ein Rezept von woanders stammt: Zutaten übernehmen, **Schritte in eigenen Worten** schreiben, Quelle im Feld `source` notieren.
- Falls das Projekt je auf GitHub landet: Code und eigene Rezepte MIT, fremde Inhalte gar nicht erst aufnehmen.

### 6.3 „Kindertauglich" richtig modellieren

Ein einzelnes `kidFriendly: true/false` wäre hier falsch, weil es die Rezeptauswahl unnötig halbiert. Die meisten Erwachsenengerichte sind kindertauglich, **wenn man sie erst am Tisch fertig würzt**. Deshalb drei Achsen plus ein abgeleitetes Urteil:

| Feld | Bedeutung |
|---|---|
| `spicy: 'anpassbar'` | Chili/Harissa/Pfeffer kommen erst auf den Erwachsenenteller |
| `saltLevel: 'anpassbar'` | sparsam kochen, Erwachsene salzen nach — **weiterhin Jodsalz**, nur weniger davon |
| `sugarAdded` | zugesetzter Zucker im Gericht selbst (Marinaden, Soßen) |
| `verdict` | abgeleitet: `ok` · `mit_anpassung` · `nur_erwachsene` |

**Der Filter ist optional und standardmäßig an**, aber mit einem Schalter „auch Erwachsenen-Gerichte zeigen" — für die Tage, an denen das Kind ohnehin früher isst oder es Reste gibt. Rezepte mit `verdict: 'mit_anpassung'` bekommen im Rezeptschritt einen Hinweis eingeblendet: *„Schärfe/Salz erst am Tisch."*

**Anmerkung zum Salz:** Die Empfehlung „Jodsalz statt normalem Salz" aus der Beratung und „salzarm für das Kind" widersprechen sich nicht — es geht um die *Menge*, nicht um die Sorte. Beim Kochen sparsam mit Jodsalz, Erwachsene würzen am Teller nach.

## 7a. Vorrat & Einkauf — die eigentliche Zeitersparnis

**Zweistufiges Einkaufsmodell:**

- **Vorratskauf (selten, alle 4–8 Wochen):** alles mit `pantryStaple: true` — Linsen, Kichererbsen, Bohnen (Dose), Reis, Nudeln, Haferflocken, Nüsse, Öl, Jodsalz, Gewürze, Tomaten in Dosen, Thunfisch/Sardinen, TK-Gemüse, TK-Beeren.
- **Wocheneinkauf (1×):** alles Übrige inklusive haltbarer Frischware (Wurzelgemüse, Kohl, Äpfel, Käse, Eier).
- **Frische-Nachkauf (optional, 1× Mitte der Woche):** nur `perishable: true` und nur, wenn ein Rezept nach Donnerstag Blattsalat oder frischen Fisch braucht. **Der Planer soll aktiv versuchen, das zu vermeiden**, indem verderbliche Rezepte auf Mo–Mi gelegt werden.

**Regel für den Planer:** Rezepte mit frischem Fisch oder Blattgemüse → Wochentag ≤ Mittwoch. Rezepte aus Vorratszutaten → Donnerstag/Freitag. Das allein spart den zweiten Einkauf.

**Aggregationslogik der Einkaufsliste:**

```
für jede Zutat über alle geplanten Rezepte:
  bedarf = Σ (qty × servingsFaktor)
  offen  = bedarf − pantry[zutat]
  wenn offen > 0:
     aufrunden auf packSize
     einsortieren nach aisle-Reihenfolge
     fromRecipes merken
```

Nach dem Einkauf: „Einkauf erledigt" schreibt die gekauften Mengen in den Vorrat. Nach dem Kochen: „gekocht" zieht die Rezeptmengen wieder ab. **Der Vorrat muss dabei tolerant sein** — wenn die Zahlen driften, ist das egal; ein Knopf „Vorrat zurücksetzen/schätzen" ist besser als ein exaktes System, das nach drei Wochen nicht mehr stimmt und dann aufgegeben wird.

## 7b. Brotdosen-Modul

Die Brotdose ist **jeden Kita-Tag** fällig, wird am Vorabend gepackt und ist im Kern dasselbe Problem wie das Abendessen: nicht Mangel an Ideen, sondern die tägliche Mini-Entscheidung. Lösung: eine Rotation, keine Planung.

```ts
interface LunchboxSlot { kind: 'schnitte' | 'gemuese' | 'obst' | 'extra'; ingredientId: string; }
interface LunchboxDay { date: string; items: LunchboxSlot[]; packed: boolean; }
```

**Regeln:**

- Zusammensetzung fix: **1× Schnitte + 1× Gemüse + 1× Obst** (+ optional `extra`, max. 2×/Woche).
- Pro Kategorie eine Rotationsliste; die App zieht daraus mit **Cooldown 3 Tage** — dieselbe Mechanik wie beim Wochen-Wurf, nur kleiner.
- Beispielrotationen: Belag = Frischkäse · Käse · Butter+Gurke · Hummus · Ei · Marmelade (max. 1×/Woche wegen `sugarAdded`). Gemüse = Gurke · Karotte · Paprika · Kohlrabi · Cherrytomaten. Obst = Apfel · Banane · Weintrauben · Birne · Mandarine · Beeren.
- **Der Wochenbedarf der Brotdose fließt automatisch in die Einkaufsliste** — Brot, Belag und Rohkost sind ein relevanter Anteil des Wocheneinkaufs und heute vermutlich die häufigste Ursache für spontane Zwischeneinkäufe.
- Screen „Heute Abend": eine Karte **„Brotdose packen"** mit den drei gezogenen Positionen und einem Haken. Kein Formular, keine Auswahl — nur ein Neu-Würfeln-Knopf, falls etwas fehlt.

## 7c. Einkauf zu zweit

Eingekauft wird von **einem der beiden Elternteile** — also nicht zwingend von der Person mit der App auf dem Telefon. Das ist eine harte Anforderung, kein Komfort:

- **Button „Liste teilen"** → erzeugt reinen Text, nach Supermarkt-Gang gruppiert, über das native Share-Sheet (WhatsApp, Signal, Notizen, Mail) verschickbar.
- Format bewusst simpel, damit es auch ohne App abhakbar ist:

```
EINKAUF Woche ab 03.08.

OBST & GEMÜSE
  [ ] Karotten 1 kg
  [ ] Gurke 2 Stk
  ...
KÜHLREGAL
  [ ] Skyr 1 kg
  ...
```

- **Kein Mehrbenutzer-Sync.** Wer einkauft, hakt auf Papier oder im Chat ab; zurück kommt nur ein „hab alles" → ein Knopf „Einkauf erledigt" schreibt den Vorrat fort. Alles andere wäre ein Backend, und das war ein Nicht-Ziel.

## 8. Screens (MVP)

1. **Heute** — was wird gekocht, ein Tap zu den Schritten, Knopf „gekocht" **und die Karte „Brotdose packen"** für den Folgetag.
2. **Wochenplan** — 7 Tage × 2 Slots, Brot-Abende vorbelegt, Drag-frei: nur antippen und ersetzen.
3. **Wurf** — 3 Kandidaten, Filterleiste (`effort`/`vibe`), `Nehmen` / `Neu würfeln` / `Nie wieder`.
4. **Einkaufsliste** — nach Supermarkt-Gang gruppiert, abhakbar, mit „warum ist das drauf", **Button „Liste teilen" (Klartext)**.
5. **Vorrat** — einfache Liste mit +/−, ein „Alles-da"-Schnellhaken für Staples.
6. **Rezepte** — Liste + Formular zum Eintragen. Bewusst der langweiligste Screen.
7. **Brotdose** — drei gezogene Positionen, ein Würfel-Knopf, ein Haken. Mehr nicht.

## 9. Technik-Empfehlung

**PWA, offline, kein Backend** — dieselbe Architektur wie KinesisQuest, weil sie sich dort bewährt hat und weil eine App ohne Server nie kaputtgeht.

```
Stack:      Vite + React + TypeScript + Tailwind
Speicher:   IndexedDB via idb-keyval (nicht localStorage — Rezepte + Bilder werden zu groß)
Offline:    Service Worker + Web App Manifest → „Zum Homescreen hinzufügen" auf iOS/Android
Export:     JSON-Export/Import für Backup und Gerätewechsel (Pflicht, kein Nice-to-have)
Test:       Vitest für die Planer-Logik — der Rest darf ungetestet bleiben
```

**Warum kein React Native / Flutter:** Für eine Ein-Personen-App ohne Push, Kamera und Store-Release ist der Build-Overhead reine Zeitverschwendung. Die PWA läuft nach dem Ablegen auf dem Homescreen praktisch wie eine native App.

**iOS-Fallstrick:** Safari löscht IndexedDB-Daten von Websites, die 7 Wochen nicht benutzt wurden — **nach dem Hinzufügen zum Homescreen greift diese Regel nicht mehr.** Trotzdem: JSON-Export regelmäßig, und beim ersten Start einen Hinweis anzeigen, die App zum Homescreen hinzuzufügen.

## 10. MVP-Schnitt

**Phase 1 — funktioniert am ersten Wochenende (Ziel: ein Wochenende Arbeit):**
Rezepte als statisches JSON · Wochenplan manuell füllen, **3 Brot-Abende vorbelegt** · **Reste-Ableitung für die Eltern-Mittagessen** · Einkaufsliste aggregiert, nach Gang sortiert, abhakbar · **Teilen-Button als Klartext**. *Kein Vorrat, kein Wurf, kein Cooldown.* Das allein löst schon den größten Teil des Problems.

**Phase 2:** **Brotdosen-Modul mit Rotation** (kleiner Aufwand, täglicher Nutzen — deshalb vor der Wurf-Mechanik) · Wurf-Mechanik mit Filtern und Cooldown · CookLog.
**Phase 3:** Vorratsverwaltung und Frische/Haltbar-Trennung.
**Phase 4:** Constraint-Hinweise („diese Woche noch kein Fisch") · Rezeptformular in der App statt JSON-Datei · `kid.verdict`-Filter mit Anpassungshinweisen.

**Warnung, die aus dem Beratungskontext kommt:** Dieses Projekt hat dasselbe Risiko wie KinesisQuest — es ist unterhaltsamer zu bauen als zu benutzen, und es konkurriert mit deinen 6 Stunden Arbeitszeit. Phase 1 ist absichtlich winzig. Entwicklung gehört außerhalb der Fokusblöcke.

## 11. Akzeptanzkriterien

- [ ] Wochenplanung von leer bis fertige Einkaufsliste dauert **unter 10 Minuten**.
- [ ] Die Einkaufsliste ist nach Supermarkt-Gängen sortiert und in einem Durchgang abarbeitbar.
- [ ] 3 Brot-Abende sind vorbelegt und müssen nicht jede Woche neu eingetragen werden.
- [ ] An Abholtagen (2×/Woche) schlägt die App nur `effort: schnell` vor.
- [ ] Kein Rezept wird zweimal innerhalb von 4 Wochen vorgeschlagen.
- [ ] Rezepte mit verderblichen Zutaten landen auf Mo–Mi.
- [ ] Die App funktioniert im Flugmodus vollständig.
- [ ] JSON-Export/Import funktioniert und wurde einmal echt getestet.
- [ ] Die Eltern-Mittagessen werden **nie manuell eingetragen** — sie folgen automatisch aus Kochabend (`reste`) bzw. Brot-Abend (`schnitten`).
- [ ] Gekochte Rezepte werden für 4,5 Portionen berechnet, und die Einkaufsmengen stimmen entsprechend.
- [ ] Die Einkaufsliste lässt sich als reiner Text teilen und ist ohne App abhakbar.
- [ ] Die Brotdose schlägt an keinem Tag dieselbe Kombination wie an den 3 Vortagen vor.
- [ ] Brotdosen-Zutaten für die ganze Woche stehen mit auf der Einkaufsliste.

## 12. Geklärt (Stand: dieser Chat)

| Frage | Antwort | Konsequenz in der Spec |
|---|---|---|
| Isst das Kind mit? | Abends ja; mittags Kita-Essen | Portionen 4,5; `kid`-Achsen statt Boolean (6.3) |
| Was essen die Eltern mittags? | Reste vom Vorabend oder Schnitten | Auto-Ableitung des Mittagsslots (Abschnitt 4) |
| Brotdose? | Täglich für den Folgetag: Schnitte + Gemüse/Obst | Eigenes Modul (7b), fließt in den Einkauf |
| Wer kauft ein? | Einer der beiden Elternteile | Klartext-Teilen statt Sync (7c) |

**Noch offen, aber nicht blockierend:** Wie viele Kita-Tage pro Woche hat das Kind (5 oder weniger)? Davon hängt nur die Menge in der Brotdosen-Einkaufsrechnung ab — bis zur Klärung mit 5 rechnen.

---

## Anhang — Startprompt für Cursor

```
Baue Phase 1 der in dieser Datei spezifizierten PWA.
Stack: Vite + React + TypeScript + Tailwind, Speicher via idb-keyval, kein Backend.
Umfang exakt Phase 1 (Abschnitt 10): recipes.json laden, Wochenplan manuell
befüllen mit 3 vorbelegten Brot-Abenden, Eltern-Mittagessen automatisch als
'reste' bzw. 'schnitten' ableiten, Einkaufsliste nach Aisle-Reihenfolge
aggregieren, abhaken und als Klartext teilen.
Verwende die Typen aus Abschnitt 5 unverändert. Portionen pro Kochabend: 4,5.
Lege 6 Beispielrezepte an, die die Constraints aus Abschnitt 3 erfüllen
(mind. 1× fetter Seefisch, mind. 2× Hülsenfrüchte, alle mit Vollkornbeilage,
alle mit gesetztem kid-Objekt und leftoverQuality).
Keine Features aus Phase 2–4. Kein Scraping, keine externen Rezept-APIs.
```
