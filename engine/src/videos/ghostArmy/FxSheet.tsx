// The Ghost Army: the new effects' sheet (the decision's change 6), each shown with its cause in the picture before the first shot that
// uses it, at phone size: A the wobble (a finger pokes the rubber tank first), B inflating (the compressor runs first, the hose joined),
// C deflating (a shell bursts first, then the tank sags with a hiss), D the sound rings (the cone shakes first). 3 s, four panels.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, INK } from "../emu/toon";
import { tank, compressor, hose, halftrack, rings, wobAt, hiss } from "./props";
import { flash, puff } from "../itterEmu/cast";

export const FXSHEET_S = 3.0;
const W = 1080, H = 1920;
const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
export const FxSheet: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  return <AbsoluteFill style={{ background: "#cfe0ea" }}><canvas width={W} height={H} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); const p = new Pen(g);
    for (const [k, [ox, oy]] of [[0, 0], [540, 0], [0, 960], [540, 960]].entries()) { g.fillStyle = "#b8d0de"; g.fillRect(ox, oy, 540, 600); g.fillStyle = "#7a9a5a"; g.fillRect(ox, oy + 600, 540, 360); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(ox + 2, oy + 2, 536, 956);
      g.fillStyle = INK; g.font = "900 34px Arial"; g.fillText(["A wobble", "B inflate", "C deflate", "D rings"][k], ox + 20, oy + 50); }
    const s = 70;
    // A: the finger pokes at 0.5 (the hand comes in along its sleeve from the right, touches the side, goes back); the tank wobbles after
    { const c: [number, number] = [240, 760], touch: [number, number] = [240 + 2.9 * s, 760 - 1.4 * s], k = t < 0.3 ? 1 - sm(t / 0.3) : t < 0.6 ? 0 : sm((t - 0.6) / 0.3), h: [number, number] = [touch[0] + 220 * k, touch[1] - 40 * k];
      tank(p, c, s, -1, { wob: -wobAt(t, 0.5) }); p.line([[560, h[1] - 60], h], "#6f6e48", 34); p.dot(h[0], h[1], 18, "#f2c8a6"); }
    // B: the compressor runs from 0.3 (it shakes and puffs); the heap swells along the hose from 0.6
    { const c: [number, number] = [770, 760], run = t > 0.3, ex = compressor(p, [960, 790], s * 0.9, run ? 0.03 * Math.sin(t * 60) : 0, run ? 0.02 * Math.abs(Math.sin(t * 47)) : 0);
      for (let b = 0.35; b < t; b += 0.4) puff(p, [ex[0], ex[1] - (t - b) * 80], 40, (t - b) / 1.0);
      hose(p, [960 - 0.6 * s, 790 - 0.7 * s], [c[0] + 1.6 * s, c[1] - 0.3 * s], 800, 6); tank(p, c, s * 0.75, 1, { infl: (t - 0.6) / 1.2 }); }
    // C: the shell bursts at 0.5 beside the tank; the tank sags with a hiss from 0.7
    { const c: [number, number] = [260, 1720]; tank(p, c, s, 1, { sag: sm((t - 0.7) / 1.0) }); flash(p, [120, 1700], 150, (t - 0.5) / 0.3); puff(p, [120, 1660], 120, (t - 0.55) / 1.4, "#8a8a8a"); hiss(g, [260 + 1.2 * s, 1720 - 1.6 * s], -0.6, (t - 0.7) / 1.0, s); }
    // D: the cone shakes from 0.5; rings spread from its mouth from 0.55, one each 0.3 s
    { const shake = t > 0.5 ? Math.sin(t * 70) : 0, m = halftrack(p, [900, 1740], s * 0.85, 1, shake); rings(g, m, Math.PI, t, 0.55, 3, 0.3, 300); }
  }} /></AbsoluteFill>;
};
