"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { HardwareAutocomplete } from "@/components/HardwareAutocomplete";
import { FeedbackForm } from "@/components/FeedbackForm";
import { GameSwitcher } from "@/components/GameSwitcher";
import { getFrameGenerationOptions } from "@/lib/frame-generation";

type Setup = { gpu: string; cpu: string; memory: string; resolution: string; quality: string };
type EstimateResult = {
  status: "estimated";
  low: number;
  high: number;
  confidence: string;
  summary: string;
  assumptions: string[];
  benchmarkPreset: string;
  evidence: { game: string; fps: number; machines: number; url: string }[];
  hardware: { gpu: string; cpu: string; memory: number; resolution: string; quality: string };
} | { status: "unsupported"; message: string };
type EstimateResponse = { selected: EstimateResult; matrix: { resolution: string; quality: string; result: EstimateResult }[] };

const initialSetup: Setup = { gpu: "", cpu: "", memory: "16", resolution: "1440p", quality: "High" };
const resolutions = ["1080p", "1440p", "4K"];
const qualities = ["Low", "Medium", "High", "Ultra"];

export default function CyberpunkPage() {
  const [setup, setSetup] = useState(initialSetup);
  const [projection, setProjection] = useState<EstimateResponse | null>(null);
  const [estimateError, setEstimateError] = useState("");
  const [estimating, setEstimating] = useState(false);
  const [frameGeneration, setFrameGeneration] = useState("off");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const estimate = projection?.selected ?? null;
  const frameGenerationOptions = getFrameGenerationOptions(setup.gpu, "cyberpunk");
  const selectedFrameGeneration = frameGenerationOptions.find((option) => option.id === frameGeneration);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("theme");
    const initialTheme = savedTheme === "dark" || savedTheme === "light"
      ? savedTheme
      : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync saved theme after mount
    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("theme", nextTheme);
  }

  function update(field: keyof Setup, value: string) {
    setSetup((current) => ({ ...current, [field]: value }));
    if (field === "gpu") setFrameGeneration("off");
    setProjection(null);
    setEstimateError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEstimating(true);
    setProjection(null);
    setEstimateError("");
    try {
      const response = await fetch("/api/cyberpunk-estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...setup, memory: Number(setup.memory) }),
      });
      const payload = await response.json() as EstimateResponse | { error: string };
      if (!response.ok) throw new Error("error" in payload ? payload.error : "The estimate could not be created.");
      setProjection(payload as EstimateResponse);
    } catch (error) {
      setEstimateError(error instanceof Error ? error.message : "The estimate could not be created.");
    } finally {
      setEstimating(false);
    }
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Can My PC Run home"><span className="brand-mark" aria-hidden="true">C</span><span className="brand-name">CAN MY PC RUN <b>CYBERPUNK 2077?</b></span></Link>
        <div className="topbar-actions"><GameSwitcher current="cyberpunk" /><div className="topbar-status"><span className="status-dot" /> FPSHQ GAME DATA</div><button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={theme === "dark"}><span aria-hidden="true">{theme === "dark" ? "☼" : "◐"}</span>{theme === "dark" ? "LIGHT" : "DARK"}</button></div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy"><p className="eyebrow"><span>01</span> CYBERPUNK 2077</p><h1>Night City<br /><em>performance.</em></h1><p className="hero-lede">Estimate your Cyberpunk 2077 average FPS using published game benchmark summaries, your GPU, resolution, and quality target.</p><a className="text-link" href="#estimator">BUILD YOUR ESTIMATE <span aria-hidden="true">↓</span></a></div>
        <div className="hero-visual" aria-label="Cyberpunk 2077 performance estimate preview"><div className="visual-grid" /><div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" /><div className="visual-core"><span>2077</span><strong>—</strong><small>FPS RANGE</small></div><div className="visual-caption"><span className="status-dot" /> MATCHING CYBERPUNK GAME DATA</div><div className="visual-coordinate">1080P / 1440P / 4K</div></div>
      </section>

      <section className="disclosure rdr2-disclosure" role="note"><span className="disclosure-icon" aria-hidden="true">i</span><p><strong>Same-game projection, not a guarantee.</strong> FPSHQ provides Cyberpunk 2077 aggregate benchmark summaries across GPU groups. The estimator scales the relevant resolution and preset summary to your GPU score; it does not model ray tracing, upscaling, frame generation, or your exact CPU bottleneck.</p></section>

      <section className="workspace" id="estimator">
        <div className="form-panel"><div className="section-heading"><div><p className="eyebrow"><span>02</span> YOUR HARDWARE</p><h2>Build your setup</h2></div><span className="required-note">* REQUIRED</span></div>
          <form onSubmit={handleSubmit}><div className="field-grid">
            <label className="field field-wide"><span>Graphics card <b>*</b></span><HardwareAutocomplete id="cyberpunk-gpu" value={setup.gpu} kind="gpu" game="cyberpunk" onChange={(value) => update("gpu", value)} placeholder="Search the GPU catalog" /></label>
            <label className="field field-wide"><span>Processor <b>*</b></span><HardwareAutocomplete id="cyberpunk-cpu" value={setup.cpu} kind="cpu" game="cyberpunk" onChange={(value) => update("cpu", value)} placeholder="Search the CPU catalog" /></label>
            <label className="field"><span>System memory <b>*</b></span><span className="input-suffix"><input type="number" min="4" max="256" step="4" value={setup.memory} onChange={(event) => update("memory", event.target.value)} required /><i>GB</i></span></label>
            <label className="field"><span>Resolution <b>*</b></span><select value={setup.resolution} onChange={(event) => update("resolution", event.target.value)}>{resolutions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="field field-wide"><span>Graphics quality <b>*</b></span><select value={setup.quality} onChange={(event) => update("quality", event.target.value)}>{qualities.map((item) => <option key={item}>{item}</option>)}</select><small>Estimate uses the nearest available FPSHQ preset without a guessed quality multiplier.</small></label>
            <label className="field field-wide"><span>Frame generation scenario</span><select value={frameGeneration} onChange={(event) => setFrameGeneration(event.target.value)}><option value="off">Off — show base projection</option>{frameGenerationOptions.map((option) => <option value={option.id} key={option.id}>{option.label}</option>)}</select><small>Cyberpunk integrates DLSS, FSR, and XeSS frame generation. Hardware checks follow <a href="https://www.nvidia.com/en-us/geforce/technologies/dlss/" target="_blank" rel="noreferrer">NVIDIA</a>, <a href="https://www.amd.com/en/products/graphics/technologies/fidelityfx/super-resolution.html" target="_blank" rel="noreferrer">AMD</a>, and <a href="https://www.intel.com/content/www/us/en/developer/topic-technology/gamedev/xess.html" target="_blank" rel="noreferrer">Intel</a> support guidance.</small></label>
          </div><button className="submit-button" type="submit" disabled={estimating}>{estimating ? "CALCULATING…" : "GENERATE CYBERPUNK FPS PROJECTIONS"} <span aria-hidden="true">↗</span></button></form>
        </div>

        <aside className="result-panel" aria-live="polite"><div className="result-topline"><span className="eyebrow">YOUR CYBERPUNK PROJECTION</span><span className="result-index">01 / 2077</span></div><div className="result-main"><span className="result-label">ESTIMATED AVERAGE FRAME RATE</span><div className="result-number">{estimate?.status === "estimated" ? <>{estimate.low}–{estimate.high} <span>FPS</span></> : <>— <span>FPS</span></>}</div><p className="result-status"><span className="status-dot" /> {estimating ? "BUILDING PROJECTION" : estimate?.status === "estimated" ? `${estimate.confidence.toUpperCase()} CONFIDENCE · PROJECTION` : estimate?.status === "unsupported" ? "NO DEFENSIBLE RANGE" : estimateError ? "ESTIMATE ERROR" : "AWAITING HARDWARE INPUT"}</p></div><div className="result-divider" /><p className="result-copy">{estimate?.status === "estimated" ? estimate.summary : estimate?.status === "unsupported" ? estimate.message : estimateError || "Enter your hardware to see whether Cyberpunk 2077 benchmark data supports a range."}</p>{estimate?.status === "estimated" && selectedFrameGeneration && <div className="frame-generation-result" role="note"><span>FRAME-GEN OUTPUT CEILING</span><strong>Up to {Math.ceil(estimate.high * selectedFrameGeneration.maxMultiplier)} FPS</strong><p>Base FPSHQ projection high end × {selectedFrameGeneration.maxMultiplier}. This ceiling is a scenario, not a measured result; actual output varies with render FPS, game settings, hardware, and generated-frame overhead.</p></div>}<div className="result-meta"><span>CONFIDENCE</span><b>{estimate?.status === "estimated" ? estimate.confidence.toUpperCase() : "NOT RATED"}</b></div><div className="result-meta"><span>DATA BASIS</span><b>{estimate?.status === "estimated" ? `${estimate.evidence[0]?.machines ?? 0} GPU SUMMARIES` : "FPSHQ GAME DATA"}</b></div>
          {estimate?.status === "estimated" && <><div className="submitted-setup"><span>YOUR CONFIG</span><b>{estimate.hardware.gpu} · {estimate.hardware.cpu} · {estimate.hardware.memory} GB · {estimate.hardware.resolution} · {estimate.hardware.quality}</b></div><div className="estimate-details"><p className="proxy-tier">FPSHQ preset used: <b>{estimate.benchmarkPreset}</b> · {estimate.hardware.resolution}</p><h3>Cyberpunk 2077 benchmark evidence</h3><ul>{estimate.evidence.map((item, index) => <li key={`${item.game}-${index}`}><a href={item.url} target="_blank" rel="noreferrer">{item.game}</a><span>{item.fps} FPS source median · {item.machines} GPUs</span></li>)}</ul><h3>Assumptions</h3><ul className="assumption-list">{estimate.assumptions.map((item) => <li key={item}>{item}</li>)}</ul></div></>}
        </aside>
      </section>

      {projection && <section className="settings-projections" aria-labelledby="cyberpunk-projections-title"><div className="settings-projections-heading"><div><p className="eyebrow"><span>03</span> PERFORMANCE BY SETTINGS</p><h2 id="cyberpunk-projections-title">Your Cyberpunk FPS ranges</h2></div><p>Each range uses the nearest available Cyberpunk 2077 summary for that resolution. Missing source combinations stay blank.</p></div><div className="projection-table-wrap"><table className="projection-table"><thead><tr><th scope="col">Resolution</th>{qualities.map((quality) => <th scope="col" key={quality}>{quality}</th>)}</tr></thead><tbody>{resolutions.map((resolution) => <tr key={resolution}><th scope="row">{resolution}</th>{qualities.map((quality) => {const cell = projection.matrix.find((item) => item.resolution === resolution && item.quality === quality);const selected = setup.resolution === resolution && setup.quality === quality;return <td className={selected ? "is-selected" : ""} key={quality}>{cell?.result.status === "estimated" ? <><b className="matrix-range">{cell.result.low}–{cell.result.high}</b><span className="matrix-unit">FPS</span><small>FPSHQ game summary</small></> : <span className="matrix-unavailable" title={cell?.result.status === "unsupported" ? cell.result.message : "No estimate available."}>No range</span>}</td>;})}</tr>)}</tbody></table></div></section>}

      <section className="method-section" id="method"><div className="method-intro"><p className="eyebrow"><span>04</span> HOW THIS CYBERPUNK ESTIMATE WORKS</p><h2>Game data first.<br /><em>Range second.</em></h2><p>The estimate uses measured Cyberpunk 2077 aggregates at matching resolutions and nearby quality presets.</p></div><div className="method-steps"><article className="method-step"><span>01</span><div><h3>Match resolution and quality</h3><p>Find the closest available FPSHQ Cyberpunk 2077 aggregate for the selected setting.</p></div><b>↗</b></article><article className="method-step"><span>02</span><div><h3>Scale to your GPU</h3><p>Transfer the source GPU-class median using the catalog GPU ranking score and show a broad range.</p></div><b>↗</b></article><article className="method-step"><span>03</span><div><h3>Show the source</h3><p>See the source median, sample size, preset used, and assumptions behind the projection.</p></div><b>↗</b></article></div></section>

      <section className="feedback-section" id="feedback"><div className="feedback-intro"><p className="eyebrow"><span>05</span> YOUR FEEDBACK</p><h2>Help us make<br /><em>this better.</em></h2><p>Tell us what’s confusing, what’s missing, or what you’d like to see next. Your note goes straight to the project owner.</p></div><FeedbackForm /></section>

      <footer className="footer"><Link className="brand footer-brand" href="/"><span className="brand-mark" aria-hidden="true">C</span><span className="brand-name">CAN MY PC RUN <b>CYBERPUNK?</b></span></Link><p>Independent fan-made performance projection. Not affiliated with CD PROJEKT RED.<br />Cyberpunk benchmark summaries from <a href="https://fpshq.com/en/data/game-fps-medians/" target="_blank" rel="noreferrer">FPSHQ</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Open GPU run records: <a href="https://opengpubenchmarks.com/" target="_blank" rel="noreferrer">Open GPU Benchmarks</a>.</p><a href="#top" className="back-top">BACK TO TOP ↑</a></footer>
    </main>
  );
}
