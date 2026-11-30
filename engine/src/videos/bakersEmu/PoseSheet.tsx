// Short 3 v4: the elbow pose sheet (a check still, not in the film): the baker's right arm reaching at 0.3, 0.5, 0.7 and 0.9 of its length,
// across the body, up, out to the side and down, and holding the tiny loaf; with opts.elbow (two equal halves, a soft bend). Each cell is
// labelled with the measured upper-arm and forearm lengths, so their equality can be read.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Pen, bodyFront, LAST_ARMS, LAST_REST, type FrontOpts } from "../emu/toon";
import { BAKER } from "./looks";
import { tinyLoaf } from "./cast";

export const PSW = 1920, PSH = 2600;
type P2 = [number, number];
const DIRS: [string, number][] = [["across", 150], ["up", -75], ["side", 0], ["down", 95]];
const LENS = [0.3, 0.5, 0.7, 0.9];
export const BKPose: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(#d8e6f0, #f2ece0)" }}>
  <AbsoluteFill><canvas width={PSW} height={PSH} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.clearRect(0, 0, PSW, PSH);
    const rows: [string, number, boolean][] = [...DIRS.map(([n, a]) => [n, a, false] as [string, number, boolean]), ["loaf, side-up", -30, true]];
    const cw = PSW / 4, ch = PSH / rows.length, k = Math.min(0.62, (ch * 0.92) / 1000);
    rows.forEach(([name, ang, prop], r) => LENS.forEach((len, c) => {
      const base: FrontOpts = { mode: "stand", light: 2.3, facing: 0, seed: 131, armKeep: true, elbow: true, reachFront: true, cane: false };
      const probe = new Pen(new OffscreenCanvas(600, 1000).getContext("2d") as unknown as CanvasRenderingContext2D); bodyFront(probe, BAKER, base);
      const S = LAST_ARMS[1][0], L = LAST_REST[1], t = (ang * Math.PI) / 180, tgt: P2 = [S[0] + len * L * Math.cos(t), S[1] + len * L * Math.sin(t)];
      g.save(); g.translate(cw * c + cw / 2 - 300 * k, ch * r + ch - 20 - 985 * k); g.scale(k, k); const p = new Pen(g);
      bodyFront(p, BAKER, { ...base, reachR: tgt }); const A = LAST_ARMS[1], up = Math.hypot(A[1][0] - A[0][0], A[1][1] - A[0][1]), fo = Math.hypot(A[2][0] - A[1][0], A[2][1] - A[1][1]);
      if (prop) tinyLoaf(p, [A[2][0], A[2][1] - 18], 1.2);
      g.restore(); g.fillStyle = "#1b1420"; g.font = "bold 22px Arial"; g.fillText(`${name} ${len}L  upper ${up.toFixed(0)} / fore ${fo.toFixed(0)}`, cw * c + 10, ch * r + 28); })); }} /></AbsoluteFill>
</AbsoluteFill>;
