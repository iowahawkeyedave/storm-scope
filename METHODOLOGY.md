# How Storm Scope scores a setup

The rating is an educational heuristic from 0 to 100. It is not a probability and has not been
verified against observed events.

1. Each metric is scored from the bands in `src/data/metrics.ts`, with a short ramp around each band edge.
2. Each hazard is a weighted average of the metrics entered.
3. The average is scaled down when a required ingredient is weak: instability for all hazards
   (full at 250 J/kg for tornado and wind, 500 J/kg for hail), and for tornadoes also low-level
   shear (full at 100 m²/s² 0-1 km SRH or 15 kt 0-1 km shear).

## The five levels

| Level | Name | Score |
|---|---|---|
| 1 | Minimal | 0-25 |
| 2 | Low | 26-45 |
| 3 | Elevated | 46-60 |
| 4 | Strong | 61-79 |
| 5 | Extreme | 80-100 |

The overall level comes from the highest of the three hazard scores.

The largest CAPE entered (CAPE, MLCAPE or MUCAPE) limits every level: at most 3 under 500 J/kg and
at most 4 up to 1000 J/kg. Without a CAPE value no level is given. Instability, wind shear, rotation
and cloud base height are also rated individually, each from its strongest entered metric.
Their levels follow the named bands: weak is 1, moderate 3, strong 4 and extreme 5, with 2 near edges.
These limits are judgment calls with no published basis. The cut-offs are judgment calls
that have not been compared with past outlooks or storm reports. This is not the Storm Prediction
Center's scale: it rates the environment only and says nothing about whether storms will form.

## Values filled in from a location

`src/lib/sounding.ts` calculates the metrics from Open-Meteo's GFS/HRRR forecast profile (25 hPa levels).

- Composite formulas (STP, SCP, EHI), effective inflow layer, storm motion and helicity follow
  [SHARPpy](https://github.com/sharppy/SHARPpy).
- CAPE is surface-based, MLCAPE uses the lowest 100 hPa, and CIN and LCL height are mixed-layer.
- Storm motion is the Bunkers estimate from the 0-6 km wind (mirrored south of the equator).
- Parcel calculations are simplified, so expect differences from SPC or SHARPpy values.
  They have not been compared against either.
- Open-Meteo is free for non-commercial use only.

## How the thresholds compare with published guidance

Sources: [NWS Wakefield](https://www.weather.gov/akq/SevereParameters),
[NWS Green Bay](https://weather.gov/grb/meso_help). Checked 2026-12-26.

| Metric | App band edges | Published | Status |
|---|---|---|---|
| CAPE | 500 / 1000 / 2500 | 1000 / 2500 / 3500 (Wakefield) | Differs: app rates instability higher |
| 0-6 km shear | 20 / 35 / 50 kt | supercells from 35-40 kt (Green Bay) | Consistent |
| 0-1 km SRH | 100 / 200 / 300 | above 100 raises tornado threat (both) | Consistent |
| 0-3 km SRH | 150 / 300 / 450 | above 250; no clear threshold (Green Bay) | Roughly consistent |
| LCL height | 750 / 1200 / 1800 m | 1000 / 1250 / 1500 m (Wakefield) | Differs |
| Lapse rates | 6-8.5 °C/km | 6 / 7.5 °C/km (Wakefield) | Roughly consistent |
| EHI | 1 / 2.5 / 4 | 1 / 2 / 3 (Wakefield, 0-1 km EHI) | Differs |

No source was checked for CIN bands, 0-1 km shear, effective shear, MLCAPE, MUCAPE, freezing level,
DCAPE, 850-500 mb wind, STP or SCP. The hazard weights and ingredient cut-offs are judgment calls
with no published basis. SPC's parameter pages blocked automated access and are worth checking by hand.
