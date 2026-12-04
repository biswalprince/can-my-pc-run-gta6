"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { HardwareAutocomplete } from "@/components/HardwareAutocomplete";
import { FeedbackForm } from "@/components/FeedbackForm";

type Setup = { gpu: string; cpu: string; memory: string; resolution: string; quality: string };
type EstimateResult = {
  status: "estimated";
  low: number;
  high: number;
  confidence: string;
  summary: string;
  assumptions: string[];
  evidence: { game: string; gpu: string; fps: string; note: string; url: string }[];
  hardware: { gpu: string; cpu: string; memory: number; resolution: string; quality: string };
} | { status: "unsupported"; message: string };
type EstimateResponse = { selected: EstimateResult; matrix: { resolution: string; quality: string; result: EstimateResult }[] };

const initialSetup: Setup = { gpu: "", cpu: "", memory: "16", resolution: "1440p", quality: "High" };
const resolutions = ["1080p", "1440p", "4K"];
const qualities = ["Low", "Medium", "High", "Ultra"];

export default function Rdr2Page() {
  const [setup, setSetup] = useState(initialSetup);
  const [projection, setProjection] = useState<EstimateResponse | null>(null);
  const [estimateError, setEstimateError] = useState("");
  const [estimating, setEstimating] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const estimate = projection?.selected ?? null;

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
    setProjection(null);
    setEstimateError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEstimating(true);
    setProjection(null);
    setEstimateError("");
    try {
      const response = await fetch("/api/rdr2-estimate", {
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
        <Link className="brand" href="/" aria-label="Can My PC Run home"><span className="brand-mark" aria-hidden="true">C</span><span className="brand-name">CAN MY PC RUN <b>RDR2?</b></span></Link>
        <div className="topbar-actions"><nav className="game-nav" aria-label="Game estimators"><Link href="/">GTA 6</Link><Link className="is-current" href="/rdr2" aria-current="page">RDR2</Link><Link href="/cyberpunk">Cyberpunk</Link></nav><div className="topbar-status"><span className="status-dot" /> RDR2 BENCHMARK MODEL</div><button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={theme === "dark"}><span aria-hidden="true">{theme === "dark" ? "☼" : "◐"}</span>{theme === "dark" ? "LIGHT" : "DARK"}</button></div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy"><p className="eyebrow"><span>01</span> RED DEAD REDEMPTION 2</p><h1>Ride with<br /><em>your rig.</em></h1><p className="hero-lede">Estimate your RDR2 average FPS from published game-specific GPU tests, your resolution, and a fixed High settings target.</p><a className="text-link" href="#estimator">BUILD YOUR ESTIMATE <span aria-hidden="true">↓</span></a></div>
        <div className="hero-visual" aria-label="Red Dead Redemption 2 performance estimate preview"><div className="visual-grid" /><div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" /><div className="visual-core"><span>RDR2</span><strong>—</strong><small>FPS RANGE</small></div><div className="visual-caption"><span className="status-dot" /> MATCHING PUBLISHED GAME TESTS</div><div className="visual-coordinate">1080P / 1440P / 4K</div></div>
      </section>

      <section className="disclosure rdr2-disclosure" role="note"><span className="disclosure-icon" aria-hidden="true">i</span><p><strong>Game-specific projection, not a guarantee.</strong> Fixed High-settings results are available for a limited set of GPU tiers. We interpolate only between nearby tested GPU scores and withhold ranges outside the evidence. Low, Medium, and Ultra settings are not yet supported.</p></section>

      <section className="workspace" id="estimator">
        <div className="form-panel"><div className="section-heading"><div><p className="eyebrow"><span>02</span> YOUR HARDWARE</p><h2>Build your setup</h2></div><span className="required-note">* REQUIRED</span></div>
          <form onSubmit={handleSubmit}><div className="field-grid">
            <label className="field field-wide"><span>Graphics card <b>*</b></span><HardwareAutocomplete id="rdr2-gpu" value={setup.gpu} kind="gpu" game="rdr2" onChange={(value) => update("gpu", value)} placeholder="Search the GPU catalog" /></label>
            <label className="field field-wide"><span>Processor <b>*</b></span><HardwareAutocomplete id="rdr2-cpu" value={setup.cpu} kind="cpu" game="rdr2" onChange={(value) => update("cpu", value)} placeholder="Search the CPU catalog" /></label>
            <label className="field"><span>System memory <b>*</b></span><span className="input-suffix"><input type="number" min="4" max="256" step="4" value={setup.memory} onChange={(event) => update("memory", event.target.value)} required /><i>GB</i></span></label>
            <label className="field"><span>Resolution <b>*</b></span><select value={setup.resolution} onChange={(event) => update("resolution", event.target.value)}>{resolutions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="field field-wide"><span>Graphics quality <b>*</b></span><select value={setup.quality} onChange={(event) => update("quality", event.target.value)}>{qualities.map((item) => <option key={item}>{item}</option>)}</select><small>Only fixed High results are currently modeled. Other settings are withheld.</small></label>
          </div><button className="submit-button" type="submit" disabled={estimating}>{estimating ? "CALCULATING…" : "GENERATE RDR2 FPS PROJECTIONS"} <span aria-hidden="true">↗</span></button></form>
        </div>

        <aside className="result-panel" aria-live="polite"><div className="result-topline"><span className="eyebrow">YOUR RDR2 PROJECTION</span><span className="result-index">01 / RDR2</span></div><div className="result-main"><span className="result-label">ESTIMATED AVERAGE FRAME RATE</span><div className="result-number">{estimate?.status === "estimated" ? <>{estimate.low}–{estimate.high} <span>FPS</span></> : <>— <span>FPS</span></>}</div><p className="result-status"><span className="status-dot" /> {estimating ? "BUILDING PROJECTION" : estimate?.status === "estimated" ? `${estimate.confidence.toUpperCase()} CONFIDENCE · PROJECTION` : estimate?.status === "unsupported" ? "NO DEFENSIBLE RANGE" : estimateError ? "ESTIMATE ERROR" : "AWAITING HARDWARE INPUT"}</p></div><div className="result-divider" /><p className="result-copy">{estimate?.status === "estimated" ? estimate.summary : estimate?.status === "unsupported" ? estimate.message : estimateError || "Enter your hardware to see whether same-game benchmark data supports a range."}</p><div className="result-meta"><span>CONFIDENCE</span><b>{estimate?.status === "estimated" ? estimate.confidence.toUpperCase() : "NOT RATED"}</b></div><div className="result-meta"><span>DATA BASIS</span><b>{estimate?.status === "estimated" ? `${estimate.evidence.length} RDR2 ANCHORS` : "RDR2 TEST DATA"}</b></div>
          {estimate?.status === "estimated" && <><div className="submitted-setup"><span>YOUR CONFIG</span><b>{estimate.hardware.gpu} · {estimate.hardware.cpu} · {estimate.hardware.memory} GB · {estimate.hardware.resolution} · {estimate.hardware.quality}</b></div><div className="estimate-details"><h3>RDR2 benchmark evidence</h3><ul>{estimate.evidence.map((item, index) => <li className="rdr2-evidence" key={`${item.gpu}-${index}`}><span><a href={item.url} target="_blank" rel="noreferrer">{item.game}: {item.gpu}</a><small>{item.note}</small></span><b>{item.fps} FPS</b></li>)}</ul><h3>Assumptions</h3><ul className="assumption-list">{estimate.assumptions.map((item) => <li key={item}>{item}</li>)}</ul></div></>}
        </aside>
      </section>

      {projection && <section className="settings-projections" aria-labelledby="rdr2-projections-title"><div className="settings-projections-heading"><div><p className="eyebrow"><span>03</span> PERFORMANCE BY SETTINGS</p><h2 id="rdr2-projections-title">Your RDR2 FPS ranges</h2></div><p>High rows appear only when same-resolution published anchors bracket your GPU. Other settings stay blank until direct game data supports them.</p></div><div className="projection-table-wrap"><table className="projection-table"><thead><tr><th scope="col">Resolution</th>{qualities.map((quality) => <th scope="col" key={quality}>{quality}</th>)}</tr></thead><tbody>{resolutions.map((resolution) => <tr key={resolution}><th scope="row">{resolution}</th>{qualities.map((quality) => {const cell = projection.matrix.find((item) => item.resolution === resolution && item.quality === quality);const selected = setup.resolution === resolution && setup.quality === quality;return <td className={selected ? "is-selected" : ""} key={quality}>{cell?.result.status === "estimated" ? <><b className="matrix-range">{cell.result.low}–{cell.result.high}</b><span className="matrix-unit">FPS</span><small>RDR2 High evidence</small></> : <span className="matrix-unavailable" title={cell?.result.status === "unsupported" ? cell.result.message : "No estimate available."}>No range</span>}</td>;})}</tr>)}</tbody></table></div></section>}

      <section className="method-section" id="method"><div className="method-intro"><p className="eyebrow"><span>04</span> HOW THIS RDR2 MODEL WORKS</p><h2>Game data first.<br /><em>Range second.</em></h2><p>RDR2 has many settings and its presets change by GPU, so fixed settings and clear test conditions matter.</p></div><div className="method-steps"><article className="method-step"><span>01</span><div><h3>Use RDR2 test results</h3><p>Published game tests at High settings are paired with resolution and GPU anchors.</p></div><b>↗</b></article><article className="method-step"><span>02</span><div><h3>Interpolate cautiously</h3><p>For an untested GPU, estimate only between bracketing GPU score anchors at that resolution and widen the range.</p></div><b>↗</b></article><article className="method-step"><span>03</span><div><h3>Withhold unsupported tiers</h3><p>Low, Medium, Ultra, and out-of-range GPUs stay blank until we have comparable evidence.</p></div><b>↗</b></article></div></section>

      <section className="feedback-section" id="feedback"><div className="feedback-intro"><p className="eyebrow"><span>05</span> YOUR FEEDBACK</p><h2>Help us make<br /><em>this better.</em></h2><p>Tell us what’s confusing, what’s missing, or what you’d like to see next. Your note goes straight to the project owner.</p></div><FeedbackForm /></section>

      <footer className="footer"><Link className="brand footer-brand" href="/"><span className="brand-mark" aria-hidden="true">C</span><span className="brand-name">CAN MY PC RUN <b>RDR2?</b></span></Link><p>Independent fan-made performance projection. Not affiliated with Rockstar Games.<br />RDR2 data: <a href="https://www.techspot.com/review/1939-red-dead-redemption-2-benchmarks/" target="_blank" rel="noreferrer">TechSpot</a> and <a href="https://www.nvidia.com/en-us/geforce/news/red-dead-redemption-2-pc-nvidia-recommended-gpus/" target="_blank" rel="noreferrer">NVIDIA</a>. Hardware names and ranking scores from <a href="https://fpshq.com/en/data/gpu-rating/" target="_blank" rel="noreferrer">FPSHQ</a> · CC BY 4.0.</p><a href="#top" className="back-top">BACK TO TOP ↑</a></footer>
    </main>
  );
}
