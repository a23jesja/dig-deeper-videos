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

/** v2 (the reviewer's step 1 decision): every walk opens from the feet together with a half-step and closes with one, so the figure stands with
 *  its feet 0.15 m apart, never frozen mid-stride. A leg's distance is the opening half-step (S/2 - 0.075 m), its whole steps, the closing
 *  half-step; one smooth profile runs over all of it (no stop between the half-steps and the walk). gaitAt gives the hip's distance, the walk
 *  phase, and openK / closeK for toon bodySide (march) */
export const HALF_M = (stride = 1) => (STEP_M * stride) / 2 - 0.075;
export const gaitAt = (plan: Leg[], t: number, stride = 1) => { let x = 0, phase = 0, openK: number | undefined = 0, closeK: number | undefined = undefined; const S = STEP_M * stride, Hm = HALF_M(stride);
  for (const L of plan) { const D = 2 * Hm + L.steps * S;
    if (t <= L.t0) break;
    const d = t >= L.t1 ? D : D * smoother((t - L.t0) / (L.t1 - L.t0)); x += d;
    if (d < Hm) { openK = d / Hm; closeK = undefined; }
    else if (d > Hm + L.steps * S) { openK = undefined; closeK = Math.min(1, (d - Hm - L.steps * S) / Hm); phase += L.steps / 2; }
    else { openK = undefined; closeK = undefined; phase += (d - Hm) / (2 * S); }
    if (t < L.t1) break; }
  return { x, phase, openK, closeK }; };
