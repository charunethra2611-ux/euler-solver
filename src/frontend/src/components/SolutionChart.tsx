import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Step } from "../hooks/useQueries";

interface SolutionChartProps {
  steps: Step[];
}

export function SolutionChart({ steps }: SolutionChartProps) {
  if (steps.length === 0) return null;

  const data = steps.map((step) => ({
    x: Number(step.x.toFixed(4)),
    y: Number(step.y.toFixed(6)),
    iteration: Number(step.iteration),
  }));

  return (
    <div className="space-y-3" data-ocid="solution-chart">
      <h2 className="font-display font-semibold text-foreground text-base">
        Solution Curve Plot
      </h2>
      <div className="rounded-md border border-border bg-card p-4">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart
            data={data}
            margin={{ top: 8, right: 16, left: 8, bottom: 24 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(var(--border))"
            />
            <XAxis
              dataKey="x"
              label={{
                value: "x",
                position: "insideBottom",
                offset: -12,
                style: { fontFamily: "var(--font-mono)", fontSize: 12 },
              }}
              tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
              tickFormatter={(v: number) => v.toFixed(2)}
            />
            <YAxis
              label={{
                value: "y",
                angle: -90,
                position: "insideLeft",
                offset: 12,
                style: { fontFamily: "var(--font-mono)", fontSize: 12 },
              }}
              tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
              tickFormatter={(v: number) => v.toFixed(3)}
            />
            <Tooltip
              formatter={(value: number) => [value.toFixed(6), "y"]}
              labelFormatter={(label: number) =>
                `x = ${Number(label).toFixed(4)}`
              }
              contentStyle={{
                fontFamily: "var(--font-mono)",
                fontSize: 12,
                borderRadius: "0.375rem",
                border: "1px solid oklch(var(--border))",
                background: "oklch(var(--card))",
                color: "oklch(var(--foreground))",
              }}
            />
            <Legend
              wrapperStyle={{ fontFamily: "var(--font-body)", fontSize: 12 }}
            />
            <Line
              type="monotone"
              dataKey="y"
              name="Euler Approximation"
              stroke="oklch(var(--primary))"
              strokeWidth={2}
              dot={{
                r: 3,
                fill: "oklch(var(--primary))",
                stroke: "oklch(var(--card))",
                strokeWidth: 1.5,
              }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
