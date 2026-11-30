// Short 3 (bakers 1327) cast sheet (a check still, not in the film): each new look from the front and both three-quarters, with its face seed, on a
// plain day sky, so the wigs, the knitted cap, the braids, the slow matches and the pistols can be read at full size.
//   node scripts/stills.mjs BKCast out/bemu/cast 0,1,2 1 png
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, bodyFront, setMatchT, type Outfit, type FrontOpts } from "../emu/toon";
import { SIR_DIGSWORTH, BAKER, BOY, BAKER2, SERJEANT, folk } from "./looks";

export const KCW = 1920, KCH = 1080;
type C = { o: Outfit; seed: number; name: string; f?: Partial<FrontOpts> };
const ROWS: C[][] = [
  [{ o: BAKER, seed: 131, name: "baker", f: { expr: "grin" } }, { o: BOY, seed: 137, name: "boy", f: { expr: "grin" } }, { o: SIR_DIGSWORTH, seed: 3, name: "Sir", f: { expr: "neutral" } }],
  [{ o: BAKER2, seed: 149, name: "second baker", f: { expr: "nervous" } }, { o: SERJEANT, seed: 151, name: "serjeant", f: { expr: "stern" } }, { o: folk(1), seed: 157, name: "folk 1" }],
  [{ o: folk(2), seed: 163, name: "folk 2" }, { o: folk(3), seed: 167, name: "folk 3" }, { o: folk(4), seed: 173, name: "folk 4" }, { o: folk(5), seed: 179, name: "folk 5" }, { o: folk(6), seed: 181, name: "folk 6" }],
];
export const BKCast: React.FC = () => { const row = ROWS[Math.min(ROWS.length - 1, useCurrentFrame())];
  return <AbsoluteFill style={{ background: "linear-gradient(#9cc4e6, #d9e8f2)" }}>
    <AbsoluteFill><canvas width={KCW} height={KCH} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, KCW, KCH); setMatchT(0.4);
      const cells = row.length > 3 ? row.map((c) => [c, 0] as const) : row.flatMap((c) => ([-1, 0, 1] as const).map((fc) => [c, fc] as const));
      const w = KCW / cells.length, k = Math.min(0.95, (w * 1.6) / 600);
      cells.forEach(([c, fc], i) => { g.save(); g.translate(w * (i + 0.5) - 300 * k, KCH - 40 - 985 * k); g.scale(k, k); const p = new Pen(g);
        bodyFront(p, c.o, { mode: "stand", light: 2.4, facing: fc, seed: c.seed, ...c.f }); g.restore();
        g.fillStyle = "#1b1420"; g.font = "bold 26px Arial"; g.fillText(`${c.name} ${fc}`, w * i + 12, 34); }); }} /></AbsoluteFill>
  </AbsoluteFill>; };
