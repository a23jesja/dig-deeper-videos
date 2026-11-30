// Rig work, step 1: the walk test. A toon walks 3 steps, stands, walks 3 more over a marked ground (marks every 0.5 m, so a sliding foot shows).
// Props: plant 0 (clean) or one planted fault: 1 a sliding foot (the phase runs slow), 2 a foot through the ground (sunk 0.4 s),
// 3 arms in the wrong phase (swinging with the same-side leg), 4 a jumping hip (one frame, the feet kept).
// Each frame logs RIGLOG: the ankles, stance flags, hip and hands in picture px, for the checker (scratchpad tools/rigcheck.py).
import React from "react";
import { AbsoluteFill, useCurrentFrame, getInputProps } from "remotion";
import { Pen, bodySide, LAST_SIDE, type Outfit } from "../../videos/emu/toon";
import { gaitAt, UNITS_PER_M, type Leg } from "./walk";

export const RIGWALK_S = 7.0;
const W = 1080, H = 1920, GY = 1450, PXM = 140, X0 = 110, K = PXM / UNITS_PER_M;
const PLAN: Leg[] = [{ t0: 0.3, t1: 2.9, steps: 3 }, { t0: 3.9, t1: 6.5, steps: 3 }];
const WALKER: Outfit = { jacket: "#6b6a45", pants: "#5d5a3c", boots: "#3a2a1e", hat: "helmet", cap: "#5a6440", build: "adult", skin: "#eebc98" };
export const RigWalk: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30, plant = Number((getInputProps() as { plant?: number }).plant ?? 0);
  const G = gaitAt(PLAN, t), dist = G.x, phase = plant === 1 ? G.phase * 0.8 : G.phase, sink = plant === 2 && t > 1.2 && t < 1.6 ? 14 : 0, hipDy = plant === 4 && f === 138 ? -40 : 0;
  return <AbsoluteFill style={{ background: "#9fc3e0" }}><canvas width={W} height={H} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.fillStyle = "#7f9a5a"; g.fillRect(0, GY, W, H - GY); g.fillStyle = "#5e7440"; g.fillRect(0, GY, W, 6);
    for (let m = 0; m <= 5.4; m += 0.5) { const x = X0 + m * PXM; g.fillStyle = "#4e5e36"; g.fillRect(x - 3, GY + 10, 6, 40); g.font = "28px Arial"; g.fillText(m.toFixed(1), x - 20, GY + 90); }      /* (the ground's half-metre marks) */
    const px = X0 + dist * PXM, py = GY + sink; g.save(); g.translate(px, py); g.scale(K, K); g.translate(-300, -975);
    bodySide(new Pen(g), WALKER, { mode: "march", phase, stride: 1, seed: 41, armFlip: plant === 3, hipDy, smoothHip: true, openK: G.openK, closeK: G.closeK }); g.restore();
    const toPic = (q: [number, number]) => [px + (q[0] - 300) * K, py + (q[1] - 975) * K].map((v) => Math.round(v * 10) / 10);
    console.log("RIGLOG " + JSON.stringify({ f, ank: LAST_SIDE.ank.map(toPic), stance: LAST_SIDE.stance, hip: toPic(LAST_SIDE.hip), hands: LAST_SIDE.hands.map(toPic), elbows: LAST_SIDE.elbows.map(toPic), shoulder: toPic(LAST_SIDE.shoulder), legLen: Math.round(LAST_SIDE.legLen), nearFwd: Math.round(LAST_SIDE.nearFwd * 100) / 100, ground: GY, k: K })); }} /></AbsoluteFill>; };
