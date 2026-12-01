// Mad Jack Churchill: the bagpipes' sheet (the reviewer's decision, point 1), at phone size, before the first shot that uses them:
// A he holds them at his chest with both hands, the blowpipe a stiff stick from the bag to his mouth, the drones over his shoulder, no hand
// at his face; his cheeks puff at 0.5 s and only then do the sound rings come from the drones; B the pipes lying on the rocks: the bag sags,
// the last ring fades. 3 s, two panels.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, INK, bodyFront, LAST_HANDS, LAST_HEAD } from "../emu/toon";
import { bagpipes, cheeks, kilt, sheathed } from "./props";
import { rings } from "../ghostArmy/props";
import { JACK_KILT } from "./cast";

export const PIPESHEET_S = 3.0;
const W = 1080, H = 1920;
const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
export const PipesSheet: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  return <AbsoluteFill style={{ background: "#cfd8e0" }}><canvas width={W} height={H} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    for (const [k, oy] of [0, 1180].entries()) { g.fillStyle = k ? "#5a5650" : "#b8c8d4"; g.fillRect(0, oy, W, k ? 740 : 1180); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(2, oy + 2, W - 4, (k ? 740 : 1180) - 4);
      g.fillStyle = k ? "#f0ece0" : INK; g.font = "900 40px Arial"; g.fillText(["A pipes: cheeks puff first, then the rings", "B set down: the bag sags, the last ring"][k], 24, oy + 56); }
    // A: the figure at 1.05x design scale, centred
    { g.save(); g.translate(240, 90); g.scale(1.05, 1.05); const p = new Pen(g), k = sm((t - 0.5) / 0.25);
      bodyFront(p, JACK_KILT, { seed: 77, mode: "stand", light: 2.3, armKeep: true, elbow: true, reachFront: true, facing: 1, expr: "whistle", look: 0.3, headTilt: -4 + 3 * Math.sin(t * 2.4), reachR: [262, 600], reachL: [348, 592] });
      const h = LAST_HANDS.slice(), hd = { ...LAST_HEAD }; kilt(p, 0.6 * Math.sin(t * 3)); sheathed(p); const tops = bagpipes(p, h[1], h[0], [hd.x + 24, hd.y + hd.b * 0.45 - 9], k); cheeks(p, { ...hd, x: hd.x + 24 }, JACK_KILT.skin!, k);
      for (const [i, d] of tops.entries()) rings(g, d, -1.1 + i * 0.25, t, 0.6 + i * 0.07, 99, 0.45, 70 - i * 10, 1.0); g.restore(); }
    // B: the pipes lying on the rocks, the bag emptying from 0.4, one last ring
    { g.save(); g.translate(540, 1560); g.rotate(0.95); const p = new Pen(g); bagpipes(p, [-60, 0], [60, 0], [-170, 30], 0.4, false, sm((t - 0.4) / 1.6)); g.restore(); rings(g, [925, 1600], -0.4, t, 0.4, 0.75, 0.6, 60, 1.0); }
  }} /></AbsoluteFill>;
};
