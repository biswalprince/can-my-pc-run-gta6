import cpuRanking from "@/data/fpshq-cpu-ranking.json";
import gpuRanking from "@/data/fpshq-gpu-ranking.json";
import gameMedians from "@/data/fpshq-game-fps-medians.json";

type CpuRow = { cpu: string; segment: string };
type GpuRow = { gpu: string; bench_score: number; segment: string };
type MedianRow = {
  game: string;
  resolution: string;
  preset: string;
  fps_median: number;
  fps_p25: number;
  fps_p75: number;
  gpu_score_median: number;
  gpus_measured: number;
  measurements: number;
  url: string;
};

const cpus = (cpuRanking as { rows: CpuRow[] }).rows;
const gpus = (gpuRanking as { rows: GpuRow[] }).rows;
const medians = (gameMedians as { rows: MedianRow[] }).rows;
const targetGame = "Grand Theft Auto V";

const qualityPresets: Record<string, string[]> = {
  Low: ["medium", "high"],
  Medium: ["medium", "high"],
  High: ["high", "ultra"],
  Ultra: ["ultra", "high"],
};

export type GtaVLegacyInput = {
  gpu: string;
  cpu: string;
  memory: number;
  resolution: "1080p" | "1440p" | "4K";
  quality: "Low" | "Medium" | "High" | "Ultra";
};

export type GtaVLegacyResult =
  | {
      status: "estimated";
      low: number;
      high: number;
      confidence: "Low" | "Very low";
      summary: string;
      assumptions: string[];
      benchmarkPreset: string;
      evidence: { game: string; fps: number; machines: number; url: string }[];
      hardware: { gpu: string; cpu: string; memory: number; resolution: string; quality: string };
    }
  | { status: "unsupported"; message: string };

function normalize(value: string) {
  return value.toLowerCase().replace(/^(amd|intel|nvidia|ati)\s+/i, "").replace(/[^a-z0-9]+/g, "");
}

export function estimateGtaVLegacy(input: GtaVLegacyInput): GtaVLegacyResult {
  const gpu = gpus.find((row) => !row.segment.toLowerCase().includes("integrated") && normalize(row.gpu) === normalize(input.gpu));
  const cpu = cpus.find((row) => !row.segment.toLowerCase().includes("integrated") && normalize(row.cpu) === normalize(input.cpu));
  if (!gpu || !cpu) {
    const missing = [!gpu && "GPU", !cpu && "CPU"].filter(Boolean).join(" and ");
    return { status: "unsupported", message: `We don't have a benchmark ranking for this ${missing} yet, so we're withholding an FPS range.` };
  }

  const acceptablePresets = qualityPresets[input.quality];
  const candidates = medians.filter((row) => row.game === targetGame && row.resolution === input.resolution && acceptablePresets.includes(row.preset) && row.fps_median > 0 && row.gpu_score_median > 0);
  const usedPreset = acceptablePresets.find((preset) => candidates.some((row) => row.preset === preset));
  if (!usedPreset) {
    return { status: "unsupported", message: `FPSHQ has no supported GTA V Legacy Edition aggregate at ${input.resolution} for this quality tier. We are withholding a range.` };
  }

  const row = candidates.find((candidate) => candidate.preset === usedPreset);
  if (!row || row.gpus_measured < 2) {
    return { status: "unsupported", message: "GTA V Legacy Edition benchmark coverage is too thin for this combination, so we're withholding a range." };
  }

  // FPSHQ's aggregate is target-game evidence. This score transfer projects
  // its GPU-class median onto the selected ranked GPU; it is not a measured
  // result for the user's exact PC.
  const gpuScale = Math.pow(gpu.bench_score / row.gpu_score_median, 0.65);
  const center = row.fps_median * gpuScale;
  const low = Math.max(10, Math.floor(Math.min(center * 0.75, row.fps_p25 * gpuScale * 0.85)));
  const high = Math.min(500, Math.ceil(Math.max(center * 1.25, row.fps_p75 * gpuScale * 1.15)));
  const requestedPreset = input.quality.toLowerCase();
  const assumptions = [
    "FPSHQ aggregates Grand Theft Auto V results from multiple review sources and GPUs; the source median is a GPU-class summary, not a test of your exact PC.",
    "The source does not identify GTA V Legacy Edition specifically, so edition/build parity with this page label is unverified.",
    "The selected GPU is transferred from the source GPU-score median with a 0.65 exponent. This is a prototype heuristic, not a GTA V-calibrated model.",
    "CPU and memory are checked and shown but do not change the FPS center because the aggregate does not provide paired per-system CPU scaling for this calculation.",
    "The FPSHQ preset is used without a guessed performance multiplier when it differs from the requested quality tier.",
    "This projection does not distinguish native rendering from upscaling, ray tracing, or frame generation in the aggregate; those features are not separately estimated.",
    "Laptop GPU power limits, cooling, drivers, game version, and test scene may change performance.",
    ...(input.memory < 16 ? ["Less than 16 GB system memory adds uncertainty; this is a caution, not a measured FPS adjustment."] : []),
  ];

  return {
    status: "estimated",
    low,
    high,
    confidence: row.gpus_measured >= 20 ? "Low" : "Very low",
    summary: `Projected GTA V Legacy Edition range from the ${usedPreset} aggregate at ${input.resolution}, scaled to the selected GPU ranking score.`,
    assumptions: [...(usedPreset !== requestedPreset ? [`No ${input.quality} aggregate was available at ${input.resolution}; ${usedPreset} source data was used without an extra quality multiplier.`] : []), ...assumptions],
    benchmarkPreset: usedPreset,
    evidence: [{ game: row.game, fps: Math.round(row.fps_median), machines: row.gpus_measured, url: row.url }],
    hardware: { gpu: gpu.gpu, cpu: cpu.cpu, memory: input.memory, resolution: input.resolution, quality: input.quality },
  };
}
