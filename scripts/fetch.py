"""MeteoSync stap 3: voorspellingen en metingen ophalen (draait in GitHub Actions).

Gebruik:
  python scripts/fetch.py                 # run van vandaag + inhalen laatste 7 dagen + metingen
  python scripts/fetch.py --runs 2026-04-02 2026-04-03   # specifieke runs (inhaalslag)
  python scripts/fetch.py --geen-metingen

Besluiten (docs/ontwerpbesluiten.md):
- "dag N vooruit" = modelrun 00 UTC, N dagen voor de doeldatum (N = 1..10)
- dag = 00-24 UTC (KNMI): uurwaarden met tijd D 01:00 t/m D+1 00:00
- eenheden °C, mm, m/s, uren
- opslag alleen toevoegen; metingen per versie met tijdstempel, nooit overschrijven
Alleen standaardbibliotheek, geen sleutels.
"""
import argparse, json, time, pathlib, urllib.request, urllib.parse, urllib.error
import datetime as dt
from zoneinfo import ZoneInfo

LAT, LON = 52.274, 6.891  # KNMI-station 290 Twenthe
ROOT = pathlib.Path(__file__).resolve().parent.parent / "data"
SINGLE = "https://single-runs-api.open-meteo.com/v1/forecast"
ENSEMBLE = "https://ensemble-api.open-meteo.com/v1/ensemble"
ENS_MODEL = "ecmwf_ifs025"   # 51 ECMWF-berekeningen, voor kans op regen (besluit 16 dec)
NAT = 0.2                    # mm per dag: daaronder telt een dag als droog
KNMI_DAG = "https://www.daggegevens.knmi.nl/klimatologie/daggegevens"
KNMI_UUR = "https://www.daggegevens.knmi.nl/klimatologie/uurgegevens"
HORIZON = 10
INHALEN_DAGEN = 7
ARCHIEF_START = dt.date(2026, 4, 2)  # Single Runs API, meeste modellen
METING_DAGEN = 40

MODELS = {  # naam in app -> Open-Meteo ID (vastgelegd 2026-12-07)
    "ECMWF IFS": "ecmwf_ifs",
    "ECMWF AIFS": "ecmwf_aifs025_single",
    "ICON": "icon_global",
    "GFS": "gfs_global",
    "UKMO": "ukmo_global_deterministic_10km",
    "ARPEGE": "meteofrance_arpege_world",
    "GEM": "gem_global",
    "JMA": "jma_gsm",
    "KNMI Harmonie": "knmi_harmonie_arome_europe",
}
OM_VARS = {"t": "temperature_2m", "p": "precipitation", "w": "wind_speed_10m",
           "g": "wind_gusts_10m", "z": "sunshine_duration"}

# Bereikcontrole: onmogelijke of niet-numerieke waarden worden None (beschermt scores tegen kapotte/vervalste API-data)
GRENZEN = {"t": (-40, 50), "p": (0, 150), "w": (0, 75), "g": (0, 90),  # per uur
           "z_s": (0, 3600), "z_u": (0, 1),                             # zon per uur: Open-Meteo s, KNMI uur
           "tmax": (-40, 50), "tmin": (-40, 50), "neerslag": (0, 300), "wind": (0, 75),
           "stoten": (0, 90), "wind_uur_max": (0, 75), "zon": (0, 17)}


def plausibel(v, soort):
    lo, hi = GRENZEN[soort]
    ok = isinstance(v, (int, float)) and not isinstance(v, bool) and lo <= v <= hi
    return v if ok else None


def reeks(lst, soort):
    return [plausibel(x, soort) for x in lst] if isinstance(lst, list) else None


def datum(txt):
    """Strikte YYYY-MM-DD uit API-tekst, anders None (voorkomt rare bestandsnamen)."""
    try:
        return dt.date.fromisoformat(str(txt)[:10]).isoformat()
    except ValueError:
        return None


nu = dt.datetime.now(dt.timezone.utc)
nu_txt = nu.isoformat(timespec="minutes").replace("+00:00", "Z")


def http_json(url, params, tries=3):
    q = url + "?" + urllib.parse.urlencode(params)
    err = "onbekende fout"
    for i in range(tries):
        try:
            with urllib.request.urlopen(q, timeout=90) as r:
                return json.load(r), None
        except urllib.error.HTTPError as e:
            try:
                err = f"HTTP {e.code}: " + json.load(e).get("reason", "")
            except Exception:
                err = f"HTTP {e.code}"
            if e.code == 400:
                return None, err[:200]  # run (nog) niet beschikbaar: niet herhalen
            time.sleep(20 if e.code == 429 else 5)
        except Exception as e:
            err = str(e)[:200]
            time.sleep(5)
    return None, err


def r1(x):
    return None if x is None else round(x, 1)


def aggregate_day(times, h, day):
    """Dagwaarden 00-24 UTC uit uurreeksen; None als er een uur ontbreekt."""
    start = dt.datetime.combine(day, dt.time(1))
    idx = [i for i, t in enumerate(times)
           if start <= dt.datetime.fromisoformat(t) <= start + dt.timedelta(hours=23)]
    if len(idx) != 24:
        return None
    def vals(k):
        v = [h[k][i] for i in idx] if h.get(k) else []
        return v if len(v) == 24 and None not in v else None
    t, p, w, g, z = (vals(k) for k in "tpwgz")
    return {"tmax": r1(max(t)) if t else None, "tmin": r1(min(t)) if t else None,
            "neerslag": r1(sum(p)) if p else None,
            "wind": r1(sum(w) / 24) if w else None,
            "stoten": r1(max(g)) if g else None,
            "zon": r1(sum(z) / 3600) if z else None}


# ---------- kans op regen (ensemble) ----------

DAGDELEN = (("nacht", 0), ("ochtend", 6), ("middag", 12), ("avond", 18))


def fetch_kans():
    """Kans op regen per dag = deel van de ECMWF-ensembleleden met >= 0,2 mm (dag 00-24 UTC).
    Plus het dagdeel (Nederlandse tijd) met de meeste regen, als dat duidelijk is.
    Bewaard in data/kans/YYYY-MM.jsonl (alleen toevoegen): de API bewaart maar 3 dagen terug."""
    data, err = http_json(ENSEMBLE, {"latitude": LAT, "longitude": LON, "models": ENS_MODEL,
                                     "hourly": "precipitation", "forecast_days": HORIZON + 2,
                                     "timezone": "GMT"})
    if not data:
        return err
    hh = data.get("hourly", {})
    times = hh.get("time", [])
    leden = [reeks(v, "p") for k, v in hh.items() if k == "precipitation" or k.startswith("precipitation_member")]
    if len(leden) < 10:
        return f"te weinig ensembleleden ({len(leden)})"
    ams = ZoneInfo("Europe/Amsterdam")
    dagen = {}
    for n in range(0, HORIZON + 1):
        d = nu.date() + dt.timedelta(days=n)
        start = dt.datetime.combine(d, dt.time(1))
        idx = [i for i, t in enumerate(times)
               if start <= dt.datetime.fromisoformat(t) <= start + dt.timedelta(hours=23)]
        if len(idx) != 24:
            continue
        som = [sum(l[i] for i in idx) for l in leden if l and all(l[i] is not None for i in idx)]
        if len(som) < 10:
            continue
        rec = {"kans": round(100 * sum(1 for x in som if x >= NAT) / len(som)), "leden": len(som),
               "mm_mediaan": r1(sorted(som)[len(som) // 2])}
        # dagdeel: gemiddelde uurregen van de leden, ingedeeld naar Nederlandse tijd
        deel = {k: 0.0 for k, _ in DAGDELEN}
        for i in idx:
            w = [l[i] for l in leden if l and l[i] is not None]
            uur = dt.datetime.fromisoformat(times[i]).replace(tzinfo=dt.timezone.utc).astimezone(ams).hour
            uur = (uur - 1) % 24  # waarde = som van het voorgaande uur
            naam = [k for k, h0 in DAGDELEN if uur >= h0][-1]
            deel[naam] += sum(w) / len(w) if w else 0
        tot = sum(deel.values())
        top = max(deel, key=deel.get)
        rec["dagdeel"] = top if tot >= NAT and deel[top] >= 0.5 * tot else None
        dagen[str(d)] = rec
    if not dagen:
        return "geen bruikbare dagen"
    f = ROOT / "kans" / f"{nu:%Y-%m}.jsonl"
    f.parent.mkdir(parents=True, exist_ok=True)
    with open(f, "a", encoding="utf-8") as fh:
        fh.write(json.dumps({"model": ENS_MODEL, "opgehaald": nu_txt, "dagen": dagen}, ensure_ascii=False) + "\n")
    print(f"kans op regen: {len(dagen)} dagen, {len(leden)} leden")
    return None


# ---------- voorspellingen ----------

def month_file(run_date):
    return ROOT / "voorspellingen" / f"{run_date:%Y-%m}.jsonl"


def existing_runs(dates):
    seen = set()
    for f in {month_file(d) for d in dates}:
        if f.exists():
            for line in f.read_text().splitlines():
                rec = json.loads(line)
                seen.add((rec["model"], rec["run"]))
    return seen


def fetch_run(name, mid, run_date):
    run = f"{run_date}T00:00"
    data, err = http_json(SINGLE, {
        "latitude": LAT, "longitude": LON, "models": mid, "run": run,
        "hourly": ",".join(OM_VARS.values()), "forecast_days": HORIZON + 2,
        "wind_speed_unit": "ms", "timezone": "GMT"})
    if not data:
        return None, err
    hh = data.get("hourly", {})
    times = hh.get("time", [])
    h = {k: reeks(hh.get(v), "z_s" if k == "z" else k) for k, v in OM_VARS.items()}
    if not any(x is not None for x in (h["t"] or [])):
        return None, "lege reeks"
    dagen = {}
    for n in range(1, HORIZON + 1):
        d = run_date + dt.timedelta(days=n)
        agg = aggregate_day(times, h, d)
        if agg and any(v is not None for v in agg.values()):
            dagen[str(d)] = agg
    # uurwaarden dag 1..10 bewaren (voor uurverloop en scherm Vooruitblik)
    first = dt.datetime.combine(run_date + dt.timedelta(days=1), dt.time(1))
    sel = [i for i, t in enumerate(times)
           if first <= dt.datetime.fromisoformat(t) <= first + dt.timedelta(hours=24 * HORIZON - 1)]
    uur = {"start": times[sel[0]] if sel else None}
    for k in "tpwgz":
        v = [h[k][i] if h[k] else None for i in sel]
        if k == "z":
            v = [None if x is None else round(x / 3600, 2) for x in v]
        while v and v[-1] is None:
            v.pop()
        uur[k] = v
    return {"model": name, "id": mid, "run": run, "opgehaald": nu_txt,
            "herkomst": "live" if run_date == nu.date() else "archief",
            "dag": dagen, "uur": uur}, None


GEEN_ARCHIEF = ROOT / "voorspellingen" / "niet-beschikbaar.jsonl"


def final_missing():
    if not GEEN_ARCHIEF.exists():
        return set()
    return {(r["model"], r["run"]) for r in map(json.loads, GEEN_ARCHIEF.read_text().splitlines())}


def fetch_forecasts(run_dates, final=False):
    """final=True: een 400 bij een oude run is definitief; vastleggen zodat we niet blijven proberen."""
    seen = existing_runs(run_dates) | final_missing()
    added, missing = 0, []
    for d in sorted(run_dates):
        for name, mid in MODELS.items():
            if (name, f"{d}T00:00") in seen:
                continue
            rec, err = fetch_run(name, mid, d)
            time.sleep(1)
            if rec is None:
                missing.append(f"{name} {d}: {err}")
                if final and err and err.startswith("HTTP 400"):
                    GEEN_ARCHIEF.parent.mkdir(parents=True, exist_ok=True)
                    with GEEN_ARCHIEF.open("a") as fh:
                        fh.write(json.dumps({"model": name, "run": f"{d}T00:00",
                                             "vastgesteld": nu_txt}) + "\n")
                continue
            f = month_file(d)
            f.parent.mkdir(parents=True, exist_ok=True)
            with f.open("a") as fh:
                fh.write(json.dumps(rec, separators=(",", ":")) + "\n")
            added += 1
            print(f"+ {name} run {d} ({len(rec['dag'])} dagen)", flush=True)
    return added, missing


# ---------- metingen KNMI ----------

def knmi(v):
    """KNMI-waarde in 0,1-eenheden; -1 betekent < 0,05."""
    if not isinstance(v, (int, float)) or isinstance(v, bool):
        return None
    return 0.0 if v == -1 else round(v / 10, 1)


def latest_versions(path, key):
    last = {}
    if path.exists():
        for line in path.read_text().splitlines():
            rec = json.loads(line)
            last[rec[key]] = rec
    return last


def status_for(day):
    # Aanname: KNMI valideert per maand; data van vóór de vorige maand geldt als definitief.
    first_prev = (nu.date().replace(day=1) - dt.timedelta(days=1)).replace(day=1)
    return "definitief" if day < first_prev else "voorlopig"


def fetch_measurements(start=None):
    end = nu.date()
    start = start or end - dt.timedelta(days=METING_DAGEN)
    n_dag = n_uur = 0
    # dagwaarden
    rows, err = http_json(KNMI_DAG, {"stns": 290, "vars": "TX:TN:RH:FG:FXX:FHX:SQ",
                                     "start": f"{start:%Y%m%d}", "end": f"{end:%Y%m%d}", "fmt": "json"})
    if rows is None:
        return 0, 0, [f"KNMI dag: {err}"]
    path = ROOT / "metingen" / "dag.jsonl"
    path.parent.mkdir(parents=True, exist_ok=True)
    last = latest_versions(path, "datum")
    with path.open("a") as fh:
        for r in rows:
            d = datum(r.get("date"))
            if not d:
                continue
            vals = {"tmax": knmi(r.get("TX")), "tmin": knmi(r.get("TN")),
                    "neerslag": knmi(r.get("RH")), "wind": knmi(r.get("FG")),
                    "stoten": knmi(r.get("FXX")), "wind_uur_max": knmi(r.get("FHX")),
                    "zon": knmi(r.get("SQ"))}
            vals = {k: plausibel(v, k) for k, v in vals.items()}
            st = status_for(dt.date.fromisoformat(d))
            old = last.get(d)
            if old and all(old.get(k) == v for k, v in vals.items()) and old["status"] == st:
                continue
            fh.write(json.dumps({"datum": d, "opgehaald": nu_txt, "status": st, **vals},
                                separators=(",", ":")) + "\n")
            n_dag += 1
    # uurwaarden (HH=1 is 00-01 UT)
    rows, err = http_json(KNMI_UUR, {"stns": 290, "vars": "T:RH:FH:FX:SQ",
                                     "start": f"{start:%Y%m%d}01", "end": f"{end:%Y%m%d}24", "fmt": "json"})
    if rows is None:
        return n_dag, 0, [f"KNMI uur: {err}"]
    per_day = {}
    for r in rows:
        d = datum(r.get("date"))
        try:
            i = int(r.get("hour")) - 1
        except (TypeError, ValueError):
            continue
        if not d or not 0 <= i < 24:
            continue
        e = per_day.setdefault(d, {k: [None] * 24 for k in "tpwgz"})
        e["t"][i], e["p"][i], e["w"][i] = (plausibel(knmi(r.get("T")), "t"), plausibel(knmi(r.get("RH")), "p"),
                                           plausibel(knmi(r.get("FH")), "w"))
        e["g"][i], e["z"][i] = plausibel(knmi(r.get("FX")), "g"), plausibel(knmi(r.get("SQ")), "z_u")
    for d, e in sorted(per_day.items()):
        path = ROOT / "metingen" / "uur" / f"{d[:7]}.jsonl"
        path.parent.mkdir(parents=True, exist_ok=True)
        old = latest_versions(path, "datum").get(d)
        st = status_for(dt.date.fromisoformat(d))
        if old and all(old.get(k) == e[k] for k in "tpwgz") and old["status"] == st:
            continue
        with path.open("a") as fh:
            fh.write(json.dumps({"datum": d, "opgehaald": nu_txt, "status": st, **e},
                                separators=(",", ":")) + "\n")
        n_uur += 1
    return n_dag, n_uur, []


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--runs", nargs="*", help="rundatums YYYY-MM-DD")
    ap.add_argument("--geen-metingen", action="store_true")
    ap.add_argument("--inhaal", type=int, metavar="N",
                    help="haal de eerste N rundagen met gaten op (vanaf archiefstart, ouder dan 7 dagen)")
    ap.add_argument("--geen-voorspellingen", action="store_true")
    ap.add_argument("--metingen-vanaf", help="KNMI-metingen vanaf YYYY-MM-DD (eenmalige inhaalslag)")
    a = ap.parse_args()
    if a.inhaal:
        last = nu.date() - dt.timedelta(days=INHALEN_DAGEN + 1)
        alle = [ARCHIEF_START + dt.timedelta(days=i) for i in range((last - ARCHIEF_START).days + 1)]
        klaar = existing_runs(alle) | final_missing()
        runs = [d for d in alle if any((m, f"{d}T00:00") not in klaar for m in MODELS)][:a.inhaal]
        print(f"inhaal: {len(runs)} rundagen ({runs[0] if runs else '-'} t/m {runs[-1] if runs else '-'}), "
              f"nog open na deze portie: {sum(1 for d in alle if any((m, f'{d}T00:00') not in klaar for m in MODELS)) - len(runs)}")
        a.geen_metingen = True
    elif a.runs:
        runs = [dt.date.fromisoformat(x) for x in a.runs]
    else:
        runs = [nu.date() - dt.timedelta(days=i) for i in range(INHALEN_DAGEN + 1)]
    errors = []
    added = 0
    if not a.geen_voorspellingen:
        added, missing = fetch_forecasts(runs, final=bool(a.inhaal))
        # alleen ontbrekende run van vandaag is een melding waard; oudere worden later ingehaald
        errors += [m for m in missing if str(nu.date()) in m]
        if not a.runs and not a.inhaal:  # alleen in de gewone dagelijkse run
            fout = fetch_kans()
            if fout:
                print("kans op regen niet opgehaald:", fout)  # geen melding in de app: mm blijft zichtbaar
    n_dag = n_uur = 0
    if not a.geen_metingen:
        n_dag, n_uur, err = fetch_measurements(
            dt.date.fromisoformat(a.metingen_vanaf) if a.metingen_vanaf else None)
        errors += err
    status = {"laatste_run": nu_txt, "voorspellingen_toegevoegd": added,
              "metingen_dag_nieuw": n_dag, "metingen_uur_nieuw": n_uur, "meldingen": errors}
    if a.inhaal:  # status.json is voor de dagelijkse run (melding in de app)
        print(json.dumps(status, indent=1, ensure_ascii=False)[:2000])
        return
    (ROOT / "status.json").parent.mkdir(parents=True, exist_ok=True)
    (ROOT / "status.json").write_text(json.dumps(status, indent=1, ensure_ascii=False))
    print(json.dumps(status, indent=1, ensure_ascii=False))


if __name__ == "__main__":
    main()
