export type FrameGenerationGame = "cyberpunk" | "gta6-conditional";

export type FrameGenerationOption = {
  id: string;
  label: string;
  maxMultiplier: number;
  conditional: boolean;
};

function gpuFamilies(gpuName: string) {
  const name = gpuName.toLowerCase();
  const nvidiaMatch = name.match(/geforce\s+(?:rtx|gtx)\s*(\d{4})/i);
  const amdMatch = name.match(/radeon\s+rx\s*(\d{4,5})/i);
  const nvidiaModel = nvidiaMatch ? Number(nvidiaMatch[1]) : 0;
  const amdModel = amdMatch ? Number(amdMatch[1]) : 0;
  const intelArc = /intel\s+arc\s+[ab]\s*\d{3,4}/i.test(name);
  return {
    nvidiaModel,
    nvidiaSeries: Math.floor(nvidiaModel / 1000) * 10,
    amdModel,
    intelArc,
  };
}

export function getFrameGenerationOptions(
  gpuName: string,
  game: FrameGenerationGame,
): FrameGenerationOption[] {
  if (!gpuName.trim()) return [];

  const { nvidiaModel, nvidiaSeries, amdModel, intelArc } = gpuFamilies(gpuName);
  const conditional = game === "gta6-conditional";
  const label = (supportedLabel: string) => conditional
    ? `If GTA 6 PC supports it: ${supportedLabel}`
    : supportedLabel;
  const options: FrameGenerationOption[] = [];

  if (nvidiaSeries === 40 || nvidiaSeries === 50) {
    options.push({
      id: "dlss-frame-generation",
      label: label("NVIDIA DLSS Frame Generation (up to 2×)"),
      maxMultiplier: 2,
      conditional,
    });
  }
  if (nvidiaSeries === 50) {
    options.push({
      id: "dlss-multi-frame-generation",
      label: label("NVIDIA DLSS Multi Frame Generation (up to 6×)"),
      maxMultiplier: 6,
      conditional,
    });
  }

  // AMD lists Radeon RX 5000+ and recommends GeForce RTX 20+ for FSR 3 FG.
  if (amdModel >= 5000 || nvidiaModel >= 2000) {
    options.push({
      id: "fsr3-frame-generation",
      label: label("AMD FSR 3 Frame Generation (up to 2×)"),
      maxMultiplier: 2,
      conditional,
    });
  }
  if (intelArc || amdModel >= 6000 || nvidiaModel >= 3000) {
    options.push({
      id: "xess-frame-generation",
      label: label("Intel XeSS Frame Generation (up to 2×)"),
      maxMultiplier: 2,
      conditional,
    });
  }

  return options;
}
