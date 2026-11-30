// Rig work, step 1 (walking): the side-view toon's walk (toon bodySide "march") tied to the distance a figure covers, so the planted foot never
// slides on the ground. One step (half a cycle) is 0.8 m at stride 1 (bodySide: 370 design units); a figure that has covered `dist` metres is at
// walk phase dist / (2 * 0.8 * stride). A stop must end on a whole step, where both feet are on the ground (phase 0 or 0.5 of the cycle).
export const STEP_M = 0.8;
export const UNITS_PER_M = 370 / STEP_M;      // (bodySide design units per metre at stride 1)
export const walkPhase = (dist: number, stride = 1) => dist / (2 * STEP_M * stride);
const smoother = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * x * (x * (6 * x - 15) + 10); };
export type Leg = { t0: number; t1: number; steps: number };
/** the distance covered at time t along a plan of walks (each a whole number of steps, starting and stopping at zero speed), standing between them */
export const distAt = (plan: Leg[], t: number, stride = 1) => { let d = 0; for (const L of plan) { if (t >= L.t1) d += L.steps * STEP_M * stride; else if (t > L.t0) d += L.steps * STEP_M * stride * smoother((t - L.t0) / (L.t1 - L.t0)); } return d; };
