// Short 2's cast sheet (a check still, not in the film): each new look from the front and both three-quarters, with its face seed, on a
// plain day sky, so the wigs, the knitted cap, the braids, the slow matches and the pistols can be read at full size.
//   node scripts/stills.mjs BBCast out/bemu/cast 0,1,2 1 png
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, bodyFront, setMatchT, type Outfit, type FrontOpts } from "../emu/toon";
import { BLACKBEARD, GOVERNOR, PASSENGER, LAD, SAILOR1, SAILOR2, GUNNER2, hand } from "./looks";

export const BCW = 1920, BCH = 1080;
type C = { o: Outfit; seed: number; name: string; f?: Partial<FrontOpts> };
const ROWS: C[][] = [
  [{ o: BLACKBEARD, seed: 11, name: "Blackbeard", f: { expr: "grin" } }, { o: GOVERNOR, seed: 23, name: "governor", f: { expr: "neutral" } }, { o: PASSENGER, seed: 37, name: "passenger", f: { expr: "nervous" } }],
  [{ o: LAD, seed: 41, name: "lad", f: { expr: "laugh" } }, { o: SAILOR1, seed: 53, name: "sailor 1", f: { expr: "shock" } }, { o: SAILOR2, seed: 67, name: "sailor 2", f: { expr: "nervous" } }],
  [{ o: GUNNER2, seed: 71, name: "gunner" }, { o: hand(1), seed: 83, name: "hand 1" }, { o: hand(2), seed: 97, name: "hand 2" }, { o: hand(3), seed: 101, name: "hand 3" }, { o: hand(4), seed: 113, name: "hand 4" }],
];
export const BBCast: React.FC = () => { const row = ROWS[Math.min(ROWS.length - 1, useCurrentFrame())];
  return <AbsoluteFill style={{ background: "linear-gradient(#9cc4e6, #d9e8f2)" }}>
    <AbsoluteFill><canvas width={BCW} height={BCH} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, BCW, BCH); setMatchT(0.4);
      const cells = row.length > 3 ? row.map((c) => [c, 0] as const) : row.flatMap((c) => ([-1, 0, 1] as const).map((fc) => [c, fc] as const));
      const w = BCW / cells.length, k = Math.min(0.95, (w * 1.6) / 600);
      cells.forEach(([c, fc], i) => { g.save(); g.translate(w * (i + 0.5) - 300 * k, BCH - 40 - 985 * k); g.scale(k, k); const p = new Pen(g);
        bodyFront(p, c.o, { mode: "stand", light: 2.4, facing: fc, seed: c.seed, ...c.f }); g.restore();
        g.fillStyle = "#1b1420"; g.font = "bold 26px Arial"; g.fillText(`${c.name} ${fc}`, w * i + 12, 34); }); }} /></AbsoluteFill>
  </AbsoluteFill>; };
