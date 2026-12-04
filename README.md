# Can My PC Run It?

A fan-made PC performance estimator for **GTA 6**, **Red Dead Redemption 2**, **Cyberpunk 2077**, and **GTA V Legacy Edition**. Enter a CPU, GPU, memory amount, resolution, and graphics tier to see an FPS range when the available data supports one.

These results are projections, not guarantees. Each game uses different evidence and estimation methods; none should be read as a promise about an individual PC.

## Game estimators

### GTA 6 — comparable-game projection

The [GTA 6 estimator](https://github.com/biswalprince/can-my-pc-run-gta6) uses FPSHQ aggregate results from Cyberpunk 2077, Kingdom Come: Deliverance II, STALKER 2: Heart of Chornobyl, and The Witcher 3: Wild Hunt. It scales comparable-game FPS medians by GPU ranking scores and reports a broad range. This is a prototype heuristic with **very low confidence**; it is not trained on GTA 6 results.

There is no GTA 6 PC performance dataset in this estimator. The GTA 6 result cannot confirm system requirements or determine whether a future PC version will launch on a particular computer. CPU and memory are recorded but do not adjust the FPS center.

### Red Dead Redemption 2 — same-game benchmark projection

The `/rdr2` page uses a small set of published RDR2-specific GPU anchors from [TechSpot](https://www.techspot.com/review/1939-red-dead-redemption-2-benchmarks/) and [NVIDIA](https://www.nvidia.com/en-us/geforce/news/red-dead-redemption-2-pc-nvidia-recommended-gpus/). It focuses on fixed High settings and 1080p, 1440p, and 4K. When a GPU has a matching anchor, the page shows that source range; for an unmeasured GPU, it interpolates only when RDR2 anchors bracket its FPSHQ GPU score at the selected resolution. Estimates disclose their supporting GPUs, source notes, and uncertainty. Unsupported settings or GPU tiers return no range.

Some RDR2 anchor ranges are approximate readings from published charts or broad performance statements, not raw downloadable benchmark rows. CPU and memory are displayed but do not adjust FPS. This dataset is sparse and the estimates are not independently validated.

### Cyberpunk 2077 — same-game aggregate projection

Open [`/cyberpunk`](http://localhost:3000/cyberpunk) for the Cyberpunk estimator. It uses FPSHQ's Cyberpunk 2077 resolution and quality summaries and GPU ranking scores to project ranges across ranked GPU models. This is actual game-specific aggregate evidence, but each projected GPU result is still modeled rather than individually measured. CPU and memory are displayed but do not adjust FPS. The estimator shows the source median and sample count, falls back to a nearby preset without an invented multiplier, and withholds unsupported resolution/preset combinations. A separate Open GPU Benchmarks snapshot contains detailed runs but only three GPU products, so it is not enough to support broad hardware predictions.

### GTA V Legacy Edition — same-game aggregate projection

Open [`/gtav-legacy`](http://localhost:3000/gtav-legacy) for the GTA V Legacy Edition estimator. It uses general Grand Theft Auto V FPSHQ aggregates across resolution and nearby quality presets. FPSHQ does not identify the Legacy Edition or game build, so edition parity is unverified. The projection scales GPU-class aggregates to ranked GPU scores; CPU and RAM are displayed but do not adjust FPS.

## Features

- Searchable CPU and GPU autocomplete, with ranking-data availability indicated in search results.
- A shared game switcher in the header to move between all estimators.
- Frame-generation ceilings for compatible Cyberpunk GPUs and a clearly hypothetical GTA 6 scenario; see the benchmark notes for limitations.
- Resolution and graphics-quality inputs, with FPS ranges shown only where the selected estimator has evidence.
- A resolution and settings matrix after calculation.
- Source links, benchmark notes, assumptions, and confidence labels alongside the result.
- Light and dark themes.
- A feedback form. Email delivery requires the server-side Resend settings described in [`FEEDBACK-SETUP.md`](FEEDBACK-SETUP.md).
- Benchmark and hardware data attribution in [`src/data/BENCHMARK-DATA.md`](src/data/BENCHMARK-DATA.md) and [`src/data/HARDWARE-DATA.md`](src/data/HARDWARE-DATA.md).

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for GTA 6, [http://localhost:3000/rdr2](http://localhost:3000/rdr2) for RDR2, or [http://localhost:3000/cyberpunk](http://localhost:3000/cyberpunk) for Cyberpunk 2077, or [http://localhost:3000/gtav-legacy](http://localhost:3000/gtav-legacy) for GTA V Legacy Edition.

## Commands

```bash
npm run dev                 # Start the local development server
npm run build               # Create a production build
npm run start               # Run the production build
npm run lint                # Run ESLint
npm run catalog:sync        # Refresh the hardware catalog
npm run benchmarks:sync     # Refresh benchmark data snapshots
npm run estimator:evaluate  # Evaluate GTA 6 proxy scaling on held-out games
```

## Project map

```text
src/app/page.tsx                  GTA 6 page
src/app/rdr2/page.tsx              RDR2 page
src/app/cyberpunk/page.tsx         Cyberpunk 2077 page
src/app/gtav-legacy/page.tsx       GTA V Legacy Edition page
src/app/api/estimate/              GTA 6 estimator API
src/app/api/rdr2-estimate/         RDR2 estimator API
src/app/api/cyberpunk-estimate/    Cyberpunk 2077 estimator API
src/lib/estimator.ts               GTA 6 proxy estimator
src/lib/rdr2-estimator.ts          RDR2 same-game estimator
src/lib/cyberpunk-estimator.ts     Cyberpunk 2077 aggregate estimator
src/data/rdr2-benchmarks.json      RDR2 source-linked benchmark anchors
src/data/BENCHMARK-DATA.md         Benchmark sources, methods, and attribution
docs/ESTIMATOR-LEARNING.md         Estimator logic, evaluation, and future ML plan
```

## Data, attribution, and machine learning

The project preserves source links and license information for its benchmark and hardware data. Read the data documentation before refreshing or redistributing snapshots. GTA 6 proxy data, RDR2 anchors, Cyberpunk 2077 and GTA V aggregate evidence, hardware ranking scores, and model-generated estimates are different data types and should remain distinct.

There is no trained ML model in the current estimators. The learning log explains the GTA 6 heuristic and lays out how to collect, clean, split, and evaluate data before training. Any later model should be compared against the deterministic baselines and should not claim certainty the benchmark evidence cannot support.

## Status and contribution notes

This is an evolving prototype. Improve coverage by adding traceable benchmark evidence with its game version, GPU, CPU, resolution, exact settings, API, test method, and source conditions. Keep estimates withheld when the evidence does not cover the selected hardware and setting. Do not add invented benchmark measurements or present GTA 6 projections as confirmed performance.

The project is not affiliated with Rockstar Games. Game names and trademarks belong to their respective owners.
