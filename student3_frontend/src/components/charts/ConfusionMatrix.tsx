interface ConfusionMatrixProps {
  classes: string[];
  matrix: number[][];
  title?: string;
}

export function ConfusionMatrix({ classes, matrix, title }: ConfusionMatrixProps) {
  const maxCell = Math.max(1, ...matrix.flat());

  return (
    <div className="space-y-2">
      {title ? <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">{title}</h4> : null}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-center font-mono text-xs">
          <thead>
            <tr>
              <th className="border border-slate-200 bg-slate-100 px-2 py-2 text-left text-[11px] text-slate-600">
                True \ Pred
              </th>
              {classes.map((cls) => (
                <th key={cls} className="border border-slate-200 bg-slate-100 px-2 py-2 text-slate-800">
                  {cls}
                </th>
              ))}
              <th className="border border-slate-200 bg-slate-100 px-2 py-2 text-slate-600">Recall</th>
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, ri) => {
              const rowSum = row.reduce((a, b) => a + b, 0);
              const recall = rowSum > 0 ? (row[ri] / rowSum) * 100 : null;
              return (
                <tr key={classes[ri] ?? ri}>
                  <td className="border border-slate-200 bg-slate-50 px-2 py-2 text-left font-semibold text-slate-800">
                    {classes[ri]}
                  </td>
                  {row.map((val, ci) => {
                    const intensity = val / maxCell;
                    const isDiag = ri === ci;
                    const bg = isDiag
                      ? `rgba(21, 128, 61, ${0.12 + intensity * 0.28})`
                      : val > 0
                        ? `rgba(190, 18, 60, ${0.08 + intensity * 0.25})`
                        : '#ffffff';
                    return (
                      <td
                        key={`${ri}-${ci}`}
                        style={{ backgroundColor: bg }}
                        className={`border border-slate-200 px-2 py-2 ${
                          isDiag ? 'font-bold text-emerald-950' : val > 0 ? 'font-medium text-rose-900' : 'text-slate-400'
                        }`}
                      >
                        {val}
                      </td>
                    );
                  })}
                  <td className="border border-slate-200 bg-slate-50 px-2 py-2 font-semibold text-blue-900">
                    {recall !== null ? `${recall.toFixed(0)}%` : 'N/A'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
