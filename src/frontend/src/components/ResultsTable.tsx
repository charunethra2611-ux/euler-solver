import type { Step } from "../hooks/useQueries";

interface ResultsTableProps {
  steps: Step[];
}

export function ResultsTable({ steps }: ResultsTableProps) {
  if (steps.length === 0) return null;

  const finalStep = steps[steps.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-semibold text-foreground text-base">
          Approximation Table
        </h2>
        <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded-sm border border-border">
          {steps.length} step{steps.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div
        className="overflow-x-auto rounded-md border border-border"
        data-ocid="results-table"
      >
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-muted/60 border-b border-border">
              <th className="px-4 py-2.5 text-left font-semibold text-foreground font-display text-xs uppercase tracking-wide w-24">
                Iteration
              </th>
              <th className="px-4 py-2.5 text-right font-semibold text-foreground font-display text-xs uppercase tracking-wide">
                x
              </th>
              <th className="px-4 py-2.5 text-right font-semibold text-foreground font-display text-xs uppercase tracking-wide">
                y
              </th>
            </tr>
          </thead>
          <tbody>
            {steps.map((step) => {
              const iterNum = Number(step.iteration);
              const isFinal =
                iterNum === Number(steps[steps.length - 1].iteration);
              return (
                <tr
                  key={iterNum}
                  className={`border-b border-border last:border-0 transition-smooth ${
                    isFinal
                      ? "table-row-highlight font-semibold"
                      : "hover:bg-muted/30"
                  }`}
                  data-ocid={
                    isFinal ? "result-row-final" : `result-row-${iterNum}`
                  }
                >
                  <td className="px-4 py-2 font-mono text-muted-foreground text-xs">
                    {iterNum}
                  </td>
                  <td className="px-4 py-2 text-right font-mono tabular-nums text-foreground">
                    {step.x.toFixed(4)}
                  </td>
                  <td
                    className={`px-4 py-2 text-right font-mono tabular-nums ${
                      isFinal ? "text-foreground" : "text-foreground"
                    }`}
                  >
                    {step.y.toFixed(6)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div
        className="rounded-md border border-accent/40 bg-accent/10 px-4 py-3"
        data-ocid="result-summary"
      >
        <p className="text-sm font-medium text-foreground">
          Final approximation:{" "}
          <span className="font-mono font-semibold">
            y({finalStep.x.toFixed(4)}) ≈ {finalStep.y.toFixed(6)}
          </span>
        </p>
      </div>
    </div>
  );
}
