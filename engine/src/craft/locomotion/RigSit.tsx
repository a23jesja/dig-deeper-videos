// Rig work, step 3: seated in a vehicle (toon bodySide mode "sit", two-part arms with an elbow that bends down only). A side-view open car with a
// seat, its back and a steering wheel. Both hands hold the turning wheel; the car takes a bump; the near hand lets go, rises to head height and
// waves, comes back to the wheel, and at the end rests on the knee. Props: plant 0 (clean) or one planted fault: 1 the near forearm stretched
// (frames 60-80), 2 the near elbow bent the wrong way (frames 90-110), 3 the near hand off the wheel while it should hold (frames 20-35),
// 4 the figure floating over the seat (frames 40-55). Each frame logs RIGSIT for the measurer (scratchpad tools/sitcheck.py).
import React from "react";
import { AbsoluteFill, useCurrentFrame, getInputProps } from "remotion";
import { Pen, bodySide, LAST_SIDE, type Outfit } from "../../videos/emu/toon";
type P2 = [number, number];
import { UNITS_PER_M } from "./walk";

export const RIGSIT_S = 4.4;
const W = 1080, H = 1920, PXM = 300, K = PXM / UNITS_PER_M, SEAT_X = 430, SEAT_Y = 1260;
const DRIVER: Outfit = { jacket: "#6b6a45", pants: "#5d5a3c", boots: "#3a2a1e", hat: "helmet", cap: "#5a6440", build: "adult", skin: "#eebc98" };
const sm = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
const lerp2 = (a: P2, b: P2, u: number): P2 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
let PROBE: { hipY: number; legW: number; S: P2; aSeg: number; crown: number; knee: P2 } | null = null;
const probe = () => { if (PROBE) return PROBE; const cv = document.createElement("canvas"); cv.width = 600; cv.height = 1000; bodySide(new Pen(cv.getContext("2d")!), DRIVER, { mode: "sit", seed: 41 });
  PROBE = { hipY: LAST_SIDE.hip[1], legW: LAST_SIDE.legW, S: LAST_SIDE.shoulder, aSeg: LAST_SIDE.armSeg, crown: LAST_SIDE.crown, knee: LAST_SIDE.knee }; return PROBE; };
export const RigSit: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30, plant = Number((getInputProps() as { plant?: number }).plant ?? 0), Pb = probe();
  const bump = t > 1.0 && t < 1.25 ? 10 * Math.sin(((t - 1.0) / 0.25) * Math.PI) : 0, float = plant === 4 && f >= 40 && f <= 55 ? 14 : 0;
  const px = SEAT_X, py = SEAT_Y - bump - float - (Pb.hipY + Pb.legW / 2 - 975) * K;      /* (placed so the thighs' underside lies on the seat's top) */
  const toPic = (q: P2): P2 => [px + (q[0] - 300) * K, py + (q[1] - 975) * K], toDes = (q: P2): P2 => [(q[0] - px) / K + 300, (q[1] - py) / K + 975];
  const wc = toPic([Pb.S[0] + Pb.aSeg * 1.25, Pb.S[1] + Pb.aSeg * 0.55]), wr = Pb.aSeg * 0.42 * K, turn = 0.35 * Math.sin(t * 2.2);      /* (the wheel, in reach of both hands) */
  const rim = (a: number): P2 => [wc[0] + Math.cos(a + turn) * wr * 0.32, wc[1] + Math.sin(a + turn) * wr];      /* (the wheel seen nearly edge-on: a narrow ellipse; a grip on it turns with it) */
  const gripN = rim(-Math.PI / 2 + 0.3), gripF = rim(Math.PI / 2 - 0.6), head: P2 = toPic([Pb.S[0] + Pb.aSeg * 1.8, Pb.crown + 0.62 * (Pb.S[1] - Pb.crown)])      /* (head height, well in front of the face) */, wave: P2 = [head[0] + 18 * Math.sin(t * 14), head[1]], knee = toPic([Pb.knee[0] - 30, Pb.knee[1] - 12]);
  let tn: P2, holdN: P2 | null = null; const holdF: P2 = gripF;
  if (t < 1.4) { tn = gripN; holdN = gripN; } else if (t < 1.9) tn = lerp2(gripN, head, sm((t - 1.4) / 0.5)); else if (t < 2.6) tn = wave; else if (t < 3.1) tn = lerp2(wave, gripN, sm((t - 2.6) / 0.5)); else if (t < 3.5) { tn = gripN; holdN = gripN; } else if (t < 3.9) tn = lerp2(gripN, knee, sm((t - 3.5) / 0.4)); else { tn = knee; holdN = knee; }
  const tnD = plant === 3 && f >= 20 && f <= 35 ? toDes([tn[0] + 26, tn[1] - 18]) : toDes(tn), armFault = plant === 1 && f >= 60 && f <= 80 ? 1 : plant === 2 && f >= 90 && f <= 110 ? 2 : 0;
  return <AbsoluteFill style={{ background: "#c9d6dc" }}><canvas width={W} height={H} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    const p = new Pen(g), cy = SEAT_Y - bump; g.fillStyle = "#8a8f88"; g.fillRect(0, 1560, W, H - 1560);
    p.poly([[SEAT_X - 220, cy - 300], [SEAT_X - 150, cy - 300], [SEAT_X - 120, cy + 10], [SEAT_X - 200, cy + 10]], "#6e4a32", 6);      /* (the seat's back) */
    g.save(); g.translate(px, py); g.scale(K, K); g.translate(-300, -975); bodySide(new Pen(g), DRIVER, { mode: "sit", seed: 41, sitHands: [tnD, toDes(holdF)], armFault }); g.restore();      /* (the figure's own transform: the log below maps through exactly this) */
    const log = { f, S: toPic(LAST_SIDE.shoulder), elbows: LAST_SIDE.elbows.map(toPic), hands: LAST_SIDE.hands.map(toPic), crown: toPic([0, LAST_SIDE.crown])[1], seg: LAST_SIDE.armSeg * K, thigh: toPic([0, LAST_SIDE.hip[1] + LAST_SIDE.legW / 2])[1], seat: cy, holdN, holdF };
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(0, 0);
    p.poly([[SEAT_X - 200, cy], [SEAT_X + 120, cy], [SEAT_X + 120, cy + 40], [SEAT_X - 200, cy + 40]], "#6e4a32", 6);      /* (the seat cushion: his thighs lie on its top) */
    p.poly([[SEAT_X - 320, cy + 20], [SEAT_X + 520, cy + 20], [SEAT_X + 560, cy + 160], [SEAT_X + 540, cy + 260], [SEAT_X - 330, cy + 260], [SEAT_X - 350, cy + 160]], "#4e5848", 7);      /* (the car's side, over his legs) */
    for (const x of [SEAT_X - 200, SEAT_X + 400]) { p.ell(x, cy + 270, 70, 70, "#2a2a2a", 7); p.ell(x, cy + 270, 26, 26, "#8a8a84", 4); }
    p.stroke([[wc[0] + 60, cy + 40], wc], 10, "#2a2a2a"); g.save(); g.lineWidth = 9; g.strokeStyle = "#1e1e1e"; g.beginPath(); g.ellipse(wc[0], wc[1], wr * 0.32, wr, turn, 0, Math.PI * 2); g.stroke(); g.restore();      /* (the steering column and the wheel) */
    g.restore();
    console.log("RIGSIT " + JSON.stringify(log)); }} /></AbsoluteFill>; };
