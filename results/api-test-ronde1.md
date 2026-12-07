# API-test per model

Getest 2026-12-07 · locatie 52.274 N, 6.891 O · 00 UTC-runs

| Model | ID | Live (horizon) | Run gisteren | Run 2 apr 2026 | Run mrt 2024 |
|---|---|---|---|---|---|
| ECMWF IFS | `ecmwf_ifs025` | ✓ 15.1 d | ✓ 7.0 d | ✓ 7.0 d | ✗ HTTP 400: The requested model run is not |
| ECMWF IFS | `ecmwf_ifs` | ✓ 15.0 d | ✓ 7.0 d | ✓ 7.0 d | ✓ 7.0 d |
| ECMWF AIFS | `ecmwf_aifs025_single` | ✓ 15.5 d (mist: wind) | ✓ 7.0 d (mist: wind) | ✓ 7.0 d (mist: wind) | – |
| ECMWF AIFS | `ecmwf_aifs025` | ✗ leeg | ✗ HTTP 400: The requested model run is not | ✗ HTTP 400: The requested model run is not | – |
| ICON | `icon_seamless` | ✓ 7.5 d | ✓ 7.0 d | ✓ 7.0 d | – |
| ICON | `icon_eu` | ✓ 5.3 d | ✓ 5.0 d | ✓ 5.0 d | – |
| ICON | `icon_global` | ✓ 7.5 d | ✓ 7.0 d | ✓ 7.0 d | – |
| GFS | `gfs_seamless` | ✓ 16.0 d | ✓ 7.0 d | ✓ 7.0 d | – |
| GFS | `gfs_global` | ✓ 16.0 d | ✓ 7.0 d | ✓ 7.0 d | – |
| GraphCast | `gfs_graphcast025` | ✗ leeg | ✗ HTTP 400: The requested model run is not | ✓ 7.0 d (mist: wind, sunshine) | – |
| UKMO | `ukmo_seamless` | ✓ 7.0 d | ✓ 7.0 d | ✓ 7.0 d | – |
| UKMO | `ukmo_global_deterministic_10km` | ✓ 7.0 d | ✓ 7.0 d | ✓ 7.0 d | – |
| ARPEGE | `meteofrance_arpege_europe` | ✓ 4.5 d | ✓ 4.3 d | ✓ 4.3 d | – |
| ARPEGE | `meteofrance_arpege_world` | ✓ 4.5 d | ✓ 4.3 d | ✓ 4.3 d | – |
| ARPEGE | `meteofrance_seamless` | ✓ 4.5 d | ✓ 4.3 d | ✓ 4.3 d | – |
| GEM | `gem_seamless` | ✓ 10.0 d | ✓ 7.0 d | ✗ HTTP 400: The requested model run is not | – |
| GEM | `gem_global` | ✓ 10.0 d | ✓ 7.0 d | ✗ HTTP 400: The requested model run is not | – |
| JMA | `jma_seamless` | ✓ 10.8 d (mist: wind, sunshine) | ✓ 7.0 d (mist: wind, sunshine) | ✗ HTTP 400: The requested model run is not | – |
| JMA | `jma_gsm` | ✓ 10.8 d (mist: wind, sunshine) | ✓ 7.0 d (mist: wind, sunshine) | ✗ HTTP 400: The requested model run is not | – |
| KNMI Harmonie | `knmi_harmonie_arome_europe` | ✓ 3.0 d | ✓ 2.5 d | ✓ 2.5 d | – |
| KNMI Harmonie | `knmi_seamless` | ✓ 15.1 d | ✓ 7.0 d | ✓ 7.0 d | – |
| KNMI Harmonie | `knmi_harmonie_arome_netherlands` | ✓ 3.0 d | ✓ 2.5 d | ✓ 2.5 d | – |
