import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type EulerResult = {
    __kind__: "ok";
    ok: Array<Step>;
} | {
    __kind__: "err";
    err: string;
};
export interface Step {
    x: number;
    y: number;
    iteration: bigint;
}
export interface backendInterface {
    solveEuler(f: string, x0: number, y0: number, h: number, n: bigint): Promise<EulerResult>;
}
