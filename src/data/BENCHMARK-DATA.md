# Benchmark data sources

The local snapshots in this folder are evidence inputs for the estimators.
The FPSHQ proxy snapshots are not GTA 6 PC benchmarks. RDR2 anchors are
game-specific evidence, but some are approximate chart readings or source
recommendations rather than raw benchmark records; keep those distinctions
visible in the product.

## FPSHQ measured medians

`fpshq-game-fps-medians.json` is a snapshot of FPSHQ's **Median FPS by game
(review data and measurements)** dataset. It contains game, resolution, preset,
measured GPU-class median and percentile fields. FPSHQ states that this dataset
excludes its own model estimates. Its methodology says many rows aggregate
review tables and may be rescaled, so the rows are aggregate evidence rather
than raw per-PC captures.

Attribution: [Source: FPSHQ — Median FPS by game (review data and
measurements)](https://fpshq.com/en/data/game-fps-medians/), dataset version
2026.10.14, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Open GPU Benchmarks runs

`open-gpu-benchmarks.json` contains non-frame-generated official runs for
Cyberpunk 2077 and Helldivers 2 from Open GPU Benchmarks. The source keeps the
GPU, game version, resolution, preset, upscaling, operating system, CPU, RAM,
test bench, FPS metrics, run count, and provenance fields together.

Attribution: [Data from Open GPU Benchmarks](https://opengpubenchmarks.com/),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The current Open GPU Benchmarks snapshot is a small calibration set: it covers
three GPU products, so it cannot support reliable predictions for the full
hardware catalog by itself. The sync script only includes Cyberpunk 2077 and
Helldivers 2 because the source's OpenBenchmarker Neon Flythrough is synthetic
and is not a game workload.

## Cyberpunk 2077 aggregate estimates

The Cyberpunk page uses FPSHQ's Cyberpunk 2077 rows from
`fpshq-game-fps-medians.json`. These are game-specific aggregated benchmark
summaries, grouped by resolution and preset, with GPU-class FPS medians and
percentiles. The estimator scales the selected GPU ranking score against the
aggregate GPU-score median. Its ranges are projections from aggregate data, not
direct tests of every listed GPU or the user's exact PC. CPU and RAM are not
used to shift the result. Quality tiers fall back to a nearby available preset
without an invented FPS multiplier; missing resolution/preset cells remain
unsupported.

Open GPU Benchmarks provides 119 additional Cyberpunk runs in the current
snapshot, with detailed settings and source-system metadata. Those runs cover
only three GPU products and multiple rendering modes, so they are retained as
calibration/context evidence and do not imply broad hardware coverage in the
calculator.

## GTA V Legacy Edition projection

The `/gtav-legacy` page uses Grand Theft Auto V rows in the FPSHQ median snapshot. Rows cover 1080p, 1440p, and 4K with medium, high, and ultra source presets where available. The estimator scales aggregate FPS medians and percentiles using the selected GPU ranking score; it is not an individual hardware test. The dataset does not identify GTA V Legacy Edition or the game build, so edition parity is unverified. CPU and RAM do not shift the result, and missing presets are not assigned invented multipliers.

Attribution: [FPSHQ game median dataset](https://fpshq.com/en/data/game-fps-medians/), licensed under CC BY 4.0.

## Red Dead Redemption 2 anchors

`rdr2-benchmarks.json` stores a small set of RDR2-specific GPU and resolution
anchors transcribed from TechSpot's fixed High / DirectX 12 results and
NVIDIA's built-in benchmark recommendations. The TechSpot source uses a Core
i9-9900K, 16 GB RAM and a fixed in-game scene; NVIDIA's data uses its built-in
benchmark. The anchors include ranges because several source results are
published as chart positions or threshold statements rather than a reusable
machine-readable table. Exact anchor ranges are presented as low-confidence
projections; untested GPUs are interpolated only between local GPU-ranking
scores at the same resolution, and with very low confidence. Other quality
tiers and GPUs outside those brackets are withheld.

Attribution: [TechSpot RDR2 PC Graphics Benchmark](https://www.techspot.com/review/1939-red-dead-redemption-2-benchmarks/)
and [NVIDIA RDR2 recommended GPUs](https://www.nvidia.com/en-us/geforce/news/red-dead-redemption-2-pc-nvidia-recommended-gpus/).
Numeric results are summarized with links; no source charts or article text are
reproduced. All rights remain with the original publishers.

## How to refresh

Run `npm run benchmarks:sync`. The script validates both source licenses and
their expected JSON shape before replacing the snapshots. These sources can be
used in a commercial project with attribution. Keep measured data, source
model estimates, and our own predictions separately labeled in any later model
training data.
