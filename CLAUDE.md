# MeteoSync — projectcontext voor Claude

Lees dit bij de start van elke sessie. Houd dit bestand kort (< 150 regels).
Inhoudelijke keuzes staan in `docs/ontwerpbesluiten.md` (leidend bij twijfel); de bouwstand in `docs/overdracht.md`.

## Wat is MeteoSync
Webapp die bijhoudt hoe betrouwbaar weermodellen zijn bij KNMI-station Twente.
Geen enkele winnaar: laat zien welk model het best presteert, onder welke
omstandigheden en bij welke voorspelafstand.

## Eigenaar & werkwijze
- Eigenaar: Arjan Exterkate. Codeert niet zelf: leg keuzes uit in gewone taal (Nederlands).
- Volgorde: eerst sparren → schets → pas bouwen na akkoord (skill `artefact-bouwmethode`).
- Tokenzuinig werken: korte antwoorden, geen volledige bestanden herhalen bij kleine wijzigingen; lees alleen wat nodig is, vat logboeken en datafiles samen i.p.v. ze volledig te lezen.
- Wachtwoorden nooit in de chat; Arjan logt zelf in, Claude neemt daarna over.
- Besluit alleen heropenen met een nieuwe reden (nieuwe data, nieuwe functie, probleem bij gebruik).
- Elk nieuw besluit vastleggen als regel in `docs/ontwerpbesluiten.md`.
- Werk `docs/overdracht.md` bij aan het eind van elke sessie.

## Waar staat wat (niet hier herhalen)
| Onderwerp | Bron |
|---|---|
| Architectuur, bronnen, ophaaltijden | `docs/ontwerpbesluiten.md` |
| Modellen, model-ID's, bereik per model | `docs/ontwerpbesluiten.md` |
| Variabelen, dagdefinitie, eenheden, scores | `docs/ontwerpbesluiten.md` |
| Schermen, filters, omstandigheden, kleuren, icoon | `docs/ontwerpbesluiten.md` |
| Datastructuur, geleerde lessen, bouwplan | `docs/overdracht.md` |

Kern in één regel: GitHub Actions haalt dagelijks op (0 tokens per dag), GitHub Pages toont; alleen gratis bronnen zonder sleutels. Open-Meteo is vanuit Claude's cloud niet bereikbaar, alleen via Actions.

## Harde eisen (niet aan tornen zonder overleg)
1. Per variabele een passende foutmaat; geen totaalscore over variabelen.
2. Voorspelling en waarneming: zelfde tijddefinitie en eenheden.
3. Ontbrekende voorspellingen mogen de ranglijst niet stilletjes beïnvloeden.
4. Backfill-data nooit behandelen alsof die op de oorspronkelijke datum bekend was (markeren via `herkomst`).
5. Ruwe data alleen toevoegen, nooit overschrijven.

## Ontwerp
- Huisstijl: design system "Arjan Exterkate". Primair gebruik: mobiel.
- Na elke wijziging in `app/`: versie ophogen in `index.html` (`?v=`) én `VERSIE` in `app/app.js`, anders houdt de telefoon de oude versie vast.
- Data in de webapp tonen met `textContent` (geen `innerHTML`), geen externe scripts.

## Mappen
- `.github/workflows/`
  - `ophalen.yml`: dagelijks ophalen (10:00 + 15:00 UTC)
  - `inhaalslag.yml`: archief aanvullen (elk uur, tijdelijk)
  - `api-test.yml`: eenmalige API-test per model
- `scripts/`: `fetch.py` (ophalen voorspellingen + KNMI), `scores.py` (→ `data/scores.json`), `api_test.py`
- `data/` (alleen toevoegen)
  - `voorspellingen/YYYY-MM.jsonl`: per model × run; `niet-beschikbaar.jsonl`
  - `metingen/dag.jsonl`, `metingen/uur/YYYY-MM.jsonl`: KNMI-waarden per versie
  - `status.json`: laatste run + meldingen voor de app
- `results/`: uitkomsten API-test (`api-test.md` is de geldende)
- `docs/`: `ontwerpbesluiten.md`, `overdracht.md`, `projectinstructies.md`
- `index.html` + `app/`: webapp (GitHub Pages, branch main /root); `data/dag/`: dagbestanden voor Vergelijk

## Status
<!-- Kort houden: alleen huidige fase + volgende stap. Details: docs/overdracht.md -->
- Fase: bouwen v1 (stap 1–3 klaar; stap 4–5 controleren).
- Inhaalslag archief: april–juni 2026 deels binnen; loopt nog.
- Stap 6, 8 en 7 klaar (8 dec): scores, modelkleuren, webapp v1 in `index.html` + `app/`.
- v1.8 (13 dec): ronde Overzicht en grafieken (nadruk, kern, modeldetail). Volgende: controle op telefoon.
