# Estimator and ML learning log

This file records all game estimators and the reasoning behind their current
limits. None of the estimators is a trained machine-learning model. GTA 6 has
no PC benchmark labels here, the RDR2 anchor set is small and partly
approximate, and Cyberpunk uses aggregate same-game summaries transferred to
selected GPU scores.

## What is known

- Rockstar's current platform information and public reporting do not provide
  an official GTA 6 PC benchmark dataset. Comparable-game results are proxy
  evidence; they do not prove how a future PC version will run.
- Console hardware and performance can later be added as internal calibration
  features, as requested. The UI must not show console comparison cards.
- PC launch compatibility remains unknown until Rockstar announces a PC version
  and publishes requirements. A missing ranking match or a low proxy estimate
  must never be presented as proof that a PC cannot launch the game.
- FPSHQ's benchmark tables provide aggregate summaries and hardware scores.
  Open GPU Benchmarks provides detailed runs, but the snapshot currently has
  narrow GPU coverage. Source licenses and attribution are recorded in
  `src/data/BENCHMARK-DATA.md`.
- RDR2 has published PC GPU tests that can anchor a game-specific estimate.
  Our current `src/data/rdr2-benchmarks.json` is a prototype transcription of
  selected TechSpot and NVIDIA statements/chart results, not a complete raw
  test dataset. It marks approximate chart reads and links the source for each
  anchor. Treat those ranges as low-confidence evidence.
- Cyberpunk 2077 has FPSHQ same-game aggregate rows across resolutions and
  quality presets, plus 119 detailed Open GPU Benchmarks runs covering three
  GPU products. The broad calculator uses the FPSHQ aggregates; the detailed
  runs are useful context but too narrow to cover the full GPU catalog.

## What the v0 estimator does

The web form sends GPU, CPU, memory, resolution, and quality to
`POST /api/estimate`. Hardware search merges the general hardware catalog with
canonical names from the FPSHQ ranking snapshots. This makes all ranked models
selectable (187 non-integrated GPU models and 456 CPU models in the current
snapshot), while unranked catalog entries remain visible with a “No score yet”
label. The estimator server:

1. Requires an exact normalized GPU and CPU name in the FPSHQ rankings. An
   unknown component returns a reason and no FPS number.
2. Finds proxy rows for Cyberpunk 2077, Kingdom Come: Deliverance II,
   STALKER 2: Heart of Chornobyl, and The Witcher 3: Wild Hunt at the requested
   resolution and a corresponding preset. These cover demanding open-world
   workloads. GTA V is not included because its much older workload would not
   be equivalent evidence for the current proxy set.
3. Scales each proxy row by `(selected GPU score / that row's GPU score median)
   ^ 0.65`, then takes the median of the scaled FPS medians. The exponent is a
   hand-chosen sub-linear heuristic: it avoids assuming that a 2x score means
   2x FPS. It has not been calibrated on GTA 6.
4. Uses the proxy games' 25th/75th percentile FPS summaries and their
   between-game spread to form a broad interval, then widens the edges further
   for the unknown GTA 6 PC build and the unvalidated score transfer.
5. Requires the selected CPU and GPU to exist in the rankings, but does not
   change the FPS center based on CPU score or system memory. Those effects
   need comparable per-system evidence before we can use them responsibly.
6. Shows the comparable settings tier actually used, each proxy's source FPS
   median, GPU sample count, source page, and assumptions. Confidence stays
   “Very low” because there is no target-game PC benchmark set.
7. Returns all 12 combinations of 1080p/1440p/4K and Low/Medium/High/Ultra so
   the page can display a range grid after one hardware submission. A cell
   without enough source coverage says “No range.”

Low quality is represented by comparable-game medium results without an
invented FPS uplift. If the requested tier is missing at a resolution, the
estimator uses the nearest available preset without applying a guessed quality
multiplier, and names that proxy tier in the result. Ultra uses ultra results
when available, otherwise high. The result does not claim 1% lows and does not
model ray tracing, upscaling, or frame generation.

The rough shape of the first estimate is:

```text
proxy median FPS
  × (selected GPU score / proxy GPU score) ^ 0.65
  = provisional center estimate
```

The estimator takes the median of the scaled proxy medians, combines the
within-game percentile spread with between-game variation, then expands it into
a conservative range. GPU score transfer is still an assumption. CPU, memory,
and proxy setting mismatches are disclosed rather than hidden in extra
unvalidated multipliers. This remains a starting point, not a validated
predictor.

## RDR2 estimator

`src/app/rdr2/page.tsx` sends the selected hardware, memory, resolution, and
quality to `POST /api/rdr2-estimate`. The route returns the selected result and
the resolution/quality matrix. The RDR2 logic is separate from the GTA 6 proxy
logic in `src/lib/rdr2-estimator.ts`.

The current RDR2 estimator:

1. Requires a matching non-integrated GPU ranking entry and CPU ranking entry.
   CPU and RAM are displayed, but do not adjust the FPS center because source
   evidence does not give paired CPU scaling data.
2. Produces a range only for fixed High settings. It withholds Low, Medium, and
   Ultra because the available sources do not supply consistent per-GPU
   measurements for those settings.
3. Uses explicit RDR2 GPU/resolution anchors from TechSpot's fixed High,
   DirectX 12 test (Core i9-9900K, 16 GB RAM, Colter scene) and NVIDIA's built-in
   benchmark recommendations. Some ranges are approximate chart readings or
   broad threshold statements, and each is labeled in the evidence list.
4. For an exact GPU/resolution anchor, shows the source range. If no exact row
   exists, it interpolates only when two distinct local GPU-ranking scores
   bracket the selected GPU at the same resolution. It widens the output and
   sets confidence to very low. A GPU outside the bracket receives no number.
5. Does not model 1% lows, API switching, upscaling, or frame generation.

The GPU ranking score is only an interpolation coordinate. It is not a
universal conversion from hardware score to RDR2 FPS, and the transcribed
anchors are too sparse to validate a precise mapping. Expand this section when
better source data becomes available, keeping directly measured values,
source-reported targets, chart-derived approximations, and our own projections
clearly distinguished.

## Cyberpunk 2077 estimator

`src/app/cyberpunk/page.tsx` sends the selected setup to
`POST /api/cyberpunk-estimate`; `src/lib/cyberpunk-estimator.ts` uses the
Cyberpunk 2077 rows from the FPSHQ game median snapshot. It selects a source
resolution and nearest available quality preset, scales the median and
percentiles by `(selected GPU score / source GPU-score median) ^ 0.65`, and
returns a broad projected range. When an exact quality row is missing, the
chosen nearby preset is disclosed and no extra quality multiplier is applied.
Missing resolution/preset combinations are withheld.

The output is game-specific aggregate evidence, but it is not a direct result
for each selected GPU/CPU pair. CPU and RAM are shown but do not alter the FPS
center. FPSHQ rows may combine test sources and hardware classes, while the
local GPU score transfer is still a prototype heuristic. The detailed Open
GPU Benchmarks snapshot retains each run's game version, settings, API,
upscaling, CPU, and RAM; its three-product GPU coverage is too narrow for the
catalog-wide estimator without further data.

The current interval expands the lower edge to the smaller of `center × 0.55`
and `proxy lower quartile × 0.75`; it expands the upper edge to the larger of
`center × 1.6` and `proxy upper quartile × 1.25`. These are conservative v0
constants, not learned confidence intervals.

## GTA V Legacy Edition estimator

`src/app/gtav-legacy/page.tsx` sends inputs to `POST /api/gtav-legacy-estimate`; `src/lib/gtav-legacy-estimator.ts` filters FPSHQ rows for Grand Theft Auto V, then transfers median and percentile summaries to the selected GPU score with the same 0.65 exponent heuristic. Available resolution/preset coverage is kept explicit, nearby presets can be used without an invented quality multiplier, and missing combinations are withheld. The page labels its source as GTA V aggregate evidence and warns that the source does not identify Legacy Edition or build, so edition parity is unknown. CPU and RAM are displayed but do not shift FPS.

## Frame generation scenarios

`src/lib/frame-generation.ts` offers Cyberpunk 2077's integrated frame-generation modes only for eligible GPU families: DLSS Frame Generation on RTX 40/50, DLSS Multi Frame Generation on RTX 50, FSR 3 Frame Generation on Radeon RX 5000+ or GeForce RTX 20+ (AMD's recommended NVIDIA class), and XeSS Frame Generation on Intel Arc A/B or Intel-recommended cross-vendor hardware. The local game FPS aggregates do not record frame-generation settings, so the selected option never changes the base estimate. The UI shows a separate vendor-maximum output ceiling (2× for standard FG or 6× for DLSS Multi Frame Generation), not a measured or expected per-GPU result.

GTA 6 has a conditional control only. Rockstar currently lists PS5 and Xbox Series X|S, with no PC version or PC frame-generation integration published. Its displayed ceiling is hypothetical and assumes a future PC version supports the selected technology. See `src/data/BENCHMARK-DATA.md` for official source links and hardware notes.

## Why the first range is deliberately broad

The target game build, graphics options, CPU behavior, and PC optimization are
unknown. FPSHQ summaries aggregate different benchmark systems and may include
rescaled review data. GPU score is not a universal FPS conversion. Laptop
power limits and cooling also vary by model. A narrow range would imply more
certainty than the data supports.

## First proxy transfer evaluation

Before changing the GPU-score exponent, we compared several candidates with a
leave-one-game-out check. For each proxy row, we estimated its median FPS from
the other proxy titles at the same resolution and preset, then compared that
estimate with the held-out source median. This used 28 held-out cases. The
mean absolute percentage errors were approximately:

| GPU-score exponent | Mean absolute percentage error |
| ---: | ---: |
| 0.00 | 11.0% |
| 0.25 | 11.0% |
| 0.50 | 11.0% |
| 0.65 | 11.2% |
| 0.75 | 11.3% |
| 1.00 | 11.5% |

The differences are small, and these cases only measure transfer among four
proxy games. They do not validate GPU-score extrapolation across all hardware
or predict GTA 6. We therefore keep the current 0.65 heuristic for now and
label it as unvalidated instead of claiming the lowest rounded error is a
reliable optimum. Reproduce the comparison with `npm run estimator:evaluate`.

## Data rules for the future ML phase

- Keep measured, aggregated, modeled, and synthetic benchmark records labeled
  separately. Never treat model-generated FPS as a measured label.
- For RDR2, preserve fixed individual graphics settings, resolution, graphics
  API, test scene or benchmark pass, game build, GPU model, paired CPU and RAM,
  and source-reported metric. Store chart-derived approximate ranges and
  threshold recommendations with their evidence type; do not silently promote
  them to exact measured rows.
- Keep average FPS, 1% lows, native/upscaled rendering, and frame generation
  as separate targets/features. Generated frames are not rendered FPS.
- Use the PS5, PS5 Pro, Xbox Series X, and Xbox Series S internally only if we
  document what console test data and PC-equivalent assumptions support each
  anchor. Do not display console comparison cards.
- Preserve each source URL, license, attribution, game version, hardware,
  resolution, preset, scaling mode, and benchmark-run conditions when supplied.
- Before training, validate benchmark records and remove duplicate or
  near-duplicate runs.
- Hold out entire hardware models and preferably data sources during
  validation so near-duplicate rows cannot leak across train and test sets.
- Compare any model against this deterministic baseline with error and
  prediction-interval coverage metrics. Do not ship a model that performs
  worse than the baseline or reports falsely narrow ranges.

## Next learning steps

1. Run and inspect projections for a few known GPUs/CPUs on all pages and
   verify that each evidence link, source note, and limitation is clear.
2. Collect wider, licensed GTA 6 proxy benchmark coverage and record settings
   consistently.
3. Collect a denser RDR2 dataset with comparable fixed-settings runs and test
   whether the RDR2 interpolation is accurate enough to keep.
4. Replace the hand-tuned GTA 6 score exponent and quality/memory adjustments with
   relationships fitted and evaluated only on comparable-game data.
5. Keep a hardware-grouped holdout set and compare any fitted predictor against
   this v0 baseline.
6. Add console-derived calibration only after documenting the source and
   uncertainty of each internal reference.

When we reach the ML phase, extend this log with each cleaning decision,
feature choice, split, training run, evaluation result, and what it means.
