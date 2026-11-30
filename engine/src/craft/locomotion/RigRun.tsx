// Rig work, step 2: the run test. A toon runs across the picture at 4 m/s (enters left, leaves right) over ground marked every 0.5 m.
// Props: plant 0 (clean) or one planted fault: 1 a sliding foot, 2 a foot through the ground (sunk 0.3 s), 3 arms in the wrong phase,
// 4 a jumping hip (one frame). Each frame logs RIGLOG (ankles, stance, hip, hands) for the checker.
import React from "react";
import { AbsoluteFill, useCurrentFrame, getInputProps } from "remotion";
import { Pen, bodySide, LAST_SIDE, type Outfit } from "../../videos/emu/toon";
import { UNITS_PER_M } from "./walk";

export const RUN_STEP_M = 1.0;
export const runPhase = (dist: number, stride = 1) => dist / (2 * RUN_STEP_M * stride);
export const RIGRUN_S = 4.0;
const W = 1080, H = 1920, GY = 1450, PXM = 140, V = 3.5, X0 = -120, K = PXM / UNITS_PER_M;
const RUNNER: Outfit = { jacket: "#6b6a45", pants: "#5d5a3c", boots: "#3a2a1e", hat: "helmet", cap: "#5a6440", build: "adult", skin: "#eebc98" };
export const RigRun: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30, plant = Number((getInputProps() as { plant?: number }).plant ?? 0);
  const dist = V * t, phase = runPhase(plant === 1 ? dist * 0.85 : dist), sink = plant === 2 && t > 1.6 && t < 1.9 ? 14 : 0, hipDy = plant === 4 && f === 70 ? -40 : 0;
  return <AbsoluteFill style={{ background: "#9fc3e0" }}><canvas width={W} height={H} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.fillStyle = "#7f9a5a"; g.fillRect(0, GY, W, H - GY); g.fillStyle = "#5e7440"; g.fillRect(0, GY, W, 6);
    for (let m = 0; m <= 8; m += 0.5) { const x = 40 + m * PXM; g.fillStyle = "#4e5e36"; g.fillRect(x - 3, GY + 10, 6, 40); }
    const px = X0 + dist * PXM, py = GY + sink; g.save(); g.translate(px, py); g.scale(K, K); g.translate(-300, -975);
    bodySide(new Pen(g), RUNNER, { mode: "run", phase, stride: 1, seed: 41, armFlip: plant === 3, hipDy }); g.restore();
    const toPic = (q: [number, number]) => [px + (q[0] - 300) * K, py + (q[1] - 975) * K].map((v) => Math.round(v * 10) / 10);
    console.log("RIGLOG " + JSON.stringify({ f, ank: LAST_SIDE.ank.map(toPic), stance: LAST_SIDE.stance, hip: toPic(LAST_SIDE.hip), hands: LAST_SIDE.hands.map(toPic), elbows: LAST_SIDE.elbows.map(toPic), shoulder: toPic(LAST_SIDE.shoulder), legLen: Math.round(LAST_SIDE.legLen), nearFwd: Math.round(LAST_SIDE.nearFwd * 100) / 100, ground: GY, k: K })); }} /></AbsoluteFill>; };
