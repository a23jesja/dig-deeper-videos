// Short 3: "London Bakers Hid a Trapdoor in Their Tables (1327)", in the Emu look: code-drawn toon figures and toon props over our own Blender
// day plates (the bakehouse at x 150, y 60; the street at x 200). Built from the script decision of 30 Nov (granskning/bakers-1327/manus-beslut.md).
// Every reaching arm keeps its length (armKeep); every move eases (soft) over enough frames that no hand steps more than ~150 px a frame; the dough
// keeps a ledger (it shrinks only on a pinch, the basket fills by the same pieces); nothing moves without a visible cause.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, fxPuff, fxBurst, INK, bodyFront, LAST_HANDS, LAST_HEAD, LAST_ARMS, LAST_REST, curve, mix, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, armlog, type Shot, type Actor, type P2, type V3 } from "./engine";
import { SIR_DIGSWORTH, BAKER, BOY, BAKER2, SERJEANT, folk } from "./looks";
import { WORDS, END, talkOf, dough, pinch, tableTop, onTop, tableUnder, basket, bowl, tinyLoaf, loaf, peel, mace, recordBook, bookLine, cart, pilloryPost, pilloryBoard, pigeon, bakerySign, gateDoors, SEAM, DOUGH, CLOTH } from "./cast";

const L0 = 2.3;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, ...o });
const still = (x: number, y: number) => () => [x, y] as [number, number];
type Fr = { ft: number[]; k: number };
const frameOf = (id: string, x: number, y: number, h: number, z = 0): Fr => { const ft = proj(id, [x, y, z]), hd = proj(id, [x, y, z + h]); return { ft, k: (ft[1] - hd[1]) / 835 }; };
const toPic = (F: Fr, d: P2): P2 => [F.ft[0] + (d[0] - 300) * F.k, F.ft[1] + (d[1] - 985) * F.k];
const toDes = (F: Fr, q: P2): P2 => [(q[0] - F.ft[0]) / F.k + 300, (q[1] - F.ft[1]) / F.k + 985];
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const mixP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const soft = (u: number) => 0.5 * clamp(u) + 0.5 * ease(u);
const fxBurstC = (p: Pen, u: number, col?: string) => { p.g.save(); p.g.translate(-250, -250); fxBurst(p, u, col); p.g.restore(); };
const fxPuffC = (p: Pen, u: number) => { p.g.save(); p.g.translate(-150, -180); fxPuff(p, u); p.g.restore(); };
let SCR: Pen | null = null;
const SEED_OF = new Map<Outfit, number>([[BAKER, 131], [BOY, 137], [SIR_DIGSWORTH, 3], [BAKER2, 149], [SERJEANT, 151]]);
const handsOf = (o: Outfit, f: FrontOpts): P2[] => { if (!SCR) { const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(600, 1000) : document.createElement("canvas"); SCR = new Pen(cv.getContext("2d") as CanvasRenderingContext2D); }
  bodyFront(SCR, o, { seed: SEED_OF.get(o) ?? 1, ...f }); return LAST_HANDS.map((q) => [q[0], q[1]] as P2); };
/** a point on an arc about a figure's shoulder (design space): angle a (deg, 0 right, 90 down), r a share of the arm's length */
const arc = (o: Outfit, f: FrontOpts, i: number, a: number, r: number): P2 => { handsOf(o, f); const S = LAST_ARMS[i][0], L = LAST_REST[i], t = (a * Math.PI) / 180; return [S[0] + r * L * Math.cos(t), S[1] + r * L * Math.sin(t)]; };
/** redraw a figure's arms (side indices) over something drawn after it (a table top), in the toon's own style, inside a picture clip */
const armsOver = (g: CanvasRenderingContext2D, F: Fr, o: Outfit, f: FrontOpts, sides: number[], clip: P2[], front = true) => { handsOf(o, f); const u = (2 * LAST_HEAD.a) / 100, p = new Pen(g);
  g.save(); g.beginPath(); clip.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip();
  for (const i of sides) { const A = LAST_ARMS[i]; if (!A) continue; const c = curve(A[0], A[1], A[2]).map((q) => toPic(F, q)); if (front) p.stroke(c, 9 * u * F.k, "#e9e6f2"); p.stroke(c, 5.2 * u * F.k, mix(o.jacket, INK, 0.5)); const h = toPic(F, A[2]); p.dot(h[0], h[1], 5.5 * u * F.k); }
  g.restore(); };
/** a forearm in a sleeve coming into the picture from 'from' (off the edge) to the hand h; r: the hand's radius in px */
const sleeve = (g: CanvasRenderingContext2D, from: P2, h: P2, r: number, cloth: string, skin = "#f0c0a0") => { const p = new Pen(g), dx = h[0] - from[0], dy = h[1] - from[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = r * 1.25, cut: P2 = [h[0] - (dx / L) * r * 0.9, h[1] - (dy / L) * r * 0.9];
  p.poly([[from[0] + nx * w * 1.15, from[1] + ny * w * 1.15], [cut[0] + nx * w, cut[1] + ny * w], [cut[0] - nx * w, cut[1] - ny * w], [from[0] - nx * w * 1.15, from[1] - ny * w * 1.15]], cloth, Math.max(4, r * 0.14));
  p.ell(h[0], h[1], r, r * 0.9, skin, Math.max(4, r * 0.14)); armlog(`sleeve${Math.round(from[0])}_${Math.round(from[1])}`, [h]); };

// ---- sizes and places ----
const SIRH = 1.78, BAKH = 1.74, BOYH = 1.25, B2H = 1.7, SERH = 1.9, FOLKH = 1.66;
const BX = 150.0, BY = 60.0;
/** the moulding table in the bakehouse: its top 1.4 x 0.75 m at 0.85 m, a cloth hanging over its front to the floor */
const TX0 = BX - 0.4, TX1 = BX + 1.0, TY0 = BY + 0.05, TY1 = BY + 0.8, TZ = 0.85;
const topQuad = (id: string): P2[] => [P(id, [TX0, TY1, TZ]), P(id, [TX1, TY1, TZ]), P(id, [TX1, TY0, TZ]), P(id, [TX0, TY0, TZ])];
/** the table from the front: its top, the cloth over its front edge down to 0.12 m off the floor; lift 0-1 raises the cloth's middle (s7, s13) */
const drawTable = (g: CanvasRenderingContext2D, id: string, lift = 0) => { const q = topQuad(id), th = pxm(id, [TX0, TY0, TZ]) * 0.05; tableTop(g, q, th, true);
  const l0 = P(id, [TX0, TY0, TZ]), r0 = P(id, [TX1, TY0, TZ]), l1 = P(id, [TX0, TY0 - 0.02, 0.12]), r1 = P(id, [TX1, TY0 - 0.02, 0.12]), p = new Pen(g);
  if (lift < 0.01) { p.poly([[l0[0], l0[1] + th], [r0[0], r0[1] + th], r1, l1], CLOTH, 6); for (let i = 1; i < 5; i++) { const a = mixP(l0, r0, i / 5), b = mixP(l1, r1, i / 5); p.stroke([[a[0], a[1] + th], b], 2.5, "#c9c2b0"); } return; }
  const mid = mixP(l1, r1, 0.5), up: P2 = [mid[0], lerp(mid[1], l0[1] + th + 30, lift)];
  p.poly([[l0[0], l0[1] + th], [r0[0], r0[1] + th], r1, [lerp(r1[0], up[0], 0.35), lerp(r1[1], up[1], 0.9)], up, [lerp(l1[0], up[0], 0.35), lerp(l1[1], up[1], 0.9)], l1], CLOTH, 6); };
/** the dough ledger: pieces pinched away from Sir's dough by film time T (s8 twice, s10 once), and the boy's basket's pieces */
const PINCH_T = [17.05, 17.95, 20.75];
const sirPieces = (T: number) => PINCH_T.filter((x) => T >= x).length;
const basketN = (T: number) => 6 + (T >= 1.55 ? 1 : 0) + sirPieces(T);      // (half full before the film; the hook's pinch from someone's dough at 1.55 s)
const SIR_DOUGH = 0.105;      // (its radius in metres, whole)
const doughR = (T: number) => SIR_DOUGH * Math.sqrt(1 - 0.16 * sirPieces(T));

// ---- s1 (0-2.6) and s8, s10: under the table, the boy and the little door ----
/** the boy seated under the table in these shots: his right hand's reach decides where the hole is */
const UB: [number, number] = [BX + 0.22, BY + 0.55];
const ubF = () => frameOf("s1", UB[0], UB[1], BOYH);
const UBPOSE = (o: Partial<FrontOpts> = {}) => stand({ mode: "sit", sitK: 1, facing: 0, ...o });
/** the hole (picture): straight up beside his head, at 0.85 of his arm from the right shoulder */
const HOLE = (): P2 => toPic(ubF(), arc(BOY, UBPOSE(), 1, -52, 0.9));
const HW = 120;
const BASKET_AT = (): P2 => { const F = ubF(); return toPic(F, [430, 905]); };
type UnderPlan = { open: (t: number) => number; hand: (t: number) => P2; holding: (t: number) => boolean; sag: (t: number) => number };
const underShot = (id: string, plan: UnderPlan, expr: (t: number) => FrontOpts["expr"], talkIds: string[] = [], extra?: (g: CanvasRenderingContext2D, t: number) => void): Shot => ({ id, blur: 1.5, focus: 1.2, drift: [1.3, 1.34, 0, 0],      /* (pushed in on the boy, the hole and the dough: they read at phone size) */
  under: (g, t) => { const h = HOLE(), yb = h[1] + HW * 0.95; tableUnder(g, -40, 1120, -40, yb, h, HW, plan.open(t), plan.sag(t), false); const p = new Pen(g);
    for (const [x0, x1] of [[-40, 120], [960, 1120]] as [number, number][]) { p.poly([[x0, yb], [x1, yb], [x1 + (x0 < 0 ? 30 : -30), 1960], [x0, 1960]], "#efe6d0", 6); for (let k = 1; k < 3; k++) p.stroke([[x0 + ((x1 - x0) * k) / 3, yb], [x0 + ((x1 - x0) * k) / 3 + 10, 1960]], 3, "#d6ccb4"); }
    for (const x of [150, 890]) p.poly([[x, yb], [x + 46, yb], [x + 52, 1960], [x - 6, 1960]], "#8a5a32", 6);
    const gr = g.createRadialGradient(-100, 1000, 50, -100, 1000, 1300); gr.addColorStop(0, "rgba(255,150,60,0.30)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); },
  actors: [{ o: BOY, h: BOYH, seed: 137, sharp: true, at: still(UB[0], UB[1]), f: (t) => { const F = ubF(); return UBPOSE({ expr: expr(t), look: -0.2, reachR: toDes(F, plan.hand(t)), reachFront: false, reachL: [230, 760] }); },
    talk: (t) => talkOf(talkIds, t + (SPECS.find((s) => s.id === id)?.t0 ?? 0)),
    hold: (p, h, t) => { if (plan.holding(t)) pinch(p, [h[1][0], h[1][1] + 6], 22); } }],
  over: (g, t) => { const T = t + (SPECS.find((s) => s.id === id)?.t0 ?? 0), b = BASKET_AT(); basket(new Pen(g), b, 300, basketN(T)); const gr = g.createRadialGradient(-80, 900, 40, -80, 900, 1200); gr.addColorStop(0, "rgba(255,160,70,0.16)"); gr.addColorStop(1, "rgba(255,160,70,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); extra?.(g, t); } });
/** the knob's picture point at a given opening */
const knobAt = (open: number): P2 => { const h = HOLE(); return [h[0] + HW * 0.7 - open * HW * 2.05, h[1]]; };
const s1 = underShot("s1", {
  open: (t) => lerp(0.5, 1, soft(t / 0.14)),
  hand: (t) => { const h = HOLE(), k = knobAt(lerp(0.5, 1, soft(t / 0.14))), up: P2 = [h[0], h[1] - 4], bk: P2 = [BASKET_AT()[0], BASKET_AT()[1] - 40];
    return t < 0.3 ? k : t < 0.55 ? mixP(knobAt(1), up, soft((t - 0.3) / 0.25)) : t < 1.3 ? up : t < 1.62 ? mixP(up, bk, soft((t - 1.3) / 0.32)) : mixP(bk, [h[0] + 80, h[1] + 260], soft((t - 1.75) / 0.3)); },
  holding: (t) => t > 1.3 && t < 1.62, sag: (t) => (t < 0.3 ? 0.4 : t < 1.3 ? 0.4 + 0.5 * soft((t - 0.3) / 0.6) : 0.35) }, (t) => (t < 1.3 ? "grin" : "smile"));

// ---- s2 (2.6-4.8): the door swings open in Sir's hand; he stands in the doorway with the bowl ----
const DOOR_H: V3 = [BX - 2.5, BY - 1.4, 0], DOOR_W = 1.0, DOOR_T = 2.1;
const leafPts = (id: string, open: number): P2[] => { const th = (open * 95 * Math.PI) / 180, fx = DOOR_H[0] + Math.sin(th) * DOOR_W, fy = DOOR_H[1] + Math.cos(th) * DOOR_W;
  return [P(id, [DOOR_H[0], DOOR_H[1], DOOR_T]), P(id, [fx, fy, DOOR_T]), P(id, [fx, fy, 0]), P(id, [DOOR_H[0], DOOR_H[1], 0])]; };
const drawLeaf = (g: CanvasRenderingContext2D, id: string, open: number) => { const q = leafPts(id, open), p = new Pen(g); p.poly(q, "#7a5232", 6); for (let i = 1; i < 4; i++) { const u = i / 4; p.stroke([mixP(q[0], q[3], u), mixP(q[1], q[2], u)], 3, "#5a3a20"); } return mixP(q[1], q[2], 0.5); };
const SIRDOOR: [number, number] = [BX - 2.62, BY - 0.92];
const s2Open = (t: number) => soft((t - 0.1) / 0.32);
const s2: Shot = { id: "s2", blur: 1.5, focus: 2.5, drift: [1.0, 1.04, 0, 0],
  actors: [{ o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIRDOOR[0], SIRDOOR[1]), f: (t) => { const F = frameOf("s2", SIRDOOR[0], SIRDOOR[1], SIRH), push = t < 0.42, edge = toDes(F, mixP(leafPts("s2", s2Open(t))[1], leafPts("s2", s2Open(t))[2], 0.5)), lift = soft((t - 0.75) / 0.35);
      const bowlR: P2 = [345, lerp(600, 545, lift)], bowlL: P2 = [255, lerp(600, 545, lift)];
      return stand({ facing: 1, expr: t < 0.6 ? "neutral" : "smile", reachL: bowlL, reachR: push ? edge : mixP(edge, bowlR, soft((t - 0.42) / 0.25)), reachFront: true }); },      /* (his hand on the door's edge from the first frame) */
    hold: (p, h, t) => { const m: P2 = [(h[0][0] + h[1][0]) / 2, Math.max(h[0][1], h[1][1]) - 8]; if (t < 0.42) bowl(p, [h[0][0] + 45, h[0][1] - 8], 120, 1); else bowl(p, t < 0.67 ? [lerp(h[0][0] + 45, m[0], soft((t - 0.42) / 0.25)), m[1]] : m, 120, 1); } }],
  over: (g, t) => { drawLeaf(g, "s2", s2Open(t)); } };

// ---- s3 (4.8-7.45): wide: three townsfolk wait with bowls; the baker draws a loaf from the oven on his peel ----
const MOUTH: V3 = [BX - 1.3, BY + 0.76, 0.98];
const BAK3: [number, number] = [BX - 0.65, BY + 0.35];
const s3Draw = (t: number) => soft((t - 0.35) / 0.9);      // (the peel drawn out of the oven)
const s3: Shot = { id: "s3", blur: 1.5, focus: 3, drift: [1.0, 1.03, 0, 0],
  actors: [
    ...([[BX - 1.4, BY - 0.4, 1], [BX - 0.9, BY - 0.65, 2], [BX - 0.4, BY - 0.9, 3]] as [number, number, number][]).map(([x, y, i]): Actor => ({ o: folk(i), h: FOLKH - 0.04 * i, seed: 200 + 7 * i, sharp: true, at: still(x, y),
      f: (t) => stand({ facing: 0, expr: i === 2 ? "smile" : "neutral", look: -0.6, headTilt: 3 * Math.sin(t * 2.4 + i), reachL: [250, 610], reachR: [350, 610], reachFront: true }),
      hold: (p, h) => bowl(p, [(h[0][0] + h[1][0]) / 2, h[0][1] - 10], 110, 1) })),
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK3[0], BAK3[1]), f: (t) => { const F = frameOf("s3", BAK3[0], BAK3[1], BAKH), m = toDes(F, P("s3", MOUTH)), d = s3Draw(t), grip = mixP(mixP(m, [300, 600], 0.62), [190, 640], d);
        return stand({ facing: -1, expr: t > 1.4 ? "grin" : "neutral", look: -0.8, reachL: grip, reachR: [grip[0] + 70, grip[1] + 8], reachFront: true }); },
      hold: (p, h, t) => { const F = frameOf("s3", BAK3[0], BAK3[1], BAKH), m = toDes(F, P("s3", MOUTH)), a = (Math.atan2(m[1] - h[0][1], m[0] - h[0][0]) * 180) / Math.PI, d = s3Draw(t), len = Math.hypot(m[0] - h[0][0], m[1] - h[0][1]) * (1 - 0.0 * d);
        peel(p, h[0], a, len - 60, 1); const blade: P2 = [h[0][0] + Math.cos((a * Math.PI) / 180) * (len - 15), h[0][1] + Math.sin((a * Math.PI) / 180) * (len - 15)]; if (d > 0.08) loaf(p, [blade[0], blade[1] - 16], 0.8); } }] };

// ---- s4 (7.45-10.15): over the table: Sir lifts the cloth off his bowl and tips the dough onto the seam; the baker's grin widens ----
const SIR4: [number, number] = [TX0 + 0.08, BY - 0.6], BAK4: [number, number] = [BX + 0.55, BY + 1.12];
const seamAt = (id: string): P2 => onTop(topQuad(id), SEAM[0], SEAM[1]);
const s4Tip = (t: number) => soft((t - 1.0) / 0.35);
const s4: Shot = { id: "s4", blur: 1.5, focus: 2.2, drift: [1.0, 1.04, 0, 0], under: (g) => drawTable(g, "s4"),
  actors: [
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK4[0], BAK4[1]), clip: () => { const q = topQuad("s4"); return [[0, 0], [1080, 0], [1080, q[1][1]], [q[1][0], q[1][1]], [q[0][0], q[0][1]], [0, q[0][1]]]; },
      f: (t) => stand({ facing: 0, expr: t < 1.4 ? "grin" : "whistle", look: -0.7, headTilt: 4 * Math.sin(t * 5) * soft((t - 1.4) / 0.3), reachL: [215, 690], reachR: [385, 690], reachFront: true }), talk: () => 0 },
    { o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR4[0], SIR4[1]), talk: (t) => talkOf(["s3"], t + 7.45),
      f: (t) => { const F = frameOf("s4", SIR4[0], SIR4[1], SIRH), s = toDes(F, seamAt("s4")), over: P2 = [s[0] - 40, s[1] - 120], tip = s4Tip(t), lift = soft((t - 0.25) / 0.3);
        const bowlHand: P2 = t < 0.85 ? [360, 560] : mixP([360, 560], over, soft((t - 0.85) / 0.25)), cloth: P2 = t < 0.25 ? [380, 520] : t < 0.6 ? mixP([380, 520], [470, 430], lift) : mixP([470, 430], [250, 600], soft((t - 0.6) / 0.3));
        return stand({ facing: 1, expr: t < 1.6 ? "smile" : "neutral", look: 0.6, reachR: bowlHand, reachL: t < 0.95 ? cloth : [250, 600], reachFront: true, headTilt: 3 * tip }); },
      hold: (p, h, t) => { const tip = s4Tip(t), c: P2 = [h[1][0] - 20, h[1][1] - 6]; p.g.save(); p.g.translate(c[0], c[1]); p.g.rotate((-70 * tip * Math.PI) / 180); bowl(p, [0, 0], 120, t < 0.3 ? 1 : 0); p.g.restore();
        if (t > 0.3 && t < 0.95) { const ch = h[0]; p.poly([[ch[0] - 50, ch[1] + 4], [ch[0] - 20, ch[1] - 30], [ch[0] + 40, ch[1] - 26], [ch[0] + 50, ch[1] + 8], [ch[0], ch[1] + 30]], CLOTH, 4); } } }],
  over: (g, t) => { const s = seamAt("s4"), r = doughR(9) * pxm("s4", [BX, BY + 0.4, TZ]), fall = s4Tip(t);
    if (fall > 0.5) { const F = frameOf("s4", SIR4[0], SIR4[1], SIRH), hs = handsOf(SIR_DIGSWORTH, stand({ facing: 1, reachR: mixP([360, 560], [toDes(F, s)[0] - 40, toDes(F, s)[1] - 120], 1), reachFront: true })), b = toPic(F, hs[1]), u = soft((fall - 0.5) / 0.5);
      dough(new Pen(g), mixP([b[0], b[1] + 10], s, u), r, u > 0.95 ? 0.2 : 0); }
    const q = topQuad("s4"); armsOver(g, frameOf("s4", BAK4[0], BAK4[1], BAKH), BAKER, stand({ facing: 0, reachL: [215, 690], reachR: [385, 690], reachFront: true }), [0, 1], [q[0], q[1], [q[2][0], q[2][1] + 200], [q[3][0], q[3][1] + 200]]); } };

// ---- s5 (10.15-12.8): from above: the baker's hands slap the dough down over the seam; flour puffs; the seam shows round it ----
const s5Slap = (t: number) => (t < 0.32 ? 0 : t < 0.5 ? soft((t - 0.32) / 0.18) : 1 - 0.85 * soft((t - 0.62) / 0.2));
const topShot = (id: string, draw: (g: CanvasRenderingContext2D, t: number) => void, drift: Shot["drift"] = [1.0, 1.06, 0, 0]): Shot => ({ id, blur: 2, focus: 1, drift, actors: [], extraZones: () => [[0, 300, 1080, 1500]], over: draw });
const s5Hands = (g: CanvasRenderingContext2D, id: string, s: P2, r: number, k: number, slap: number) => { const hr = 0.05 * pxm(id, [BX, BY + 0.4, TZ]), off = lerp(r + hr * 2.4, r * 0.5, slap), up = lerp(-hr * 2.2, 0, slap); void k;
  for (const sd of [-1, 1]) sleeve(g, [s[0] + sd * (r + hr * 5), -250], [s[0] + sd * off, s[1] + up - r * 0.15], hr, "#7a5a3c"); };
const s5: Shot = topShot("s5", (g, t) => { const q = topQuad("s5"), s = seamAt("s5"), k = pxm("s5", [BX, BY + 0.4, TZ]) / 900, r = doughR(10.15 + t) * pxm("s5", [BX, BY + 0.4, TZ]); tableTop(g, q, 20, true);
  const sl = s5Slap(t); dough(new Pen(g), s, r, t > 0.5 ? clamp(0.35 - (t - 0.5)) : sl * 0.35); if (t > 0.48 && t < 1.2) { g.save(); g.translate(s[0], s[1] - r * 0.4); g.scale(1.2 * k * 3, 1.2 * k * 3); fxPuffC(new Pen(g), (t - 0.48) / 0.72); g.restore(); }
  s5Hands(g, "s5", s, r, k * 3, sl); });

// ---- s7 (12.8-15.5) and s13: the cloth lifts: the boy under the table with his basket ----
const UB7: [number, number] = [BX + 0.3, BY + 0.45];
const s7Lift = (t: number) => soft((t - 0.2) / 0.45);
/** the basket's rim (picture) on the floor at the boy's left */
const bRim = (id: string): P2 => P(id, [UB7[0] - 0.34, UB7[1] - 0.12, 0.2]);
const clothShot = (id: string, lift: (t: number) => number, boyF: (t: number) => FrontOpts, armFrom: P2, cloth: string, extra?: (g: CanvasRenderingContext2D, t: number) => void): Shot => ({ id, blur: 1.5, focus: 1.4, drift: [1.0, 1.04, 0, 0],
  actors: [{ o: BOY, h: BOYH, seed: 137, sharp: true, at: still(UB7[0], UB7[1]), f: (t) => ({ ...boyF(t), reachL: toDes(frameOf(id, UB7[0], UB7[1], BOYH), bRim(id)) }), talk: () => 0 }],
  over: (g, t) => { const T = t + (SPECS.find((s) => s.id === id)?.t0 ?? 0); basket(new Pen(g), bRim(id), 0.36 * pxm(id, [UB7[0] - 0.34, UB7[1] - 0.12, 0.2]), basketN(T));
    const L = lift(t); drawTable(g, id, L); const l1 = P(id, [TX0, TY0 - 0.02, 0.12]), r1 = P(id, [TX1, TY0 - 0.02, 0.12]), mid = mixP(l1, r1, 0.5), up: P2 = [mid[0], lerp(mid[1], P(id, [TX0, TY0, TZ])[1] + 30, L)];
    if (L > 0.01 || t < 0.3) sleeve(g, [up[0] + 40 + armFrom[0] * 0, -220], [up[0] + 10, up[1] + 30], 46, cloth); extra?.(g, t); } });      /* (the lifter's forearm straight down from the top edge to the cloth's hem) */
const s7 = clothShot("s7", s7Lift, (t) => UBPOSE({ expr: t < 1.4 ? "grin" : "smile_closed", look: 0, reachL: [250, 690], reachR: t < 1.3 ? [400, 690] : mixP([400, 690], [330, 455], soft((t - 1.3) / 0.25)), reachFront: true }), [1300, -100], "#7a5a3c");

// ---- s8 (15.5-18.3): from below, he slides the door open on "opened" and pinches Sir's dough twice into the basket ----
const s8 = underShot("s8", {
  open: (t) => soft((t - 0.45) / 0.3),
  hand: (t) => { const h = HOLE(), up: P2 = [h[0], h[1] - 4], bk: P2 = [BASKET_AT()[0], BASKET_AT()[1] - 40], T = t + 15.5;
    if (t < 0.75) return knobAt(soft((t - 0.45) / 0.3));
    const cyc = (t0: number) => { const u = T - t0; return u < 0.0 ? null : u < 0.28 ? mixP(up, bk, soft(u / 0.28)) : u < 0.5 ? mixP(bk, up, soft((u - 0.28) / 0.22)) : up; };
    if (T < 16.6) return mixP(knobAt(1), up, soft((T - 16.25) / 0.3));
    if (T < PINCH_T[0]) return up; const a = cyc(PINCH_T[0])!; if (T < PINCH_T[1]) return a; return cyc(PINCH_T[1]) ?? up; },
  holding: (t) => { const T = t + 15.5; return PINCH_T.slice(0, 2).some((x) => T >= x && T < x + 0.28); }, sag: (t) => (t < 0.6 ? 0 : 0.3 + 0.4 * soft((t - 0.6) / 0.5)) }, (t) => (t < 0.8 ? "smile_closed" : "grin"));

// ---- s9 (18.3-19.75): from above: the baker pats the dough; between pats it is two pieces smaller; he whistles ----
const s9: Shot = topShot("s9", (g, t) => { const q = topQuad("s9"), s = seamAt("s9"), k = pxm("s9", [BX, BY + 0.4, TZ]) / 900, r = doughR(18.3 + t) * pxm("s9", [BX, BY + 0.4, TZ]); tableTop(g, q, 20, true);
  const pat = Math.max(0, Math.sin(t * 9.5)) ** 2; dough(new Pen(g), s, r, 0.15 + 0.12 * pat); s5Hands(g, "s9", s, r, k * 3, 0.55 + 0.45 * pat); }, [1.04, 1.08, 0, 0]);

// ---- s10 (19.75-20.95): under the table: "...Bit more." the door open a crack, his fingers reaching ----
const s10 = underShot("s10", {
  open: (t) => lerp(0.15, 0.55, soft((t - 0.55) / 0.3)),
  hand: (t) => { const h = HOLE(); return t < 0.55 ? knobAt(0.15) : t < 0.85 ? knobAt(lerp(0.15, 0.55, soft((t - 0.55) / 0.3))) : mixP(knobAt(0.55), [h[0], h[1] - 4], soft((t - 0.85) / 0.3)); },
  holding: () => false, sag: (t) => 0.2 * soft((t - 0.6) / 0.3) }, () => "grin", ["w7"]);

// ---- s11 (20.95-22.85): the street before the bakery: Sir holds up a tiny loaf; his brows shoot up and the monocle drops ----
const SIR11: [number, number] = [199.4, -1.0];
const s11Drop = (t: number) => soft((t - 0.55) / 0.2);
const s11: Shot = { id: "s11", blur: 2, focus: 3, drift: [1.0, 1.05, 0, 0],
  under: (g) => { const c = P("s11", [199.0, 4.05, 2.55]), k = pxm("s11", [199.0, 4.05, 2.5]) / 160; bakerySign(new Pen(g), c, k); },
  actors: [{ o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR11[0], SIR11[1]), talk: (t) => talkOf(["s8"], t + 20.95),
    f: (t) => stand({ facing: 0, expr: t < 0.5 ? "neutral" : t < 1.2 ? "shock" : "doubt", reachR: mixP([380, 660], [395, 470], soft(t / 0.3)), reachFront: true, monocleDrop: s11Drop(t), monocleSwing: 7 * Math.sin((t - 0.75) * 9) * Math.exp(-Math.max(0, t - 0.75) * 2.2) * (t > 0.75 ? 1 : 0) }),
    hold: (p, h) => tinyLoaf(p, [h[1][0], h[1][1] - 26], 1) }] };

// ---- s12 (22.85-24.0): the door flies open in the serjeant's hand; the baker freezes mid-whistle ----
const SER12: [number, number] = [BX - 2.62, BY - 0.92], BAK12: [number, number] = [BX - 0.25, BY + 1.0];
const s12Open = (t: number) => soft((t - 0.08) / 0.22);
const s12: Shot = { id: "s12", blur: 1.5, focus: 2.5, drift: [1.0, 1.05, 0, 0],
  actors: [
    { o: SERJEANT, h: SERH, seed: 151, sharp: true, at: still(SER12[0], SER12[1]), f: (t) => { const F = frameOf("s12", SER12[0], SER12[1], SERH), edge = toDes(F, mixP(leafPts("s12", s12Open(t))[1], leafPts("s12", s12Open(t))[2], 0.5));
        return stand({ facing: 1, expr: "stern", reachR: t < 0.25 ? edge : mixP(edge, [400, 640], soft((t - 0.25) / 0.25)), reachL: [230, 600], reachFront: false }); },
      hold: (p, h) => mace(p, h[0], -8, 0.9) },
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK12[0], BAK12[1]), f: (t) => stand({ facing: -1, expr: t < 0.3 ? "whistle" : "shock", look: -1, reachL: [215, 690], reachR: [385, 690], reachFront: true }), talk: () => 0 }],
  over: (g, t) => { drawTable(g, "s12"); drawLeaf(g, "s12", s12Open(t)); } };

// ---- s13 (24.0-25.0): the serjeant's hand whips the cloth up: the boy caught with the basket ----
const s13 = clothShot("s13", (t) => soft((t - 0.02) / 0.4), () => UBPOSE({ expr: "shock", reachL: [250, 690], reachR: [380, 690], reachFront: true }), [1300, -120], "#2a3a5a");

// ---- s14 (25.0-27.45): the street, wide: a cart piled with the tables; a man lifts the ninth on; counted 1-9 ----
const CART: V3 = [203.2, 0.9, 0.95], MAN14: [number, number] = [202.0, 0.2];
const s14Lift = (t: number) => soft((t - 0.9) / 0.6);
const s14: Shot = { id: "s14", blur: 2, focus: 6, drift: [1.0, 1.04, 0, 0], extraZones: () => [[0, 0, 1080, 1920]],
  under: (g, t) => { const c = P("s14", CART), w = pxm("s14", CART) * 1.6; const n = t < 1.5 ? 8 : 9; cart(g, c, w, n);
    const show = Math.min(n, 1 + Math.floor(t / 0.16)); g.save(); g.font = `bold ${Math.round(w * 0.11)}px Arial Black, Arial`; g.textAlign = "center";
    for (let i = 0; i < show; i++) { const y = c[1] - i * w * 0.075 - w * 0.02, x = c[0] - w * 0.12; g.lineWidth = 8; g.strokeStyle = INK; g.strokeText(String(i + 1), x, y); g.fillStyle = "#fff6d8"; g.fillText(String(i + 1), x, y); } g.restore(); },
  actors: [{ o: folk(9), h: FOLKH, seed: 211, sharp: true, at: still(MAN14[0], MAN14[1]), f: (t) => { const u = s14Lift(t); return stand({ facing: 1, expr: u < 1 ? "pained" : "neutral", reachL: mixP([200, 640], [260, 420], u), reachR: mixP([400, 640], [460, 420], u), reachFront: true }); },
    hold: (p, h, t) => { if (t < 1.5) { const c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2]; p.poly([[c[0] - 150, c[1] - 14], [c[0] + 150, c[1] - 14], [c[0] + 150, c[1] + 4], [c[0] - 150, c[1] + 4]], "#b8885a", 4); } } }] };

// ---- s15 (27.45-30.95) and s20: two pillories before St Paul's; the baker and the second baker, dough on strings round their necks ----
const PIL = [[204.2, -0.7], [205.6, 0.5]] as [number, number][];
/** a figure's neck (design y): just under its chin */
const neckOf = (o: Outfit) => { handsOf(o, stand({ facing: 0 })); return LAST_HEAD.y + LAST_HEAD.b * 1.0 + 14; };
const pilloried = (id: string, i: number, o: Outfit, seed: number, h: number, ex: (t: number) => Partial<FrontOpts>): Actor => ({ o, h, seed, sharp: true, at: still(PIL[i][0], PIL[i][1]),
  f: (t) => { const y = neckOf(o); return stand({ facing: 0, reachL: [205, y], reachR: [395, y], reachFront: true, ...ex(t) }); },
  hold: (p) => { const y = neckOf(o); pilloryBoard(p.g, [300, y], 330, 1); for (const sd of [-1, 1]) p.dot(300 + sd * 95, y, 19); } });
const doughNeck = (g: CanvasRenderingContext2D, F: Fr, swing: number, o: Outfit = BAKER) => { const y = neckOf(o), a: P2 = toPic(F, [262, y + 26]), b: P2 = toPic(F, [338, y + 26]), d: P2 = toPic(F, [300 + swing, y + 150]), p = new Pen(g);
  p.stroke([a, d], 3 * F.k * 2, "#8a6a3a"); p.stroke([b, d], 3 * F.k * 2, "#8a6a3a"); dough(p, d, 42 * F.k); };
const pillShot = (id: string, sway: (t: number) => number, sag: (t: number) => number, extra?: (g: CanvasRenderingContext2D, t: number) => void): Shot => ({ id, blur: 2, focus: 5, drift: [1.0, 1.03, 0, 0],
  under: (g) => { PIL.forEach(([x, y], i) => { const o = i ? BAKER2 : BAKER, hh = i ? B2H : BAKH, F = frameOf(id, x, y, hh), b = P(id, [x, y, 0]), tp = toPic(F, [300, neckOf(o)]); pilloryPost(g, b, tp[1], F.k * 1.4); }); },
  actors: [pilloried(id, 0, BAKER, 131, BAKH, (t) => ({ expr: sag(t) > 0.5 ? "pained" : "nervous", headTilt: -8 * sag(t) })), pilloried(id, 1, BAKER2, 149, B2H, (t) => ({ expr: "nervous", headTilt: 6 * sag(t) }))],
  over: (g, t) => { PIL.forEach(([x, y], i) => doughNeck(g, frameOf(id, x, y, i ? B2H : BAKH), sway(t) * (i ? 0.6 : 1), i ? BAKER2 : BAKER)); extra?.(g, t); } });
const s15 = pillShot("s15", (t) => 6 * Math.sin(t * 2.2), () => 0);

// ---- s16 (30.95-32.35): close: the pigeon lands on the baker's dough (it swings from that moment), pecks, and flies up and away ----
const PIGL = 0.35, PIGO = 0.95;
const s16Swing = (t: number) => (t < PIGL ? 0 : 22 * Math.sin((t - PIGL) * 11) * Math.exp(-(t - PIGL) * 2.6));
const s16: Shot = { ...pillShot("s16", s16Swing, () => 0, (g, t) => { const F = frameOf("s16", PIL[0][0], PIL[0][1], BAKH), d = toPic(F, [300 + s16Swing(t), neckOf(BAKER) + 150 - 40]), s = F.k * 0.9;
    const pos: P2 = t < PIGL ? mixP([d[0] + 420, d[1] - 520], d, soft(t / PIGL)) : t < PIGO ? d : mixP(d, [d[0] - 300, d[1] - 900], soft((t - PIGO) / 0.4));
    if (pos[1] > -100) pigeon(new Pen(g), [pos[0], pos[1] - 28 * s], s, t < PIGO ? -1 : -1, t < PIGL || t > PIGO ? 0.5 + 0.5 * Math.sin(t * 60) : 0, t > PIGL + 0.1 && t < PIGO ? Math.max(0, Math.sin((t - PIGL) * 18)) : 0); }), id: "s16" };
s16.actors = [pilloried("s16", 0, BAKER, 131, BAKH, (t) => ({ expr: t > PIGL ? "dazed" : "nervous", look: 0 }))];

// ---- s17 (32.35-33.45): Sir beside the pillory holds his tiny loaf up by the dough on the baker's chest, and nods ----
const SIR17: [number, number] = [203.85, -0.15];
const s17: Shot = { ...pillShot("s17", (t) => 8 * Math.sin(t * 4) * soft((t - 0.35) / 0.2) * Math.exp(-Math.max(0, t - 0.35) * 2), () => 0), id: "s17" };
s17.actors = [pilloried("s17", 0, BAKER, 131, BAKH, () => ({ expr: "nervous", look: -0.6 })),
  { o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR17[0], SIR17[1]), f: (t) => { const F = frameOf("s17", SIR17[0], SIR17[1], SIRH), dF = frameOf("s17", PIL[0][0], PIL[0][1], BAKH), d = toDes(F, toPic(dF, [300, neckOf(BAKER) + 150]));
      return stand({ facing: 1, expr: t < 0.6 ? "doubt" : "smile_closed", look: 0.7, headTilt: 7 * Math.sin(Math.max(0, t - 0.6) * 9) * soft((t - 0.6) / 0.1), reachR: mixP([380, 660], [d[0] - 70, d[1]], soft(t / 0.35)), reachFront: true }); },
    hold: (p, h) => tinyLoaf(p, [h[1][0], h[1][1] - 26], 1) }];

// ---- s18 (33.45-35.15): close on the baker, sweating: "It's not mine." ----
const s18: Shot = { ...pillShot("s18", (t) => 3 * Math.sin(t * 3), () => 0, (g, t) => { const F = frameOf("s16", PIL[0][0], PIL[0][1], BAKH), hd = LAST_HEAD; void hd; const y = toPic(F, [370, 250 + 120 * ((t * 0.8) % 1)]); new Pen(g).ell(y[0], y[1], 9 * F.k, 13 * F.k, "#9fd4ff", 3); }), id: "s18" };
s18.actors = [{ ...pilloried("s18", 0, BAKER, 131, BAKH, () => ({ expr: "nervous", look: 0 })), talk: (t) => talkOf(["d11"], t + 33.45) }];

// ---- s19 (35.15-37.0): the record book; a clerk's finger runs down the entry and taps twice on "do it again" ----
const s19: Shot = topShot("s19", (g, t) => { const c: P2 = [540, 1460], w = 470; g.fillStyle = "rgba(40,28,18,0.35)"; g.fillRect(0, 0, 1080, 1920); recordBook(g, c, w);
  const line = t < 1.6 ? lerp(1, 7, soft(t / 1.5)) : 7, tap = t > 1.6 ? Math.max(0, Math.sin((t - 1.6) * 22)) * 12 : 0, f = bookLine(c, w, line, 0.12);
  sleeve(g, [1300, 1950], [f[0] + 30, f[1] + 20 - tap], 44, "#2a2a34", "#f0c8a8"); }, [1.0, 1.04, 0, 0]);

// ---- s20 (37.0-39.5): a whole day: the sun crosses (the plates), the baker sags lower; the Vespers bell at the end ----
const s20 = pillShot("s20", (t) => 4 * Math.sin(t * 1.5), (t) => soft(t / 2.3));

// ---- s21 (39.5-41.3): the gate from inside: our baker outside with a bundle, looking back; the gatekeeper's hands push the doors shut ----
const GATE = { l: 155.5, r: 158.0 }, BAK21: [number, number] = [154.6, 0.15];
const s21Shut = (t: number) => soft((t - 0.6) / 0.6);
const s21: Shot = { id: "s21", blur: 1.5, focus: 6, drift: [1.0, 1.03, 0, 0],
  actors: [{ o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK21[0], BAK21[1]), f: () => stand({ facing: 1, expr: "pained", look: 0.6, reachR: [380, 560], reachFront: false }), hold: (p, h) => { p.ell(h[1][0] + 10, h[1][1] - 50, 60, 48, "#a8946a", 4); p.stroke([[h[1][0], h[1][1]], [h[1][0] + 10, h[1][1] - 70]], 5, "#6a5a3a"); } }],
  over: (g, t) => { const a = P("s21", [158.0, -1.7, 4.2]), b = P("s21", [158.0, 1.7, 0]), sh = s21Shut(t); gateDoors(g, Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), sh);
    const m = (a[0] + b[0]) / 2, w = (Math.abs(b[0] - a[0]) / 2) * sh, y = lerp(a[1], b[1], 0.55);
    sleeve(g, [-150, y + 150], [Math.min(a[0], b[0]) + w - 30, y], 44, "#5a4a3a"); sleeve(g, [1230, y + 150], [Math.max(a[0], b[0]) - w + 30, y], 44, "#5a4a3a"); void m; } };

// ---- s22 (41.3-43.05) and s23 (43.05-45.45): Sir at a table with his tiny loaf; then he bends to peer under it ----
const SIR22: [number, number] = [BX + 1.0, BY + 1.25];
const T22 = { x0: BX + 0.4, x1: BX + 1.6, y0: BY + 0.35, y1: BY + 0.95, z: 0.8 };
const t22Quad = (id: string): P2[] => [P(id, [T22.x0, T22.y1, T22.z]), P(id, [T22.x1, T22.y1, T22.z]), P(id, [T22.x1, T22.y0, T22.z]), P(id, [T22.x0, T22.y0, T22.z])];
const sirTable = (id: string, bend: (t: number) => number, loafHand: (t: number) => P2, expr: (t: number) => FrontOpts["expr"], talkIds: string[]): Shot => ({ id, blur: 1.5, focus: 2, drift: [1.0, 1.04, 0, 0],
  actors: [{ o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR22[0], SIR22[1]), rot: (t) => -32 * bend(t), lift: (t) => -0.05 * bend(t),
    clip: () => { const q = t22Quad(id); return [[0, 0], [1080, 0], [1080, q[1][1]], [q[1][0], q[1][1]], [q[0][0], q[0][1]], [0, q[0][1]]]; },
    f: (t) => stand({ facing: 0, expr: expr(t), look: bend(t) > 0.3 ? -0.4 : 0, reachR: loafHand(t), reachL: [230, 660], reachFront: true }), talk: (t) => talkOf(talkIds, t + (SPECS.find((s) => s.id === id)?.t0 ?? 0)),
    hold: (p, h, t) => { if (bend(t) < 0.2) tinyLoaf(p, [h[1][0], h[1][1] - 26], 1); } }],
  over: (g, t) => { const q = t22Quad(id); tableTop(g, q, pxm(id, [BX + 1, BY + 0.35, 0.8]) * 0.05, false); const p = new Pen(g);
    for (const x of [T22.x0 + 0.05, T22.x1 - 0.1]) { const a = P(id, [x, T22.y0, T22.z]), b = P(id, [x + 0.05, T22.y0, 0]); p.poly([a, [a[0] + 26, a[1]], [b[0] + 26, b[1]], b], "#6a4424", 5); }
    if (bend(t) >= 0.2) tinyLoaf(p, onTop(q, 0.5, 0.7), pxm(id, [BX + 1, BY + 0.6, 0.8]) / 600); } });
const s22 = sirTable("s22", () => 0, (t) => (t < 0.5 ? [380, 620] : mixP([380, 620], [400, 470], soft((t - 0.5) / 0.3))), (t) => (t < 0.8 ? "neutral" : "doubt"), []);
const s23 = sirTable("s23", (t) => soft((t - 0.35) / 0.5), (t) => mixP([400, 470], [390, 660], soft(t / 0.3)), (t) => (t < 0.4 ? "doubt" : "neutral"), ["s14"]);

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23];
export const BAKERS_S = 45.45;
export const BakersFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  void END; void armlog; void DOUGH; void LAST_ARMS;
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/bakers-emu.wav")} />}</>; };
