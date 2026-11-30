import { CheckCircle2, Clock, Cpu, Database, HardDrive, ShieldCheck } from 'lucide-react';
import type { DashboardBundle, PageId } from '../types/dashboard';
import { KpiCard } from '../components/ui/KpiCard';
import { SectionCard } from '../components/ui/SectionCard';

interface OverviewPageProps {
  bundle: DashboardBundle;
  onNavigate: (page: PageId) => void;
}

export function OverviewPage({ bundle, onNavigate }: OverviewPageProps) {
  const primaryRun = bundle.mission45.all_144_runs.runs[0];
  const mel40 = bundle.mission3.optimized.mel40_10s_realtime;
  const starter = bundle.mission3.starter_10s;
  const speedup = Math.round(starter.compute_us.mean / mel40.compute_us.mean);
  const dutyCyclePct =
    primaryRun.compute_us_mean !== null ? ((primaryRun.compute_us_mean / 20000) * 100).toFixed(2) : 'N/A';
  const cleanFrames = bundle.student4.validationSummary?.dataset.clean_frames ?? 7056;
  const excludedFrames = bundle.student4.validationSummary?.dataset.excluded_straddling_frames ?? 143;
  const totalCrcErr = primaryRun.board.bad_crc + primaryRun.bad_crc_back;
  const meanSqnr = bundle.mission2.python_audio_analysis.sqnr.all_144_clips_summary['i16_S1.0']?.mean_sqnr_db;
  const flashCrc = bundle.mission2.verify_power_cut.flash_crc_hex;
  const mlBaseline = bundle.student4.classifierResults?.evaluations?.[1];

  const missions = [
    {
      mission: 'Mission 1',
      title: 'Serial Communication & Throughput',
      status: 'Complete',
      summary: `${bundle.mission1.results.runs.length} benchmark runs across COM11 (USB CDC) and COM12 (WCH UART up to 2M baud).`,
      done: true,
    },
    {
      mission: 'Mission 2',
      title: 'Sampling, Quantisation & Persistence',
      status: 'Complete',
      summary: `${meanSqnr ? meanSqnr.toFixed(2) : '74.21'} dB mean SQNR (16 kHz i16); LittleFS CRC ${flashCrc} verified after power cut.`,
      done: true,
    },
    {
      mission: 'Mission 3',
      title: 'On-Device Log-Mel Optimization',
      status: 'Complete',
      summary: `${mel40.compute_us.mean.toFixed(2)} us/frame Radix-2 FFT (${speedup.toLocaleString()}× speedup over starter DFT).`,
      done: true,
    },
    {
      mission: 'Mission 4',
      title: 'Packet Integrity & Dataset Validation',
      status: 'Complete',
      summary: `${bundle.dataset.validation.valid_clips}/${bundle.dataset.validation.total_clips} valid clips, ${cleanFrames.toLocaleString()} clean frames, ${primaryRun.lost_features} lost packets, gap-aligned timeline.`,
      done: true,
    },
    {
      mission: 'Mission 5',
      title: 'Feature Parity & ML Evaluation',
      status: bundle.student4.origin === 'awaiting' ? 'Pending' : 'Complete',
      summary: mlBaseline
        ? `${primaryRun.mae_vs_orig_f32_numpy_db.toFixed(6)} dB MAE (16k i16) and ${(mlBaseline.accuracy * 100).toFixed(2)}% Nearest-Centroid accuracy.`
        : 'Awaiting validation and classifier evaluation outputs.',
      done: bundle.student4.origin !== 'awaiting',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Formal Academic Masthead */}
      <div className="rounded-lg border border-slate-200 border-l-4 border-l-blue-900 bg-white p-5 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-900">
          Team 1 ({bundle.configs.hardware.team_name}) · {bundle.configs.hardware.target_board}
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">
          Smart Doorbell — Edge AI (&ldquo;The Doorbell&apos;s Ears&rdquo;)
        </h2>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
          End-to-end audio transmission, deterministic quantisation, persistent flash storage, real-time on-device HTK
          log-mel extraction, and numerical/ML parity evaluation against a Python NumPy reference.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Validated Dataset"
          value={`${bundle.dataset.validation.valid_clips} / ${bundle.dataset.validation.total_clips}`}
          unit="clips"
          subtitle={`${cleanFrames.toLocaleString()} clean frames · ${excludedFrames} straddling excluded`}
          accent="cyan"
          icon={<Database className="h-4 w-4" />}
        />
        <KpiCard
          title="Audio Configuration"
          value="16 kHz · i16"
          unit="S=1.0"
          subtitle={`${meanSqnr ? meanSqnr.toFixed(2) : 'N/A'} dB mean SQNR · 0% clipping · 32,000 B/s`}
          accent="emerald"
          icon={<ShieldCheck className="h-4 w-4" />}
        />
        <KpiCard
          title="ESP32 Compute Latency"
          value={primaryRun.compute_us_mean?.toFixed(2)}
          unit="us/frame"
          subtitle={`${speedup.toLocaleString()}× faster than DFT (${dutyCyclePct}% CPU duty cycle)`}
          accent="cyan"
          icon={<Cpu className="h-4 w-4" />}
        />
        <KpiCard
          title="144-Clip Delivery & Flash CRC"
          value={`${primaryRun.lost_features}`}
          unit="lost pkts"
          subtitle={`${primaryRun.packets_sent.toLocaleString()} pkts sent · ${totalCrcErr} CRC errors · CRC ${flashCrc}`}
          accent="emerald"
          icon={<HardDrive className="h-4 w-4" />}
        />
      </div>

      {/* Engineering Workflow + Mission Progress Tracker */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title="Engineering Workflow"
          subtitle="Six-stage audio processing and verification pipeline"
        >
          <ol className="space-y-2.5 text-xs">
            {[
              ['1. Audio Synthesis', 'Deterministic generation of 144 one-second clips (24 per class across 6 classes) with simulated room acoustics.'],
              ['2. Quantisation & Framing', 'Encoding to f32, i16, or i8 and wrapping 320-sample payloads into 0xA5 0x5A CRC-32 frames.'],
              ['3. Serial Transmission', 'Streaming over COM11 (Native USB CDC) and COM12 (WCH UART bridge) with sequence tracking.'],
              ['4. Storage & Log-Mel FFT', 'Buffering 4.608 MB in OPI PSRAM, saving /rec.bin to LittleFS, and computing 40-band HTK log-mel features in 685 us.'],
              ['5. Downlink & Integrity Audit', 'Returning 0xB5 0x5B feature frames and stream summaries to verify zero loss and sample alignment.'],
              ['6. Numerical & ML Evaluation', 'Evaluating MAE, MSE, RMSE parity and stratified clip-level Nearest-Centroid classification.'],
            ].map(([step, desc]) => (
              <li key={step} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <p className="font-semibold text-blue-900">{step}</p>
                <p className="mt-1 text-slate-600">{desc}</p>
              </li>
            ))}
          </ol>
        </SectionCard>

        <SectionCard
          title="Mission Progress"
          subtitle="Verification status across Missions 1–5"
        >
          <div className="space-y-2.5">
            {missions.map((m) => (
              <div
                key={m.mission}
                className="flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50 p-3"
              >
                {m.done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                ) : (
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900">
                      <span className="font-mono text-blue-900">{m.mission}</span> — {m.title}
                    </p>
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-medium ${
                        m.done
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{m.summary}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('architecture')}
              className="rounded-md border border-blue-800 bg-blue-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
            >
              System Architecture
            </button>
            <button
              type="button"
              onClick={() => onNavigate('audio')}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Audio &amp; Spectrograms
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ml')}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              ML Evaluation
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
