// Short 3: "London Bakers Hid a Trapdoor in Their Tables (1327)", in the Emu look: code-drawn toon figures and toon props over our own Blender
// day plates (the bakehouse at x 150, y 60; the street at x 200). Built from the script decision of 30 Nov (granskning/bakers-1327/manus-beslut.md);
// v3 after the sweeps of v1 and v2 (granskning/bakers-1327/arbetslista-v3.md): every held prop is drawn from the figure's real hands (LAST_HANDS
// through `hold`), never from a target; close-up arms are drawn in the toon's own style; no door opens on screen; Sir carries no cane; every arm
// keeps its length (armKeep) and no hand target lies near its shoulder; no hand steps more than ~150 px a frame; the dough keeps a ledger.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, fxPuff, INK, bodyFront, setTalk, LAST_HANDS, LAST_HEAD, LAST_ARMS, LAST_REST, curve, mix, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, armlog, type Shot, type Actor, type P2, type V3 } from "./engine";
import { SIR_DIGSWORTH, BAKER, BOY, BAKER2, SERJEANT, folk } from "./looks";
import { WORDS, talkOf, dough, pinch, tableTop, onTop, tableUnderP, basket, basketSlot, bowl, tinyLoaf, loaf, peel, mace, recordBook, bookLine, cart, stackEdge, pilloryFrame, bakerySign, bundle, SEAM, CLOTH, WOOD, WOOD_D } from "./cast";

const L0 = 2.3;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, chainDown: true, cane: false, reachFront: true, ...o });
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
/** where a pose really puts the hands, in the picture (props are drawn from these) */
const handsPic = (F: Fr, o: Outfit, f: FrontOpts): P2[] => handsOf(o, f).map((q) => toPic(F, q));
/** redraw a figure's arms over something drawn after it (a table top), in the toon's own style, inside a picture clip */
const armsOver = (g: CanvasRenderingContext2D, F: Fr, o: Outfit, f: FrontOpts, sides: number[], clip: P2[]) => { handsOf(o, f); const u = (2 * LAST_HEAD.a) / 100, p = new Pen(g);
  g.save(); g.beginPath(); clip.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip();
  for (const i of sides) { const A = LAST_ARMS[i]; if (!A) continue; const c = curve(A[0], A[1], A[2]).map((q) => toPic(F, q)); p.stroke(c, 9 * u * F.k, "#e9e6f2"); p.stroke(c, 5.2 * u * F.k, mix(o.jacket, INK, 0.5)); const h = toPic(F, A[2]); p.dot(h[0], h[1], 5.5 * u * F.k); }
  g.restore(); };
/** a close-up arm in the toon's own style: from off the picture (along the fixed direction dir, from the hand toward the shoulder) to the hand h;
 *  s: px per toon unit (an arm 5.2 units wide, a hand dot of 5.5) */
const toonArm = (g: CanvasRenderingContext2D, h: P2, dir: P2, s: number, jacket: string, tag: string) => { const p = new Pen(g), L = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / L, uy = dir[1] / L, far: P2 = [h[0] + ux * 3000, h[1] + uy * 3000], mid: P2 = [h[0] + ux * 400 - uy * 30, h[1] + uy * 400 + ux * 30];
  const c = curve(far, mid, h); p.stroke(c, 9 * s, "#e9e6f2"); p.stroke(c, 5.2 * s, mix(jacket, INK, 0.5)); p.dot(h[0], h[1], 5.5 * s); armlog(tag, [h]); };

// ---- sizes, places, the ledger ----
const SIRH = 1.78, BAKH = 1.74, BOYH = 1.25, B2H = 1.7, SERH = 1.9, FOLKH = 1.66;
const BX = 150.0, BY = 60.0;
const TX0 = BX - 0.4, TX1 = BX + 1.0, TY0 = BY + 0.05, TY1 = BY + 0.8, TZ = 0.85;
const topQuad = (id: string): P2[] => [P(id, [TX0, TY1, TZ]), P(id, [TX1, TY1, TZ]), P(id, [TX1, TY0, TZ]), P(id, [TX0, TY0, TZ])];
const seamAt = (id: string): P2 => onTop(topQuad(id), SEAM[0], SEAM[1]);
/** the pinches: g the grab (the piece leaves the dough), r the release over its own slot in the basket; sir: from Sir's dough */
const GRABS = [{ g: 0.95, r: 1.3, sir: false }, { g: 1.75, r: 2.1, sir: false }, { g: 16.95, r: 17.3, sir: true }, { g: 17.8, r: 18.15, sir: true }];
const basketN = (T: number) => 6 + GRABS.filter((x) => T >= x.r).length;
const holding = (T: number) => GRABS.some((x) => T >= x.g && T < x.r);
const sirPieces = (T: number) => GRABS.filter((x) => x.sir && T >= x.g).length;
const SIR_DOUGH = 0.085;
const doughR = (T: number) => SIR_DOUGH * Math.sqrt(1 - 0.25 * sirPieces(T));
/** the moulding table from the front: its top, a cloth over the front edge to 0.38 m with a scalloped hem, the legs below; lift raises the hem at u0 */
const drawTable = (g: CanvasRenderingContext2D, id: string, lift = 0, u0 = 0.3): P2 => { const q = topQuad(id), th = pxm(id, [TX0, TY0, TZ]) * 0.05; tableTop(g, q, th, true); const p = new Pen(g);
  for (const x of [TX0 + 0.06, TX1 - 0.1]) { const a = P(id, [x, TY0 + 0.04, 0.4]), b = P(id, [x, TY0 + 0.04, 0]), w = pxm(id, [x, TY0, 0.2]) * 0.06; p.poly([a, [a[0] + w, a[1]], [b[0] + w, b[1]], b], WOOD_D, 5); }
  const l0 = P(id, [TX0, TY0, TZ]), r0 = P(id, [TX1, TY0, TZ]), l1 = P(id, [TX0, TY0 - 0.01, 0.38]), r1 = P(id, [TX1, TY0 - 0.01, 0.38]), top = l0[1] + th + 30, at = mixP(l1, r1, u0), up: P2 = [at[0], lerp(at[1], top, lift)];
  const hem: P2[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16, base = mixP(l1, r1, u), raise = lift * Math.max(0, 1 - Math.abs(u - u0) * 2.8) ** 0.7; hem.push([base[0], lerp(base[1], top, raise) + 10 * Math.sin(u * Math.PI * 8) * (1 - raise)]); }
  p.poly([[l0[0], l0[1] + th], [r0[0], r0[1] + th], ...hem.slice().reverse()], CLOTH, 6); for (let i = 1; i < 6; i++) { const a = mixP(l0, r0, i / 6), b = hem[Math.round((16 * i) / 6)]; p.stroke([[a[0], a[1] + th], b], 2.5, "#d0c8b4"); }
  return up; };

// ---- under the table (s1, s8, s10): the boy on a stool, the hole above to his right, the door sliding right, away from his head ----
const UB: [number, number] = [BX + 0.22, BY + 0.55];
const UBPOSE = (o: Partial<FrontOpts> = {}) => stand({ mode: "sit", sitK: 1, facing: 0, ...o });
const ubF = () => frameOf("s1", UB[0], UB[1], BOYH);
const HW = 110;
const HOLE = (): P2 => toPic(ubF(), arc(BOY, UBPOSE(), 1, -38, 0.92));
const UP = (): P2 => { const h = HOLE(); return [h[0] + 4, h[1] + HW * 0.3]; };
const BK = (): P2 => toPic(ubF(), [450, 905]);
const BKW = 300;
/** the hand's target to drop the next piece in its own slot (the pinch is drawn 4 px under the hand) */
const SLOT = (T: number): P2 => { const s = basketSlot(BK(), BKW, basketN(T)); return [s[0], s[1] - 4]; };
const knobAt = (open: number): P2 => { const h = HOLE(); return [h[0] - HW * 0.7 + open * HW * 2.05, h[1]]; };
const stool = (g: CanvasRenderingContext2D, F: Fr, o: Outfit, f: FrontOpts) => { const hd = headOf(o, f), seat = 985 - 0.4 * hd.b, p = new Pen(g), a = toPic(F, [215, seat - 8]), b = toPic(F, [385, seat + 16]);
  p.poly([[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], WOOD, 5); for (const x of [235, 355]) { const t = toPic(F, [x, seat + 16]), u = toPic(F, [x + 16, 985]); p.poly([[t[0], t[1]], [u[0], t[1]], [u[0], u[1]], [t[0], u[1]]], WOOD_D, 4); } };
type Plan = { open: (T: number) => number; hand: (T: number) => P2; left?: (T: number) => P2 };
const underShot = (id: string, plan: Plan, expr: (t: number) => FrontOpts["expr"], talkIds: string[] = []): Shot => ({ id, blur: 1.4, focus: 1.2, drift: [1.22, 1.26, 0, 40], capForce: 200,
  under: (g, t) => { const T = t + t0Of(id), h = HOLE(); tableUnderP(g, h[1] + HW * 0.95, h, HW, plan.open(T)); stool(g, ubF(), BOY, UBPOSE());
    const gr = g.createRadialGradient(-100, 1000, 50, -100, 1000, 1300); gr.addColorStop(0, "rgba(255,150,60,0.32)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); },
  actors: [{ o: BOY, h: BOYH, seed: 137, sharp: true, at: still(UB[0], UB[1]), f: (t) => { const T = t + t0Of(id), F = ubF(); return UBPOSE({ expr: expr(t), look: 0.3, reachR: toDes(F, plan.hand(T)), reachL: plan.left ? toDes(F, plan.left(T)) : arc(BOY, UBPOSE(), 0, 105, 0.86) }); },
    talk: (t) => talkOf(talkIds, t + t0Of(id)), hold: (p, h, t) => { if (holding(t + t0Of(id))) pinch(p, [h[1][0], h[1][1] + 4], 21); } }],
  over: (g, t) => { const T = t + t0Of(id); basket(new Pen(g), BK(), BKW, basketN(T)); const gr = g.createRadialGradient(-80, 900, 40, -80, 900, 1200); gr.addColorStop(0, "rgba(255,160,70,0.12)"); gr.addColorStop(1, "rgba(255,160,70,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); } });
const carry = (T: number, gT: number, rT: number): P2 | null => { if (T < gT || T > rT + 0.3) return null; return T < rT ? mixP(UP(), SLOT(gT), soft((T - gT) / (rT - gT))) : mixP(SLOT(gT), UP(), soft((T - rT) / 0.3)); };
const s1 = underShot("s1", { open: (T) => lerp(0.2, 1, soft(T / 0.4)),
  hand: (T) => { if (T < 0.45) return knobAt(lerp(0.2, 1, soft(T / 0.4))); if (T < 0.8) return mixP(knobAt(1), UP(), soft((T - 0.45) / 0.35));
    return carry(T, 0.95, 1.3) ?? carry(T, 1.75, 2.1) ?? UP(); } }, (t) => (t < 1.0 ? "grin" : t < 1.7 ? "smile_closed" : "grin"));
const s8 = underShot("s8", { open: (T) => soft((T - 15.95) / 0.4),
  hand: (T) => { if (T < 16.4) return knobAt(soft((T - 15.95) / 0.4)); if (T < 16.75) return mixP(knobAt(1), UP(), soft((T - 16.4) / 0.35));
    return carry(T, 16.95, 17.3) ?? carry(T, 17.8, 18.15) ?? UP(); } }, (t) => (t < 0.6 ? "smile_closed" : "grin"));
const s10 = underShot("s10", { open: () => 1, hand: (T) => mixP(mixP(SLOT(19.75), UP(), 0.4), UP(), soft((T - 19.95) / 0.4)) }, () => "grin", ["w7"]);

// ---- the doorway (s2, s12): the bakehouse door stands open, folded back against the inside wall; the figure stands in the doorway ----
const DH: V3 = [BX - 2.5, BY - 0.4, 0], DW = 1.0, DT = 2.1;
const drawOpenDoor = (g: CanvasRenderingContext2D, id: string) => { const q = [P(id, [DH[0] + 0.03, DH[1], DT]), P(id, [DH[0] + 0.03, DH[1] + DW, DT]), P(id, [DH[0] + 0.03, DH[1] + DW, 0]), P(id, [DH[0] + 0.03, DH[1], 0])], p = new Pen(g);
  p.poly(q, "#6a4628", 6); for (let i = 1; i < 5; i++) { const u = i / 5; p.stroke([mixP(q[0], q[1], u), mixP(q[3], q[2], u)], 3, "#4a2e16"); } for (const u of [0.22, 0.78]) p.stroke([mixP(q[0], q[3], u), mixP(q[1], q[2], u)], 9, "#3a3a40"); };
const DOORWAY: [number, number] = [BX - 2.25, BY - 0.95];
const s2: Shot = { id: "s2", blur: 1.4, focus: 3, drift: [1.0, 1.05, 0, 0], capY: 260,
  under: (g) => drawOpenDoor(g, "s2"),
  actors: [{ o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(DOORWAY[0], DOORWAY[1]),
    f: (t) => { const up = soft((t - 0.25) / 0.45), pose = stand({ facing: 0 }); return stand({ facing: 0, expr: t < 0.5 ? "neutral" : "smile", headTilt: t > 0.8 ? 6 * Math.sin((t - 0.8) * 6) : 0, reachR: arc(SIR_DIGSWORTH, pose, 1, lerp(70, -10, up), 0.9), reachL: arc(SIR_DIGSWORTH, pose, 0, lerp(110, 150, soft((t - 0.9) / 0.3)), 0.86) }); },
    rot: (t) => (t > 0.7 ? -2.5 * Math.sin(((t - 0.7) / 1.4) * Math.PI) : 0),
    hold: (p, h) => bowl(p, [h[1][0], h[1][1] - 8], 120, 1) }] };

// ---- s3 (4.8-7.45): two townsfolk wait with bowls at the left; the baker draws a loaf out of the oven on his long peel, from his own hands ----
const MOUTH: V3 = [BX - 1.3, BY + 0.76, 0.98];
const BAK3: [number, number] = [BX + 0.15, BY + 0.3];      // (1.5 m from the oven's mouth: the long peel shows between his hands and the mouth)
const s3Pull = (t: number) => soft((t - 0.35) / 1.1);
const s3Geo = () => { const F = frameOf("s3", BAK3[0], BAK3[1], BAKH), M = toDes(F, P("s3", MOUTH)); handsOf(BAKER, stand({ facing: -1 })); const S = LAST_ARMS[0][0], L = LAST_REST[0], d0 = Math.hypot(M[0] - S[0], M[1] - S[1]); return { F, M, S, L, ux: (M[0] - S[0]) / d0, uy: (M[1] - S[1]) / d0 }; };
const s3Targets = (t: number): [P2, P2] => { const q = s3Geo(), gIn: P2 = [q.S[0] + q.ux * 0.9 * q.L, q.S[1] + q.uy * 0.9 * q.L], k = 0.45 * q.L * s3Pull(t), front: P2 = [gIn[0] - q.ux * k, gIn[1] - q.uy * k]; return [front, [front[0] - q.ux * 0.5 * q.L, front[1] - q.uy * 0.5 * q.L]]; };
const PEEL_LEN = () => { const q = s3Geo(), [, back] = s3Targets(0); return Math.hypot(q.M[0] - back[0], q.M[1] - back[1]) + 60; };
const s3: Shot = { id: "s3", blur: 1.4, focus: 3, drift: [1.0, 1.04, 0, 0],
  actors: [
    ...([[148.46, 59.2, 1], [149.58, 59.4, 2]] as [number, number, number][]).map(([x, y, i]): Actor => ({ o: folk(i), h: FOLKH - 0.03 * i, seed: 200 + 7 * i, sharp: true, at: still(x, y),
      f: (t) => stand({ facing: 1, expr: t > 1.3 && i === 2 ? "sniff" : "smile", look: 0.6, headTilt: 5 * Math.sin(t * 2.6 + i), reachL: arc(folk(i), stand({ facing: 1 }), 0, 70, 0.86), reachR: arc(folk(i), stand({ facing: 1 }), 1, 110, 0.86) }),
      rot: (t) => 2 * Math.sin(t * 2.2 + i), hold: (p, h) => bowl(p, [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 12], 120, 1) })),
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK3[0], BAK3[1]), f: (t) => { const [a, b] = s3Targets(t); return stand({ facing: -1, expr: t > 1.5 ? "grin" : "neutral", look: t > 1.6 ? 0.7 : -0.9, reachL: a, reachR: b }); },
      hold: (p, h) => { const q = s3Geo(), dx = h[0][0] - h[1][0], dy = h[0][1] - h[1][1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, a = (Math.atan2(uy, ux) * 180) / Math.PI, L = PEEL_LEN(), rx = (0.32 * pxm("s3", MOUTH)) / q.F.k, ry = rx * 0.8, g = p.g;
        g.save(); g.beginPath(); g.rect(-5000, -5000, 10000, 10000); g.ellipse(q.M[0], q.M[1], rx, ry, 0, 0, 2 * Math.PI); g.clip("evenodd");      /* (nothing drawn inside the oven's mouth: the blade goes in and comes out) */
        peel(p, [h[1][0] - ux * 30, h[1][1] - uy * 30], a, L - 60, 1); const blade: P2 = [h[1][0] + ux * (L + 15), h[1][1] + uy * (L + 15)]; loaf(p, [blade[0], blade[1] - 18], 0.75); g.restore(); } }] };

// ---- s4 (7.45-10.15): Sir in front of the table: his left hand takes the cloth off the bowl and holds it; he tips the dough onto the seam ----
const SIR4: [number, number] = [BX - 0.25, BY - 0.15], BAK4: [number, number] = [BX + 0.4, BY + 1.12];
const s4Tip = (t: number) => soft((t - 1.0) / 0.35) * (1 - soft((t - 1.6) / 0.35));
const s4Pose = (t: number): FrontOpts => { const F = frameOf("s4", SIR4[0], SIR4[1], SIRH), s = toDes(F, seamAt("s4")), pose = stand({ facing: 1 }), rest = arc(SIR_DIGSWORTH, pose, 1, 40, 0.9), over: P2 = [s[0] - 30, s[1] - 45];
  const bowlH = t < 0.75 ? rest : t < 1.6 ? mixP(rest, over, soft((t - 0.75) / 0.3)) : mixP(over, rest, soft((t - 1.6) / 0.35)), onBowl: P2 = [rest[0] - 10, rest[1] - 40], aside = arc(SIR_DIGSWORTH, pose, 0, 120, 0.88);
  const clothH = t < 0.25 ? onBowl : mixP(onBowl, aside, soft((t - 0.25) / 0.4));
  return stand({ facing: 1, expr: t < 1.7 ? "smile" : "neutral", look: 0.6, reachR: bowlH, reachL: clothH, headTilt: t > 1.8 ? 4 * Math.sin((t - 1.8) * 7) : 0 }); };
const bakerPose4 = (t: number): FrontOpts => { const rub = t > 1.4 ? Math.sin((t - 1.4) * 10) * 18 : 0; return stand({ facing: 0, expr: t < 1.4 ? "grin" : "whistle", look: -0.7, headTilt: 5 * Math.sin(t * 5), reachL: [230 + rub, 690], reachR: [370 - rub, 690] }); };
const DOUGH_LEAVES = 1.2;
const s4: Shot = { id: "s4", blur: 1.4, focus: 2.2, drift: [1.0, 1.04, 0, 0], under: (g) => { drawTable(g, "s4"); },
  actors: [
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK4[0], BAK4[1]), clip: () => { const q = topQuad("s4"); return [[0, 0], [1080, 0], [1080, q[1][1]], q[1], q[0], [0, q[0][1]]]; }, f: bakerPose4, talk: () => 0 },
    { o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR4[0], SIR4[1]), talk: (t) => talkOf(["s3"], t + 7.45), f: s4Pose,
      hold: (p, h, t) => { const tip = s4Tip(t); p.g.save(); p.g.translate(h[1][0], h[1][1] - 6); p.g.rotate((-75 * tip * Math.PI) / 180); bowl(p, [0, 0], 120, t < 0.25 ? 1 : 0, t >= DOUGH_LEAVES); p.g.restore();
        if (t >= 0.25) { const ch = h[0]; p.poly([[ch[0] - 26, ch[1] - 6], [ch[0] + 26, ch[1] - 6], [ch[0] + 34, ch[1] + 70], [ch[0] - 30, ch[1] + 76]], CLOTH, 4); } } }],
  over: (g, t) => { const s = seamAt("s4"), r = SIR_DOUGH * pxm("s4", [BX, BY + 0.4, TZ]);
    if (t >= DOUGH_LEAVES) { const F = frameOf("s4", SIR4[0], SIR4[1], SIRH), b = handsPic(F, SIR_DIGSWORTH, s4Pose(DOUGH_LEAVES))[1], u = soft((t - DOUGH_LEAVES) / 0.14); dough(new Pen(g), mixP([b[0] + 20, b[1] - 20], s, u), r, u > 0.95 ? 0.2 : 0); }
    const q = topQuad("s4"); armsOver(g, frameOf("s4", BAK4[0], BAK4[1], BAKH), BAKER, bakerPose4(t), [0, 1], [q[0], q[1], [q[2][0], q[2][1] + 200], [q[3][0], q[3][1] + 200]]); } };

// ---- s5 (10.15-12.8), s9 (18.3-19.75): from above the table; the seam bold, larger than the dough; the baker's arms from the top edge ----
const topShot = (id: string, draw: (g: CanvasRenderingContext2D, t: number) => void, drift: Shot["drift"] = [1.0, 1.05, 0, 0]): Shot => ({ id, blur: 2, focus: 1, drift, actors: [], capY: 1700, over: draw });
const handsOnDough = (g: CanvasRenderingContext2D, id: string, s: P2, r: number, down: number, knead: number) => { const sc = (0.012 * pxm(id, [BX, BY + 0.4, TZ])) / 1.0;
  for (const sd of [-1, 1]) { const off = r * 0.85 + 6 * sc, up = lerp(-11 * sc, 0, down), k = 6 * sc * Math.sin(knead * 9 + sd * 1.3) * soft(knead / 0.35);      /* (the kneading eases in) */ toonArm(g, [s[0] + sd * off + k, s[1] - r * 0.2 + up], [sd * 0.3, -1], sc, BAKER.jacket, `bk${sd}`); } };
const s5: Shot = topShot("s5", (g, t) => { const q = topQuad("s5"), s = seamAt("s5"), R = doughR(10.15 + t) * pxm("s5", [BX, BY + 0.4, TZ]); tableTop(g, q, 20, true);
  const down = t < 0.2 ? 0 : soft((t - 0.2) / 0.3), squash = t < 0.48 ? 0 : 0.3 - 0.12 * soft((t - 0.6) / 0.4); dough(new Pen(g), s, R, squash);
  if (t > 0.5 && t < 0.95) { g.save(); g.translate(s[0], s[1] - R * 0.3); g.scale(0.55, 0.55); g.translate(-150, -180); fxPuff(new Pen(g), (t - 0.5) / 0.45); g.restore(); }
  handsOnDough(g, "s5", s, R, down, t > 0.8 ? t - 0.8 : 0); });
const s9: Shot = topShot("s9", (g, t) => { const q = topQuad("s9"), s = seamAt("s9"), R = doughR(18.3 + t) * pxm("s9", [BX, BY + 0.4, TZ]); tableTop(g, q, 20, true);
  const pat = Math.max(0, Math.sin(t * 8.5)) ** 2; dough(new Pen(g), s, R, 0.1 + 0.1 * pat); handsOnDough(g, "s9", s, R, 0.55 + 0.45 * pat, 0); }, [1.04, 1.08, 0, 0]);

// ---- s7 (12.8-15.5), s13 (24.0-25.0): from the front, low: a hand lifts the cloth's hem at its left third: the boy on his stool, the basket at his right ----
const UB7: [number, number] = [BX + 0.3, BY + 0.45];
const bRim = (id: string): P2 => P(id, [UB7[0] + 0.34, UB7[1] - 0.12, 0.22]);
const clothShot = (id: string, lift: (t: number) => number, boyF: (t: number, F: Fr) => FrontOpts, jacket: string): Shot => ({ id, blur: 1.4, focus: 1.4, drift: [1.0, 1.04, 0, 0], capY: 260,
  under: (g) => stool(g, frameOf(id, UB7[0], UB7[1], BOYH), BOY, UBPOSE()),
  actors: [{ o: BOY, h: BOYH, seed: 137, sharp: true, at: still(UB7[0], UB7[1]), f: (t) => boyF(t, frameOf(id, UB7[0], UB7[1], BOYH)), talk: () => 0 }],
  over: (g, t) => { const T = t + t0Of(id); basket(new Pen(g), bRim(id), 0.36 * pxm(id, [UB7[0] + 0.34, UB7[1] - 0.12, 0.2]), basketN(T)); const up = drawTable(g, id, lift(t), 0.22);
    toonArm(g, [up[0], up[1] + 10], [-0.15, -1], 0.022 * pxm(id, [TX0, TY0, 0.5]) / 1.0, jacket, `lift_${id}`); } });
const s7 = clothShot("s7", (t) => soft((t - 0.15) / 0.5), (t, F) => { const pose = UBPOSE(), w = t > 0.9 ? Math.sin((t - 0.9) * 9) : 0;
  return UBPOSE({ expr: t < 1.2 ? "grin" : "smile_closed", look: 0, reachR: toDes(F, bRim("s7")), reachL: t < 0.8 ? arc(BOY, pose, 0, 105, 0.86) : mixP(arc(BOY, pose, 0, 105, 0.86), arc(BOY, pose, 0, -140 + 14 * w, 0.9), soft((t - 0.8) / 0.3)), headTilt: t > 1.5 ? 6 * Math.sin((t - 1.5) * 5) : 0 }); }, BAKER.jacket);
const s13 = clothShot("s13", (t) => soft((t - 0.02) / 0.4), (t) => { const pose = UBPOSE(), u = soft((t - 0.08) / 0.25); return UBPOSE({ expr: t < 0.08 ? "smile_closed" : "shock", reachL: mixP(arc(BOY, pose, 0, 105, 0.86), arc(BOY, pose, 0, -150, 0.9), u), reachR: mixP(arc(BOY, pose, 1, 62, 0.88), arc(BOY, pose, 1, -30, 0.9), u) }); }, SERJEANT.jacket);

// ---- s11 (20.95-22.85): before the bakery, both hands hold the tiny loaf; his brows go up and the monocle drops on its chain ----
const SIR11: [number, number] = [199.3, -1.6];
const s11Drop = (t: number) => soft((t - 0.55) / 0.2);
const s11: Shot = { id: "s11", blur: 2, focus: 3, bright: 1.35, drift: [1.0, 1.05, 0, 0], capY: 260,
  under: (g) => { const c = P("s11", [199.0, 4.05, 2.55]), k = pxm("s11", [199.0, 4.05, 2.5]) / 160; bakerySign(new Pen(g), c, k); },
  actors: [{ o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR11[0], SIR11[1]), talk: (t) => talkOf(["s8"], t + 20.95),
    f: (t) => { const pose = stand({ facing: 0 }), lift = 12 * Math.sin(t * 3); return stand({ facing: 0, expr: t < 0.5 ? "neutral" : "doubt", reachL: [arc(SIR_DIGSWORTH, pose, 0, 58, 0.88)[0], arc(SIR_DIGSWORTH, pose, 0, 58, 0.88)[1] - lift], reachR: [arc(SIR_DIGSWORTH, pose, 1, 122, 0.88)[0], arc(SIR_DIGSWORTH, pose, 1, 122, 0.88)[1] - lift],
      monocleDrop: s11Drop(t), monocleSwing: t > 0.75 ? 7 * Math.sin((t - 0.75) * 9) * Math.exp(-(t - 0.75) * 2.2) : 0, headTilt: t > 1.0 ? 4 * Math.sin((t - 1.0) * 6) : 0 }); },
    hold: (p, h) => tinyLoaf(p, [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 10], 0.75) }] };

// ---- s12 (22.85-24.0): the serjeant in the open doorway raises his mace; the baker by the oven freezes mid-whistle, hands flying up ----
const BAK12: [number, number] = [BX - 0.8, BY + 0.15];
const s12: Shot = { id: "s12", blur: 1.4, focus: 2.5, drift: [1.0, 1.04, 0, 0], capY: 260,
  under: (g) => drawOpenDoor(g, "s12"),
  actors: [
    { o: SERJEANT, h: SERH, seed: 151, sharp: true, at: still(DOORWAY[0], DOORWAY[1]), f: (t) => { const pose = stand({ facing: 1 }), u = soft((t - 0.05) / 0.3); return stand({ facing: 1, expr: "stern", reachR: arc(SERJEANT, pose, 1, lerp(75, -20, u), 0.9), reachL: arc(SERJEANT, pose, 0, 110, 0.86) }); },
      hold: (p, h, t) => mace(p, h[1], lerp(0, 25, soft((t - 0.05) / 0.3)), 0.9) },
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK12[0], BAK12[1]), f: (t) => { const pose = stand({ facing: -1 }), u = soft((t - 0.3) / 0.25); return stand({ facing: -1, expr: t < 0.3 ? "whistle" : "shock", look: -1, reachL: arc(BAKER, pose, 0, lerp(100, -130, u), 0.88), reachR: arc(BAKER, pose, 1, lerp(80, -50, u), 0.88) }); }, talk: () => 0 }] };

// ---- s14 (25.0-27.45): the street: nine whole tables stacked legs-up on a cart; the serjeant taps each with his mace's head and it is counted ----
const CART: V3 = [203.0, 0.95, 0.95], SER14: [number, number] = [201.3, 0.15];
const cartW = () => pxm("s14", CART) * 1.4;
const TAP0 = 0.25, TAPD = 0.22;
const tapI = (t: number) => Math.min(8, Math.max(0, Math.floor((t - TAP0 + TAPD / 2) / TAPD)));
const MACE_A = 85, MACE_L = 230 * 0.9;      // (the mace held level, pointing right; its length in design units at scale 0.9)
const s14Hand = (t: number): P2 => { const F = frameOf("s14", SER14[0], SER14[1], SERH), i = tapI(t), e = toDes(F, stackEdge(P("s14", CART), cartW(), i)), ph = ((t - TAP0) / TAPD) % 1, back = t < TAP0 - 0.1 ? 1 : 0.5 + 0.5 * Math.cos(ph * Math.PI * 2);
  const a = (MACE_A * Math.PI) / 180, tip: P2 = [e[0] - 18 * back - 6, e[1]]; return [tip[0] - Math.sin(a) * MACE_L, tip[1] + Math.cos(a) * MACE_L]; };
const s14: Shot = { id: "s14", blur: 2, focus: 5, drift: [1.0, 1.04, 0, 0], capY: 260,
  under: (g, t) => { const c = P("s14", CART), w = cartW(); cart(g, c, w, 9);
    g.save(); g.font = `bold ${Math.round(w * 0.12)}px Arial Black, Arial`; g.textAlign = "left"; const n = t < TAP0 - 0.04 ? 0 : tapI(t + 0.04) + 1;
    for (let i = 0; i < n; i++) { const e = stackEdge(c, w, i), x = c[0] + w * 0.98, y = e[1] + w * 0.035; g.lineWidth = 10; g.strokeStyle = INK; g.strokeText(String(i + 1), x, y); g.fillStyle = "#fff6d8"; g.fillText(String(i + 1), x, y); } g.restore(); },
  actors: [{ o: SERJEANT, h: SERH, seed: 151, sharp: true, at: still(SER14[0], SER14[1]), f: (t) => stand({ facing: 1, expr: "stern", look: 0.8, reachR: s14Hand(t), reachL: arc(SERJEANT, stand({ facing: 1 }), 0, 110, 0.86) }),
    hold: (p, h) => mace(p, h[1], MACE_A, 0.9) }] };

// ---- the pillory (s15, s17, s18, s20): two bakers, each in a frame: the arms come forward through the board, the hands through the rings ----
const PIL = [[204.2, -0.7], [205.6, 0.5]] as [number, number][];
const neckOf = (o: Outfit) => { const hd = headOf(o, stand({ facing: 0 })); return hd.y + hd.b + 14; };
const HX = 140;
const pilloried = (i: number, o: Outfit, seed: number, h: number, ex: (t: number) => Partial<FrontOpts>, swing: (t: number) => number = () => 0, talk?: (t: number) => number): Actor => ({ o, h, seed, sharp: true, at: still(PIL[i][0], PIL[i][1]), talk,
  f: (t) => { const y = neckOf(o); return stand({ facing: 0, reachL: [300 - HX, y], reachR: [300 + HX, y], ...ex(t) }); },
  hold: (p, _h, t) => { const y = neckOf(o); pilloryFrame(p, [300, y], 430, HX); const d: P2 = [300 + swing(t), y + 150]; p.stroke([[272, y + 26], d], 5, "#8a6a3a"); p.stroke([[328, y + 26], d], 5, "#8a6a3a"); dough(p, d, 42); } });
const pillShot = (id: string, actors: Actor[], drift: Shot["drift"], extra?: (g: CanvasRenderingContext2D, t: number) => void): Shot => ({ id, blur: 2, focus: 5, drift, actors, capY: 260, over: (g, t) => extra?.(g, t) });
const JEER: [number, number] = [204.35, -1.2];
const s15 = pillShot("s15", [pilloried(0, BAKER, 131, BAKH, (t) => ({ expr: "nervous", look: Math.sin(t * 1.3) * 0.8, headTilt: 4 * Math.sin(t * 2.1) })), pilloried(1, BAKER2, 149, B2H, (t) => ({ expr: "pained", headTilt: 5 * Math.sin(t * 1.7) })),
  { o: folk(5), h: FOLKH, seed: 241, sharp: true, at: still(JEER[0], JEER[1]), f: (t) => { const k = Math.sin(t * 3.2); return stand({ facing: -1, expr: k > 0 ? "laugh" : "grin", headTilt: 8 * k, reachL: arc(folk(5), stand({ facing: -1 }), 0, 192 - 12 * k, 0.94), reachR: arc(folk(5), stand({ facing: -1 }), 1, 85, 0.86) }); },
    rot: (t) => 3 * Math.sin(t * 3.2) }], [1.32, 1.37, 0, -480]);      /* (pushed in on the pillories: the faces read on a phone) */
const SIR17: [number, number] = [204.0, -0.1];
const s17 = pillShot("s17", [pilloried(0, BAKER, 131, BAKH, () => ({ expr: "nervous", look: -0.7 }), (t) => 6 * Math.sin(t * 5) * soft((t - 0.4) / 0.2)), pilloried(1, BAKER2, 149, B2H, () => ({ expr: "pained" })),
  { o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR17[0], SIR17[1]), f: (t) => stand({ facing: 1, expr: t < 0.6 ? "doubt" : "smile_closed", look: 0.7, headTilt: t > 0.6 ? 7 * Math.sin((t - 0.6) * 9) : 0, reachR: mixP(arc(SIR_DIGSWORTH, stand({ facing: 1 }), 1, 80, 0.88), arc(SIR_DIGSWORTH, stand({ facing: 1 }), 1, 15, 0.92), soft(t / 0.35)), reachL: arc(SIR_DIGSWORTH, stand({ facing: 1 }), 0, 110, 0.85) }),
    hold: (p, h) => tinyLoaf(p, [h[1][0] + 8, h[1][1] - 16], 0.6) }], [1.0, 1.03, 0, 0]);
const s18 = pillShot("s18", [pilloried(0, BAKER, 131, BAKH, (t) => ({ expr: "nervous", look: Math.sin(t * 4) > 0 ? 0.8 : -0.8, headTilt: 6 * Math.sin(t * 3.4) }), () => 0, (t) => talkOf(["d11"], t + 33.45)), pilloried(1, BAKER2, 149, B2H, (t) => ({ expr: "pained", headTilt: 4 * Math.sin(t * 2) }))], [1.0, 1.05, 0, 0],
  (g, t) => { const F = frameOf("s18", PIL[0][0], PIL[0][1], BAKH), hd = headOf(BAKER, stand({ facing: 0 })), u = (t * 0.9) % 1, y = toPic(F, [hd.x + hd.a * 0.75, hd.y - hd.b * 0.2 + hd.b * 0.9 * u]); new Pen(g).ell(y[0], y[1], 9 * F.k, 13 * F.k, "#9fd4ff", 3); });
const s20 = pillShot("s20", [pilloried(0, BAKER, 131, BAKH, (t) => { const s = soft(t / 2.3); return { expr: s > 0.6 ? "dazed" : "nervous", headTilt: -16 * s + 3 * Math.sin(t * 2), look: -0.4 * s }; }), pilloried(1, BAKER2, 149, B2H, (t) => ({ expr: "pained", headTilt: 10 * soft(t / 2.3) + 3 * Math.sin(t * 2.3) }))],
  [1.25, 1.28, 0, -380], (g, t) => { const u = clamp(t / 2.5), a = u < 0.5 ? 0.0 : 0.14 * soft((u - 0.5) / 0.5); g.fillStyle = `rgba(255,140,60,${a.toFixed(3)})`; g.fillRect(0, 0, 1080, 1920); });

// ---- s19 (35.15-37.0): the city's record fills the frame: an entry under ASSISA PANIS; the clerk's finger runs down it and taps twice ----
const s19: Shot = topShot("s19", (g, t) => { g.fillStyle = "#5a3a22"; g.fillRect(0, 0, 1080, 1920); const c: P2 = [540, 1320], w = 530; recordBook(g, c, w);
  const line = t < 1.0 ? lerp(1, 7, soft(t / 0.9)) : 7, tap = t > 1.05 ? Math.max(0, Math.sin((t - 1.05) * 8)) * 46 : 0, f = bookLine(c, w, line, 0.12); toonArm(g, [f[0] + 18, f[1] + 18 - tap], [0.55, 1], 7, "#2a2a34", "clerk"); }, [1.0, 1.03, 0, 0]);

// ---- s21 (39.5-41.3): through the city gate's arch: our baker outside with his bundle looks back, then turns away ----
const BAK21: [number, number] = [154.8, 0.1];
const s21: Shot = { id: "s21", blur: 1.4, focus: 14, drift: [1.15, 1.25, 0, -40], capY: 260,      /* (a slow push in on him) */
  actors: [{ o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK21[0], BAK21[1]), f: (t) => { const turn = t > 1.0, pose = stand({ facing: turn ? 1 : 0 }); return stand({ facing: turn ? 1 : 0, expr: t < 0.6 ? "pained" : "nervous", look: turn ? 1 : 0, headTilt: 9 * Math.sin(t * 3.1), reachR: arc(BAKER, pose, 1, 85, 0.94), reachL: mixP(arc(BAKER, pose, 0, 100, 0.86), arc(BAKER, pose, 0, -140 + 12 * Math.sin((t - 0.3) * 12), 0.9), soft((t - 0.2) / 0.25) * (1 - soft((t - 0.8) / 0.25))) }); },      /* (the wave eased in and out) */
    rot: (t) => 3 * Math.sin(t * 2.4), hold: (p, h) => bundle(p, [h[1][0], h[1][1] + 4], 1) }] };

// ---- s22 (41.3-43.05): Sir at a table holds his tiny loaf up at arm's length, frowns, and sets it down where his hand lets go ----
const SIR22: [number, number] = [BX + 1.0, BY + 1.25];
const T22 = { x0: BX + 0.4, x1: BX + 1.6, y0: BY + 0.35, y1: BY + 0.95, z: 0.8 };
const t22Quad = (id: string): P2[] => [P(id, [T22.x0, T22.y1, T22.z]), P(id, [T22.x1, T22.y1, T22.z]), P(id, [T22.x1, T22.y0, T22.z]), P(id, [T22.x0, T22.y0, T22.z])];
const RELEASE22 = 1.45;
const s22Pose = (t: number): FrontOpts => { const F = frameOf("s22", SIR22[0], SIR22[1], SIRH), pose = stand({ facing: 0 }), up = arc(SIR_DIGSWORTH, pose, 1, -10, 0.92), down = toDes(F, onTop(t22Quad("s22"), 0.62, 0.15)), low = arc(SIR_DIGSWORTH, pose, 1, 70, 0.88);
  const r = t < 0.2 ? mixP(low, up, soft(t / 0.2)) : t < 1.0 ? up : t < RELEASE22 ? mixP(up, down, soft((t - 1.0) / 0.45)) : mixP(down, low, soft((t - RELEASE22 - 0.05) / 0.25));
  return stand({ facing: 0, expr: t < 0.6 ? "neutral" : "doubt", look: 0.5, reachR: r, reachL: arc(SIR_DIGSWORTH, pose, 0, 110, 0.86) }); };
const s22: Shot = { id: "s22", blur: 1.4, focus: 2, drift: [1.0, 1.04, 0, 0], capY: 260,
  actors: [{ o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR22[0], SIR22[1]), clip: () => { const q = t22Quad("s22"); return [[0, 0], [1080, 0], [1080, q[1][1]], q[1], q[0], [0, q[0][1]]]; }, f: s22Pose,
    hold: (p, h, t) => { if (t < RELEASE22) { p.g.save(); p.g.translate(h[1][0], h[1][1] - 16); p.g.rotate(t > 0.3 && t < 0.9 ? Math.sin((t - 0.3) * 9) * 0.5 : 0); tinyLoaf(p, [0, 0], 0.75); p.g.restore(); } } }],
  over: (g, t) => { const q = t22Quad("s22"); tableTop(g, q, pxm("s22", [BX + 1, BY + 0.35, 0.8]) * 0.05, false); const p = new Pen(g);
    for (const x of [T22.x0 + 0.05, T22.x1 - 0.1]) { const a = P("s22", [x, T22.y0, T22.z]), b = P("s22", [x + 0.05, T22.y0, 0]); p.poly([a, [a[0] + 26, a[1]], [b[0] + 26, b[1]], b], WOOD_D, 5); }
    if (t >= RELEASE22) { const F = frameOf("s22", SIR22[0], SIR22[1], SIRH), h = handsPic(F, SIR_DIGSWORTH, s22Pose(RELEASE22))[1]; g.save(); g.translate(h[0], h[1] - 16 * F.k); g.scale(F.k, F.k); tinyLoaf(p, [0, 0], 0.75); g.restore(); } } };

// ---- s23 (43.05-45.45): from under Sir's own table: his head and shoulders lean in at the table's edge to peer underneath ----
const s23: Shot = { id: "s23", blur: 1.4, focus: 1.2, drift: [1.0, 1.03, 0, 0], capY: 260,
  under: (g) => { tableUnderP(g, 430, [0, 0], 0, 0, false); const gr = g.createRadialGradient(-100, 1000, 50, -100, 1000, 1300); gr.addColorStop(0, "rgba(255,150,60,0.25)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); },
  actors: [], over: (g, t) => { const lean = soft((t - 0.05) / 0.6), bob = t > 0.8 ? 3 * Math.sin((t - 0.8) * 4) : 0, a = lerp(-18, -42, lean) + bob, k = 2.7, fx = lerp(1500, 1330, lean), fy = 2300; g.save(); g.translate(fx, fy); g.rotate((a * Math.PI) / 180); g.scale(k, k); g.translate(-300, -985);
    setTalk(talkOf(["s14"], t + 43.05)); const pose = stand({ facing: 0 }); bodyFront(new Pen(g), SIR_DIGSWORTH, { ...stand({ facing: 0, expr: t > 1.6 ? "smile" : "doubt", look: -0.6, reachL: arc(SIR_DIGSWORTH, pose, 0, 100, 0.88), reachR: arc(SIR_DIGSWORTH, pose, 1, 80, 0.88) }), seed: 3 }); setTalk(0); g.restore(); } };

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s7, s8, s9, s10, s11, s12, s13, s14, s15, s17, s18, s19, s20, s21, s22, s23];
export const BAKERS_S = 45.45;
export const BakersFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/bakers-emu.wav")} />}</>; };
