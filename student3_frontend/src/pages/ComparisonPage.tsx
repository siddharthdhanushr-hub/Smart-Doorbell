import { useState } from 'react';
import { MOCK_STUDENT4_FEATURE_COMPARISON } from '../data/mock/mockGenerators';
import type { DashboardBundle, Student4FeatureComparison } from '../types/dashboard';
import { BarChart } from '../components/charts/BarChart';
import { LineChart } from '../components/charts/LineChart';
import { EmptyAwaitingCard } from '../components/ui/EmptyAwaitingCard';
import { SectionCard } from '../components/ui/SectionCard';

export function ComparisonPage({ bundle }: { bundle: DashboardBundle }) {
  const [previewMock, setPreviewMock] = useState(false);

  const runs = bundle.mission45.all_144_runs.runs;
  const s4Real: Student4FeatureComparison | null = bundle.student4.featureComparison;
  const s4Data: Student4FeatureComparison | null = s4Real ?? (previewMock ? MOCK_STUDENT4_FEATURE_COMPARISON : null);
  const s4Origin = s4Real ? 'recorded' : previewMock ? 'mock' : 'awaiting';

  const settingKeys = s4Data ? Object.keys(s4Data) : [];
  const firstSetting = settingKeys[0];
  const classLabels = firstSetting && s4Data ? Object.keys(s4Data[firstSetting].per_class_mae_db) : [];

  return (
    <div className="space-y-6">
      <SectionCard
        title="ESP32-S3 vs Laptop Python Reference — 144-Clip Parity"
        subtitle="Comparing board output against quantised NumPy (FFT precision error) and original float32 NumPy (total codec + math error)"
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2 pr-3">Setting Tag</th>
                  <th className="py-2 pr-3 font-mono">MAE vs Quant NumPy</th>
                  <th className="py-2 pr-3 font-mono">MAE vs Orig f32</th>
                  <th className="py-2 pr-3 font-mono">Max Diff (f32)</th>
                  <th className="py-2 font-mono">MAE / RMSE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {runs.map((r) => {
                  const s4Row = s4Data?.[r.tag];
                  return (
                    <tr key={r.tag}>
                      <td className="py-2.5 pr-3 font-sans font-medium text-slate-900">{r.tag}</td>
                      <td className="py-2.5 pr-3 text-emerald-800">{r.mae_vs_quantised_numpy_db.toFixed(6)} dB</td>
                      <td className="py-2.5 pr-3 text-blue-900">
                        {r.mae_vs_orig_f32_numpy_db.toFixed(6)} dB
                        {r.tag === '8k_i16_S1.0_noaa' && (
                          <span className="ml-1 font-sans text-[10px] text-slate-500">(vs 8k No-AA)</span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 text-amber-800">{r.max_diff_vs_orig_f32_numpy_db.toFixed(4)} dB</td>
                      <td className="py-2.5 text-slate-700">
                        {s4Row
                          ? `${s4Row.mae_db.toFixed(4)} / ${s4Row.rmse_db.toFixed(4)} dB`
                          : <span className="text-slate-400">N/A</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <BarChart
            categories={runs.map((r) => r.tag)}
            series={[
              {
                name: 'MAE vs Orig float32 (dB)',
                color: '#1d4ed8',
                values: runs.map((r) => r.mae_vs_orig_f32_numpy_db),
              },
              {
                name: 'MAE vs Quantised NumPy (dB)',
                color: '#0f766e',
                values: runs.map((r) => r.mae_vs_quantised_numpy_db),
              },
            ]}
            yLabel="Mean Absolute Error"
            yUnit="dB"
            valueFormatter={(v) => v.toFixed(4)}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Detailed Feature Parity Analysis (MSE, RMSE, Per-Band & Per-Class)"
        subtitle="Frame-aligned comparison across all four hardware configurations"
        origin={s4Origin === 'recorded' ? undefined : s4Origin}
        headerRight={
          !s4Real ? (
            <button
              type="button"
              onClick={() => setPreviewMock(!previewMock)}
              className="rounded-md border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
            >
              {previewMock ? 'Hide Mock Preview' : 'Preview Mock Layout'}
            </button>
          ) : null
        }
      >
        {!s4Data ? (
          <EmptyAwaitingCard
            title="Awaiting Validation Results"
            description="Detailed MSE, RMSE, per-band (40), and per-class (6) metrics are not yet available. Missing metrics are never shown as zero."
            expectedFiles={['student4_validation/outputs/mission5_feature_comparison.json']}
            actionLabel="Preview Mock Layout"
            onAction={() => setPreviewMock(true)}
          />
        ) : (
          <div className="space-y-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                    <th className="py-2 pr-3">Setting</th>
                    <th className="py-2 pr-3 font-mono">MAE (dB)</th>
                    <th className="py-2 pr-3 font-mono">MSE (dB²)</th>
                    <th className="py-2 pr-3 font-mono">RMSE (dB)</th>
                    <th className="py-2 pr-3 font-mono">Max Abs (dB)</th>
                    <th className="py-2">Reference Baseline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {settingKeys.map((k) => {
                    const row = s4Data[k];
                    return (
                      <tr key={k}>
                        <td className="py-2.5 pr-3 font-sans font-medium text-slate-900">{k}</td>
                        <td className="py-2.5 pr-3 text-blue-900">{row.mae_db.toFixed(6)}</td>
                        <td className="py-2.5 pr-3 text-slate-700">{row.mse_db2.toFixed(6)}</td>
                        <td className="py-2.5 pr-3 text-emerald-800">{row.rmse_db.toFixed(6)}</td>
                        <td className="py-2.5 pr-3 text-amber-800">{row.max_abs_db.toFixed(4)}</td>
                        <td className="py-2.5 font-sans text-[11px] text-slate-600">
                          {row.reference_baseline ?? 'N/A'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <BarChart
                categories={classLabels}
                series={settingKeys.map((k, idx) => ({
                  name: k,
                  color: ['#0f766e', '#1d4ed8', '#b45309', '#be123c'][idx % 4],
                  values: classLabels.map((c) => s4Data[k].per_class_mae_db[c] ?? null),
                }))}
                yLabel="Per-Class MAE"
                yUnit="dB"
                valueFormatter={(v) => v.toFixed(3)}
              />

              <LineChart
                series={settingKeys.map((k, idx) => ({
                  name: k,
                  color: ['#0f766e', '#1d4ed8', '#b45309', '#be123c'][idx % 4],
                  points: s4Data[k].per_band_mae_db.map((val, bandIdx) => ({ x: bandIdx, y: val })),
                }))}
                xLabel="HTK Mel Band"
                xUnit="index"
                yLabel="Per-Band MAE"
                yUnit="dB"
                xFormatter={(v) => `B${Math.round(v)}`}
                yFormatter={(v) => v.toFixed(3)}
              />
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
