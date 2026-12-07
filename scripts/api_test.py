"""MeteoSync stap 1: API-test per model (draait in GitHub Actions).

Per model (meerdere kandidaat-ID's) wordt getest:
- live: horizon in dagen + welke variabelen gevuld zijn
- Single Runs API: run van gisteren 00 UTC, 2 apr 2026 en (ECMWF) mrt 2024
Uitvoer: results/api-test.json en results/api-test.md
Alleen standaardbibliotheek, geen sleutels.
"""
import json, time, urllib.request, urllib.parse, datetime as dt, pathlib

LAT, LON = 52.274, 6.891  # KNMI-station 290 Twenthe
VARS = ["temperature_2m", "precipitation", "wind_speed_10m",
        "wind_gusts_10m", "sunshine_duration"]
LIVE = "https://api.open-meteo.com/v1/forecast"
SINGLE = "https://single-runs-api.open-meteo.com/v1/forecast"

# Ronde 2: alleen de beste ID per model (ronde 1 staat in results/api-test-ronde1.md)
MODELS = {
    "ECMWF IFS": ["ecmwf_ifs"],
    "ECMWF AIFS": ["ecmwf_aifs025_single"],
    "ICON": ["icon_global"],
    "GFS": ["gfs_global"],
    "GraphCast": ["gfs_graphcast025"],
    "UKMO": ["ukmo_global_deterministic_10km"],
    "ARPEGE": ["meteofrance_arpege_world"],
    "GEM": ["gem_global"],
    "JMA": ["jma_gsm"],
    "KNMI Harmonie": ["knmi_harmonie_arome_europe"],
}

today = dt.datetime.now(dt.timezone.utc).date()
RUNS = {"gisteren": f"{today - dt.timedelta(days=1)}T00:00",
        "2026-04-02": "2026-04-02T00:00",
        "2024-03-15": "2024-03-15T00:00"}
PROBE = ["2026-05-01", "2026-06-01", "2026-07-01", "2026-08-01",
         "2026-09-01", "2026-10-01", "2026-11-01", "2026-12-01"]


def get(url, params):
    q = url + "?" + urllib.parse.urlencode(params)
    err = "onbekende fout"
    for attempt in range(3):
        try:
            with urllib.request.urlopen(q, timeout=60) as r:
                return json.load(r), None
        except urllib.error.HTTPError as e:
            try:
                msg = json.load(e).get("reason", str(e))
            except Exception:
                msg = str(e)
            if e.code == 429:
                time.sleep(20); continue
            return None, f"HTTP {e.code}: {msg}"[:160]
        except Exception as e:
            err = str(e)[:160]
            time.sleep(5)
    return None, err


def analyse(data):
    h = data.get("hourly", {})
    times = h.get("time", [])
    filled = {v: sum(x is not None for x in h.get(v, [])) for v in VARS}
    temps = h.get("temperature_2m", [])
    last = max((i for i, x in enumerate(temps) if x is not None), default=-1)
    hours = last + 1
    return {"uren": hours, "dagen": round(hours / 24, 1),
            "variabelen": {v: (n > 0) for v, n in filled.items()},
            "eerste": times[0] if times else None}


base = {"latitude": LAT, "longitude": LON, "hourly": ",".join(VARS),
        "wind_speed_unit": "ms", "timezone": "GMT"}
results = {}
for name, ids in MODELS.items():
    results[name] = {}
    for mid in ids:
        r = {}
        data, err = get(LIVE, {**base, "models": mid, "forecast_days": 16})
        r["live"] = analyse(data) if data else {"fout": err}
        time.sleep(1)
        for label, run in RUNS.items():
            if label == "2024-03-15" and not mid.startswith("ecmwf_ifs"):
                continue
            data, err = get(SINGLE, {**base, "models": mid, "run": run, "forecast_days": 16})
            r[f"run {label}"] = analyse(data) if data else {"fout": err}
            time.sleep(1)
        if "fout" in r["run 2026-04-02"] or r["run 2026-04-02"].get("uren", 0) == 0:
            r["archief vanaf"] = "–"
            for d in PROBE:  # eerste maand waarin het archief wel werkt
                data, err = get(SINGLE, {**base, "models": mid, "run": f"{d}T00:00", "forecast_days": 2})
                time.sleep(1)
                if data and analyse(data)["uren"] > 0:
                    r["archief vanaf"] = f"≤ {d}"; break
        else:
            r["archief vanaf"] = "2026-04-02"
        results[name][mid] = r
        print(name, mid, json.dumps(r)[:200], flush=True)

out = pathlib.Path("results"); out.mkdir(exist_ok=True)
(out / "api-test.json").write_text(json.dumps(
    {"getest": dt.datetime.now(dt.timezone.utc).isoformat(timespec="minutes"),
     "resultaten": results}, indent=1))


def cel(x):
    if "fout" in x:
        return "✗ " + x["fout"][:40]
    if x["uren"] == 0:
        return "✗ leeg"
    kort = {"temperature_2m": "temp", "precipitation": "neerslag", "wind_speed_10m": "wind",
            "wind_gusts_10m": "stoten", "sunshine_duration": "zon"}
    mis = [kort[v] for v, ok in x["variabelen"].items() if not ok]
    return f"✓ {x['dagen']} d" + (f" (mist: {', '.join(mis)})" if mis else "")


lines = ["# API-test per model", "",
         f"Getest {today} · locatie {LAT} N, {LON} O · 00 UTC-runs", "",
         "| Model | ID | Live (horizon) | Run gisteren | Run 2 apr 2026 | Run mrt 2024 | Archief vanaf |",
         "|---|---|---|---|---|---|---|"]
for name, ids in results.items():
    for mid, r in ids.items():
        lines.append(f"| {name} | `{mid}` | {cel(r['live'])} | {cel(r['run gisteren'])} | "
                     f"{cel(r['run 2026-04-02'])} | {cel(r['run 2024-03-15']) if 'run 2024-03-15' in r else '–'} | {r['archief vanaf']} |")
(out / "api-test.md").write_text("\n".join(lines) + "\n")
print("\n".join(lines))
