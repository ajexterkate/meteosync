# MeteoSync – overdracht naar bouwfase

## Status (7 dec 2026)
Fase 1 (sparren) en fase 2 (ontwerppoort, 3 schetsrondes, beide boards) zijn afgerond. Alle besluiten staan in `meteosync-ontwerpbesluiten.md` (bijgevoegd). Volgende stap: fase 3 (plan) en fase 4 (bouwen) volgens skill `artefact-bouwmethode`.

## Wat al getest is
- KNMI daggegevens (`www.daggegevens.knmi.nl/klimatologie/daggegevens`, stns=290) werkt zonder sleutel.
- Open-Meteo vanuit Claude's cloud: "Daily API request limit exceeded" (gedeelde IP) → daarom GitHub Actions.
- `archive-api.open-meteo.com` is niet toegestaan in Claude's cloud (niet nodig: GitHub haalt op).
- Previous Runs API rekent vanaf het geldigheidstijdstip, niet vanaf de run → NIET gebruiken voor scoring. Single Runs API (`&run=YYYY-MM-DDT00:00`) wel: meeste modellen vanaf 2 apr 2026, ECMWF IFS HRES vanaf mrt 2024. GraphCast staat niet in de archieven.

## Bouwplan v1 (taken met controlepunt)
1. **API-test per model** (in GitHub Actions, eerste run): beschikbaarheid live + Single Runs + horizon per model; besluit GraphCast. → *Controle: tabel model × beschikbaar × horizon × archief vanaf.*
2. **Repo opzetten** `meteosync` (openbaar) op GitHub-account gebruiker; Pages aanzetten. → *Controle: lege pagina bereikbaar op telefoon.*
3. **Ophaalscript** (Python): voorspellingen 10 modellen (00 UTC-run, dag- en uurwaarden 00–24 UTC, m/s), KNMI dag + uur (voorlopig/definitief met tijdstempel); opslag per maandbestand, alleen toevoegen. → *Controle: één dag data correct, eenheden nagerekend tegen KNMI.*
4. **Workflow** 10:00 + 15:00 UTC, inhalen gemiste runs uit archief. → *Controle: twee geplande runs geslaagd.*
5. **Inhaalslag** vanaf beschikbare archiefdatum (in porties, rate limit). → *Controle: aantal dagen per model.*
6. **Scoreberekening**: MAE/richting/% binnen marge/nat-droog, gemeenschappelijke dagen, n, ensemble-samenstelling, omstandigheden, nachtelijke herberekening 30 dagen → `scores.json`. → *Controle: steekproef handmatig nagerekend.*
7. **Webapp** (HTML/CSS/JS, geen framework) in huisstijl (tokens + `bundle.css` uit design system; Roboto lokaal meeleveren): 3 schermen, onderbalk, staten (leeg, weinig data, fout, n.b.), app-icoon + manifest (op startscherm). → *Controle: telefoon, 44 px tikvlakken, geen console-fouten.*
8. **Design system bijwerken**: modelkleuren toevoegen aan `grafieken.md` (na akkoord al gegeven). → *Controle: nieuwe versie gepubliceerd.*
9. **Fase 5-controle** en oplevering "v1.0".

Later-lijst: v2 scherm **Vooruitblik** (plek in onderbalk gereserveerd; data wordt al opgeslagen). Eventueel weekbericht.

## Wat de gebruiker moet doen
- Bij stap 2: zelf inloggen op GitHub (geen wachtwoord in de chat); Claude krijgt toegang via de GitHub-koppeling (`add_repo` met push) of de gebruiker maakt de repo aan.

## Startprompt voor de nieuwe chat
> /artefact-bouwmethode Ik ga verder met MeteoSync. Ontwerp is goedgekeurd: zie bijgevoegde `meteosync-ontwerpbesluiten.md` en `meteosync-overdracht.md`. Begin bij fase 3: zet het bouwplan in de takenlijst en start met stap 1 (API-test per model) en stap 2 (repo). Niets aan het ontwerp heropenen zonder nieuwe reden.
