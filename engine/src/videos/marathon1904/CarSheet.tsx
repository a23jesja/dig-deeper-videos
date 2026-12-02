// The 1904 Olympic marathon: the car's sheet at phone size, before any film (the reviewer's decision, granskning/marathon-1904/bildlista-beslut.md).
// Top: our own 1904 touring car (car1904.ts) driving along a dusty road, its spoked wheels turning, the road's posts sliding past; the driver
// (Daniel's look) holds the wheel with both hands, Lorz in the rear seat waves, his hand in front of his face (rig step 3); the car takes a
// bump and both go with it; then it coughs black smoke, slows and stops, the wheels stopping with it. Bottom: the same car small and far, as
// it will pass in the wide shots, so it must read as a 1904 car at that size too.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, bodySide, LAST_SIDE, type Outfit, type SideOpts } from "../emu/toon";
import { UNITS_PER_M } from "../../craft/locomotion/walk";
import { CAR, carBack, carFront } from "./car1904";

export const CARSHEET_S = 6;
type P2 = [number, number];
export const DRIVER: Outfit = { jacket: "#b89a6a", pants: "#6a5a44", boots: "#3a2a1e", hat: "coif", cap: "#5a3c26", build: "stout", skin: "#e8b48e", beard: "#5a3a22" };
export const LORZ: Outfit = { jacket: "#f2efe6", pants: "#4a4a52", boots: "#2a2420", hat: "hair", hair: "#2a1a12", build: "adult", skin: "#f0c8a8" };
const sm = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
const PROBES: Record<string, { hipY: number; legW: number; S: P2; aSeg: number; crown: number; knee: P2 }> = {};
const probe = (o: Outfit, seed: number) => { const key = seed + o.jacket; if (PROBES[key]) return PROBES[key]; const cv = document.createElement("canvas"); cv.width = 600; cv.height = 1000;
  bodySide(new Pen(cv.getContext("2d")!), o, { mode: "sit", seed }); PROBES[key] = { hipY: LAST_SIDE.hip[1], legW: LAST_SIDE.legW, S: LAST_SIDE.shoulder, aSeg: LAST_SIDE.armSeg, crown: LAST_SIDE.crown, knee: LAST_SIDE.knee }; return PROBES[key]; };
/** a figure seated on one of the car's cushions (car space: ground y = 0, metres; the picture origin at the car's ground mid-point, s px/m): its
 *  thighs' underside on the cushion's top (rig step 3's placement), its hands at picture targets (or resting on the knee) */
export const seated = (g: CanvasRenderingContext2D, o: Outfit, seed: number, s: number, seat: { x: number; top: number }, bump: number, hands: (P2 | ((Pb: ReturnType<typeof probe>, toPic: (q: P2) => P2) => P2) | null)[], expr?: SideOpts["expr"]) => {
  const Pb = probe(o, seed), K = s / UNITS_PER_M, px = seat.x * s, py = -(seat.top + bump) * s - (Pb.hipY + Pb.legW / 2 - 975) * K;      // (rig step 3's placement: his thighs' underside on the cushion's top)
  const toDes = (q: P2): P2 => [(q[0] - px) / K + 300, (q[1] - py) / K + 975], toPic = (q: P2): P2 => [px + (q[0] - 300) * K, py + (q[1] - 975) * K];
  const hs = hands.map((h) => (h === null ? null : typeof h === "function" ? toDes(h(Pb, toPic)) : toDes(h)));
  g.save(); g.translate(px, py); g.scale(K, K); g.translate(-300, -975); bodySide(new Pen(g), o, { mode: "sit", seed, sitHands: hs, ...(expr ? { expr } : {}) }); g.restore();
  return { toPic, Pb }; };
/** the whole car with its two passengers at time t: spin (metres rolled), bump, smoke; the steering wheel where the driver's arms reach it (rig step 3: S + 1.25 arm parts forward) */
export const carWithCrew = (g: CanvasRenderingContext2D, s: number, t: number, o: { spin: number; bump: number; smoke: number; cough: boolean; dust: number; wave: boolean; lorz?: boolean; exprD?: SideOpts["expr"]; exprL?: SideOpts["expr"] }): { handMouth: number } => {
  carBack(g, s, { bump: o.bump });
  const Pd = probe(DRIVER, 41), K = s / UNITS_PER_M, dpx = CAR.seatF.x * s, dpy = -(CAR.seatF.top + o.bump) * s - (Pd.hipY + Pd.legW / 2 - 975) * K, dPic = (q: P2): P2 => [dpx + (q[0] - 300) * K, dpy + (q[1] - 975) * K];
  const wc = dPic([Pd.S[0] + Pd.aSeg * 1.25, Pd.S[1] + Pd.aSeg * 0.55]), wr = Pd.aSeg * 0.42 * K, turn = 0.25 * Math.sin(t * 2.2), rim = (a: number): P2 => [wc[0] + Math.cos(a + turn) * wr * 0.32, wc[1] + Math.sin(a + turn) * wr];
  seated(g, DRIVER, 41, s, CAR.seatF, o.bump, [rim(-Math.PI / 2 + 0.3), rim(Math.PI / 2 - 0.6)], o.exprD);      // (the driver: both hands on the wheel's rim, turning with it)
  if (o.lorz === false) { carFront(g, s, { spin: o.spin, bump: o.bump, smoke: o.smoke, cough: o.cough, dust: o.dust, t, wheel: [wc[0] / s, -wc[1] / s] }); g.save(); g.lineWidth = Math.max(3, s * 0.03); g.strokeStyle = "#1e1e1e"; g.beginPath(); g.ellipse(wc[0], wc[1], wr * 0.32, wr, turn, 0, Math.PI * 2); g.stroke(); g.restore(); return { handMouth: 99 }; }      // (the driver alone)
  const lz = seated(g, LORZ, 52, s, CAR.seatR, o.bump, [o.wave ? (Pb, toPic) => toPic(waveTarget(Pb, t)) : null, null], o.exprL);      // (Lorz: his near hand held out forward at chest height, waving to and fro, far from his face; the far one on his knee)
  const hand = lz.toPic(LAST_SIDE.hands[0]), m = mouthOf(lz.Pb), mouth = lz.toPic(m.at), rPic = m.r * (s / UNITS_PER_M);
  if (o.wave) { mitten(g, hand, 0.1 * s, Math.sin(t * 9) * 0.35);      // (his hand drawn open, a mitten with its thumb, over the rig's hand point)
    g.save(); g.strokeStyle = "#1b1420"; g.lineCap = "round"; g.lineWidth = Math.max(3, 0.018 * s); g.globalAlpha = 0.8; for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) { const r = (0.17 + 0.06 * j) * s; g.beginPath(); g.arc(hand[0], hand[1] - 0.03 * s, r, sd > 0 ? -0.55 : Math.PI - 0.25, sd > 0 ? 0.25 : Math.PI + 0.55); g.stroke(); } g.restore(); }      // (wave lines either side of the hand: it reads as a wave on a phone)
  const ratio = Math.hypot(hand[0] - mouth[0], hand[1] - mouth[1]) / rPic;
  carFront(g, s, { spin: o.spin, bump: o.bump, smoke: o.smoke, cough: o.cough, dust: o.dust, t, wheel: [wc[0] / s, -wc[1] / s - 0 * o.bump] });
  g.save(); g.lineWidth = Math.max(3, s * 0.03); g.strokeStyle = "#1e1e1e"; g.beginPath(); g.ellipse(wc[0], wc[1], wr * 0.32, wr, turn, 0, Math.PI * 2); g.stroke(); g.restore();
  return { handMouth: ratio }; };
/** the side-view head's mouth and radius in design units, estimated from the rig's own shoulder and crown (the head's radius taken large, so
 *  the distance rule errs safe): the head's height is 0.84 of crown-to-shoulder, its centre a radius below the crown, the mouth a radius
 *  forward and 0.45 radius below the centre */
export const mouthOf = (Pb: { S: P2; crown: number }) => { const r = 0.5 * (Pb.S[1] - Pb.crown); return { r, at: [300 + 0.7 * r, Pb.crown + r * 1.45] as P2 }; };
/** where Lorz's waving hand goes: forward and a little below his shoulder (chest height), moving to and fro 0.07 m */
export const waveTarget = (Pb: { S: P2; aSeg: number }, t: number): P2 => [Pb.S[0] + Pb.aSeg * 1.9 + 0.12 * Pb.aSeg * Math.sin(t * 9), Pb.S[1] + Pb.aSeg * 0.05];      // (film: at shoulder height (below the chin), arm nearly straight forward, so the hand shows above the front seat back)
/** an open hand seen from the side: a mitten with its thumb up, tipped by ang */
export const mitten = (g: CanvasRenderingContext2D, c: P2, r: number, ang: number) => { g.save(); g.translate(c[0], c[1]); g.rotate(ang - 0.25); const p = new Pen(g);
  p.poly([[-0.55 * r, 0.55 * r], [-0.6 * r, -0.5 * r], [-0.3 * r, -1.05 * r], [0.2 * r, -1.0 * r], [0.45 * r, -0.4 * r], [0.5 * r, 0.5 * r]], "#f0c8a8", Math.max(2.5, r * 0.18));
  p.poly([[0.42 * r, -0.05 * r], [0.95 * r, -0.45 * r], [1.05 * r, -0.2 * r], [0.5 * r, 0.25 * r]], "#f0c8a8", Math.max(2, r * 0.15)); g.restore(); };      // (the wheel itself, as rig step 3 draws it, over the hands' far side)

export const CarSheet: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const v = (u: number) => (u < 3.6 ? 9 : u < 4.6 ? 9 * (1 - sm((u - 3.6) / 1.0)) : 0);      // (m/s: driving, then it coughs and slows to a stop)
  let x = 0; for (let k = 0; k < Math.round(t * 30); k++) x += v(k / 30) / 30;
  const bump = t > 1.4 && t < 1.7 ? 0.06 * Math.sin(((t - 1.4) / 0.3) * Math.PI) : 0, cough = t > 3.3 && t < 4.8, moving = v(t) > 0.2;
  return <AbsoluteFill style={{ background: "#e8dcc0" }}><AbsoluteFill><canvas width={1080} height={1920} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const sky = g.createLinearGradient(0, 0, 0, 900); sky.addColorStop(0, "#a8c4dc"); sky.addColorStop(1, "#e8dcc0"); g.fillStyle = sky; g.fillRect(0, 0, 1080, 900);
    g.fillStyle = "#c8b08a"; g.fillRect(0, 900, 1080, 260); g.fillStyle = "#b89a72"; g.fillRect(0, 1060, 1080, 40);      // (the dusty road)
    const s = 250, gy = 1080; for (let i = -2; i < 8; i++) { const px = ((i * 2.4 - x) % 19.2 + 19.2) % 19.2 * s / 2.4 * 0.5 - 100; g.fillStyle = "#8a6a44"; g.fillRect(px, gy - 1.05 * s, 0.06 * s, 0.5 * s); g.strokeStyle = "#1b1420"; g.lineWidth = 4; g.strokeRect(px, gy - 1.05 * s, 0.06 * s, 0.5 * s); }      // (the fence back along the field: its posts stand above the car's chassis line, hidden by its body, never between the wheels)      // (posts sliding past: the car moves)
    g.fillStyle = "#1b1420"; g.font = "900 40px Arial"; g.fillText(t < 3.3 ? "1904 car: driving, bump" : moving ? "coughs, slows" : "stopped", 40, 70);
    g.save(); g.translate(560, gy); const hm = carWithCrew(g, s, t, { spin: x, bump, smoke: moving ? 1 : 0.4, cough, dust: moving ? 0.8 * Math.min(1, v(t) / 9) : 0, wave: t > 0.4 && t < 3.0 }); g.restore(); console.log("HANDMOUTH " + JSON.stringify({ f: Math.round(t * 30), r: +hm.handMouth.toFixed(2), wave: t > 0.4 && t < 3.0 })); g.fillStyle = "#1b1420"; g.font = "700 34px Arial"; g.fillText(t > 0.4 && t < 3.0 ? `hand to mouth: ${hm.handMouth.toFixed(1)} head radii` : "", 40, 130);
    g.fillStyle = "#c8b08a"; g.fillRect(0, 1500, 1080, 200); g.fillStyle = "#1b1420"; g.fillText("far, as in a wide shot", 40, 1450);
    g.save(); g.translate(-200 + x * 42, 1640);      /* (once across the picture, no wrap) */ carWithCrew(g, 70, t, { spin: x, bump: 0, smoke: 1, cough: false, dust: 0.8, wave: true }); g.restore();
  }} /></AbsoluteFill></AbsoluteFill>; };
