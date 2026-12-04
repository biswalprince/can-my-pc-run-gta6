import catalog from "@/data/hardware-catalog.json";
import cpuRanking from "@/data/fpshq-cpu-ranking.json";
import gpuRanking from "@/data/fpshq-gpu-ranking.json";
import rdr2Benchmarks from "@/data/rdr2-benchmarks.json";

type CatalogRecord = {
  name: string;
  slug: string;
  sourceUrl: string;
};
type SearchRecord = Pick<CatalogRecord, "name" | "slug">;

type Catalog = {
  cpus: CatalogRecord[];
  gpus: CatalogRecord[];
};

type CpuRanking = { cpu: string; cpu_slug: string; segment: string };
type GpuRanking = { gpu: string; gpu_slug: string; segment: string };

const hardwareCatalog = catalog as Catalog;

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/^(AMD|Intel|NVIDIA|ATI|Qualcomm|VIA|Apple)\s+/i, "")
    .replace(/[^a-z0-9]+/g, "");
}

const rankedCpuRows = (cpuRanking as { rows: CpuRanking[] }).rows
  .filter((row) => !row.segment.toLowerCase().includes("integrated"));
const rankedGpuRows = (gpuRanking as { rows: GpuRanking[] }).rows
  .filter((row) => !row.segment.toLowerCase().includes("integrated"));
const rankedCpus = new Set(rankedCpuRows.map((row) => normalize(row.cpu)));
const rankedGpus = new Set(rankedGpuRows.map((row) => normalize(row.gpu)));
const rdr2BenchmarkGpus = new Set(
  (rdr2Benchmarks as { rows: { gpu: string }[] }).rows.map((row) => normalize(row.gpu)),
);

function searchTerms(record: SearchRecord) {
  const withoutVendor = record.name.replace(
    /^(AMD|Intel|NVIDIA|ATI|Qualcomm|VIA|Apple)\s+/i,
    "",
  );

  return [record.name, withoutVendor, record.slug.replace(/-/g, " ")].map(normalize);
}

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const game = searchParams.get("game") ?? "gta6";
  const queryText = (searchParams.get("q") ?? "").trim().slice(0, 80);
  const query = normalize(queryText);

  if (type !== "cpu" && type !== "gpu") {
    return Response.json({ error: "Type must be cpu or gpu." }, { status: 400 });
  }
  if (game !== "gta6" && game !== "rdr2" && game !== "cyberpunk" && game !== "gtav-legacy") {
    return Response.json({ error: "Game must be gta6, rdr2, cyberpunk, or gtav-legacy." }, { status: 400 });
  }

  if (query.length < 2) {
    return Response.json({ results: [] });
  }

  const gameDataAvailable = type === "cpu" ? rankedCpus : rankedGpus;
  const rankedModels = type === "cpu" ? rankedCpus : rankedGpus;
  const availabilityLabel = type === "gpu"
    ? (name: string) => game === "rdr2"
      ? rdr2BenchmarkGpus.has(normalize(name)) ? "RDR2 benchmark anchor" : rankedGpus.has(normalize(name)) ? "GPU score only" : "No ranking score"
      : game === "cyberpunk"
        ? rankedGpus.has(normalize(name)) ? "GPU ranking score" : "No ranking score"
        : game === "gtav-legacy"
          ? rankedGpus.has(normalize(name)) ? "GTA V score transfer" : "No ranking score"
          : rankedGpus.has(normalize(name)) ? "GTA 6 proxy score" : "No ranking score"
    : (name: string) => rankedCpus.has(normalize(name)) ? "CPU ranking score" : "No ranking score";
  const catalogRecords = type === "cpu" ? hardwareCatalog.cpus : hardwareCatalog.gpus;
  const rankingRecords: SearchRecord[] = type === "cpu"
    ? rankedCpuRows.map((row) => ({ name: row.cpu, slug: row.cpu_slug }))
    : rankedGpuRows.map((row) => ({ name: row.gpu, slug: row.gpu_slug }));
  const uniqueRecords = new Map<string, SearchRecord>();
  for (const record of [...rankingRecords, ...catalogRecords]) {
    const key = normalize(record.name);
    if (!uniqueRecords.has(key)) uniqueRecords.set(key, record);
  }
  const records = [...uniqueRecords.values()];
  const matches = records
    .map((record) => {
      const terms = searchTerms(record);
      const rank = terms.some((term) => term.startsWith(query))
        ? 0
        : terms.some((term) => term.includes(query))
          ? 1
          : -1;
      return { record, rank };
    })
    .filter((entry) => entry.rank >= 0)
    .sort(
      (left, right) =>
        left.rank - right.rank ||
        Number(rankedModels.has(normalize(right.record.name))) -
          Number(rankedModels.has(normalize(left.record.name))) ||
        left.record.name.localeCompare(right.record.name),
    )
    .slice(0, 10)
    .map(({ record }) => ({
      name: record.name,
      slug: record.slug,
      projectionAvailable: gameDataAvailable.has(normalize(record.name)),
      availabilityLabel: availabilityLabel(record.name),
    }));

  return Response.json(
    { results: matches },
    { headers: { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } },
  );
}
