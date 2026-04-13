import { useState } from "react";
import { EulerForm } from "./components/EulerForm";
import { Layout } from "./components/Layout";
import { ResultsTable } from "./components/ResultsTable";
import { SolutionChart } from "./components/SolutionChart";
import { useSolveEuler } from "./hooks/useQueries";
import type { Step } from "./hooks/useQueries";

export default function App() {
  const [results, setResults] = useState<Step[] | null>(null);
  const { mutate, isPending, error, reset: resetMutation } = useSolveEuler();

  function handleCalculate(
    f: string,
    x0: number,
    y0: number,
    h: number,
    n: bigint,
  ) {
    mutate(
      { f, x0, y0, h, n },
      {
        onSuccess: (data) => setResults(data.steps),
      },
    );
  }

  function handleReset() {
    setResults(null);
    resetMutation();
  }

  const backendError = error instanceof Error ? error.message : null;

  return (
    <Layout>
      {/* Method description banner */}
      <div className="bg-primary/5 border-b border-primary/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <p className="text-sm text-foreground/80">
            <span className="font-semibold text-primary">Euler's Method</span> —
            A first-order numerical procedure for solving ODEs with a given
            initial value. Formula:{" "}
            <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded-sm border border-border">
              y(n+1) = y(n) + h · f(x(n), y(n))
            </span>
          </p>
        </div>
      </div>

      {/* Main layout: form left, results right */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left panel — Input form */}
          <aside
            className="w-full lg:w-80 lg:flex-shrink-0 bg-card rounded-xl border border-border shadow-sm p-6"
            data-ocid="form-panel"
          >
            <div className="mb-5">
              <h2 className="font-display font-semibold text-foreground text-base mb-1">
                Input Parameters
              </h2>
              <p className="text-xs text-muted-foreground">
                Define your differential equation and initial conditions.
              </p>
            </div>

            <EulerForm
              onCalculate={handleCalculate}
              onReset={handleReset}
              isLoading={isPending}
              backendError={backendError}
            />

            {/* Method reference */}
            <div className="mt-6 pt-5 border-t border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Quick Reference
              </p>
              <ul className="text-xs text-muted-foreground space-y-1 font-mono">
                <li>
                  <span className="text-primary font-semibold">x + y</span> —
                  simple linear
                </li>
                <li>
                  <span className="text-primary font-semibold">2*x - y</span> —
                  first-order
                </li>
                <li>
                  <span className="text-primary font-semibold">x*y</span> —
                  nonlinear
                </li>
                <li>
                  <span className="text-primary font-semibold">-y</span> —
                  exponential decay
                </li>
              </ul>
            </div>
          </aside>

          {/* Right panel — Results */}
          <section
            className="flex-1 min-w-0 space-y-6"
            data-ocid="results-panel"
          >
            {!results && !isPending && (
              <div
                className="flex flex-col items-center justify-center py-20 px-8 rounded-xl border border-dashed border-border bg-muted/20 text-center"
                data-ocid="empty-state"
              >
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-2xl select-none">
                  ∫
                </div>
                <h3 className="font-display font-semibold text-foreground text-lg mb-2">
                  No results yet
                </h3>
                <p className="text-muted-foreground text-sm max-w-xs">
                  Enter a function and initial conditions, then click{" "}
                  <strong>Calculate</strong> to see the step-by-step Euler
                  approximation.
                </p>
              </div>
            )}

            {isPending && (
              <div
                className="flex flex-col items-center justify-center py-20 gap-4"
                data-ocid="loading-state"
              >
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-muted-foreground text-sm">
                  Computing approximation…
                </p>
              </div>
            )}

            {results && results.length > 0 && (
              <>
                <div className="bg-card rounded-xl border border-border shadow-sm p-6">
                  <ResultsTable steps={results} />
                </div>
                <div className="bg-card rounded-xl border border-border shadow-sm p-6">
                  <SolutionChart steps={results} />
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </Layout>
  );
}
