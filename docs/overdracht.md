# MeteoSync – overdracht

## Status (7 dec 2026, eind dag 1 bouwen)
Ontwerp goedgekeurd (fase 1–2). Bouwen volgens skill `artefact-bouwmethode`, fase 3–4. Alle besluiten: `meteosync-ontwerpbesluiten.md` (ook in repo `docs/ontwerpbesluiten.md`).

## Ontwerp herzien (8 dec)
Schermen: Vandaag (start), Vergelijk, Ranglijst, Historie; Instellingen via tandwiel. Schetsen: canvas "MeteoSync – schetsen schermen" (https://claude.ai/artifact/3rxmDDF1rsiviyEfixttdt), pagina "Samengevoegd v2". Besluiten 8 dec in `docs/ontwerpbesluiten.md`. Ontwerp is rond; stap 6, 8 en 7 gebouwd (8 dec). Volgende: stap 9 fase 5-controle op telefoon.

## Design-/UX-ronde (12 dec, v1.5)
Vandaag + Historie aangepast (zie besluit 12 dec): vooruitblik 10 dagen (`vandaag.vooruit` in scores.json), patroonanalyse per weertype over 365 dagen, alle tikdoelen ≥ 44 px. Getest met Playwright op 390 px (geen fouten). Volgende: stap 9 controle op telefoon (ook Vergelijk/Ranglijst nog langs de standaard).

## Huisstijl-update (12 dec, v1.6)
`app/tokens.css` is gelijk aan design system tokens.json (regel `bron-sha` bovenin; bij huisstijlwijziging opnieuw genereren met het script uit skill `design-system-bijwerken`). Tekst 16px, indrukstaten, tokens voor beweging/lagen.

## Kleurladders (12 dec, v1.7)
tokens.css opnieuw gegenereerd (bron-sha d5a085ff…): ladders marine/copper/neutral + `shadow-float`; keuzemenu met `shadow-float`. Getest 390/800, alle schermen. Script in skill design-system-bijwerken kent nu ook de familie `shadow`.

## Navigatie zoals FitSync (14 dec, v1.9)
Pil in onderbalk + uitschuifmenu links (Hoe werkt MeteoSync?, Instellingen, versie); tandwiel weg; nieuw scherm `#uitleg`. Getest met Playwright 390/800 (alle schermen, menu met Escape/focus): geen fouten. Open: pil en menu ook in design system (Nav) vastleggen; voorstel drukte Vandaag (5 → 3 blokken) wacht op akkoord.

## Idee eigen verwachting (14 dec, schets)
Schets op canvas, pagina "Eigen verwachting" (Vandaag met MeteoSync-verwachting, detail "Zo komt de verwachting tot stand", Ranglijst met MeteoSync-rij, toestanden). V5 alle onderdelen, V6 scoren: ja. V4 gewogen top 3: akkoord 15 dec. Zelflerend in 3 stappen + uitleg via ⓘ-onderblad geschetst (E, F) en vastgelegd 15 dec. Bij bouwen: onderblad sluit ook met vegen/scrim/Escape; terug op F = vorige scherm. Nog niet bouwen.

## Vandaag v2.1 eenvoudiger (16 dec, schets)
Bovenblok klein met eigen verwachting (mm + kans), 10 dagen met neerslagstaafje/mm/kans, beste model naar Ranglijst + ⓘ. Schets bovenaan https://claude.ai/artifact/PjFVdyvbDKGoYeJPqyjT8j, besluit 16 dec. Poorttoets gedaan. Gekozen: koper op gekozen dag (variant D), kans op regen uit ECMWF-ensemble. **Gebouwd als app-versie 2.3 (16 dec); fix vaste hoogte bovenblok = 2.6**: `fetch.py` haalt dagelijks `ecmwf_ifs025` (51 leden) via de Ensemble API → `data/kans/YYYY-MM.jsonl` (kans = deel leden ≥ 0,2 mm, dagdeel NL-tijd); `scores.py` zet `vooruit.kans`/`dagdeel` en laat de 10 dagen bij vandaag beginnen (per dag de nieuwste run); app: bovenblok `.held3`, ⓘ-onderblad `.blad`, regen in strip. Getest met Playwright 390 px (tik dag, ⓘ, Escape, chip Vandaag): geen fouten. Ensemble-ophalen pas getest in de eerste Actions-run. Open: strip bij grootste letters, kans scoren (Brier) later, telefoontest Arjan.

## Wensen (16 dec, v2.5)
Menu → "Wens of verbetering" → scherm `#wens`: tekstveld + Versturen → issue in privé repo `ajexterkate/meteosync-wensen` (GitHub API, fine-grained token alleen Issues op die repo, alleen in localStorage `meteosync-wens-sleutel`; concept in `meteosync-wens-concept`). Kopieerknop v2.4 vervallen. Weekronde: geplande taak "MeteoSync wekelijkse wensenronde", maandag 17:26 (Amsterdam), post in de thread "Wensenknop met wekelijkse verwerking", leest open issues (+ oude lijst projectbestanden `meteosync/wensen.md`); bouwt niets zonder akkoord. Getest met Playwright 390 px met nagebootste API (201, 401, leeg veld, concept na herladen, terugknop). Echte test na aanmaken repo + sleutel door Arjan.

## Label voorspeltermijn (17 dec, v2.7)
Vergelijk: kopje "Voorspeld … van tevoren", knoppen "1 dg/2 dgn/5 dgn/10 dgn", teksten "5 dgn voor 15 dec" (keuze A1). v2.9: hele app gebruikt nu "van tevoren" (dgn kort, dagen voluit).

## Uitgelicht model Vergelijk (17 dec, v2.8)
Grafiek licht standaard het model uit dat die dag het dichtst bij zat (gelijk aan kernzin); eigen keuze tot dag/onderdeel/termijn wisselt.

## Wensenronde 21 dec (v2.10)
#2 chip Vandaag vaste plek + invagen, #3 pagina niet meer zijwaarts verschuifbaar. Getest Playwright 390/360 (chip blijft op dezelfde plek tussen dagen, scrollWidth = schermbreedte, geen fouten). #3 nog bevestigen op de telefoon van Arjan.

## Omgeving
- Repo: `ajexterkate/meteosync` (openbaar). Claude GitHub-app geïnstalleerd → Claude kan pushen (in nieuwe chat: `add_repo` met push, dan klonen).
- Website (Pages, branch main /root): https://ajexterkate.github.io/meteosync/ (nu lege pagina "In opbouw").
- GitHub-login van de gebruiker zit in de ingebouwde browser van de Claude-app.
- KNMI is bereikbaar vanuit Claude's cloud; Open-Meteo niet (alleen via GitHub Actions).

## Bouwplan v1 – stand
| # | Taak | Stand |
|---|---|---|
| 1 | API-test per model | ✅ `results/api-test.md`. GraphCast vervalt → 9 modellen + gemiddelde |
| 2 | Repo + Pages | ✅ op telefoon gecontroleerd |
| 3 | Ophaalscript `scripts/fetch.py` | ✅ eenheden nagerekend tegen KNMI |
| 4 | Workflow `ophalen.yml` 10:00 + 15:00 UTC, inhalen laatste 7 dagen | ⏳ controleren: 2 geplande runs op 8 dec geslaagd? |
| 5 | Inhaalslag `inhaalslag.yml` (elk uur 20 rundagen, vanaf 2 apr) | ⏳ loopt; klaar ±8 dec ochtend. Daarna: aantal dagen per model tellen en uurplanning uitzetten (cron weghalen) |
| 6 | Scoreberekening `scripts/scores.py` → `data/scores.json` | ✅ 8 dec; draait in `ophalen.yml` na het ophalen. 587 kB (42 kB gzip). Uitkomst steekproef nagerekend |
| 7 | Webapp 4 schermen (Vandaag, Vergelijk, Ranglijst, Historie) + Instellingen | ✅ v1 8 dec: `index.html` + `app/` (app.js, app.css, tokens.css, fonts, icoon). Getest met jsdom (alle schermen, geen fouten); visuele controle op telefoon nog door Arjan |
| 8 | Design system: 11 modelkleuren (zonder GraphCast) | ✅ 8 dec: tokens `model-*` + sectie Modelkleuren in `grafieken.md` |
| 9 | Fase 5-controle, oplevering v1.0 | open |

## scores.json (stap 6)
`ranglijst[periode 30/90/365][filter alle/vorst/zomers/zware_neerslag/harde_wind/droog_rustig][dag 1–10][variabele]` en `seizoen_365d[winter/lente/zomer/herfst][dag][variabele]`. Per vergelijking: `dagen`, `weinig` (< 20), `van/tot`, `samenstelling`, `rij` (gesorteerd, `plek`, `mae`, `bias` = voorspeld − gemeten, `binnen` %, neerslag ook `goed` %), `nb` (reden: buiten_bereik / geen_waarde / te_weinig_data met heeft/van / geen_data). `vandaag`: laatste run, morgen per model + gemiddelde, `eensgezindheid_tmax`, `betrouwbaarst_30d`, `laatste_controle`. `herkomst_runs_365d`: live/archief per model.

## Webapp (stap 7)
- `app/tokens.css` is gegenereerd uit design system tokens.json (opnieuw maken als de huisstijl wijzigt). Fonts Roboto 400/500 in `app/fonts/`.
- Data: `data/scores.json` + `data/dag/YYYY-MM-DD.json` (laatste 60 dagen t/m morgen; meting + per model dag 1–10, uurreeksen voor dag 1/2/5/10). Beide gemaakt door `scores.py`, dat nu ook in `inhaalslag.yml` draait.
- Historie heeft de Voorspelgeschiedenis (data `data/geschiedenis.json`, 60 dagen + morgen).
- Instellingen in localStorage (`meteosync-inst`): mijn modellen (max 4), standaardperiode, dag vooruit, wind m/s / km/u / Bft.
- github.io is vanuit Claude's cloud niet bereikbaar en het ingebouwde browserpaneel was niet beschikbaar: testen met jsdom (`node` + data uit de repo).

## Datastructuur (in repo `data/`)
- `voorspellingen/YYYY-MM.jsonl` (maand van rundatum, alleen toevoegen): per regel één model × run: `model, id, run, opgehaald, herkomst (live/archief), dag{datum:{tmax,tmin,neerslag,wind,stoten,zon}}, uur{start,t,p,w,g,z}` (dag 1–10, uren vanaf run+25 u).
- `voorspellingen/niet-beschikbaar.jsonl`: runs die definitief niet in het archief staan.
- `metingen/dag.jsonl`: KNMI-dagwaarden per versie (`datum, opgehaald, status, tmax, tmin, neerslag, wind, stoten, wind_uur_max, zon`); laatste regel per datum = geldend.
- `metingen/uur/YYYY-MM.jsonl`: KNMI-uurwaarden per dag per versie (t, p, w, g, z; index 0 = 00–01 UTC).
- `status.json`: laatste dagelijkse run + meldingen (voor foutmelding bovenaan in app).

## Geleerd tijdens bouwen
- Single Runs API (`single-runs-api.open-meteo.com`) altijd met `forecast_days` (standaard 7). Traag: ±15 s per aanvraag.
- Een dag telt alleen met alle 24 uren (00–24 UTC) → bereik: Harmonie dag 1, ARPEGE 1–3, ICON/UKMO 1–6, GEM 1–9, rest 1–10.
- AIFS geen windstoten; JMA geen windstoten en zon → "n.b.". JMA heeft losse gaten in het archief.
- KNMI dagwaarden lopen ±2 dagen achter, uurwaarden ±3; script haalt elke run 40 dagen opnieuw en bewaart alleen wijzigingen.
- Voorlopig/definitief: aanname "vóór vorige maand = definitief" (aanpasbaar, alle versies bewaard).
- KNMI TX/TN (continu gemeten) wijken 0,1–0,6 °C af van max/min van uurwaarden → scoren op KNMI-dagwaarden.
- GFS geeft in december veel te veel zon (verwacht effect in de scores).

## Stand 13 dec (v1.8)
- Ronde "Overzicht en grafieken": nadruk in grafieken, kern bovenaan per scherm, gesorteerde staven in Ranglijst, voorspelafstand-lijn bovenaan Historie, nieuw Modeldetail (`#model/<naam>`), Zelf vergelijken in Historie/Vergelijk. Besluit: ontwerpbesluiten 13 dec.
- Getest headless (390 px): alle schermen laden zonder consolefouten; klik ranglijst → modeldetail → terug werkt. Nog te doen: controle op telefoon.

## Startprompt nieuwe chat (in project MeteoSync)
> /artefact-bouwmethode Verder met MeteoSync, bouwfase. Lees `meteosync-overdracht.md` in de projectkennis. Koppel de repo ajexterkate/meteosync (push). Doe eerst de controles van stap 4 en 5 (geplande runs 8 dec, aantal dagen per model, uurplanning inhaalslag uitzetten als klaar), daarna stap 6 scoreberekening.

## Eenvoud naar voorbeeld CARROT (15 dec, schetsen)
Arjan koos voor Vandaag schets C (zie besluit 15 dec). Schetsen van alle schermen: artefact "MeteoSync – schetsen eenvoud" (https://claude.ai/artifact/PjFVdyvbDKGoYeJPqyjT8j). Akkoord V14 → gebouwd als **v2.0** (zie besluit 15 dec): Vandaag zin + bereikbalkjes + Per model inklapbaar; Ranglijst per weervariabele achter rij; Historie rijen naar subpagina's `#historie/<trend|geschiedenis|afwijkingen|weertype>` + Laatste controle. Getest met Playwright 390 px, geen fouten. Nog niet gedaan: zin bovenaan de voorspelgeschiedenis ("tot dag X binnen marge"), eigen verwachting (wacht op data).
