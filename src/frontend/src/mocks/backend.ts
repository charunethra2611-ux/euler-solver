import type { Step, backendInterface } from "../backend";

export const mockBackend: backendInterface = {
  solveEuler: async (f: string, x0: number, y0: number, h: number, n: bigint) => {
    // Simulate Euler's method for y' = y (solution: y = e^x) with realistic sample data
    const steps: Step[] = [];
    let x = x0;
    let y = y0;
    const nNum = Number(n);
    for (let i = 0; i <= nNum; i++) {
      steps.push({ iteration: BigInt(i), x: parseFloat(x.toFixed(4)), y: parseFloat(y.toFixed(6)) });
      // Simple approximation: dy/dx = y (for demo purposes)
      y = y + h * y;
      x = x + h;
    }
    return { __kind__: "ok" as const, ok: steps };
  },
};
