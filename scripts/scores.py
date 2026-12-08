"""MeteoSync – scoreberekening (stap 6).

Leest data/voorspellingen/*.jsonl en data/metingen/dag.jsonl en schrijft
data/scores.json: één klein bestand voor de webapp.

Regels (zie docs/ontwerpbesluiten.md):
- "dag N vooruit" = 00 UTC-run N dagen vóór de doeldatum.
- Score op KNMI-dagwaarden; laatste versie per datum telt.
- Per variabele eigen foutmaat, geen totaalscore.
- Eerlijke ranglijst: alleen dagen waarop alle deelnemende modellen een
  voorspelling hebben. Wie niet meedoet staat onder "nb" met een reden.
- Herkomst (live/archief) blijft zichtbaar per model.
"""
import datetime as dt
import json
import pathlib
from collections import defaultdict

DATA = pathlib.Path(__file__).resolve().parent.parent / "data"
UIT = DATA / "scores.json"

MODELLEN = ["ECMWF IFS", "ECMWF AIFS", "ICON", "GFS", "UKMO", "ARPEGE",
            "GEM", "JMA", "KNMI Harmonie"]
GEM = "Gemiddelde"
BEREIK = {"KNMI Harmonie": 1, "ARPEGE": 3, "ICON": 6, "UKMO": 6, "GEM": 9}
NB = {"ECMWF AIFS": {"stoten"}, "JMA": {"stoten", "zon"}}  # geeft model niet
HORIZON = 10
PERIODES = [30, 90, 365]
MIN_DAGEN = 20          # minder = "nog weinig data"
MIN_DEKKING = 0.8       # t.o.v. best gedekte model in dezelfde vergelijking
MIN_GEMIDDELDE = 3      # modellen nodig voor een gemiddelde (Vandaag)

# variabele: (marge, hoofdscore) – marges uit besluit 2026-12-07
VARS = {
    "tmax": (1.0, "mae"), "tmin": (1.0, "mae"),
    "neerslag": (None, "goed"),           # % dagen nat/droog goed (≥ 1 mm)
    "wind": (1.5, "mae"), "stoten": (3.0, "mae"), "zon": (1.0, "mae"),
}
NAT = 1.0

FILTERS = {  # omstandigheden op gemeten weer (besluit 2026-12-07)
    "alle": lambda m: True,
    "vorst": lambda m: m.get("tmin") is not None and m["tmin"] < 0,
    "zomers": lambda m: m.get("tmax") is not None and m["tmax"] >= 25,
    "zware_neerslag": lambda m: m.get("neerslag") is not None and m["neerslag"] >= 10,
    "harde_wind": lambda m: m.get("wind_uur_max") is not None and m["wind_uur_max"] >= 10.8,
    "droog_rustig": lambda m: (m.get("neerslag") is not None and m.get("wind") is not None
                               and m["neerslag"] < 1 and m["wind"] < 5),
}
SEIZOENEN = {"winter": (12, 1, 2), "lente": (3, 4, 5), "zomer": (6, 7, 8), "herfst": (9, 10, 11)}


def d(s):
    return dt.date.fromisoformat(s[:10])


def lees_jsonl(pad):
    with open(pad, encoding="utf-8") as f:
        for regel in f:
            regel = regel.strip()
            if regel:
                yield json.loads(regel)


def lees_metingen():
    """Laatste versie per datum (bestand is alleen-toevoegen)."""
    met = {}
    for r in lees_jsonl(DATA / "metingen" / "dag.jsonl"):
        met[d(r["datum"])] = r
    return met


def lees_voorspellingen():
    """vs[model][(rundatum, doeldatum)] = dagwaarden; herkomst per run."""
    vs = defaultdict(dict)
    herkomst = defaultdict(dict)
    laatste_run = None
    for pad in sorted((DATA / "voorspellingen").glob("20??-??.jsonl")):
        for r in lees_jsonl(pad):
            m = r["model"]
            if m not in MODELLEN:
                continue
            run = d(r["run"])
            herkomst[m][run] = r.get("herkomst", "archief")
            for doel, waarden in r.get("dag", {}).items():
                vs[m][(run, d(doel))] = waarden  # bij dubbele run telt de laatste regel
            laatste_run = run if laatste_run is None or run > laatste_run else laatste_run
    return vs, herkomst, laatste_run


def voorspelling(vs, m, doel, h, var):
    w = vs[m].get((doel - dt.timedelta(days=h), doel))
    return None if w is None else w.get(var)


def rond(x, n=2):
    return None if x is None else round(x, n)


def score(paren, var):
    """paren = [(voorspeld, gemeten)] → dict met foutmaten."""
    n = len(paren)
    fout = [v - g for v, g in paren]
    uit = {"mae": rond(sum(abs(f) for f in fout) / n), "bias": rond(sum(fout) / n)}
    marge = VARS[var][0]
    if marge is not None:
        uit["binnen"] = rond(100 * sum(abs(f) <= marge + 1e-9 for f in fout) / n, 1)
    if var == "neerslag":
        uit["goed"] = rond(100 * sum((v >= NAT) == (g >= NAT) for v, g in paren) / n, 1)
    return uit


def cel(vs, met, dagen, h, var):
    """Eén vergelijking: periode/filter × dag vooruit × variabele."""
    dagen = [x for x in dagen if met[x].get(var) is not None]
    if not dagen:
        return None
    nb, kandidaten = [], []
    for m in MODELLEN:
        if h > BEREIK.get(m, HORIZON):
            nb.append({"m": m, "reden": "buiten_bereik"})
        elif var in NB.get(m, ()):
            nb.append({"m": m, "reden": "geen_waarde"})
        else:
            kandidaten.append(m)
    dekking = {m: [x for x in dagen if voorspelling(vs, m, x, h, var) is not None] for m in kandidaten}
    beste = max((len(v) for v in dekking.values()), default=0)
    if beste == 0:
        return {"dagen": 0, "weinig": True, "rij": [],
                "nb": nb + [{"m": m, "reden": "geen_data"} for m in kandidaten]}
    deel = []
    for m in kandidaten:
        if len(dekking[m]) >= MIN_DEKKING * beste:
            deel.append(m)
        else:  # niet stilletjes weglaten: reden + aantal dagen zichtbaar
            nb.append({"m": m, "reden": "te_weinig_data", "heeft": len(dekking[m]), "van": beste})
    gemeen = [x for x in dagen if all(voorspelling(vs, m, x, h, var) is not None for m in deel)]
    if not gemeen:
        return {"dagen": 0, "weinig": True, "rij": [], "nb": nb + [{"m": m, "reden": "geen_data"} for m in deel]}
    rij = []
    for m in deel:
        s = score([(voorspelling(vs, m, x, h, var), met[x][var]) for x in gemeen], var)
        rij.append({"m": m, **s})
    if len(deel) >= 2:  # gemiddelde van precies de deelnemers, zelfde dagen
        paren = [(sum(voorspelling(vs, m, x, h, var) for m in deel) / len(deel), met[x][var]) for x in gemeen]
        rij.append({"m": GEM, **score(paren, var)})
    hoofd = VARS[var][1]
    if hoofd == "goed":
        rij.sort(key=lambda r: (-r["goed"], r["mae"]))
    else:
        rij.sort(key=lambda r: (r["mae"], -r.get("binnen", 0)))
    for i, r in enumerate(rij):
        r["plek"] = i + 1
    nb.sort(key=lambda r: MODELLEN.index(r["m"]))
    return {"dagen": len(gemeen), "weinig": len(gemeen) < MIN_DAGEN,
            "van": gemeen[0].isoformat(), "tot": gemeen[-1].isoformat(),
            "samenstelling": deel, "rij": rij, "nb": nb}


def tabel(vs, met, dagen):
    return {str(h): {var: cel(vs, met, dagen, h, var) for var in VARS} for h in range(1, HORIZON + 1)}


def vandaag(vs, herkomst, met, laatste_run, ranglijst):
    """Gegevens voor scherm Vandaag: verwachting morgen uit de laatste run."""
    if laatste_run is None:
        return None
    morgen = laatste_run + dt.timedelta(days=1)
    per_model = []
    for m in MODELLEN:
        w = vs[m].get((laatste_run, morgen))
        if w:
            per_model.append({"m": m, "herkomst": herkomst[m][laatste_run],
                              **{k: w.get(k) for k in VARS}})
        else:
            per_model.append({"m": m, "ontbreekt": True})
    tx = sorted((r["tmax"], r["m"]) for r in per_model if r.get("tmax") is not None)
    gem = {}
    for k in VARS:
        waarden = [r[k] for r in per_model if r.get(k) is not None]
        gem[k] = {"waarde": rond(sum(waarden) / len(waarden), 1), "modellen": len(waarden)} \
            if len(waarden) >= MIN_GEMIDDELDE else None
    eens = None
    if len(tx) >= 2:
        eens = {"laagste": {"m": tx[0][1], "tmax": tx[0][0]},
                "hoogste": {"m": tx[-1][1], "tmax": tx[-1][0]},
                "spreiding": rond(tx[-1][0] - tx[0][0], 1), "modellen": len(tx)}
    beste = {}
    c = ranglijst["30"]["alle"]["1"]
    for k in ("tmax", "tmin", "neerslag"):
        if c.get(k) and c[k]["rij"]:
            eerste = next((r for r in c[k]["rij"] if r["m"] != GEM), None)
            if eerste:
                beste[k] = {"m": eerste["m"], "dagen": c[k]["dagen"], "weinig": c[k]["weinig"]}
    # laatste controle: meest recente gemeten dag, dag-1-voorspellingen ernaast
    controle = None
    if met:
        laatst = max(met)
        g = met[laatst]
        controle = {"datum": laatst.isoformat(), "status": g.get("status"),
                    "gemeten": {k: g.get(k) for k in VARS},
                    "modellen": [{"m": m, **{k: voorspelling(vs, m, laatst, 1, k) for k in VARS}}
                                 for m in MODELLEN if vs[m].get((laatst - dt.timedelta(days=1), laatst))]}
    return {"run": laatste_run.isoformat(), "morgen": morgen.isoformat(), "gemiddelde": gem,
            "per_model": per_model, "eensgezindheid_tmax": eens,
            "betrouwbaarst_30d": beste, "laatste_controle": controle}


def main():
    met = lees_metingen()
    vs, herkomst, laatste_run = lees_voorspellingen()
    if not met:
        raise SystemExit("Geen metingen gevonden")
    eind = max(met)
    ranglijst = {}
    for p in PERIODES:
        venster = [x for x in sorted(met) if (eind - x).days < p]
        ranglijst[str(p)] = {f: tabel(vs, met, [x for x in venster if fn(met[x])]) for f, fn in FILTERS.items()}
    jaar = [x for x in sorted(met) if (eind - x).days < 365]
    seizoen = {s: tabel(vs, met, [x for x in jaar if x.month in mnd]) for s, mnd in SEIZOENEN.items()}
    jaar_start = eind - dt.timedelta(days=364)
    herk = {m: {"live": sum(1 for r, h in herkomst[m].items() if h == "live" and r >= jaar_start),
                "archief": sum(1 for r, h in herkomst[m].items() if h != "live" and r >= jaar_start)}
            for m in MODELLEN}
    uit = {
        "versie": 1,
        "berekend": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
        "metingen_tot": eind.isoformat(),
        "modellen": MODELLEN + [GEM],
        "bereik": {m: BEREIK.get(m, HORIZON) for m in MODELLEN},
        "geen_waarde": {m: sorted(v) for m, v in NB.items()},
        "variabelen": {k: {"marge": v[0], "hoofd": v[1]} for k, v in VARS.items()},
        "min_dagen": MIN_DAGEN,
        "herkomst_runs_365d": herk,
        "ranglijst": ranglijst,          # [periode][filter][dag vooruit][variabele]
        "seizoen_365d": seizoen,         # [seizoen][dag vooruit][variabele]
        "vandaag": None,
    }
    uit["vandaag"] = vandaag(vs, herkomst, met, laatste_run, ranglijst)
    UIT.write_text(json.dumps(uit, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    c = ranglijst["30"]["alle"]["1"]["tmax"]
    print(f"scores.json: {UIT.stat().st_size // 1024} kB, metingen tot {eind}, "
          f"30d dag1 tmax: {c and c['dagen']} dagen")


if __name__ == "__main__":
    main()
