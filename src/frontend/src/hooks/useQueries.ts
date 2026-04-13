import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { Step } from "../backend.d.ts";

export type { Step };

export interface EulerInput {
  f: string;
  x0: number;
  y0: number;
  h: number;
  n: bigint;
}

export interface EulerSuccess {
  steps: Step[];
}

export function useSolveEuler() {
  const { actor, isFetching } = useActor(createActor);

  return useMutation<EulerSuccess, Error, EulerInput>({
    mutationFn: async (input: EulerInput) => {
      if (!actor || isFetching) {
        throw new Error("Backend not ready. Please try again.");
      }
      const result = await actor.solveEuler(
        input.f,
        input.x0,
        input.y0,
        input.h,
        input.n,
      );
      if (result.__kind__ === "err") {
        throw new Error(result.err);
      }
      return { steps: result.ok };
    },
  });
}
