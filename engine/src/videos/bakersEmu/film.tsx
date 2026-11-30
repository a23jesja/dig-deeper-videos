// Short 3: "London Bakers Hid a Trapdoor in Their Tables (1327)", in the Emu look: code-drawn toon figures and toon props over our own Blender
// day plates (the bakehouse at x 150, y 60; the street at x 200). Built from the script decision of 30 Nov (granskning/bakers-1327/manus-beslut.md);
// v2 after the two sweeps of v1 (granskning/bakers-1327/arbetslista-v2.md).
// Every reaching arm keeps its length (armKeep), and no hand target lies near its shoulder (no hairpin arms); every move eases (soft) over enough
// frames that no hand steps more than ~150 px a frame; a prop moves only in a hand, and a door or cloth only while a hand is on it; the dough keeps
// a ledger (a piece leaves the dough when pinched and enters the basket when the hand lets go of it there).
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, fxPuff, INK, bodyFront, setTalk, LAST_HANDS, LAST_HEAD, LAST_ARMS, LAST_REST, curve, mix, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, armlog, type Shot, type Actor, type P2, type V3 } from "./engine";
import { SIR_DIGSWORTH, BAKER, BOY, BAKER2, SERJEANT, folk } from "./looks";
import { WORDS, talkOf, dough, pinch, tableTop, onTop, tableUnderP, basket, bowl, tinyLoaf, loaf, peel, mace, recordBook, bookLine, cart, pilloryFrame, bakerySign, gateDoors, bundle, tableSide, SEAM, CLOTH, WOOD, WOOD_D } from "./cast";

const L0 = 2.3;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, chainDown: true, ...o });
const still = (x: number, y: number) => () => [x, y] as [number, number];
type Fr = { ft: number[]; k: number };
const frameOf = (id: string, x: number, y: number, h: number, z = 0): Fr => { const ft = proj(id, [x, y, z]), hd = proj(id, [x, y, z + h]); return { ft, k: (ft[1] - hd[1]) / 835 }; };
const toPic = (F: Fr, d: P2): P2 => [F.ft[0] + (d[0] - 300) * F.k, F.ft[1] + (d[1] - 985) * F.k];
const toDes = (F: Fr, q: P2): P2 => [(q[0] - F.ft[0]) / F.k + 300, (q[1] - F.ft[1]) / F.k + 985];
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const mixP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const soft = (u: number) => 0.5 * clamp(u) + 0.5 * ease(u);
const t0Of = (id: string) => SPECS.find((s) => s.id === id)?.t0 ?? 0;
let SCR: Pen | null = null;
const SEED_OF = new Map<Outfit, number>([[BAKER, 131], [BOY, 137], [SIR_DIGSWORTH, 3], [BAKER2, 149], [SERJEANT, 151]]);
const handsOf = (o: Outfit, f: FrontOpts): P2[] => { if (!SCR) { const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(600, 1000) : document.createElement("canvas"); SCR = new Pen(cv.getContext("2d") as CanvasRenderingContext2D); }
  bodyFront(SCR, o, { seed: SEED_OF.get(o) ?? 1, ...f }); return LAST_HANDS.map((q) => [q[0], q[1]] as P2); };
/** a point on an arc about a figure's shoulder (design space): angle a (deg; 0 right, 90 down, -90 up), r a share of the arm's length */
const arc = (o: Outfit, f: FrontOpts, i: number, a: number, r: number): P2 => { handsOf(o, f); const S = LAST_ARMS[i][0], L = LAST_REST[i], t = (a * Math.PI) / 180; return [S[0] + r * L * Math.cos(t), S[1] + r * L * Math.sin(t)]; };
const headOf = (o: Outfit, f: FrontOpts) => { handsOf(o, f); return { ...LAST_HEAD }; };
/** redraw a figure's arms over something drawn after it (a table top), in the toon's own style, inside a picture clip */
const armsOver = (g: CanvasRenderingContext2D, F: Fr, o: Outfit, f: FrontOpts, sides: number[], clip: P2[]) => { handsOf(o, f); const u = (2 * LAST_HEAD.a) / 100, p = new Pen(g);
  g.save(); g.beginPath(); clip.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip();
  for (const i of sides) { const A = LAST_ARMS[i]; if (!A) continue; const c = curve(A[0], A[1], A[2]).map((q) => toPic(F, q)); p.stroke(c, 9 * u * F.k, "#e9e6f2"); p.stroke(c, 5.2 * u * F.k, mix(o.jacket, INK, 0.5)); const h = toPic(F, A[2]); p.dot(h[0], h[1], 5.5 * u * F.k); }
  g.restore(); };
/** a forearm in a sleeve, from off the picture along a fixed direction dir (pointing from the hand toward the shoulder) to the hand h */
const sleeve = (g: CanvasRenderingContext2D, h: P2, dir: P2, r: number, cloth: string, skin = "#f0c0a0") => { const p = new Pen(g), L = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / L, uy = dir[1] / L, from: P2 = [h[0] + ux * 2600, h[1] + uy * 2600], nx = -uy, ny = ux, w = r * 1.25, cut: P2 = [h[0] + ux * r * 0.9, h[1] + uy * r * 0.9];
  p.poly([[from[0] + nx * w * 1.15, from[1] + ny * w * 1.15], [cut[0] + nx * w, cut[1] + ny * w], [cut[0] - nx * w, cut[1] - ny * w], [from[0] - nx * w * 1.15, from[1] - ny * w * 1.15]], cloth, Math.max(4, r * 0.14));
  p.ell(h[0], h[1], r, r * 0.9, skin, Math.max(4, r * 0.14)); armlog(`sleeve${Math.round(ux * 100)}_${Math.round(uy * 100)}_${cloth}`, [h]); };
const clipPoly = (g: CanvasRenderingContext2D, q: P2[]) => { g.beginPath(); q.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); g.clip(); };

// ---- sizes, places, the ledger ----
const SIRH = 1.78, BAKH = 1.74, BOYH = 1.25, B2H = 1.7, SERH = 1.9, FOLKH = 1.66;
const BX = 150.0, BY = 60.0;
const TX0 = BX - 0.4, TX1 = BX + 1.0, TY0 = BY + 0.05, TY1 = BY + 0.8, TZ = 0.85;
const topQuad = (id: string): P2[] => [P(id, [TX0, TY1, TZ]), P(id, [TX1, TY1, TZ]), P(id, [TX1, TY0, TZ]), P(id, [TX0, TY0, TZ])];
const seamAt = (id: string): P2 => onTop(topQuad(id), SEAM[0], SEAM[1]);
/** the pinches: g the grab (the piece leaves the dough), r the release over the basket (it enters the basket); sir: from Sir's dough */
const GRABS = [{ g: 0.95, r: 1.3, sir: false }, { g: 1.75, r: 2.1, sir: false }, { g: 16.95, r: 17.3, sir: true }, { g: 17.8, r: 18.15, sir: true }];
const basketN = (T: number) => 6 + GRABS.filter((x) => T >= x.r).length;
const holding = (T: number) => GRABS.some((x) => T >= x.g && T < x.r);
const sirPieces = (T: number) => GRABS.filter((x) => x.sir && T >= x.g).length;
const SIR_DOUGH = 0.1;
const doughR = (T: number) => SIR_DOUGH * Math.sqrt(1 - 0.25 * sirPieces(T));
/** the moulding table from the front: its top, a cloth over the front edge to 0.38 m with a scalloped hem, the legs below it; lift raises the hem's middle */
const drawTable = (g: CanvasRenderingContext2D, id: string, lift = 0): P2 => { const q = topQuad(id), th = pxm(id, [TX0, TY0, TZ]) * 0.05; tableTop(g, q, th, true); const p = new Pen(g);
  for (const x of [TX0 + 0.06, TX1 - 0.1]) { const a = P(id, [x, TY0 + 0.04, 0.4]), b = P(id, [x, TY0 + 0.04, 0]), w = pxm(id, [x, TY0, 0.2]) * 0.06; p.poly([a, [a[0] + w, a[1]], [b[0] + w, b[1]], b], WOOD_D, 5); }
  const l0 = P(id, [TX0, TY0, TZ]), r0 = P(id, [TX1, TY0, TZ]), l1 = P(id, [TX0, TY0 - 0.01, 0.38]), r1 = P(id, [TX1, TY0 - 0.01, 0.38]), mid = mixP(l1, r1, 0.5), top = l0[1] + th + 30, up: P2 = [mid[0], lerp(mid[1], top, lift)];
  const hem: P2[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16, base = mixP(l1, r1, u), raise = lift * Math.max(0, 1 - Math.abs(u - 0.5) * 2.4) ** 0.7; hem.push([base[0], lerp(base[1], top, raise) + 10 * Math.sin(u * Math.PI * 8) * (1 - raise)]); }
  p.poly([[l0[0], l0[1] + th], [r0[0], r0[1] + th], ...hem.slice().reverse()], CLOTH, 6); for (let i = 1; i < 6; i++) { const a = mixP(l0, r0, i / 6), b = hem[Math.round((16 * i) / 6)]; p.stroke([[a[0], a[1] + th], b], 2.5, "#d0c8b4"); }
  return up; };

// ---- under the table (s1, s8, s10): the boy on a little stool, the hole above beside his head, the basket at his right ----
const UB: [number, number] = [BX + 0.22, BY + 0.55];
const UBPOSE = (o: Partial<FrontOpts> = {}) => stand({ mode: "sit", sitK: 1, facing: 0, ...o });
const ubF = () => frameOf("s1", UB[0], UB[1], BOYH);
const HW = 120;
const HOLE = (): P2 => toPic(ubF(), arc(BOY, UBPOSE(), 1, -52, 0.9));
const UP = (): P2 => { const h = HOLE(); return [h[0] + 6, h[1] + HW * 0.35]; };      // (his fingers at the dough sagging in the hole)
const BK = (): P2 => { const F = ubF(); return toPic(F, [440, 900]); };                      // (the basket's rim, on the floor at his right)
const OVER_BK = (): P2 => { const b = BK(); return [b[0], b[1] - 60]; };
const knobAt = (open: number): P2 => { const h = HOLE(); return [h[0] + HW * 0.7 - open * HW * 2.05, h[1]]; };
/** the stool he sits on (picture), drawn behind him */
const stool = (g: CanvasRenderingContext2D, F: Fr, o: Outfit, f: FrontOpts) => { const hd = headOf(o, f), seat = 985 - 0.4 * hd.b, p = new Pen(g), a = toPic(F, [215, seat - 8]), b = toPic(F, [385, seat + 16]);
  p.poly([[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], WOOD, 5); for (const x of [235, 355]) { const t = toPic(F, [x, seat + 16]), u = toPic(F, [x + 16, 985]); p.poly([[t[0], t[1]], [u[0], t[1]], [u[0], u[1]], [t[0], u[1]]], WOOD_D, 4); } };
type Plan = { open: (T: number) => number; hand: (T: number) => P2 };
const underShot = (id: string, plan: Plan, expr: (t: number) => FrontOpts["expr"], talkIds: string[] = [], hole = true): Shot => ({ id, blur: 1.4, focus: 1.2, drift: [1.3, 1.34, 0, 0],
  extraZones: () => { const h = HOLE(), b = BK(); return [[Math.min(h[0], b[0]) - 200, h[1] - 220, Math.max(h[0], b[0]) + 200, b[1] + 160]]; },
  under: (g, t) => { const T = t + t0Of(id), h = HOLE(); tableUnderP(g, h[1] + HW * 0.9, h, HW, plan.open(T), hole); stool(g, ubF(), BOY, UBPOSE());
    const gr = g.createRadialGradient(-100, 1000, 50, -100, 1000, 1300); gr.addColorStop(0, "rgba(255,150,60,0.32)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); },
  actors: [{ o: BOY, h: BOYH, seed: 137, sharp: true, at: still(UB[0], UB[1]), f: (t) => { const T = t + t0Of(id), F = ubF(); return UBPOSE({ expr: expr(t), look: 0.3, reachR: toDes(F, plan.hand(T)), reachL: arc(BOY, UBPOSE(), 0, 100, 0.86), reachFront: true }); },
    talk: (t) => talkOf(talkIds, t + t0Of(id)), hold: (p, h, t) => { if (holding(t + t0Of(id))) pinch(p, [h[1][0], h[1][1] + 4], 20); } }],
  over: (g, t) => { const T = t + t0Of(id); basket(new Pen(g), BK(), 300, basketN(T)); const gr = g.createRadialGradient(-80, 900, 40, -80, 900, 1200); gr.addColorStop(0, "rgba(255,160,70,0.14)"); gr.addColorStop(1, "rgba(255,160,70,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); } });
/** the hand's path through a pinch cycle starting at grab time gT: carry to the basket, then back up */
const carry = (T: number, gT: number, rT: number): P2 | null => { if (T < gT || T > rT + 0.3) return null; return T < rT ? mixP(UP(), OVER_BK(), soft((T - gT) / (rT - gT))) : mixP(OVER_BK(), UP(), soft((T - rT) / 0.3)); };
const s1 = underShot("s1", { open: (T) => lerp(0.35, 1, soft(T / 0.35)),
  hand: (T) => { if (T < 0.4) return knobAt(lerp(0.35, 1, soft(T / 0.35))); if (T < 0.75) return mixP(knobAt(1), UP(), soft((T - 0.4) / 0.35));
    return carry(T, 0.95, 1.3) ?? carry(T, 1.75, 2.1) ?? UP(); } }, (t) => (t < 1.0 ? "grin" : t < 1.7 ? "smile_closed" : "grin"));
const s8 = underShot("s8", { open: (T) => soft((T - 15.95) / 0.35),
  hand: (T) => { if (T < 16.35) return knobAt(soft((T - 15.95) / 0.35)); if (T < 16.7) return mixP(knobAt(1), UP(), soft((T - 16.35) / 0.35));
    return carry(T, 16.95, 17.3) ?? carry(T, 17.8, 18.15) ?? UP(); } }, (t) => (t < 0.6 ? "smile_closed" : "grin"));
const s10 = underShot("s10", { open: () => 1, hand: (T) => mixP(mixP(OVER_BK(), UP(), 0.45), UP(), soft((T - 19.95) / 0.4)) }, () => "grin", ["w7"]);

// ---- the doorway (s2, s12): the door swings out into the lane on the hand pulling its edge; the figure stands outside in the doorway ----
const DH: V3 = [BX - 2.5, BY - 0.4, 0], DW = 1.0, DT = 2.1;
const doorEdge = (th: number): [number, number] => [DH[0] - Math.sin((th * Math.PI) / 180) * DW, DH[1] - Math.cos((th * Math.PI) / 180) * DW];
const doorway = (id: string): P2[] => [P(id, [DH[0], DH[1] - DW, DT]), P(id, [DH[0], DH[1], DT]), P(id, [DH[0], DH[1], 0]), P(id, [DH[0], DH[1] - DW, 0])];
const drawDoor = (g: CanvasRenderingContext2D, id: string, th: number) => { const e = doorEdge(th), q = [P(id, [DH[0], DH[1], DT]), P(id, [e[0], e[1], DT]), P(id, [e[0], e[1], 0]), P(id, [DH[0], DH[1], 0])], p = new Pen(g);
  g.save(); clipPoly(g, doorway(id)); p.poly(q, "#6a4628", 6); for (let i = 1; i < 5; i++) { const u = i / 5; p.stroke([mixP(q[0], q[1], u), mixP(q[3], q[2], u)], 3, "#4a2e16"); }
  for (const u of [0.22, 0.78]) p.stroke([mixP(q[0], q[3], u), mixP(q[1], q[2], u)], 9, "#3a3a40"); g.restore(); };
const edgeMid = (id: string, th: number): P2 => { const e = doorEdge(th); return P(id, [e[0], e[1], 1.05]); };
const SIR2: [number, number] = [BX - 3.0, BY - 1.25];
const s2Th = (t: number) => lerp(15, 45, soft(t / 0.55));
const s2: Shot = { id: "s2", blur: 1.4, focus: 3, drift: [1.35, 1.42, 150, 40], capY: 260, extraZones: () => [[0, 1000, 1080, 1920]],
  under: (g, t) => drawDoor(g, "s2", s2Th(t)),
  actors: [{ o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR2[0], SIR2[1]), clip: () => doorway("s2"),
    f: (t) => { const F = frameOf("s2", SIR2[0], SIR2[1], SIRH), edge = toDes(F, edgeMid("s2", s2Th(t))), hold = t < 0.55, up = soft((t - 0.75) / 0.4);
      const proud = arc(SIR_DIGSWORTH, stand({ facing: 0 }), 1, lerp(30, -15, up), 0.9);
      return stand({ facing: 0, expr: t < 0.7 ? "neutral" : "smile", headTilt: 5 * Math.sin(Math.max(0, t - 1.1) * 6) * soft((t - 1.1) / 0.2), reachL: hold ? edge : mixP(edge, arc(SIR_DIGSWORTH, stand({ facing: 0 }), 0, 115, 0.85), soft((t - 0.55) / 0.3)), reachR: proud, reachFront: false }); },
    hold: (p, h) => bowl(p, [h[1][0], h[1][1] - 6], 120, 1) }] };

// ---- s3 (4.8-7.45): three townsfolk wait side by side with their bowls; the baker draws a loaf out of the oven on his long peel ----
const MOUTH: V3 = [BX - 1.3, BY + 0.76, 0.98];
const BAK3: [number, number] = [BX - 0.6, BY + 0.5];
const s3Pull = (t: number) => soft((t - 0.35) / 1.1);
const s3Peel = (t: number) => { const F = frameOf("s3", BAK3[0], BAK3[1], BAKH), M = toDes(F, P("s3", MOUTH)), pose = stand({ facing: -1 }); handsOf(BAKER, pose); const S = LAST_ARMS[0][0], L = LAST_REST[0];
  const d0 = Math.hypot(M[0] - S[0], M[1] - S[1]), ux = (M[0] - S[0]) / d0, uy = (M[1] - S[1]) / d0, gIn: P2 = [S[0] + ux * 0.92 * L, S[1] + uy * 0.92 * L], pull = 0.5 * L, g: P2 = [gIn[0] - ux * pull * s3Pull(t), gIn[1] - uy * pull * s3Pull(t)];
  const len = Math.hypot(M[0] - gIn[0], M[1] - gIn[1]) + 70; return { F, M, ux, uy, front: g, back: [g[0] - ux * 0.55 * L, g[1] - uy * 0.55 * L] as P2, len }; };
const s3: Shot = { id: "s3", blur: 1.4, focus: 3, drift: [1.05, 1.08, 0, 0],
  actors: [
    ...([[148.46, 59.2, 1], [149.28, 59.2, 2], [149.58, 59.4, 3]] as [number, number, number][]).map(([x, y, i]): Actor => ({ o: folk(i), h: FOLKH - 0.03 * i, seed: 200 + 7 * i, sharp: true, at: still(x, y),
      f: (t) => stand({ facing: 0, expr: t > 1.3 && i === 2 ? "sniff" : i === 3 ? "smile" : "neutral", look: -0.7, headTilt: 4 * Math.sin(t * 2.6 + i), reachL: arc(folk(i), stand({ facing: 0 }), 0, 70, 0.86), reachR: arc(folk(i), stand({ facing: 0 }), 1, 110, 0.86), reachFront: true }),
      hold: (p, h) => bowl(p, [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 12], 120, 1) })),
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK3[0], BAK3[1]), f: (t) => { const q = s3Peel(t); return stand({ facing: -1, expr: t > 1.5 ? "grin" : "neutral", look: t > 1.6 ? 0.7 : -0.9, reachL: q.front, reachR: q.back, reachFront: true }); },
      fx: (p, t) => { const q = s3Peel(t), a = (Math.atan2(q.uy, q.ux) * 180) / Math.PI, rx = (0.32 * pxm("s3", MOUTH)) / q.F.k, ry = rx * 0.8, g = p.g;
        g.save(); g.beginPath(); g.rect(-5000, -5000, 10000, 10000); g.ellipse(q.M[0], q.M[1], rx, ry, 0, 0, 2 * Math.PI); g.clip("evenodd");      /* (nothing drawn inside the oven's mouth: the blade goes in and comes out) */
        peel(p, q.back, a, q.len - 20, 1); const blade: P2 = [q.back[0] + q.ux * (q.len + 25), q.back[1] + q.uy * (q.len + 25)]; loaf(p, [blade[0], blade[1] - 18], 0.75); g.restore(); } }] };

// ---- s4 (7.45-10.15): the table first; Sir in front of it lifts the cloth off his bowl, keeps it in his left hand, and tips his dough onto the seam ----
const SIR4: [number, number] = [BX - 0.38, BY - 0.48], BAK4: [number, number] = [BX + 0.4, BY + 1.12];
const s4Tip = (t: number) => soft((t - 1.0) / 0.35);
const s4Bowl = (t: number): P2 => { const F = frameOf("s4", SIR4[0], SIR4[1], SIRH), s = toDes(F, seamAt("s4")), over: P2 = [s[0] - 20, s[1] - 130], rest = arc(SIR_DIGSWORTH, stand({ facing: 1 }), 1, 40, 0.88);
  return t < 0.75 ? rest : t < 1.4 ? mixP(rest, over, soft((t - 0.75) / 0.3)) : mixP(over, rest, soft((t - 1.55) / 0.35)); };
const s4: Shot = { id: "s4", blur: 1.4, focus: 2.2, drift: [1.0, 1.04, 0, 0], under: (g) => { drawTable(g, "s4"); },
  actors: [
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK4[0], BAK4[1]), clip: () => { const q = topQuad("s4"); return [[0, 0], [1080, 0], [1080, q[1][1]], q[1], q[0], [0, q[0][1]]]; },
      f: (t) => stand({ facing: 0, expr: t < 1.4 ? "grin" : "whistle", look: -0.7, headTilt: 5 * Math.sin(t * 5), reachL: [215, 690], reachR: [385, 690], reachFront: true }), talk: () => 0 },
    { o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR4[0], SIR4[1]), talk: (t) => talkOf(["s3"], t + 7.45),
      f: (t) => { const lift = soft((t - 0.2) / 0.35), clothHand = mixP(arc(SIR_DIGSWORTH, stand({ facing: 1 }), 0, 60, 0.9), arc(SIR_DIGSWORTH, stand({ facing: 1 }), 0, 115, 0.88), lift);
        return stand({ facing: 1, expr: t < 1.6 ? "smile" : "neutral", look: 0.6, reachR: s4Bowl(t), reachL: clothHand, reachFront: true, headTilt: t > 1.6 ? 4 * Math.sin((t - 1.6) * 7) : 0 }); },
      hold: (p, h, t) => { const tip = s4Tip(t) * (1 - soft((t - 1.55) / 0.35)); p.g.save(); p.g.translate(h[1][0], h[1][1] - 6); p.g.rotate((-75 * tip * Math.PI) / 180); bowl(p, [0, 0], 120, t < 0.2 ? 1 : 0); p.g.restore();
        if (t >= 0.2) { const ch = h[0]; p.poly([[ch[0] - 26, ch[1] - 6], [ch[0] + 26, ch[1] - 6], [ch[0] + 34, ch[1] + 70], [ch[0] - 30, ch[1] + 76]], CLOTH, 4); } } }],
  over: (g, t) => { const s = seamAt("s4"), r = SIR_DOUGH * pxm("s4", [BX, BY + 0.4, TZ]), tip = s4Tip(t);
    if (tip > 0.6) { const F = frameOf("s4", SIR4[0], SIR4[1], SIRH), b = toPic(F, s4Bowl(Math.min(t, 1.4))), u = soft((tip - 0.6) / 0.4); dough(new Pen(g), mixP([b[0], b[1] - 10], s, u), r, u > 0.95 ? 0.2 : 0); }
    const q = topQuad("s4"); armsOver(g, frameOf("s4", BAK4[0], BAK4[1], BAKH), BAKER, stand({ facing: 0, reachL: [215, 690], reachR: [385, 690], reachFront: true }), [0, 1], [q[0], q[1], [q[2][0], q[2][1] + 200], [q[3][0], q[3][1] + 200]]); } };

// ---- s5 (10.15-12.8), s9 (18.3-19.75), s19: from above the table; the seam bold; the baker's hands from the top edge ----
const HDIR: P2 = [0.12, -1];
const topShot = (id: string, draw: (g: CanvasRenderingContext2D, t: number) => void, drift: Shot["drift"] = [1.0, 1.05, 0, 0]): Shot => ({ id, blur: 2, focus: 1, drift, actors: [], extraZones: () => [[0, 300, 1080, 1500]], over: draw });
const handsOnDough = (g: CanvasRenderingContext2D, id: string, s: P2, r: number, down: number, knead: number) => { const hr = 0.05 * pxm(id, [BX, BY + 0.4, TZ]);
  for (const sd of [-1, 1]) { const off = r * 0.75 + hr * 0.6, up = lerp(-hr * 3, 0, down), k = knead * 14 * Math.sin(knead * 9 + sd); sleeve(g, [s[0] + sd * off + k, s[1] - r * 0.25 + up], [sd * 0.25 + HDIR[0], HDIR[1]], hr, "#7a5a3c"); } };
const s5: Shot = topShot("s5", (g, t) => { const q = topQuad("s5"), s = seamAt("s5"), R = doughR(10.15 + t) * pxm("s5", [BX, BY + 0.4, TZ]); tableTop(g, q, 20, true);
  const down = t < 0.32 ? 0 : soft((t - 0.32) / 0.18), squash = t < 0.48 ? 0 : 0.35 - 0.15 * soft((t - 0.6) / 0.4); dough(new Pen(g), s, R, squash);
  if (t > 0.5 && t < 0.95) { g.save(); g.translate(s[0], s[1] - R * 0.2); g.scale(0.9, 0.9); g.translate(-150, -180); fxPuff(new Pen(g), (t - 0.5) / 0.45); g.restore(); }
  handsOnDough(g, "s5", s, R, down, t > 0.9 ? t - 0.9 : 0); });
const s9: Shot = topShot("s9", (g, t) => { const q = topQuad("s9"), s = seamAt("s9"), R = doughR(18.3 + t) * pxm("s9", [BX, BY + 0.4, TZ]); tableTop(g, q, 20, true);
  const pat = Math.max(0, Math.sin(t * 8.5)) ** 2; dough(new Pen(g), s, R, 0.12 + 0.1 * pat); handsOnDough(g, "s9", s, R, 0.6 + 0.4 * pat, 0); }, [1.04, 1.08, 0, 0]);

// ---- s7 (12.8-15.5), s13 (24.0-25.0): from the front, low: a hand lifts the cloth's hem: the boy on his stool, the basket at his right ----
const UB7: [number, number] = [BX + 0.3, BY + 0.45];
const bRim = (id: string): P2 => P(id, [UB7[0] + 0.34, UB7[1] - 0.12, 0.22]);
const clothShot = (id: string, lift: (t: number) => number, boyF: (t: number, F: Fr) => FrontOpts, sleeveCol: string): Shot => ({ id, blur: 1.4, focus: 1.4, drift: [1.0, 1.04, 0, 0],
  extraZones: () => { const r = bRim(id); return [[0, 0, 1080, r[1] + 120]]; },
  under: (g) => stool(g, frameOf(id, UB7[0], UB7[1], BOYH), BOY, UBPOSE()),
  actors: [{ o: BOY, h: BOYH, seed: 137, sharp: true, at: still(UB7[0], UB7[1]), f: (t) => boyF(t, frameOf(id, UB7[0], UB7[1], BOYH)), talk: () => 0 }],
  over: (g, t) => { const T = t + t0Of(id); basket(new Pen(g), bRim(id), 0.36 * pxm(id, [UB7[0] + 0.34, UB7[1] - 0.12, 0.2]), basketN(T)); const up = drawTable(g, id, lift(t));
    sleeve(g, [up[0], up[1] + 22], [0.18, -1], 46, sleeveCol); } });
const s7 = clothShot("s7", (t) => soft((t - 0.15) / 0.5), (t, F) => { const hd = headOf(BOY, UBPOSE()), lips: P2 = [hd.x - 6, hd.y + hd.b * 0.55];
  return UBPOSE({ expr: t < 1.3 ? "grin" : "smile_closed", look: 0, reachR: toDes(F, bRim("s7")), reachL: t < 1.0 ? arc(BOY, UBPOSE(), 0, 118, 0.88) : mixP(arc(BOY, UBPOSE(), 0, 118, 0.88), lips, soft((t - 1.0) / 0.35)), reachFront: true, headTilt: t > 1.6 ? 6 * Math.sin((t - 1.6) * 5) : 0 }); }, "#7a5a3c");
const s13 = clothShot("s13", (t) => soft((t - 0.02) / 0.4), (t) => UBPOSE({ expr: t < 0.25 ? "grin" : "shock", reachL: mixP(arc(BOY, UBPOSE(), 0, 118, 0.88), arc(BOY, UBPOSE(), 0, -150, 0.9), soft((t - 0.25) / 0.25)), reachR: mixP(arc(BOY, UBPOSE(), 1, 62, 0.88), arc(BOY, UBPOSE(), 1, -30, 0.9), soft((t - 0.25) / 0.25)), reachFront: false }), "#2a3a5a");

// ---- s11 (20.95-22.85): before the bakery, both hands hold up the tiny loaf; his brows go up and the monocle drops on its chain ----
const SIR11: [number, number] = [199.4, -1.0];
const s11Drop = (t: number) => soft((t - 0.55) / 0.2);
const s11: Shot = { id: "s11", blur: 2, focus: 3, bright: 1.35, drift: [1.0, 1.05, 0, 0],
  under: (g) => { const c = P("s11", [199.0, 4.05, 2.55]), k = pxm("s11", [199.0, 4.05, 2.5]) / 160; bakerySign(new Pen(g), c, k); },
  actors: [{ o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR11[0], SIR11[1]), talk: (t) => talkOf(["s8"], t + 20.95),
    f: (t) => { const up = soft(t / 0.35), l = mixP(arc(SIR_DIGSWORTH, stand({ facing: 0 }), 0, 100, 0.88), arc(SIR_DIGSWORTH, stand({ facing: 0 }), 0, 55, 0.88), up), r = mixP(arc(SIR_DIGSWORTH, stand({ facing: 0 }), 1, 80, 0.88), arc(SIR_DIGSWORTH, stand({ facing: 0 }), 1, 125, 0.88), up);
      return stand({ facing: 0, expr: t < 0.5 ? "neutral" : "doubt", reachL: l, reachR: r, reachFront: true, monocleDrop: s11Drop(t), monocleSwing: t > 0.75 ? 7 * Math.sin((t - 0.75) * 9) * Math.exp(-(t - 0.75) * 2.2) : 0, headTilt: t > 1.0 ? 4 * Math.sin((t - 1.0) * 6) : 0 }); },
    hold: (p, h) => tinyLoaf(p, [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 18], 1.3) }] };

// ---- s12 (22.85-24.0): the serjeant pulls the door open, the mace upright in his other hand; the baker by the oven freezes mid-whistle ----
const SER12: [number, number] = [BX - 3.0, BY - 1.25], BAK12: [number, number] = [BX - 0.75, BY + 0.6];
const s12Th = (t: number) => lerp(15, 45, soft(t / 0.4));
const s12: Shot = { id: "s12", blur: 1.4, focus: 2.5, drift: [1.0, 1.04, 0, 0], capY: 260, extraZones: () => [[0, 900, 1080, 1920]],
  under: (g, t) => drawDoor(g, "s12", s12Th(t)),
  actors: [
    { o: SERJEANT, h: SERH, seed: 151, sharp: true, at: still(SER12[0], SER12[1]), clip: () => doorway("s12"),
      f: (t) => { const F = frameOf("s12", SER12[0], SER12[1], SERH), edge = toDes(F, edgeMid("s12", s12Th(t))); return stand({ facing: 0, expr: "stern", reachL: t < 0.4 ? edge : mixP(edge, arc(SERJEANT, stand({ facing: 0 }), 0, 110, 0.85), soft((t - 0.4) / 0.3)), reachR: arc(SERJEANT, stand({ facing: 0 }), 1, 75, 0.88), reachFront: false }); },
      hold: (p, h) => mace(p, h[1], 4, 0.9) },
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK12[0], BAK12[1]), f: (t) => stand({ facing: -1, expr: t < 0.3 ? "whistle" : "shock", look: -1, reachL: arc(BAKER, stand({ facing: -1 }), 0, lerp(100, 25, soft((t - 0.3) / 0.25)), 0.88), reachR: arc(BAKER, stand({ facing: -1 }), 1, lerp(80, 155, soft((t - 0.3) / 0.25)), 0.88), reachFront: false }), talk: () => 0 }] };      /* (the hands fly up over eight frames) */

// ---- s14 (25.0-27.45): the street: a man lifts the ninth table, whole, onto the stack on the cart; the count 1-9 beside the stack ----
const CART: V3 = [203.0, 0.95, 0.95], MAN14: [number, number] = [202.18, 0.9];
const cartW = () => pxm("s14", CART) * 1.4;
const slot9 = (): [P2, P2] => { const c = P("s14", CART), w = cartW(), foot: P2 = [c[0] + w * 0.08 + ((8 * 13) % 5) * 4, c[1] - 8 * w * 0.075]; return [foot, [foot[0] + w * 0.84, foot[1]]]; };
const s14Lift = (t: number) => soft((t - 0.55) / 0.75);
const s14Table = (t: number): [P2, P2] => { const F = frameOf("s14", MAN14[0], MAN14[1], FOLKH), w = cartW(), c0 = toPic(F, [300, 720]), start: [P2, P2] = [[c0[0] - w * 0.42, c0[1]], [c0[0] + w * 0.42, c0[1]]], [a, b] = slot9(), u = s14Lift(t); return [mixP(start[0], a, u), mixP(start[1], b, u)]; };
const s14: Shot = { id: "s14", blur: 2, focus: 5, drift: [1.0, 1.04, 0, 0], extraZones: () => [[0, 0, 1080, 1920]],
  under: (g, t) => { const c = P("s14", CART), w = cartW(); cart(g, c, w, t < 1.3 ? 8 : 9);
    g.save(); g.font = `bold ${Math.round(w * 0.16)}px Arial Black, Arial`; g.textAlign = "left"; const n = Math.min(t < 1.3 ? 8 : 9, 1 + Math.floor(t / 0.13));
    for (let i = 0; i < n; i++) { const y = c[1] - i * w * 0.075 + w * 0.02, x = c[0] + w * 1.06; g.lineWidth = 9; g.strokeStyle = INK; g.strokeText(String(i + 1), x, y); g.fillStyle = "#fff6d8"; g.fillText(String(i + 1), x, y); } g.restore(); },
  actors: [{ o: folk(9), h: FOLKH, seed: 211, sharp: true, at: still(MAN14[0], MAN14[1]), f: (t) => { const F = frameOf("s14", MAN14[0], MAN14[1], FOLKH), [a, b] = s14Table(t), rel = soft((t - 1.4) / 0.3), clap = t > 1.8 ? Math.abs(Math.sin((t - 1.8) * 9)) : 1;
      const hl = mixP(toDes(F, mixP(a, b, 0.3)), arc(folk(9), stand({ facing: 1 }), 0, 60, 0.85), rel), hr = mixP(toDes(F, mixP(a, b, 0.62)), arc(folk(9), stand({ facing: 1 }), 1, 120, 0.85), rel);
      return stand({ facing: 1, expr: t < 1.35 ? "pained" : "smile", reachL: t > 1.8 ? mixP(hl, [hl[0] + 30, hl[1]], 1 - clap) : hl, reachR: t > 1.8 ? mixP(hr, [hr[0] - 30, hr[1]], 1 - clap) : hr, reachFront: true }); } }],
  over: (g, t) => { if (t < 1.3) { const [a, b] = s14Table(t); tableSide(new Pen(g), a, b, cartW() * 0.04); } } };

// ---- the pillory (s15, s17, s18, s20): two bakers, each in a frame: posts, a board across the neck, the wrists in rings; dough on a string ----
const PIL = [[204.2, -0.7], [205.6, 0.5]] as [number, number][];
const neckOf = (o: Outfit) => { const hd = headOf(o, stand({ facing: 0 })); return hd.y + hd.b + 14; };
const HX = 140;
const pilloried = (i: number, o: Outfit, seed: number, h: number, ex: (t: number) => Partial<FrontOpts>, talk?: (t: number) => number): Actor => ({ o, h, seed, sharp: true, at: still(PIL[i][0], PIL[i][1]), talk,
  f: (t) => { const y = neckOf(o); return stand({ facing: 0, reachL: [300 - HX, y], reachR: [300 + HX, y], reachFront: false, ...ex(t) }); },
  hold: (p) => pilloryFrame(p, [300, neckOf(o)], 430, HX) });
const doughNeck = (g: CanvasRenderingContext2D, F: Fr, swing: number, o: Outfit) => { const y = neckOf(o), a = toPic(F, [272, y + 26]), b = toPic(F, [328, y + 26]), d = toPic(F, [300 + swing, y + 150]), p = new Pen(g);
  p.stroke([a, d], 5 * F.k, "#8a6a3a"); p.stroke([b, d], 5 * F.k, "#8a6a3a"); dough(p, d, 42 * F.k); };
const pillShot = (id: string, actors: Actor[], sway: (t: number) => number, drift: Shot["drift"], extra?: (g: CanvasRenderingContext2D, t: number) => void): Shot => ({ id, blur: 2, focus: 5, drift, actors,
  over: (g, t) => { PIL.forEach(([x, y], i) => doughNeck(g, frameOf(id, x, y, i ? B2H : BAKH), sway(t) * (i ? 0.6 : 1), i ? BAKER2 : BAKER)); extra?.(g, t); } });
const JEER: [number, number] = [204.35, -1.35];
const s15 = pillShot("s15", [pilloried(0, BAKER, 131, BAKH, (t) => ({ expr: "nervous", look: Math.sin(t * 1.3) * 0.8 })), pilloried(1, BAKER2, 149, B2H, (t) => ({ expr: "pained", headTilt: 5 * Math.sin(t * 1.7) })),
  { o: folk(5), h: FOLKH, seed: 241, sharp: true, at: still(JEER[0], JEER[1]), f: (t) => { const k = Math.sin(t * 3.2); return stand({ facing: -1, expr: k > 0 ? "laugh" : "grin", headTilt: 8 * k, reachL: arc(folk(5), stand({ facing: -1 }), 0, 192 - 10 * k, 0.94), reachR: arc(folk(5), stand({ facing: -1 }), 1, 85, 0.86), reachFront: false }); } }],
  () => 0, [1.0, 1.04, 0, 0]);      /* (his arm points at the bakers, at its own length) */
const SIR17: [number, number] = [203.5, 0.05];
const s17 = pillShot("s17", [pilloried(0, BAKER, 131, BAKH, () => ({ expr: "nervous", look: -0.7 })), pilloried(1, BAKER2, 149, B2H, () => ({ expr: "pained" })),
  { o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR17[0], SIR17[1]), f: (t) => stand({ facing: 1, expr: t < 0.6 ? "doubt" : "smile_closed", look: 0.7, headTilt: t > 0.6 ? 7 * Math.sin((t - 0.6) * 9) : 0, reachR: mixP(arc(SIR_DIGSWORTH, stand({ facing: 1 }), 1, 80, 0.88), arc(SIR_DIGSWORTH, stand({ facing: 1 }), 1, 20, 0.92), soft(t / 0.35)), reachL: arc(SIR_DIGSWORTH, stand({ facing: 1 }), 0, 110, 0.85), reachFront: true }),
    hold: (p, h) => tinyLoaf(p, [h[1][0] + 10, h[1][1] - 22], 1.3) }], () => 0, [1.0, 1.03, 0, 0]);
const s18 = pillShot("s18", [pilloried(0, BAKER, 131, BAKH, (t) => ({ expr: "nervous", look: Math.sin(t * 4) > 0 ? 0.8 : -0.8 }), (t) => talkOf(["d11"], t + 33.45)), pilloried(1, BAKER2, 149, B2H, () => ({ expr: "pained" }))], () => 0, [1.0, 1.04, 0, 0],
  (g, t) => { const F = frameOf("s18", PIL[0][0], PIL[0][1], BAKH), hd = headOf(BAKER, stand({ facing: 0 })), u = (t * 0.9) % 1, y = toPic(F, [hd.x + hd.a * 0.75, hd.y - hd.b * 0.2 + hd.b * 0.9 * u]); new Pen(g).ell(y[0], y[1], 9 * F.k, 13 * F.k, "#9fd4ff", 3); });
const s20 = pillShot("s20", [pilloried(0, BAKER, 131, BAKH, (t) => { const s = soft(t / 2.3); return { expr: s > 0.6 ? "dazed" : "nervous", headTilt: -16 * s, look: -0.4 * s }; }), pilloried(1, BAKER2, 149, B2H, (t) => ({ expr: "pained", headTilt: 10 * soft(t / 2.3) }))],
  () => 0, [1.0, 1.03, 0, 0], (g, t) => { const u = clamp(t / 2.5), a = u < 0.5 ? 0.06 : 0.06 + 0.3 * soft((u - 0.5) / 0.5), col = u < 0.4 ? `rgba(255,236,200,${(0.1 * (1 - u / 0.4)).toFixed(3)})` : `rgba(255,120,40,${a.toFixed(3)})`;
    g.fillStyle = col; g.fillRect(0, 0, 1080, 1920); if (u > 0.6) { const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, `rgba(40,20,60,${(0.35 * soft((u - 0.6) / 0.4)).toFixed(3)})`); gr.addColorStop(1, "rgba(40,20,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); } });

// ---- s19 (35.15-37.0): the city's record on a desk: an entry under ASSISA PANIS; the clerk's finger runs down it and taps twice ----
const s19: Shot = topShot("s19", (g, t) => { g.fillStyle = "#5a3a22"; g.fillRect(0, 0, 1080, 1920); const p = new Pen(g); for (let i = 0; i < 12; i++) p.stroke([[0, 160 * i + 40], [1080, 160 * i + 10]], 3, "#4a2e16");
  const c: P2 = [540, 1420], w = 470; recordBook(g, c, w); const line = t < 1.2 ? lerp(1, 7, soft(t / 1.1)) : 7, tap = t > 1.25 ? Math.max(0, Math.sin((t - 1.25) * 11)) * 34 : 0, f = bookLine(c, w, line, 0.12);
  sleeve(g, [f[0] + 30, f[1] + 20 - tap], [0.45, 1], 44, "#2a2a34", "#f0c8a8"); }, [1.0, 1.04, 0, 0]);

// ---- s21 (39.5-41.3): from inside the gate: our baker outside with his bundle looks back; the gatekeeper's hands push the doors shut ----
const BAK21: [number, number] = [154.4, 0.1];
const s21Shut = (t: number) => soft((t - 0.75) / 0.75);
const s21: Shot = { id: "s21", blur: 1.4, focus: 6, drift: [1.0, 1.03, 0, 0], capY: 260,
  actors: [{ o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK21[0], BAK21[1]), f: (t) => stand({ facing: 0, expr: t < 0.8 ? "pained" : "nervous", headTilt: 5 * Math.sin(t * 2.5), reachR: arc(BAKER, stand({ facing: 0 }), 1, 85, 0.95), wave: t > 0.3 && t < 0.9 ? Math.sin((t - 0.3) * 12) : undefined, reachFront: false }),
    hold: (p, h) => bundle(p, [h[1][0], h[1][1] + 4], 1) }],
  over: (g, t) => { const a = P("s21", [158.0, -1.7, 4.2]), b = P("s21", [158.0, 1.7, 0]), l = Math.min(a[0], b[0]), r = Math.max(a[0], b[0]), top = Math.min(a[1], b[1]), bot = Math.max(a[1], b[1]), sh = s21Shut(t); gateDoors(g, l, r, top, bot, sh);
    const w = ((r - l) / 2) * sh, y = lerp(top, bot, 0.52); if (sh > 0.01) { sleeve(g, [l + w - 26, y], [-1, 0.45], 46, "#5a4a3a"); sleeve(g, [r - w + 26, y], [1, 0.45], 46, "#5a4a3a"); } } };

// ---- s22 (41.3-43.05): Sir at a table holds his tiny loaf up at arm's length, frowns, and sets it down on the table ----
const SIR22: [number, number] = [BX + 1.0, BY + 1.25];
const T22 = { x0: BX + 0.4, x1: BX + 1.6, y0: BY + 0.35, y1: BY + 0.95, z: 0.8 };
const t22Quad = (id: string): P2[] => [P(id, [T22.x0, T22.y1, T22.z]), P(id, [T22.x1, T22.y1, T22.z]), P(id, [T22.x1, T22.y0, T22.z]), P(id, [T22.x0, T22.y0, T22.z])];
const LOAF22 = (): P2 => onTop(t22Quad("s22"), 0.62, 0.55);
const s22Hand = (t: number): P2 => { const F = frameOf("s22", SIR22[0], SIR22[1], SIRH), up = arc(SIR_DIGSWORTH, stand({ facing: 0 }), 1, -15, 0.92), down = toDes(F, [LOAF22()[0], LOAF22()[1] - 12]);
  return t < 0.2 ? mixP(arc(SIR_DIGSWORTH, stand({ facing: 0 }), 1, 60, 0.88), up, soft(t / 0.2)) : t < 1.05 ? up : mixP(up, down, soft((t - 1.05) / 0.4)); };
const s22: Shot = { id: "s22", blur: 1.4, focus: 2, drift: [1.0, 1.04, 0, 0],
  actors: [{ o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR22[0], SIR22[1]), clip: () => { const q = t22Quad("s22"); return [[0, 0], [1080, 0], [1080, q[1][1]], q[1], q[0], [0, q[0][1]]]; },
    f: (t) => stand({ facing: 0, expr: t < 0.6 ? "neutral" : "doubt", look: 0.5, reachR: t < 1.5 ? s22Hand(t) : mixP(s22Hand(1.45), arc(SIR_DIGSWORTH, stand({ facing: 0 }), 1, 70, 0.88), soft((t - 1.5) / 0.25)), reachL: arc(SIR_DIGSWORTH, stand({ facing: 0 }), 0, 110, 0.86), reachFront: true }),
    hold: (p, h, t) => { if (t < 1.45) { p.g.save(); p.g.translate(h[1][0], h[1][1] - 22); p.g.rotate(t > 0.3 && t < 1.0 ? Math.sin((t - 0.3) * 9) * 0.5 : 0); tinyLoaf(p, [0, 0], 1.3); p.g.restore(); } } }],
  over: (g, t) => { const q = t22Quad("s22"); tableTop(g, q, pxm("s22", [BX + 1, BY + 0.35, 0.8]) * 0.05, false); const p = new Pen(g);
    for (const x of [T22.x0 + 0.05, T22.x1 - 0.1]) { const a = P("s22", [x, T22.y0, T22.z]), b = P("s22", [x + 0.05, T22.y0, 0]); p.poly([a, [a[0] + 26, a[1]], [b[0] + 26, b[1]], b], WOOD_D, 5); }
    if (t >= 1.45) tinyLoaf(p, LOAF22(), (pxm("s22", [BX + 1, BY + 0.6, 0.8]) / 600) * 1.3); } };

// ---- s23 (43.05-45.45): from under Sir's table: his head and shoulders lean in from the side to peer underneath: "...check under the table." ----
const s23: Shot = { id: "s23", blur: 1.4, focus: 1.2, drift: [1.0, 1.03, 0, 0], capY: 1600,
  under: (g) => { tableUnderP(g, 640, [0, 0], 0, 0, false); const gr = g.createRadialGradient(-100, 1000, 50, -100, 1000, 1300); gr.addColorStop(0, "rgba(255,150,60,0.25)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); },
  actors: [], over: (g, t) => { const lean = soft((t - 0.05) / 0.55), a = lerp(-12, -38, lean), k = 1.5, fx = lerp(1330, 1170, lean), fy = 2050; g.save(); g.translate(fx, fy); g.rotate((a * Math.PI) / 180); g.scale(k, k); g.translate(-300, -985);
    setTalk(talkOf(["s14"], t + 43.05)); bodyFront(new Pen(g), SIR_DIGSWORTH, { ...stand({ facing: 0, expr: t > 1.6 ? "smile" : "doubt", look: -0.6, reachL: arc(SIR_DIGSWORTH, stand({ facing: 0 }), 0, 100, 0.88), reachR: arc(SIR_DIGSWORTH, stand({ facing: 0 }), 1, 80, 0.88) }), seed: 3 }); setTalk(0); g.restore(); } };

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s7, s8, s9, s10, s11, s12, s13, s14, s15, s17, s18, s19, s20, s21, s22, s23];
export const BAKERS_S = 45.45;
export const BakersFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/bakers-emu.wav")} />}</>; };
