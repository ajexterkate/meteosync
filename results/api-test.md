# API-test per model

Getest 2026-12-07 · locatie 52.274 N, 6.891 O · 00 UTC-runs

| Model | ID | Live (horizon) | Run gisteren | Run 2 apr 2026 | Run mrt 2024 | Archief vanaf |
|---|---|---|---|---|---|---|
| ECMWF IFS | `ecmwf_ifs` | ✓ 15.0 d | ✓ 15.0 d | ✓ 15.0 d | ✓ 10.0 d | 2026-04-02 |
| ECMWF AIFS | `ecmwf_aifs025_single` | ✓ 15.5 d (mist: stoten) | ✓ 15.2 d (mist: stoten) | ✓ 15.2 d (mist: stoten) | – | 2026-04-02 |
| ICON | `icon_global` | ✓ 7.5 d | ✓ 7.5 d | ✓ 7.5 d | – | 2026-04-02 |
| GFS | `gfs_global` | ✓ 16.0 d | ✓ 16.0 d | ✓ 16.0 d | – | 2026-04-02 |
| GraphCast | `gfs_graphcast025` | ✗ leeg | ✗ HTTP 400: The requested model run is not | ✓ 16.0 d (mist: stoten, zon) | – | 2026-04-02 |
| UKMO | `ukmo_global_deterministic_10km` | ✓ 7.0 d | ✓ 7.0 d | ✓ 7.0 d | – | 2026-04-02 |
| ARPEGE | `meteofrance_arpege_world` | ✓ 4.5 d | ✓ 4.3 d | ✓ 4.3 d | – | 2026-04-02 |
| GEM | `gem_global` | ✓ 10.0 d | ✓ 10.0 d | ✗ HTTP 400: The requested model run is not | – | ≤ 2026-09-01 |
| JMA | `jma_gsm` | ✓ 10.8 d (mist: stoten, zon) | ✓ 11.2 d (mist: stoten, zon) | ✗ HTTP 400: The requested model run is not | – | ≤ 2026-06-01 |
| KNMI Harmonie | `knmi_harmonie_arome_europe` | ✓ 3.0 d | ✓ 2.5 d | ✓ 2.5 d | – | 2026-04-02 |
