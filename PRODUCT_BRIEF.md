# Product brief: PC game performance estimator

## Product scope

The prototype provides three separate game pages that share a PC hardware input flow: a speculative GTA 6 projection using comparable-game data, a Red Dead Redemption 2 projection using limited published RDR2 benchmarks, and a Cyberpunk 2077 projection using game-specific aggregate benchmarks. The evidence, assumptions, and confidence must stay separate for each game.

## Target user and problem

PC gamers deciding how their current or planned PC may perform in a specific game. They need an understandable FPS range, a clear account of its evidence, and an honest indication when available data cannot support a prediction.

For GTA 6, no PC requirements or PC benchmark results are available to this estimator, so it uses comparable games as proxies. For RDR2, PC benchmarks exist, but the current prototype only has a small set of transcribed GPU anchors. For Cyberpunk 2077, the project has game-specific aggregate summaries across GPU groups, though not direct results for every selected model.

## First user journey

1. Select or enter CPU and GPU; provide RAM and display resolution.
2. Choose target graphics quality and optional features that materially affect performance.
3. See a projected FPS range, the assumptions behind it, and the game-specific evidence that informed it.
4. Adjust a setting or component to compare projections. The result remains clearly marked as an estimate, not a guarantee.

## Inputs

Required: CPU model, GPU model, system RAM, target resolution, and target quality level (or a small set of quality options).

Optional where supported by the evidence: ray tracing, upscaling technology and mode, frame generation, and desired performance target. Collecting these should not imply that GTA 6 will support a particular feature.

## Result and disclosure

Show projected average FPS as a range, with a projected 1% low range only if the underlying benchmark data supports it. Include a plain-language confidence indicator, the comparable games and test conditions used, and key assumptions or missing evidence. Distinguish native rendering from upscaling/frame generation where applicable; never present generated frames as equivalent to rendered FPS.

For GTA 6, prominently state: **GTA 6 PC requirements and PC benchmark results are not available for this estimate. This is a projection based on benchmarks from comparable games, not confirmed GTA 6 performance. Actual performance may differ substantially.**

For RDR2, identify the result as an estimate based on published RDR2 tests. Include source, test method, settings, resolution, relevant test system details, and uncertainty. The current anchor set is incomplete; withhold unsupported settings and GPU tiers rather than implying coverage.

For Cyberpunk 2077, identify the estimate as modeled from same-game aggregate benchmark summaries, show the source preset/resolution and sample count, and explain the GPU-score transfer. Do not imply that the selected GPU/CPU combination was directly tested unless its exact run is available.

## Initial estimation approach

**GTA 6:** Use measured results from selected, demanding open-world games as proxies—not as GTA 6 benchmarks. Compare matching resolutions and similar quality settings. Produce a conservative range, label proxy titles and uncertainty, and avoid unsupported extrapolation.

**RDR2:** Use RDR2-specific test results only. Record fixed settings, resolution, GPU ranking reference, benchmark method, and source. Exact-anchor estimates should retain broad ranges where source values are chart-derived or thresholds. Interpolate only when same-resolution test anchors bracket the selected GPU score, and label that estimate as very low confidence. Withhold unsupported quality tiers and GPUs outside the evidence. Do not reuse GTA 6 proxies as RDR2 data.

**Cyberpunk 2077:** Use same-game FPSHQ aggregate summaries by resolution and preset. Transfer the relevant median and percentile range to the selected GPU with the documented GPU-score heuristic. Show the source median, sample count, and preset mapping. Keep detailed Open GPU Benchmarks runs separate because their current GPU coverage is too narrow for catalog-wide projection. Do not infer CPU, ray-tracing, upscaling, or frame-generation effects without matched evidence.

## Benchmark record fields

- Game title, version/build, benchmark date, source and source URL
- Test scene or benchmark method; test-system and capture notes
- CPU model, GPU model, VRAM, RAM capacity/configuration
- Resolution, graphics preset and material individual settings (including ray tracing)
- Upscaling technology/mode and frame generation state
- Average FPS, 1% low FPS, and other metrics only when reported with definitions
- Driver version, graphics API, and relevant operating-system notes
- Data quality/provenance notes and any known caveats

## First version scope

**In:** manual component selection/entry, a small supported list of benchmarked configurations, resolution and quality selection, transparent proxy-based FPS ranges, assumptions and uncertainty, and clear projection disclosures.

**Out:** claims of confirmed GTA 6 performance or requirements; scraping or crowdsourcing unverified results; exact per-component guarantees; build purchasing advice, price tracking, compatibility checks, account features, and detailed per-scene simulation.

## Open questions before implementation

- Which comparable games and benchmark sources meet the quality bar, and who reviews additions?
- Should unsupported or poorly matched hardware return a broad range, a qualitative result, or no estimate?
- What confidence labels and minimum evidence thresholds should be used?
- Which CPU/GPU catalog and manual-entry behavior are practical for the first release?
- Which quality levels, resolutions, and performance metrics are essential at launch?
- Should optional upscaling/frame-generation inputs be included before GTA 6 PC feature support is known?
- How should the product communicate and revise projections when official PC requirements or reliable GTA 6 PC benchmarks eventually become available?
