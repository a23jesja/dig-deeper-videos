// Eiffel 1925 (Emu look): the phone-size sheet before any film (the reviewer's decision, granskning/eiffel-emu/manus-beslut.md). Its main
// test: our own lattice tower must read as the Eiffel Tower at phone size in the suite's window (shots 1, 8 and 18). Three parts, each a
// full phone frame:
//  1 (0-2 s) the suite by day, the tower whole in the tall window's left pane (Blender plate "win", blender/deck/eiffel_set.py);
//  2 (2-4 s) the tower whole at dusk, slow pull-back, lit by nothing but the dusk sky and the warm windows of the roofs before it (no tower
//    lights: the decision's change 3);
//  3 (4-7 s) the Paris street (plate "street"): our own 1920s open tourer (car1925.ts) with the con man at the wheel, both hands on it, in
//    rig step 3's seated pose (the decision's change 1); it idles, puffs exhaust, then pulls away and slides out of the frame, the wheels
//    turning with the distance, the camera still.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { LAST_SIDE, type Outfit } from "../emu/toon";
import { UNITS_PER_M } from "../../craft/locomotion/walk";
import { seated, mouthOf } from "../marathon1904/CarSheet";
import { CAR25, car25Back, car25Front } from "./car1925";

export const EIFFELSHEET_S = 7;
type P2 = [number, number];
/** the con man: a tall black top hat, a dark frock coat, clean-shaven (no cap, monocle or moustache: those stay Sir's) */
export const CON: Outfit = { jacket: "#24242c", pants: "#2c2c34", boots: "#141416", hat: "tophat", cap: "#121216", build: "adult", skin: "#f0c8a8" };
/** the car and its driver at time t: spin (metres rolled), bump; returns the driver's nearest hand to his mouth in head radii */
export const car25WithDriver = (g: CanvasRenderingContext2D, s: number, t: number, o: { spin: number; bump: number; smoke: number; expr?: "grin" | "neutral" | "smile" }): number => {
  car25Back(g, s, { bump: o.bump });
  const K = s / UNITS_PER_M, turn = 0.2 * Math.sin(t * 2.4); let wc: P2 = [0, 0], wr = 0;
  const rim = (a: number): P2 => [wc[0] + Math.cos(a + turn) * wr * 0.32, wc[1] + Math.sin(a + turn) * wr];
  const d = seated(g, CON, 77, s, CAR25.seatF, o.bump, [(Pb, toPic) => { wc = toPic([Pb.S[0] + Pb.aSeg * 1.4, Pb.S[1] + Pb.aSeg * 0.95]); wr = Pb.aSeg * 0.36 * K;      /* (the wheel low before his chest: both hands at chest height, well clear of his face) */ return rim(-Math.PI / 2 + 0.3); }, () => rim(Math.PI / 2 - 0.6)], o.expr ?? "grin");      // (rig step 3: both hands on the wheel's rim, turning with it)
  const m = mouthOf(d.Pb), mouth = d.toPic(m.at), rPic = m.r * K, hm = Math.min(...LAST_SIDE.hands.map((h) => { const q = d.toPic(h); return Math.hypot(q[0] - mouth[0], q[1] - mouth[1]) / rPic; }));
  car25Front(g, s, { spin: o.spin, bump: o.bump, smoke: o.smoke, t, wheel: wc });
  g.save(); g.lineWidth = Math.max(3, s * 0.03); g.strokeStyle = "#1e1e1e"; g.beginPath(); g.ellipse(wc[0], wc[1], wr * 0.32, wr, turn, 0, Math.PI * 2); g.stroke(); g.restore();      // (the steering wheel, nearly edge-on, over the hands' far side)
  for (const q of [rim(-Math.PI / 2 + 0.3), rim(Math.PI / 2 - 0.6)]) { g.save(); g.fillStyle = "#f2ead8"; g.strokeStyle = "#1b1420"; g.lineWidth = Math.max(2.5, s * 0.014); g.beginPath(); g.ellipse(q[0], q[1], s * 0.05, s * 0.04, 0.3, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }      // (white driving gloves on the rim: his hands on the wheel read on a phone)
  return hm; };

export const EiffelSheet: React.FC = () => {
  const f = useCurrentFrame(), T = f / 30, part = T < 2 ? 0 : T < 4 ? 1 : 2, t = T - part * 2;
  const plate = ["win", "dusk", "street"][part], sc = part === 0 ? 1 + 0.04 * t / 2 : part === 1 ? 1.06 - 0.06 * t / 2 : 1;
  const label = ["1 the tower in the suite's window (day)", "2 the tower at dusk (no tower lights)", "3 the 1920s tourer: the con man drives"][part];
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 45%" }}><Img src={staticFile(`eiffelEmu/${plate}/0001.jpg`)} style={{ width: 1080, height: 1920 }} /></AbsoluteFill>
    <AbsoluteFill><canvas width={1080} height={1920} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
      g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(24, 30, 760, 64); g.fillStyle = "#1b1420"; g.font = "700 34px Arial"; g.fillText(label, 40, 74);
      if (part !== 2) return;
      const u = T - 4, s = 175, gy = 1438, a = 2.4, go = Math.max(0, u - 0.9), x = 0.5 * a * go * go, idle = go <= 0;      // (metres: idles 0.9 s, then accelerates out of the frame to the right)
      const bump = idle ? 0.006 * Math.sin(u * 40) : 0.004 * Math.sin(u * 25), smoke = u < 0.55 ? 0.25 : 1;
      g.save(); g.translate(500 + x * s, gy); const hm = car25WithDriver(g, s, u, { spin: x, bump, smoke, expr: "grin" }); g.restore();
      console.log("HANDMOUTH " + JSON.stringify({ f, r: +hm.toFixed(2) }));
      g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(24, 104, 560, 50); g.fillStyle = "#1b1420"; g.font = "700 28px Arial"; g.fillText(`hands to mouth: ${hm.toFixed(1)} head radii`, 40, 140);
    }} /></AbsoluteFill>
  </AbsoluteFill>; };
