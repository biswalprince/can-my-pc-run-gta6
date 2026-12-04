import benchmarks from "@/data/rdr2-benchmarks.json";
import cpuRanking from "@/data/fpshq-cpu-ranking.json";
import gpuRanking from "@/data/fpshq-gpu-ranking.json";

type GpuRow = { gpu: string; bench_score: number; segment: string };
type CpuRow = { cpu: string; segment: string };
type BenchmarkRow = {
  gpu: string;
  score: number;
  resolution: string;
  quality: string;
  low: number;
  high: number;
  source: string;
  note: string;
};

const gpuRows = (gpuRanking as { rows: GpuRow[] }).rows;
const cpuRows = (cpuRanking as { rows: CpuRow[] }).rows;
const benchmarkRows = (benchmarks as { rows: BenchmarkRow[] }).rows;
const sourceUrls: Record<string, string> = {
  techspot: "https://www.techspot.com/review/1939-red-dead-redemption-2-benchmarks/",
  nvidia: "https://www.nvidia.com/en-us/geforce/news/red-dead-redemption-2-pc-nvidia-recommended-gpus/",
};

export type Rdr2Input = {
  gpu: string;
  cpu: string;
  memory: number;
  resolution: "1080p" | "1440p" | "4K";
  quality: "Low" | "Medium" | "High" | "Ultra";
};

export type Rdr2Result =
  | {
      status: "estimated";
      low: number;
      high: number;
      confidence: "Low" | "Very low";
      summary: string;
      assumptions: string[];
      evidence: { game: string; gpu: string; fps: string; note: string; url: string }[];
      hardware: { gpu: string; cpu: string; memory: number; resolution: string; quality: string };
    }
  | { status: "unsupported"; message: string };

function normalize(value: string) {
  return value.toLowerCase().replace(/^(amd|intel|nvidia|ati)\s+/i, "").replace(/[^a-z0-9]+/g, "");
}

function roundDown(value: number) {
  return Math.max(10, Math.floor(value / 5) * 5);
}

function roundUp(value: number) {
  return Math.ceil(value / 5) * 5;
}

export function estimateRdr2(input: Rdr2Input): Rdr2Result {
  const gpu = gpuRows.find((row) => !row.segment.toLowerCase().includes("integrated") && normalize(row.gpu) === normalize(input.gpu));
  const cpu = cpuRows.find((row) => !row.segment.toLowerCase().includes("integrated") && normalize(row.cpu) === normalize(input.cpu));
  if (!gpu || !cpu) {
    const missing = [!gpu && "GPU", !cpu && "CPU"].filter(Boolean).join(" and ");
    return { status: "unsupported", message: `We don't have a benchmark ranking for this ${missing} yet, so we're withholding an FPS range.` };
  }

  if (input.quality !== "High") {
    return { status: "unsupported", message: "Published coverage in this prototype is concentrated on fixed High settings. Choose High for an evidence-based range; Low, Medium, and Ultra are withheld until comparable per-setting results are available." };
  }

  const matching = benchmarkRows.filter((row) => row.resolution === input.resolution && row.quality === input.quality);
  const exact = matching.filter((row) => normalize(row.gpu) === normalize(gpu.gpu));
  let low: number;
  let high: number;
  let confidence: "Low" | "Very low";
  let used: BenchmarkRow[];

  if (exact.length) {
    low = Math.min(...exact.map((row) => row.low));
    high = Math.max(...exact.map((row) => row.high));
    confidence = "Low";
    used = exact;
  } else {
    const ordered = [...matching].sort((left, right) => left.score - right.score);
    const below = [...ordered].reverse().find((row) => row.score < gpu.bench_score);
    const above = ordered.find((row) => row.score > gpu.bench_score);
    if (!below || !above) {
      return { status: "unsupported", message: "Published RDR2 measurements do not bracket this GPU at the selected resolution. We are withholding an FPS number instead of extrapolating beyond the available tests." };
    }

    // Multiple publishers can provide an anchor for one GPU. Use the median
    // center at each bounding score rather than silently choosing one source.
    const lowerGroup = ordered.filter((row) => row.score === below.score);
    const upperGroup = ordered.filter((row) => row.score === above.score);
    const medianCenter = (rows: BenchmarkRow[]) => {
      const values = rows.map((row) => (row.low + row.high) / 2).sort((a, b) => a - b);
      return values[Math.floor(values.length / 2)];
    };
    const lower = lowerGroup[0];
    const upper = upperGroup[0];
    if (!lower || !upper) {
      return { status: "unsupported", message: "Published RDR2 measurements do not bracket this GPU at the selected resolution." };
    }
    const ratio = (gpu.bench_score - lower.score) / (upper.score - lower.score);
    const lowerCenter = medianCenter(lowerGroup);
    const upperCenter = medianCenter(upperGroup);
    const center = lowerCenter + ratio * (upperCenter - lowerCenter);
    const sourceSpread = Math.max(
      ...[...lowerGroup, ...upperGroup].map((row) => row.high - row.low),
      ...lowerGroup.map((row) => Math.abs((row.low + row.high) / 2 - lowerCenter) * 2),
      ...upperGroup.map((row) => Math.abs((row.low + row.high) / 2 - upperCenter) * 2),
    );
    const uncertainty = Math.max(sourceSpread, center * 0.22);
    low = roundDown(Math.max(10, center - uncertainty));
    high = roundUp(center + uncertainty);
    confidence = "Very low";
    used = [...lowerGroup, ...upperGroup];
  }

  const assumptions = [
    "Only fixed High settings are modeled. The game’s auto presets can change settings by GPU, so preset labels are not comparable between machines.",
    "Published benchmark anchors come from a Core i9-9900K and 16 GB RAM test system or NVIDIA’s built-in benchmark targets; your CPU, memory speed, cooling, drivers, and game area can change results.",
    "Your CPU and RAM are checked and shown but do not change the FPS center because the sources do not provide paired per-CPU scaling data.",
    "Newer or untested GPUs are only estimated when the local GPU score is bracketed by same-resolution RDR2 anchors; that interpolation is a rough transfer and widens the range.",
    "This is average FPS only. It does not predict 1% lows, API differences, upscaling, or frame generation.",
    ...(input.memory < 16 ? ["Less than the 16 GB RAM used in the TechSpot test rig adds uncertainty; this is a caution, not a measured FPS adjustment."] : []),
  ];

  return {
    status: "estimated",
    low,
    high,
    confidence,
    summary: confidence === "Low"
      ? "Range anchored by published Red Dead Redemption 2 results for this GPU."
      : "Wide range interpolated between nearby GPUs in published Red Dead Redemption 2 tests.",
    assumptions,
    evidence: used.map((row) => ({
      game: "Red Dead Redemption 2",
      gpu: row.gpu,
      fps: `${row.low}–${row.high}`,
      note: row.note,
      url: sourceUrls[row.source],
    })),
    hardware: { gpu: gpu.gpu, cpu: cpu.cpu, memory: input.memory, resolution: input.resolution, quality: input.quality },
  };
}

