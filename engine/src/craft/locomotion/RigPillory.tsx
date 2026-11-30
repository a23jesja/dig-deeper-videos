// Rig work, step 4 part 3 (the bakers' pillory): a man in the pillory, front view (toon bodyFront, elbows on). He stands behind the board; his
// head comes through in front of it (drawn over the wood), his hands through the hand holes (drawn over the wood), his arms behind it. He
// looks round, winces, tugs (the hands stay in the holes), blinks and talks. Props: plant 0 (clean) or one planted fault: 1 the near wrist
// out of its hole, the hand on the wood (frames 30-50); 2 the board drawn behind him, his arms over the wood (frames 60-80); 3 his neck off its hole, the
// body shifted sideways under the board (frames 90-110). layer: "full" (default), "board" (no man: the reference for the pixel check),
// "bg" (neither). Each frame logs RIGPIL for the measurer (scratchpad tools/pilcheck.py), which also reads the rendered frames.
import React from "react";
import { AbsoluteFill, useCurrentFrame, getInputProps } from "remotion";
import { Pen, bodyFront, LAST_HEAD, LAST_HANDS, LAST_ARMS, LAST_REST, INK, type Outfit, type FrontOpts } from "../../videos/emu/toon";

type P2 = [number, number];
export const RIGPIL_S = 4.0;
const W = 1080, H = 1920, K = 1.35, PX = 540, PY = 1780, HX = 150, BW = 470, BH = 52;
const BAKER: Outfit = { jacket: "#e8dcc4", pants: "#7a6a52", boots: "#3a2a1e", hat: "coif", cap: "#f4f1e8", build: "stout", skin: "#eebc98" };
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: 2.3, armKeep: true, elbow: true, reachFront: true, ...o });
const WOOD = "#9a6a3a", WOOD_D = "#6a4424";
export const RigPillory: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30, ip = getInputProps() as { plant?: number; layer?: string }, plant = Number(ip.plant ?? 0), layer = ip.layer ?? "full";
  return <AbsoluteFill style={{ background: "#c8d0c0" }}><canvas width={W} height={H} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.fillStyle = "#8a8060"; g.fillRect(0, PY, W, H - PY);
    const toPic = (q: P2): P2 => [PX + (q[0] - 300) * K, PY + (q[1] - 975) * K];
    // (a measuring pass: where the head and the neck fall, so the board sits at his neck)
    const cv0 = document.createElement("canvas"); cv0.width = 600; cv0.height = 1000; bodyFront(new Pen(cv0.getContext("2d")!), BAKER, stand({ seed: 131 }));
    const neckY = LAST_HEAD.y + LAST_HEAD.b + 10, holeL: P2 = [300 - HX, neckY], holeR: P2 = [300 + HX, neckY];
    const shift = plant === 3 && f >= 90 && f <= 110 ? 46 : 0, tug = 6 * Math.max(0, Math.sin(t * 5)) * (t > 1.2 && t < 2.4 ? 1 : 0);
    const off = plant === 1 && f >= 30 && f <= 50 ? 56 : 0;
    const opts = stand({ seed: 131, expr: t > 1.2 && t < 2.4 ? "pained" : "nervous", look: Math.sin(t * 1.6) * 0.8, headTilt: 3 * Math.sin(t * 2.3) + tug * 0.6, blink: (f % 47) < 3, reachL: [holeL[0] - off - shift, holeL[1]], reachR: [holeR[0] - shift, holeR[1]] });      /* (the wrists are locked in the holes: the strain shows in the face and the head, never as a hand moving in its hole) */
    const drawMan = (clip?: (g2: CanvasRenderingContext2D) => void) => { g.save(); if (plant !== 9) { g.translate(PX + shift * K, PY); g.scale(K, K); g.translate(-300, -975); }      /* (plant 9, the measurer's own test: the man drawn without his transform while the log keeps the intended one, as in the step 3 bug) */ if (clip) clip(g); bodyFront(new Pen(g), BAKER, opts); g.restore(); };
    const boardC = toPic([300, neckY]), drawBoard = () => { const p = new Pen(g); for (const sd of [-1, 1]) p.poly([[boardC[0] + sd * (BW / 2 - 10) * K, boardC[1]], [boardC[0] + sd * (BW / 2 - 40) * K, boardC[1]], [boardC[0] + sd * (BW / 2 - 40) * K, PY], [boardC[0] + sd * (BW / 2 - 10) * K, PY]], WOOD_D, 6);
      p.poly([[boardC[0] - (BW / 2) * K, boardC[1] - (BH / 2) * K], [boardC[0] + (BW / 2) * K, boardC[1] - (BH / 2) * K], [boardC[0] + (BW / 2) * K, boardC[1] + (BH / 2) * K], [boardC[0] - (BW / 2) * K, boardC[1] + (BH / 2) * K]], WOOD, 7);
      p.stroke([[boardC[0] - (BW / 2) * K, boardC[1]], [boardC[0] + (BW / 2) * K, boardC[1]]], 3, WOOD_D);
      for (const h of [holeL, holeR]) { const c = toPic(h); p.ell(c[0], c[1], 30 * K, 26 * K, "#e8dcc4", 5); p.ell(c[0], c[1], 30 * K, 26 * K, null, 3); } };      /* (the posts, the board, the hand holes with his sleeve's cuff showing in them, so the dark hand reads) */
    if (layer === "bg") return;
    if (layer === "board") { drawBoard(); return; }
    const behind = plant === 2 && f >= 60 && f <= 80;      /* (planted fault 2: the board drawn behind him, his arms and shoulders over the wood) */
    if (behind) { drawBoard(); drawMan(); } else { drawMan(); drawBoard(); }
    const hd = { ...LAST_HEAD };
    if (!behind) drawMan((g2) => { g2.beginPath(); g2.ellipse(hd.x, hd.y, hd.a * 1.08, hd.b * 1.08, 0, 0, Math.PI * 2); g2.clip(); });      /* (his head over the board: it comes through in front) */
    const hands = LAST_HANDS.map((q) => [q[0], q[1]] as P2), r = (5.5 * 2 * hd.a) / 100;
    if (!(plant === 4 && f >= 20 && f <= 45)) { g.save(); g.translate(PX + shift * K, PY); g.scale(K, K); g.translate(-300, -975); const p = new Pen(g); for (const h of hands) p.dot(h[0], h[1], r, INK); g.restore(); }      /* (planted fault 4: his hands left behind the board, the wrists not through the holes) */      /* (his hands through the holes, in front of the wood) */
    const armLen = LAST_ARMS.map((A, i) => { let L = 0; for (let j = 1; j < A.length; j++) L += Math.hypot(A[j][0] - A[j - 1][0], A[j][1] - A[j - 1][1]); return Math.round((L / (LAST_REST[i] || 1)) * 1000) / 1000; });
    const toP = (q: P2): P2 => [PX + shift * K + (q[0] - 300) * K, PY + (q[1] - 975) * K].map((v) => Math.round(v * 10) / 10) as P2;
    console.log("RIGPIL " + JSON.stringify({ f, holes: [toPic(holeL), toPic(holeR)], neckHole: toPic([300, neckY]), hands: hands.map(toP), head: toP([hd.x, hd.y]), headAB: [hd.a * K, hd.b * K], chin: toP([hd.x, hd.y + hd.b]), board: [boardC[0] - (BW / 2) * K, boardC[1] - (BH / 2) * K, boardC[0] + (BW / 2) * K, boardC[1] + (BH / 2) * K], armLen, feet: toP([300, 975]) })); }} /></AbsoluteFill>; };
