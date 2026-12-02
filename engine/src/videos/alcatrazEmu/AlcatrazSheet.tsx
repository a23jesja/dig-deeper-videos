// Alcatraz 1962 (Emu look): the phone-size sheet before the film (the reviewer's script decision, granskning/alcatraz-emu/manus-beslut.md):
// the dummy head (it must read as a fake head, an object, not a sleeping man and not a severed head), the raft with three seated men and
// still paddles, and plates 1, 5 and 8 (blender/deck/alcatraz_set.py). Five parts, each a full phone frame:
//  1 (0-3 s) the dummy head on its pillow, close, inside the cell: the blanket over rolled clothes up to its jaw; the torch's light sweeps in
//    from the bars and settles on it at 0.15 s; the head never moves;
//  2 (3-6.5 s) plate 1, cell block B at night: the night guard at the bars, his torch at his chest, its beam on the hero cell's pillow; a
//    dummy head on each pillow; the light never on a living face;
//  3 (6.5-8.5 s) plate 5, the roof at night: the ventilator with its cover, the lighthouse's beams turning;
//  4 (8.5-11.5 s) plate 8, the bay at night: the raft of raincoats close, three men seated in it, paddles held still at the chest, the raft
//    riding the waves (no stroke: the reviewer's point 1);
//  5 (11.5-14 s) the raft far out on the bay, the lighthouse beam passing behind it (no readable faces or arms).
// With the armlog prop, each held thing's ends and each hand are logged against the holder's mouth (ENDS, in head radii).
import React from "react";
import { AbsoluteFill, useCurrentFrame, getInputProps } from "remotion";
import { LAST_HEAD, LAST_SIDE } from "../emu/toon";
import { UNITS_PER_M } from "../../craft/locomotion/walk";
import { seated, mouthOf, mitten } from "../marathon1904/CarSheet";
import { ShotView, proj, ease, lerp, type Shot, type ShotSpec, type P2 } from "./engine";
import { MORRIS, JOHN, CLARENCE, GUARD, GH, HAIR } from "./cast";
import { pillow, dummyHead, blanketMound, blanketFace, blanketSide, torch, beam, RAFT, raftBack, raftFront, paddle, waterline } from "./props";

export const ALCASHEET_S = 14;
const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
const A0 = 120000.0, X0 = A0 + 2 * 1.62, RX = A0 + 400, VX = RX - 4.0, VY = -1.2, LX = RX + 30, LY = 18.0;
const P2of = (v: number[]): P2 => [v[0], v[1]];
/** px per metre at a world point in a shot (measured across x) */
export const ppm = (id: string, p: [number, number, number]) => { const a = proj(id, [p[0] - 0.1, p[1], p[2]]), b = proj(id, [p[0] + 0.1, p[1], p[2]]); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2; };

/** the dummy heads are drawn at the cast's own head size: a toon head is about twice a real one on the same body */
export const HS = 2.0;
/** a bed seen from the gallery (the bed runs away from us, its pillow at the bars): the pillow, the head lying on it seen from its crown's
 *  end (its chin away from us, along the bed, so the face is foreshortened), and the blanket over rolled clothes as a long mound over the
 *  whole cot from its chin to the bed's foot, its turned-down fold across the chin; lit 0..1 the torch's light on it */
export const bed = (g: CanvasRenderingContext2D, id: string, x0: number, hair: string, lit: number) => {
  const s = ppm(id, [x0 + 0.42, 0.36, 0.47]), hs = s * HS, Q = (x: number, y: number, z: number): P2 => P2of(proj(id, [x0 + x, y, z])), pc = Q(0.42, 0.32, 0.5), hc = Q(0.42, 0.38, 0.66);
  const b0 = Q(0.42, 0.4, 0.6), b1 = Q(0.42, 1.9, 0.6), bl = Math.hypot(b1[0] - b0[0], b1[1] - b0[1]) || 1, dir: P2 = [(b1[0] - b0[0]) / bl, (b1[1] - b0[1]) / bl];      // (the bed's own direction in the picture, from the plate's camera)
  pillow(g, pc, 0.72 * s, 0.26 * s); const YJ = 0.58; blanketFace(g, [Q(0.03, YJ, 0.47), Q(0.18, YJ, 0.72), Q(0.42, YJ, 0.8), Q(0.66, YJ, 0.72), Q(0.81, YJ, 0.47)], lit);      // (the mound's near face behind the head: blanket, not the bare cot)
  g.save(); g.translate(hc[0], hc[1]); g.rotate(Math.atan2(-dir[0], dir[1])); g.scale(1, 0.66); dummyHead(g, [0, 0], hs, { hair, lit, ang: 0 }); g.restore();      // (its crown to us, its chin along the bed)
  const mound = [Q(0.03, YJ, 0.47), Q(0.03, 2.0, 0.47), Q(0.42, 2.03, 0.64), Q(0.81, 2.0, 0.47), Q(0.81, YJ, 0.47), Q(0.66, YJ, 0.72), Q(0.42, YJ, 0.8), Q(0.18, YJ, 0.72)];
  blanketMound(g, mound, [Q(0.42, YJ, 0.8), Q(0.42, 2.03, 0.64)], [[Q(0.03, YJ, 0.47), Q(0.18, YJ, 0.72), Q(0.42, YJ, 0.8), Q(0.66, YJ, 0.72), Q(0.81, YJ, 0.47)], [Q(0.03, YJ + 0.16, 0.47), Q(0.18, YJ + 0.16, 0.71), Q(0.42, YJ + 0.16, 0.79), Q(0.66, YJ + 0.16, 0.71), Q(0.81, YJ + 0.16, 0.47)]], s, lit);
  return { hc, s }; };
/** the hero bed seen from its side, inside the cell (plate "pillow": the camera at the cell's other wall, the bars out of the frame to the
 *  left): the head on its pillow at the left, its crown to the bars, its face turned to us; the blanket over rolled clothes running to the
 *  right along the mattress, pulled up over its jaw; the light comes from the bars, the left */
export const bedSide = (g: CanvasRenderingContext2D, lit: number, id = "pillow", o: { blanket?: boolean } = {}) => { const s = ppm2(id, [X0 + 0.42, 0.36, 0.45]), hs = s * HS, top = P2of(proj(id, [X0 + 0.42, 0.36, 0.45])), baseY = top[1], ang = -1.22;
  const pc: P2 = [top[0] - 0.02 * s, baseY - 0.085 * s], hc: P2 = [top[0] + 0.02 * s, baseY - 0.15 * s - 0.075 * hs], jaw: P2 = [hc[0] - Math.sin(ang) * 0.085 * hs, hc[1] + Math.cos(ang) * 0.085 * hs];
  pillow(g, pc, 0.74 * s, 0.2 * s); dummyHead(g, hc, hs, { hair: HAIR.morris, lit, ang }); if (o.blanket !== false) blanketSide(g, jaw, s, 1.5 * s, baseY + 0.1 * s, lit);
  return { hc, s, jaw, baseY }; };
/** px per metre at a world point in a shot, measured along y (for the side camera, which looks along x) */
export const ppm2 = (id: string, p: [number, number, number]) => { const a = proj(id, [p[0], p[1] - 0.1, p[2]]), b = proj(id, [p[0], p[1] + 0.1, p[2]]); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2; };

/** the night guard at the bars: his torch in his right hand, its beam on the hero cell's pillow; he looks at what he lights */
const headPic = (): P2 => P2of(proj("gallery", [X0 + 0.42, 0.38, 0.66]));
export const BARCOL = "#161a22";
const guardShot = (): Shot => ({ id: "gallery", drift: [1.0, 1.03, 0, 0],
  under: (g) => { for (const [k, hair] of [[1, HAIR.john], [2, HAIR.morris], [3, HAIR.clarence]] as [number, string][]) { const x0 = A0 + k * 1.62; bed(g, "gallery", x0, hair, k === 2 ? 0.3 : 0);
      const s = ppm("gallery", [x0 + 0.42, 0, 0.5]); g.save(); g.filter = "blur(2px)"; g.strokeStyle = BARCOL; g.lineCap = "butt"; g.lineWidth = Math.max(2, 0.026 * s);      // (the bars again over the bed, in the plate's own colour and softness: it lies behind them)
      for (let j = 0; j < 13; j++) { const bx = x0 + 0.04 + j * 0.12, a = proj("gallery", [bx, 0, 0.15]), b = proj("gallery", [bx, 0, 2.06]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      for (const bz of [0.145, 1.075, 2.075]) { const a = proj("gallery", [x0, -0.02, bz]), b = proj("gallery", [x0 + 1.52, -0.02, bz]); g.lineWidth = Math.max(3, 0.055 * s); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      g.restore(); } },
  actors: [{ o: GUARD, h: GH, seed: 61, sharp: true, at: () => [X0 - 0.12, -0.42], rot: (t) => 3 * ease(t / 0.6),
    f: (t) => ({ mode: "stand", facing: 1, look: 1, headTilt: 9 + 2 * Math.sin(t * 2), expr: "neutral", reachR: [380, 652], armKeep: true }),      /* (turned to the cell, his eyes on the pillow he lights) */
    hold: (p, hands, t, toD) => { const g = p.g, H = hands.reduce((b, h) => (Math.hypot(h[0] - 380, h[1] - 652) < Math.hypot(b[0] - 380, b[1] - 652) ? h : b)), tg = toD(headPic()), d = Math.hypot(tg[0] - H[0], tg[1] - H[1]) || 1, dir: P2 = [(tg[0] - H[0]) / d, (tg[1] - H[1]) / d];
      const tip = torch(g, H, dir, 64), kd = Math.hypot(toD([1, 0])[0] - toD([0, 0])[0], toD([1, 0])[1] - toD([0, 0])[1]), rb = 0.42 * ppm("gallery", [X0 + 0.42, 0.4, 0.6]) * kd;
      beam(g, tip, tg, 7, rb, 0.5 + 0.04 * Math.sin(t * 9)); p.dot(H[0], H[1], 15);      // (his hand on the torch, as the rig draws hands; the light's pool covers the pillow and the bed round it)
      if (LOG) { const hd = LAST_HEAD, m: P2 = [hd.x, hd.y + 0.45 * hd.b], r = Math.max(hd.a, hd.b), back: P2 = [H[0] - dir[0] * 16, H[1] - dir[1] * 16], dd = (q: P2) => +(Math.hypot(q[0] - m[0], q[1] - m[1]) / r).toFixed(2);
        console.log("ENDS " + JSON.stringify({ part: "gallery", t: +t.toFixed(2), torchTip: dd(tip), torchBack: dd(back), hands: Math.min(...hands.map(dd)) })); } } }] });

/** the roof: the ventilator's cover on its housing, the lighthouse's two beams turning */
const roofShot = (): Shot => ({ id: "roof", actors: [], drift: [1.0, 1.02, 0, 0],
  over: (g, t) => { const v = proj("roof", [VX, VY, 0.6]), s = ppm("roof", [VX, VY, 0.6]); g.save(); g.fillStyle = "#5e6064"; g.strokeStyle = "#1b1420"; g.lineWidth = Math.max(2, s * 0.02);
      g.beginPath(); g.ellipse(v[0], v[1], 0.5 * s, 0.14 * s, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(v[0], v[1] - 0.04 * s, 0.42 * s, 0.22 * s, 0, Math.PI, 2 * Math.PI); g.fill(); g.stroke(); g.restore();      // (the cover: a shallow dome on a rim)
    const L = P2of(proj("roof", [LX, LY, 19.1])); for (const off of [0, Math.PI]) { const th = t * 1.3 + off, c = Math.cos(th), sn = Math.sin(th), len = 1150 * (0.25 + 0.75 * Math.abs(c)), k = 0.25 + 0.5 * (0.5 + 0.5 * sn);
      beam(g, L, [L[0] + c * 1150, L[1] + 40 * sn], 5, 60 + 40 * (1 - Math.abs(c)), k * Math.min(1, Math.abs(c) * 3), "255,240,200", false); void len; }      // (no spot at the end of a beam: it lights nothing in the sky)
    g.save(); g.globalCompositeOperation = "lighter"; const gl = g.createRadialGradient(L[0], L[1], 0, L[0], L[1], 60); gl.addColorStop(0, "rgba(255,240,200,0.8)"); gl.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gl; g.beginPath(); g.arc(L[0], L[1], 60, 0, 7); g.fill(); g.restore(); } });

/** the raft with the three men at the waterline's middle c, s px per metre: seated (rig step 3), each with his paddle lying still across his
 *  lap in both hands, its blade resting on the raft's tube ahead of him (never in the water, never moved: the raft only rocks on the waves);
 *  every hand and both ends of each paddle are logged against its holder's mouth */
export const MEN: { o: typeof MORRIS; seed: number; x: number; expr: "neutral" | "grin" }[] = [{ o: CLARENCE, seed: 73, x: -1.35, expr: "neutral" }, { o: JOHN, seed: 72, x: 0.0, expr: "neutral" }, { o: MORRIS, seed: 71, x: 1.35, expr: "neutral" }];
export const raft = (g: CanvasRenderingContext2D, c: P2, s: number, t: number, part: string, men = MEN) => { const rock = 0.02 * Math.sin(t * 1.7), bob = 0.025 * Math.sin(t * 2.3 + 0.5), K = s / UNITS_PER_M;
  g.save(); g.translate(c[0], c[1] - bob * s); g.rotate(rock); g.save(); g.filter = "brightness(0.82) saturate(0.85)";
  raftBack(g, s); g.save(); g.beginPath(); g.rect(-1e4, -1e4, 2e4, 1e4 - 0.02 * s); g.clip();      /* (the sitters end at the raft's floor: nothing of them below it, in the water) */ const pads: { h1: P2; h2: P2; grip: P2; end: P2; mouth: P2; r: number; col: string; arms: P2[][] }[] = [];
  for (const m of men) { let h1: P2 = [0, 0], h2: P2 = [0, 0];
    const d = seated(g, m.o, m.seed, s, { x: m.x, top: RAFT.floorTop }, 0, [(Pb, toPic) => { h1 = toPic([Pb.S[0] + Pb.aSeg * 0.95, Pb.S[1] + Pb.aSeg * 1.38]); return h1; }, (Pb, toPic) => { h2 = toPic([Pb.S[0] + Pb.aSeg * 1.35, Pb.S[1] + Pb.aSeg * 1.42]); return h2; }], m.expr);
    const u0 = Math.hypot(h2[0] - h1[0], h2[1] - h1[1]) || 1, u: P2 = [(h2[0] - h1[0]) / u0, (h2[1] - h1[1]) / u0], mo = mouthOf(d.Pb), A = LAST_SIDE;
    pads.push({ h1, h2, grip: [h1[0] - u[0] * 0.22 * s, h1[1] - u[1] * 0.22 * s], end: [h2[0] + u[0] * 0.5 * s, h2[1] + u[1] * 0.5 * s], mouth: d.toPic(mo.at), r: mo.r * K, col: m.o.jacket, arms: A.hands.map((h, i) => [d.toPic(A.shoulder), d.toPic(A.elbows[i]), d.toPic(h)]) }); }
  g.restore(); raftFront(g, s);
  for (const q of pads) { g.save(); g.lineCap = "round"; g.lineJoin = "round"; for (const pts of q.arms) { g.strokeStyle = "#1b1420"; g.lineWidth = 0.05 * s; g.beginPath(); pts.forEach((w, j) => (j ? g.lineTo(w[0], w[1]) : g.moveTo(w[0], w[1]))); g.stroke(); g.strokeStyle = q.col; g.lineWidth = 0.032 * s; g.stroke(); } g.restore();      // (each arm traced again in ink from shoulder to elbow to hand, over the tube: both arms run down together to the lap)
    paddle(g, q.grip, q.end, s); const ang = Math.atan2(q.end[1] - q.grip[1], q.end[0] - q.grip[0]); mitten(g, q.h1, 0.05 * s, ang + Math.PI / 2); mitten(g, q.h2, 0.05 * s, ang + Math.PI / 2); }      // (the paddle across his lap, over the tube's top, its blade lying on the tube ahead of him; his fists on its shaft)
  g.restore(); waterline(g, -RAFT.len * s * 0.55, RAFT.len * s * 0.55, bob * s, t, s); g.restore();      // (the waterline along the raft, moving with it: its reflection and small crests)
  if (LOG) for (const [i, q] of pads.entries()) { const dd = (p: P2) => +(Math.hypot(p[0] - q.mouth[0], p[1] - q.mouth[1]) / q.r).toFixed(2); console.log("ENDS " + JSON.stringify({ part, man: i, t: +t.toFixed(2), grip: dd(q.grip), blade: dd(q.end), hands: Math.min(dd(q.h1), dd(q.h2)) })); } };

const bayShot = (far: boolean): Shot => ({ id: "bay", actors: [], drift: [1.0, 1.0, 0, 0],
  over: (g, t) => { if (far) { const x = 420 + 30 * t, sweep = ease((t - 0.6) / 1.6); beam(g, [-300, 1000], [lerp(-100, 1250, sweep), 1080], 10, 90, 0.55, "255,240,200");      /* (it sweeps the water between the raft and the city, never under the raft) */ raft(g, [x, 1180], 44, t, "far"); }
    else raft(g, [560, 1330], 175, t, "near"); } });

const pillowShot = (): Shot => ({ id: "pillow", actors: [], drift: [1.0, 1.04, 0, 0],
  under: (g, t) => { const hit = ease(t / 0.15), { hc, s } = bedSide(g, 0.3 * hit), b: P2 = [lerp(hc[0] - 0.9 * s, hc[0], hit) + 6 * Math.sin(t * 7) * hit, hc[1] + 4 * Math.sin(t * 5.3) * hit];
    beam(g, [-260, hc[1] - 0.55 * s], b, 26, 0.34 * s, 0.42); } });      // (the torch's light comes in from the bars, out of the frame to the left)

const PARTS: { t0: number; t1: number; label: string; spec: ShotSpec; shot: () => Shot }[] = [
  { t0: 0, t1: 3, label: "1 the dummy head (an object: never moves)", spec: { id: "pillow", t0: 0, t1: 3, plate: "pillow" }, shot: pillowShot },
  { t0: 3, t1: 6.5, label: "2 cell block B at night (plate 1)", spec: { id: "gallery", t0: 3, t1: 6.5, plate: "gallery" }, shot: guardShot },
  { t0: 6.5, t1: 8.5, label: "3 the roof at night (plate 5)", spec: { id: "roof", t0: 6.5, t1: 8.5, plate: "roof" }, shot: roofShot },
  { t0: 8.5, t1: 11.5, label: "4 the raft: paddles held still (plate 8)", spec: { id: "bay", t0: 8.5, t1: 11.5, plate: "bay" }, shot: () => bayShot(false) },
  { t0: 11.5, t1: 14, label: "5 the raft far out on the bay", spec: { id: "bay", t0: 11.5, t1: 14, plate: "bay" }, shot: () => bayShot(true) },
];
export const AlcatrazSheet: React.FC = () => {
  const T = useCurrentFrame() / 30, P = PARTS.find((q) => T >= q.t0 && T < q.t1) ?? PARTS[PARTS.length - 1], t = T - P.t0;
  return <AbsoluteFill style={{ background: "#000" }}>
    <ShotView shot={P.shot()} spec={P.spec} t={t} words={[]} T={T} />
    <div style={{ position: "absolute", left: 24, top: 30, padding: "10px 16px", background: "rgba(255,255,255,0.85)", color: "#1b1420", font: "700 34px Arial" }}>{P.label}</div>
  </AbsoluteFill>; };
