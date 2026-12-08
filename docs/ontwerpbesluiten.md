# MeteoSync – ontwerpbesluiten

Besluit wordt alleen heropend met een nieuwe reden (nieuwe data, nieuwe functie, probleem bij gebruik).

| Datum | Besluit | Reden |
|---|---|---|
| 2026-12-07 | Naam: **MeteoSync**. Huisstijl: design system "Arjan Exterkate" (slug 9cac0143-b6fa-49e6-acb9-521b294c4520). Uitstraling rustig, zakelijk, technisch. Mobiel eerst. | Kort, zakelijk, weergerelateerd |
| 2026-12-07 | App-icoon: marine blok, koperen linkerrand, witte wolk (Tabler `cloud`) – zelfde opbouw als logo-icoon | Consistent met huisstijl; alternatief (wolk + koperen strepen) leest als "mist" |
| 2026-12-07 | Architectuur: GitHub Actions (dagelijks ophalen + scores) + GitHub Pages (webapp, openbaar, op startscherm). 0 tokens per dag, pc hoeft niet aan | Open-Meteo vanuit Claude-cloud geblokkeerd (gedeelde daglimiet); gratis; geen sleutels nodig |
| 2026-12-07 | Bronnen: Open-Meteo (voorspellingen, live + Single Runs API voor archief) en KNMI daggegevens + uurgegevens station 290 Twenthe (geen sleutel) | Gratis, getest bereikbaar (KNMI) |
| 2026-12-07 | Locatie: KNMI-station Twente (52,274 N; 6,891 O) voor voorspelling én meting | Eerlijke vergelijking |
| 2026-12-07 | 10 modellen: ECMWF IFS, ECMWF AIFS, ICON, GFS, GraphCast, UKMO, ARPEGE, GEM, JMA, KNMI Harmonie + ensemblegemiddelde. GraphCast pas vervangen (door ECMWF IFS HRES 9 km) als API-test bevestigt dat het niet beschikbaar is | Max 10 gratis modellen |
| 2026-12-07 | Variabelen: max-temp, min-temp, neerslag (regendag ≥ 1 mm), gem. wind, windstoten, zon. Horizon 1–10 dagen | Eerder besloten |
| 2026-12-07 | Definitie "dag N vooruit" = modelrun 00 UTC, N dagen vóór de doeldatum; zelfde voor live en archief. Per voorspelling opslaan: runtijd + herkomst (live/archief) | Achteraf opgehaald = exact wat model toen wist |
| 2026-12-07 | Dag = 00–24 UTC (KNMI-definitie); modeluurwaarden aggregeren over dat vak. Eenheden °C, mm, m/s (wind direct in m/s opvragen), uren | Zelfde tijdsdefinitie en eenheid |
| 2026-12-07 | Hoofdscores: temp MAE °C; neerslag % dagen nat/droog goed (+ MAE mm); wind en stoten MAE m/s apart; zon MAE uur. Plus richting (te warm/koud). Aanvullend % binnen marge: temp ±1 °C, wind ±1,5 m/s, stoten ±3 m/s, zon ±1 uur. Geen totaalscore over variabelen | Eerlijk per variabele |
| 2026-12-07 | Eerlijke ranglijst: alleen gemeenschappelijke dagen (alle modellen in vergelijking hebben voorspelling); aantal vergelijkingsdagen tonen; < 20 dagen = "nog weinig data" (grijs). Model buiten bereik: "n.b." (gearceerd), niet onderaan | Ontbrekende data beïnvloedt ranglijst niet |
| 2026-12-07 | Ensemblegemiddelde: samenstelling per afstand altijd zichtbaar | Samenstelling verandert per afstand |
| 2026-12-07 | KNMI-metingen: voorlopig én definitief bewaren met tijdstempel, nooit overschrijven; scores laatste 30 dagen elke nacht herrekenen | Herzienbaar zonder dataverlies |
| 2026-12-07 | Opslag: ruwe voorspellingen per maandbestand (alleen toevoegen), metingen apart, één klein scorebestand voor de app | Reproduceerbaar, snel op telefoon |
| 2026-12-07 | Ophalen 10:00 UTC, tweede poging 15:00 UTC; gemiste runs volgende dag uit archief. Foutmelding één keer bovenaan | 00 UTC-runs komen pas uren later |
| 2026-12-07 | Periodes 30 (standaard) / 90 / 365 dagen; filters seizoen en weertype | Korter = toeval |
| 2026-12-07 | Omstandigheden (op gemeten weer): vorst min < 0 °C; zomerse warmte max ≥ 25 °C; zware neerslag ≥ 10 mm; harde wind hoogste uurgemiddelde ≥ 10,8 m/s (6 Bft); droog en rustig < 1 mm en gem. wind < 5 m/s. Patroonmelding pas vanaf 20 dagen, met aantal dagen | KNMI-definities; onderbouwing zichtbaar |
| 2026-12-07 | Schermen v1: 01 Ranglijst (adviesregel "morgen / volgende week" met koperen zijlijn; periode; afstand 1–10; filters; tabel modellen × Max/min °C, Regen (hoger is beter), Wind m/s, Zon uur; ▲ beste met tik-uitleg; "Hoe worden scores berekend?"). 02 Analyse (per afstand: heatmap heat-1..5 + beste per afstand + samenstelling gemiddelde; per omstandigheid: tabel + patroonmeldingen). 03 Dag (Vorige/Volgende, gemeten + label Voorlopig/Definitief, "als eerste goed", lijngrafiek per dag vooruit max 4 lijnen, uurverloop gemeten vs voorspeld, afwijking per model) | Schetsen v2/v3 goedgekeurd |
| 2026-12-07 | Ranglijst toont Max/min samen en Wind samen (gem. + stoten); Analyse en Dag tonen ze apart | 4 kolommen passen op telefoon |
| 2026-12-07 | Onderbalk: Ranglijst (`home`), Analyse (`chart-line`), Dag (`calendar`); plek gereserveerd voor 4e scherm **Vooruitblik** (v2: komende 10 dagen per model naast elkaar, betrouwbaarste gemarkeerd) | Gebruiker wil ook de voorspellingen zelf zien |
| 2026-12-07 | Uurverloop-grafiek in v1 (KNMI-uurgegevens + modeluurwaarden) | Besluit gebruiker |
| 2026-12-07 | 12 modelkleuren toevoegen aan design system (`grafieken.md`): ECMWF IFS #1F3A5F, AIFS #5468A8, ICON #2F7D78, Harmonie #2E6F95, GFS #8A857C, GraphCast #7B6A9C, UKMO #5E7F3C, ARPEGE #8C6B3F, GEM #4D5B6B, JMA #9A7A9A, Gemiddelde #6B7F99 (stippel), Gemeten #1C1F24 (streep). Max 4 lijnen tegelijk, naam bij lijn | Huisstijl had maar 3 reekskleuren |
| 2026-12-07 | Koper per scherm: één accent + actief icoon onderbalk (copper-ink). Iconen alleen uit vaste set. Tikvlak min. 44 px. Geen vaktaal ("30 metingen", niet "n = 30") | Huisstijl en ontwerplessen |
| 2026-12-07 | GraphCast vervalt zonder vervanger: **9 modellen + ensemblegemiddelde**. Modelkleur GraphCast vervalt | API-test: niet live, archief stopt rond apr 2026; "ECMWF IFS" is al HRES 9 km, dus vervanger zou dubbel zijn |
| 2026-12-07 | Vaste model-ID's (losse modellen, geen "seamless"-mix): `ecmwf_ifs`, `ecmwf_aifs025_single`, `icon_global`, `gfs_global`, `ukmo_global_deterministic_10km`, `meteofrance_arpege_world`, `gem_global`, `jma_gsm`, `knmi_harmonie_arome_europe` | Score hoort bij één model; seamless mengt modellen per afstand |
| 2026-12-07 | Bereik per model (00 UTC-run, alleen volledige dagen 00–24 UTC): Harmonie dag 1, ARPEGE 1–3, ICON en UKMO 1–6, GEM 1–9, overige 1–10. AIFS zonder windstoten, JMA zonder windstoten en zon → "n.b." | API-test + eerste ophaalrun; een dag telt alleen met alle 24 uren |
| 2026-12-07 | Archief (Single Runs API, `forecast_days=16`): meeste modellen vanaf 2 apr 2026, JMA vanaf ±juni, GEM vanaf ±sept 2026; exacte start bepaalt de inhaalslag (stap 5) | API-test |
| 2026-12-08 | Beveiliging webapp en pipeline: data alleen tonen via `textContent` (nooit `innerHTML`), geen scripts van CDN's (CSP `script-src 'self'`), actions gepind op commit-SHA (Dependabot werkt ze bij), workflow-invoer via `env:`, API-waarden buiten fysiek bereik worden `null` | Beveiligingscheck 2026-12-07: openbare repo, data van externe API's komt rechtstreeks in de app |
