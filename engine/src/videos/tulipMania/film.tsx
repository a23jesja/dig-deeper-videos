// The tulip mania 1637 in the Emu look: the film. Our own Blender plates (public/tulipMania; blender/deck/tulip_set.py), the Emu toon cast
// over them, every prop drawn here or in props.ts. Script granskning/manus-batch-3/03-tulip-mania.md with the reviewer's decision
// 03-tulip-mania-beslut.md (line 14 "She found few traders. And little damage."; faces in the second half: the two traders react to the
// crash, a Victorian reader at the 1841 book, the archive as hands only with the 1637 people between its inserts, a two-shot at the fish
// stall; the book slams shut in 1.5 s). Anne Goldgar is never drawn. The reader is never named. No sum of money is written anywhere.
// Nothing is held at a mouth: the bulb at shoulder height to one side, the pot at chest height.
import React from "react";
import { Audio, staticFile, getInputProps } from "remotion";
import { Pen, LAST_HEAD, LAST_ARMS, LAST_ELBOWS, armPath, mix, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, END, talkOf, TRADER, MERCHANT, COLLECTOR1, COLLECTOR2, BUYER, READER, TRH, MEH, C1H, C2H, BUH, REH } from "./cast";
import * as K from "./props";
import { boatBow } from "../mincemeat/props";

const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
const U0 = 36000, RM = U0, CT = U0 + 200, HB = U0 + 600, GD = U0 + 800, TV = U0 + 1000, SD = U0 + 1200, ST = U0 + 1400, AR = U0 + 1600;
const L0 = 2.3, INK = K.INK, SKIN = "#f0c8a8", BLACK = "#2e2e36", CARD = "#6a7a6a";
type G = CanvasRenderingContext2D;
const T0: Record<string, number> = Object.fromEntries(SPECS.map((q) => [q.id, q.t0]));
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o } as FrontOpts);
const still = (x: number, y: number) => () => [x, y] as [number, number];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const pxx = (id: string, q: V3) => Math.hypot(P(id, [q[0] + 0.5, q[1], q[2]])[0] - P(id, [q[0] - 0.5, q[1], q[2]])[0], P(id, [q[0] + 0.5, q[1], q[2]])[1] - P(id, [q[0] - 0.5, q[1], q[2]])[1]);
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
const lerp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const person = (o: Outfit, h: number, seed: number, z: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at, f, lift: () => z, floor: () => z, ...x });
/** a picture point in a still figure's own design units (the engine's placing: feet at the floor point, 835 units to its height) */
const toDes = (id: string, x: number, y: number, fl: number, h: number, q: P2): P2 => { const ft = P(id, [x, y, fl]), k = (ft[1] - P(id, [x, y, fl + h])[1]) / 835; return [(q[0] - ft[0]) / k + 300, (q[1] - ft[1]) / k + 985]; };
const HANG_R: P2 = [372, 690], HANG_L: P2 = [228, 690];
let CUR_ID = "";
const ends = (tag: string, t: number, pts: P2[]) => { if (!LOG) return; const hd = LAST_HEAD, m: P2 = [hd.x, hd.y + 0.45 * hd.b], r = Math.max(hd.a, hd.b), d = Math.min(...pts.map((q) => Math.hypot(q[0] - m[0], q[1] - m[1]))) / r;
  console.log("ARMLOG " + JSON.stringify({ id: CUR_ID, t: Math.round(t * 1000) / 1000, tag: "held-" + tag, handMouth: Math.round(d * 100) / 100, head: [Math.round(hd.x), Math.round(hd.y), Math.round(hd.a), Math.round(hd.b)] })); };
const start = (id: string, fn?: (g: G, t: number) => void) => (g: G, t: number) => { CUR_ID = id; REP = []; fn?.(g, t); };
type Rep = { m: [number, number, number, number, number, number]; draw: (p: Pen) => void };
let REP: Rep[] = [];
const fromD = (toD: (q: P2) => P2): Rep["m"] => { const o = toD([0, 0]), a = toD([1, 0]), b = toD([0, 1]), M00 = a[0] - o[0], M01 = b[0] - o[0], M10 = a[1] - o[1], M11 = b[1] - o[1], det = M00 * M11 - M01 * M10;
  const i00 = M11 / det, i01 = -M01 / det, i10 = -M10 / det, i11 = M00 / det; return [i00, i10, i01, i11, -(i00 * o[0] + i01 * o[1]), -(i10 * o[0] + i11 * o[1])]; };
const replay = (g: G) => { for (const r of REP) { g.save(); g.transform(...r.m); r.draw(new Pen(g)); g.restore(); } REP = []; };
const armsOver = (o: Outfit, which: [boolean, boolean] = [true, true]) => { const arms = LAST_ARMS.map((a) => a.map((q) => [q[0], q[1]] as P2)), el = LAST_ELBOWS.slice(), u = LAST_HEAD.a / 50, col = mix(o.jacket, "#1b1420", 0.5);
  return (pp: Pen) => arms.forEach((a, i) => { if (which[i]) { pp.stroke(armPath(a, el[i]), 9 * u, "#e9e6f2"); pp.stroke(armPath(a, el[i]), 5.2 * u, col); pp.dot(a[2][0], a[2][1], 15); } }); };
/** a table drawn over the figures behind it: its top and its front, from its world box */
const table = (g: G, id: string, x0: number, x1: number, y0: number, y1: number, h: number, top: string, front: string, inlay: string | null = null) => { const T = [P(id, [x0, y1, h]), P(id, [x1, y1, h]), P(id, [x1, y0, h]), P(id, [x0, y0, h])], F = [P(id, [x0, y0, h]), P(id, [x1, y0, h]), P(id, [x1, y0, 0]), P(id, [x0, y0, 0])], lw = Math.max(4, pxm(id, [(x0 + x1) / 2, y0, h]) * 0.012);
  K.poly(g, F, front, lw); K.poly(g, T, top, lw); if (inlay) { const ti = (a: number, b: number): P2 => lerp2(lerp2(T[0], T[1], a), lerp2(T[3], T[2], a), b); K.poly(g, [ti(0.06, 0.12), ti(0.94, 0.12), ti(0.94, 0.88), ti(0.06, 0.88)], inlay, lw * 0.6); } return T; };
/** the film's own hat and collar on a toon: drawn after the body; the collar lies under the head (cut out round it), the hat turns with the
 *  head's own tilt about the chin, as the toon's head does */
const dress = (f: (t: number) => FrontOpts, o: { hat?: (g: G, hd: { x: number; y: number; a: number; b: number }) => void; collar?: number | null }) => (p: Pen, t: number) => { const hd = { x: LAST_HEAD.x, y: LAST_HEAD.y, a: LAST_HEAD.a, b: LAST_HEAD.b }, g = p.g, chin = hd.y + hd.b, tilt = ((f(t).headTilt ?? 0) * Math.PI) / 180;
  if (o.collar != null) { g.save(); g.beginPath(); g.rect(-400, -400, 1400, 1800); g.translate(hd.x, chin); g.rotate(tilt); g.translate(-hd.x, -chin); g.ellipse(hd.x, hd.y, hd.a * 1.02, hd.b * 1.02, 0, 0, 7); g.clip("evenodd"); g.translate(hd.x, chin); g.rotate(-tilt); g.translate(-hd.x, -chin); K.flatCollar(g, hd.x, chin, hd.a, o.collar); g.restore(); }
  if (o.hat) { g.save(); g.translate(hd.x, chin); g.rotate(tilt); g.translate(-hd.x, -chin); o.hat(g, hd); g.restore(); } };
type HD = { x: number; y: number; a: number; b: number };
const HAT = { trader: (g: G, h: HD) => K.dutchHat(g, h.x, h.y, h.a, h.b, { big: 1.16, tall: 1.2, feather: "#c8322a" }), tall: (g: G, h: HD) => K.dutchHat(g, h.x, h.y, h.a, h.b, { tall: 1.5 }), plain: (g: G, h: HD) => K.dutchHat(g, h.x, h.y, h.a, h.b, { tall: 1.15, band: "#7a2a2e" }),
  plume: (g: G, h: HD) => K.dutchHat(g, h.x, h.y, h.a, h.b, { tall: 1.0, col: "#3a2a36", feather: "#f2ecd8" }), cap: (g: G, h: HD) => K.skullcap(g, h.x, h.y, h.a, h.b) };

// ==== s1 (0-2.3) and s17 (39.5-41.5, the loop): the merchant's table, close: a brass balance, a tulip bulb on one pan; the young trader
//      behind it sets a little model house down on the other pan and lets go: the beam swings and settles level. He grins. In the last
//      shot he lifts the house off again and holds it over the pan: the film's first frame. u is the scene's clock: 0 at frame 1 ====
const TRX = RM + 0.0, TRY = 1.62, SCALE: V3 = [RM - 0.06, 0.85, 0.795], SK = 0.68;
/** the right pan when the beam is level, as a point in the trader's own design units */
const panD = (id: string, tilt = 0): P2 => { const c = P(id, SCALE), s = pxm(id, SCALE) * SK; return toDes(id, TRX, TRY, 0, TRH, [c[0] + Math.cos(tilt) * 0.34 * s, c[1] - 0.5 * s + Math.sin(tilt) * 0.34 * s + 0.26 * s]); };      // (the house's pan in his design units; tilt: the beam's angle)
const restD = (id: string): P2 => { const e = P(id, [TRX + 0.13, 1.29, 0.795]); return toDes(id, TRX, TRY, 0, TRH, [e[0], e[1] - 22]); };      // (his hand at rest on the table's far edge, in his own design units)
const houseHand = (id: string, u: number): P2 => { const pd = panD(id), on: P2 = [pd[0] + 2, pd[1] - 8], rest = restD(id), pt = panD(id, -0.24), onT: P2 = [pt[0] + 2, pt[1] - 8], up0: P2 = [pt[0] - 8, pt[1] - 40]; if (u >= 0) return lerp2(lerp2(up0, onT, ease(u / 0.3)), rest, ease((u - 0.42) / 0.36));      /* (he sets it on the pan where the pan hangs at that moment: the beam is still tilted) */ const up = ease((u + 1.02) / 0.3), to = ease((u + 1.5) / 0.4); return lerp2(lerp2(rest, on, to), up0, up); };      // (down onto the pan, let go, away; before frame 1: to the house, lift it, hold it)
const beamTilt = (u: number) => { if (u >= 0.3) { const q = u - 0.3; return -0.24 * Math.exp(-2.4 * q) * Math.cos(8.5 * q); } if (u >= -1.02) { const q = u + 1.02; return -0.24 * (1 - Math.exp(-5 * q) * Math.cos(9 * q)); } return 0.012 * Math.sin(u * 3); };      // (the house's weight comes on at 0.3 s; it was lifted off at -1.02 s)
const inHand = (u: number) => (u >= 0 ? u < 0.3 : u >= -1.02), PAN1: [number, number] = [0, 0];
const scaleShot = (id: string, u0: number, drift: Shot["drift"]): Shot => ({ id, drift, capForce: 1560, blur: 2, under: start(id),
  over: (g, t) => { const u = t + u0;
    { const q = P(id, [RM - 0.4, 1.14, 0.795]), s = pxm(id, [RM - 0.4, 1.14, 0.795]); const top = K.pot(g, q, 0.2 * s); K.tulipPlant(g, top, 0.42 * s, 1, 1, 0.07 * Math.sin(u * 2.3) + 0.05 * Math.sin(u * 5.1)); }      // (the flamed tulip in its pot, swaying)
    const c = P(id, SCALE), s = pxm(id, SCALE) * SK, B = K.balance(g, c, s, beamTilt(u)); K.bulb(g, [B.pans[0][0], B.pans[0][1] - 0.012 * s], 0.2 * s, -0.12);
    PAN1[0] = B.pans[1][0]; PAN1[1] = B.pans[1][1] - 0.012 * s; replay(g); },      /* (the house is drawn in the replayed layer, in the hand or on the pan: one drawing at one size) */
  actors: [person(TRADER, TRH, 41, 0, still(TRX, TRY), (t) => { const u = t + u0; return stand({ facing: 0, look: u < -0.5 ? 0.6 : u < -0.22 ? 0 : u < 0.5 ? 0.6 : u < 1.1 ? -0.6 : 0, expr: u < -1.3 ? "smile" : u < -0.22 ? "doubt" : u < 0.5 ? "smile" : "grin", headTilt: 4 * Math.sin(u * 2.2) + 5 * pulse(u, 0.5, 0.5), reachR: houseHand(id, u) }); },
    { clip: () => { const a = P(id, [RM - 3, 1.29, 0.795]), b = P(id, [RM + 3, 1.29, 0.795]), m2 = (b[1] - a[1]) / (b[0] - a[0]), y = (x: number) => a[1] + m2 * (x - a[0]); return [[-200, -200], [1280, -200], [1280, y(1280)], [-200, y(-200)]]; },      /* (he shows above the table's far edge only: the plate's own rug lies in front of him) */
      fx: (p, t) => dress((tt) => ({ headTilt: 4 * Math.sin((tt + u0) * 2.2) + 5 * pulse(tt + u0, 0.5, 0.5) } as FrontOpts), { hat: HAT.trader, collar: 0.06 })(p, t),
      hold: (_p, hands, t, toD) => { const u = t + u0, m = fromD(toD), H: P2 = [hands[1][0], hands[1][1]], arms = armsOver(TRADER, [false, true]), hold = inHand(u); ends("house", t, hold ? [...hands, [H[0] - 12, H[1] - 90], [H[0] + 12, H[1] - 90], [H[0] - 35, H[1] - 48]] : [...hands]);
        REP.push({ m, draw: (pp) => { const q = toD([PAN1[0], PAN1[1]]); K.toyHouse(pp.g, hold ? [H[0], H[1] + 8] : [q[0], q[1]], 70); arms(pp); } }); } })] });      /* (one order always: the house, then his arm over it) */      /* (the house in his hand at chest height, well under his chin; his working arm drawn over the table and the scale) */
const s1 = scaleShot("s1", 0, [1.1, 1.15, 0, 0, 20, 60]), s17 = scaleShot("s17", -(END - T0.s17), [1.14, 1.1, 0, 0, 20, 60]);

// ==== s2 (2.3-4.3): a canal town: tall stepped gables down both quays, a humped bridge with a carved stone: 1630s; the windmill's sails
//      turn; a boat comes down the canal toward us ====
const s2: Shot = { id: "s2", actors: [], drift: [1.0, 1.06, 0, 0], capForce: 1640, blur: 1.2,
  under: start("s2", (g, t) => { const hub = P("s2", [CT + 0.5, 236.8, 19]), r = 15 * pxm("s2", [CT + 0.5, 236.8, 19]); g.save(); g.beginPath(); g.rect(-60, -60, 1200, 1128); g.clip(); K.sails(g, hub, r, t * 0.9 + 0.3); g.restore(); }),      /* (clipped at the parapet's top: the mill stands beyond the bridge) */
  over: (g, t) => { const y0 = P("s2", [CT, 30, 0])[1]; K.crests(g, t, y0, 1920, 26, 21, "236,244,250", 0.45); const q: V3 = [CT - 1.4 + 0.3 * Math.sin(t), 25 - 4.5 * t, 0]; boatBow(g, P("s2", q), pxm("s2", q) * 0.9, 0.25, t + 4);
    const sc = P("s2", [CT + 5.6, 30.4, 2.25]), s = pxm("s2", [CT + 5.6, 30.4, 2.25]); K.rrect(g, sc[0] - 2.3 * s, sc[1] - 0.95 * s, 4.6 * s, 1.9 * s, 0.14 * s, "#cfc8b4", Math.max(3, 0.1 * s)); K.typed(g, "1630s", [sc[0], sc[1] + 0.03 * s], 0.95 * s, "#4a4438", 0, "Georgia, 'Times New Roman', serif", 700); } };

// ==== s3 (4.3-7.3): a walled garden: among rows of plain tulips one bud opens into a red-and-white flamed flower; the two collectors behind
//      its bed stare, their brows shoot up; the tall one points down at it, the short one throws up his hands at his chest ====
const BUD: V3 = [GD, 0.9, 0.1], OPEN3 = (t: number) => ease((t - 0.95) / 0.85), FLAME3 = (t: number) => ease((t - 1.5) / 0.9);
const s3: Shot = { id: "s3", drift: [1.0, 1.06, 0, 0], capForce: 330, blur: 1.5, under: start("s3"),
  over: (g, t) => { const c = P("s3", BUD), s = pxm("s3", BUD); K.tulipPlant(g, c, 0.62 * s, OPEN3(t), FLAME3(t), 0.04 * Math.sin(t * 2.4) + 0.05 * pulse(t, 0.95, 0.5)); if (t > 1.0 && t < 2.2) K.glow(g, [c[0], c[1] - 0.72 * s], 0.5 * s, 0.5 * s, 0.5 * pulse(t, 1.0, 1.2), "255,244,210"); },
  actors: [person(COLLECTOR1, C1H, 42, 0, still(GD - 0.52, 2.3), (t) => { const pt = ease((t - 1.5) / 0.3); return stand({ facing: 1, look: 0.9, expr: t < 1.05 ? "neutral" : t < 2.3 ? "shock" : "grin", headTilt: 7 + 3 * pulse(t, 1.1, 0.4), reachR: [458 + 12 * pulse(t, 2.0, 0.25) + 0 * pt, 492 - 4 * pulse(t, 2.0, 0.25)] }); },      /* (he points down at it from above: his whole hand stays a head radius and more over the petals) */
      { rot: (t) => 4 * ease((t - 0.2) / 0.5), fx: (p, t) => dress((tt) => ({ headTilt: 7 + 3 * pulse(tt, 1.1, 0.4) } as FrontOpts), { hat: HAT.plain, collar: 0.06 })(p, t), hold: (p, h, t) => { p.dot(h[1][0], h[1][1], 14); ends("hands", t, h); } }),
    person(COLLECTOR2, C2H, 43, 0, still(GD + 0.52, 2.3), (t) => { const up = ease((t - 1.2) / 0.25); return stand({ facing: -1, look: -0.9, expr: t < 1.1 ? "doubt" : t < 2.4 ? "shock" : "smile", headTilt: -7 - 3 * pulse(t, 1.2, 0.4), reachL: lerp2(HANG_L, [236, 590], up), reachR: lerp2(HANG_R, [352, 590], up) }); },
      { rot: (t) => -4 * ease((t - 0.3) / 0.5), lift: (t) => 0.05 * pulse(t, 1.22, 0.3), floor: () => 0, fx: (p, t) => dress((tt) => ({ headTilt: -7 - 3 * pulse(tt, 1.2, 0.4) } as FrontOpts), { hat: HAT.plume, collar: 0.06 })(p, t), hold: (p, h, t) => { p.dot(h[0][0], h[0][1], 14); p.dot(h[1][0], h[1][1], 14); ends("hands", t, h); } })] };

// ==== s4 (7.3-9.6): the flamed petals, close: small green aphids walk across them, and the white flames run in behind them; a tag in the soil
//      reads VIRUS ====
const s4: Shot = { id: "s4", actors: [], drift: [1.0, 1.05, 0, 0], capForce: 330, blur: 5,
  over: start("s4", (g, t) => { const c: P2 = [540, 1560], r = 520; K.line(g, [[c[0], c[1] - 40], [c[0] + 14, 2010]], 92, INK, "butt"); K.line(g, [[c[0], c[1] - 40], [c[0] + 14, 2010]], 70, "#4f9a3a", "butt"); K.tulipHead(g, c, r, 1, clamp(0.12 + t / 1.7), 0.02 * Math.sin(t * 2));
    for (const [x0, y, sp, ph, dir] of [[180, 1010, 150, 0, 1], [900, 1190, 120, 1.3, -1], [260, 1330, 135, 2.1, 1], [760, 900, 110, 0.6, -1]] as [number, number, number, number, number][]) K.aphid(g, [x0 + dir * sp * t + 6 * Math.sin(t * 9 + ph), y + 10 * Math.sin(t * 3 + ph)], 30, dir, t * 16 + ph);
    const k = ease((t - 0.5) / 0.3); if (k > 0) { g.save(); g.globalAlpha = k; g.translate(850, 1700 + 30 * (1 - k)); g.rotate(-0.08); K.line(g, [[0, 40], [0, 170]], 16, "#7a5a3a"); K.rrect(g, -150, -60, 300, 110, 8, "#f2ecd8", 7); K.typed(g, "VIRUS", [0, -4], 56, "#a8281e", 0, "Arial, sans-serif", 900); g.restore(); } }) };

// ==== s5 (9.6-12.5): the tavern: the young trader shakes a contract in the air; the round buyer brings a purse down on the table and coins
//      spill; they look up at the slate on the wall between them, where a chalk bar stands for the price ====
const TVT = { x0: TV - 1.7, x1: TV + 1.7, y0: 0.35, y1: 1.1, h: 0.78 }, TA: [number, number] = [TV - 0.5, 1.75], TB: [number, number] = [TV + 0.5, 1.75], SLT: V3 = [TV, 2.52, 2.35];
const wallSlate = (g: G, id: string, level: number, fall = 0, fray = 0, ang = 0, x10 = 0) => { const top = P(id, SLT), s = pxm(id, SLT), w = 0.62 * s, nail = P(id, [TV, 2.52, 2.78]), c: P2 = [top[0], top[1] + fall];
  if (fray < 1) { K.rope(g, [nail[0], nail[1]], [c[0] - w * 0.3, c[1] + 0.02 * s], Math.max(5, 0.018 * s), 0); K.rope(g, [nail[0], nail[1]], [c[0] + w * 0.3, c[1] + 0.02 * s], Math.max(5, 0.018 * s), fray); }
  else { const rw = Math.max(5, 0.018 * s), R0: P2 = [top[0] + w * 0.3, top[1] + 0.02 * s];
    K.rope(g, [nail[0] - 0.012 * s, nail[1] + fall * 0.9], [c[0] - w * 0.3, c[1] + 0.02 * s], rw, 0);      // (the left leg has slipped off the nail and falls with the slate)
    K.rope(g, [(nail[0] + R0[0]) / 2 + 0.03 * s, (nail[1] + R0[1]) / 2 + fall * 0.94], [c[0] + w * 0.3, c[1] + 0.02 * s], rw, 0);      // (the lower half of the right leg, which parted)
    K.rope(g, [nail[0], nail[1]], [nail[0] + 0.006 * s, nail[1] + Math.hypot(R0[0] - nail[0], R0[1] - nail[1]) * 0.5], rw, 0); }      // (its upper half hangs straight down from the nail)
  K.ell(g, nail, 0.014 * s, 0.014 * s, "#3a3e44", 3); K.slate(g, c, w, ang, level, 0, x10); return { c, w, s }; };
const tavernTable = (g: G, id: string) => table(g, id, TVT.x0, TVT.x1, TVT.y0, TVT.y1, TVT.h, "#7a5636", "#5e4028");
const s5: Shot = { id: "s5", drift: [1.0, 1.05, 0, 0], capForce: 1640, blur: 2,
  under: start("s5", (g) => { wallSlate(g, "s5", 0.2); }),
  over: (g, t) => { tavernTable(g, "s5"); const c = P("s5", [TV + 0.44, 0.95, 0.78]), s = pxm("s5", [TV + 0.44, 0.95, 0.78]), pu = P("s5", [TV + 0.4, 0.98, 0.79]); for (let i = 0; i < 4; i++) { const ki = ease((t - 1.02 - i * 0.05) / 0.26); if (ki > 0) { const q = lerp2([pu[0] - 0.02 * s, pu[1] + 4], [c[0] - 0.14 * s - i * 0.06 * s, c[1] + (i % 2) * 0.02 * s], ki); K.ell(g, [q[0], q[1] - 0.05 * s * Math.sin(Math.PI * ki)], 0.035 * s, 0.014 * s, "#e2ba4a", 3); } } replay(g); },      /* (each coin hops out from under the purse) */
  actors: [person(TRADER, TRH, 41, 0, still(...TA), (t) => stand({ facing: t < 1.6 ? 1 : 0, look: t < 1.6 ? 0.8 : 0.5, expr: t < 1.7 ? "grin" : "smile", headTilt: 4 * Math.sin(t * 5) * (t < 1.4 ? 1 : 0) - 6 * ease((t - 1.9) / 0.3), reachR: [448 + 12 * Math.sin(t * 13) * (t < 1.4 ? 1 : 0), 500 - 10 * Math.abs(Math.sin(t * 6.5)) * (t < 1.4 ? 1 : 0)] }),
      { fx: (p, t) => dress((tt) => ({ headTilt: 4 * Math.sin(tt * 5) * (tt < 1.4 ? 1 : 0) - 6 * ease((tt - 1.9) / 0.3) } as FrontOpts), { hat: HAT.trader, collar: 0.06 })(p, t),
        hold: (p, hands, t) => { const H = hands[1], c: P2 = [H[0] + 34, H[1] - 16]; K.contract(p.g, c, 84, 0.1 + 0.1 * Math.sin(t * 13) * (t < 1.4 ? 1 : 0)); p.dot(H[0], H[1], 14); ends("contract", t, [...hands, [c[0] - 42, c[1] - 55], [c[0] + 42, c[1] - 55]]); } }),
    person(BUYER, BUH, 44, 0, still(...TB), (t) => { const dn = ease((t - 0.82) / 0.2), c = P("s5", [TV + 0.4, 0.98, 0.79]), d = toDes("s5", TB[0], TB[1], 0, BUH, [c[0], c[1] - 18]); return stand({ facing: t < 1.6 ? -1 : 0, look: t < 1.6 ? -0.8 : -0.5, expr: t < 0.8 ? "doubt" : "grin", headTilt: -5 * pulse(t, 1.0, 0.3) + 6 * ease((t - 1.9) / 0.3), reachL: lerp2([236, 600], d, dn) }); },
      { rot: (t) => -4 * pulse(t, 0.9, 0.5), fx: (p, t) => dress((tt) => ({ headTilt: -5 * pulse(tt, 1.0, 0.3) + 6 * ease((tt - 1.9) / 0.3) } as FrontOpts), { hat: HAT.tall, collar: 0.06 })(p, t),
        hold: (_p, hands, t, toD) => { const m = fromD(toD), H: P2 = [hands[0][0], hands[0][1]], arms = armsOver(BUYER, [true, false]); ends("purse", t, [...hands, [H[0], H[1] - 40]]);
          REP.push({ m, draw: (pp) => { const g = pp.g; g.beginPath(); g.moveTo(H[0] - 26, H[1] + 22); g.quadraticCurveTo(H[0] - 34, H[1] - 14, H[0] - 8, H[1] - 22); g.lineTo(H[0] + 8, H[1] - 22); g.quadraticCurveTo(H[0] + 34, H[1] - 14, H[0] + 26, H[1] + 22); g.closePath(); g.fillStyle = "#8a5a34"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); K.line(g, [[H[0] - 10, H[1] - 20], [H[0] + 10, H[1] - 20]], 5, "#d8c08a"); arms(pp); } }); } })] };      /* (the purse in his fist from the cut, at his chest, then down on the table) */

// ==== s6 (12.5-14.3): the young trader, close: he holds a bulb up to the light at shoulder height, out to one side, turns it, and looks round
//      the room, grinning: "...Who'll give me a house for it?" ====
const TC: [number, number] = [TV - 0.9, 1.75];
const traderHead = (t: number, T: number) => (talkOf(["w6"], T) > 0 ? 3 * Math.sin(t * 11) : 0) + 4 * Math.sin(t * 2.1);
const s6: Shot = { id: "s6", drift: [1.0, 1.06, 0, 0], capForce: 1730, blur: 2.5, under: start("s6"), over: (g) => { tavernTable(g, "s6"); },
  actors: [person(TRADER, TRH, 41, 0, still(...TC), (t) => stand({ facing: 0, look: t < 0.5 ? 0.9 : t < 1.0 ? -0.8 : t < 1.4 ? 0.8 : 0, expr: "grin", headTilt: traderHead(t, t + T0.s6), reachR: [458, 474 - 10 * pulse(t, 0.2, 0.5)] }),
    { talk: (t) => talkOf(["w6"], t + T0.s6), fx: (p, t) => dress((tt) => ({ headTilt: traderHead(tt, tt + T0.s6) } as FrontOpts), { hat: HAT.trader, collar: 0.06 })(p, t),
      hold: (p, hands, t) => { const H = hands[1], c: P2 = [H[0] + 2, H[1] - 14]; K.glow(p.g, [c[0], c[1] - 30], 90, 90, 0.5 + 0.2 * Math.sin(t * 5), "255,236,170"); K.bulb(p.g, c, 62, 0.25 * Math.sin(t * 3.3)); p.dot(H[0] - 14, H[1] + 4, 11); p.dot(H[0] + 16, H[1] + 2, 11); ends("bulb", t, [...hands, [c[0] - 31, c[1] - 66], [c[0], c[1] - 70]]); } })] };

// ==== s7 (14.3-15.9): the slate, close: a hand rubs the bar's top and chalks it higher, and higher again, then writes x10 ====
const LV7 = (t: number) => lerp(0.2, 0.5, ease((t - 0.2) / 0.4)) + 0.5 * ease((t - 0.75) / 0.35);
const s7: Shot = { id: "s7", actors: [], drift: [1.0, 1.05, 0, 0], capForce: 1640, blur: 1.5,
  over: start("s7", (g, t) => { const top = P("s7", SLT), s = pxm("s7", SLT), w = 0.62 * s, nail = P("s7", [TV, 2.52, 2.78]); K.rope(g, nail, [top[0] - w * 0.3, top[1] + 0.02 * s], Math.max(5, 0.018 * s)); K.rope(g, nail, [top[0] + w * 0.3, top[1] + 0.02 * s], Math.max(5, 0.018 * s)); K.ell(g, nail, 0.014 * s, 0.014 * s, "#3a3e44", 3);
    const lv = LV7(t), x10 = ease((t - 1.25) / 0.13); K.slate(g, top, w, 0.01 * Math.sin(t * 9) * ease((t - 0.2) / 0.2) * (1 - ease((t - 1.3) / 0.2)), lv, Math.max(pulse(t, 0.05, 0.2), pulse(t, 0.6, 0.2)), x10);
    const h = w * 0.86, bar: P2 = [top[0] + w * 0.14, top[1] + h * 0.84 - h * 0.7 * lv], wa: P2 = [top[0] - w * 0.33, top[1] + h * 0.3], wr: P2 = [top[0] + w * 0.0, top[1] + h * 0.3], tip: P2 = t < 1.1 ? [bar[0] + 10 * Math.sin(t * 40) * (1 - ease((t - 1.0) / 0.1)), bar[1]] : t < 1.25 ? lerp2(bar, wa, ease((t - 1.1) / 0.15)) : t < 1.38 ? [lerp(wa[0], wr[0], (t - 1.25) / 0.13), wa[1] + 8 * Math.sin((t - 1.25) * 72)] : lerp2(wr, [wr[0] + 300, wr[1] + 500], ease((t - 1.4) / 0.24));
    const grip = K.chalk(g, tip, 0.11 * s); K.armHand(g, [1300, grip[1] + 420], [grip[0] + 22, grip[1] + 26], BLACK, SKIN, "#f2eee2", 0.075 * s); }) };

// ==== s7b (15.9-17.0): the young trader's face as the bar climbs: his eyes follow it up, his mouth falls open, then his grin grows ====
const s7b: Shot = { id: "s7b", drift: [1.0, 1.03, 0, 0], capForce: 1730, blur: 2.5, under: start("s7b"),
  over: (g) => { tavernTable(g, "s7b"); },
  actors: [person(TRADER, TRH, 41, 0, still(TC[0] + 0.06, TC[1]), (t) => stand({ facing: 1, look: 0.9, expr: t < 0.4 ? "shock" : "grin", headTilt: -4 * ease(t / 0.5), reachR: [458, 474] }),
    { rot: (t) => -1 * ease(t / 0.5), fx: (p, t) => dress((tt) => ({ headTilt: -4 * ease(tt / 0.5) } as FrontOpts), { hat: HAT.trader, collar: 0.06 })(p, t),
      hold: (p, hands, t) => { const H = hands[1], c: P2 = [H[0] + 2, H[1] - 14]; K.bulb(p.g, c, 62, 0.12 * Math.sin(t * 3.3)); p.dot(H[0] - 14, H[1] + 4, 11); p.dot(H[0] + 16, H[1] + 2, 11); ends("bulb", t, [...hands, [c[0] - 31, c[1] - 66], [c[0], c[1] - 70]]); } })] };      /* (the bulb he held up in shot 6 is still in his hand) */

// ==== s8 (17.0-18.6): the tavern's window: snow drifts past outside; a hand turns the calendar's leaf: FEB 1637 ====
const s8: Shot = { id: "s8", actors: [], drift: [1.0, 1.05, 0, 0], capForce: 1640, blur: 1.5,
  over: start("s8", (g, t) => { const a = P("s8", [TV + 1.62, 2.56, 2.3]), b = P("s8", [TV + 2.78, 2.56, 1.15]); K.snow(g, t, a[0], a[1], b[0], b[1], 70);
    const c = P("s8", [TV + 1.2, 2.5, 2.2]), s = pxm("s8", [TV + 1.2, 2.5, 2.2]), w = 0.44 * s, fl = ease((t - 0.36) / 0.56), hout = ease((t - 0.95) / 0.36); K.calendar(g, c, w, fl, [-700 * hout, 260 * hout], 0);
    const hin = ease(t / 0.4), hp: P2 = [c[0] - w * 0.2 - 300 * (1 - hin) - 700 * hout, c[1] + w * 1.2 * Math.cos(fl * Math.PI * 0.94) + (fl < 0.5 ? 30 : -30) * Math.abs(Math.cos(fl * Math.PI * 0.94)) + 260 * hout]; if (hout < 1) K.armHand(g, [-240, hp[1] + 320], hp, "#7a5232", SKIN, null, 0.06 * s); }) };

// ==== s8b (18.6-19.3): the slate again, close: the rope it hangs by parts strand by strand; the slate jerks down a little at each ====
const s8b: Shot = { id: "s8b", actors: [], drift: [1.08, 1.12, 0, 0, 0, 80], capForce: 1640, blur: 1.5,
  over: start("s8b", (g, t) => { const fr = Math.min(0.99, 0.26 * (clamp((t - 0.1) / 0.03) + clamp((t - 0.3) / 0.03) + clamp((t - 0.5) / 0.03)) + 0.1 * clamp(t / 0.1)), jerk = 16 * (clamp((t - 0.1) / 0.05) + clamp((t - 0.3) / 0.05) + clamp((t - 0.5) / 0.05)); const ws = wallSlate(g, "s8b", 1, jerk, fr, 0.03 * jerk / 16 + 0.012 * Math.sin(t * 30) * Math.exp(-((t % 0.2) * 14)), 1), nl = P("s8b", [TV, 2.52, 2.78]), md: P2 = [(nl[0] + ws.c[0] + ws.w * 0.3) / 2, (nl[1] + ws.c[1] + 0.02 * ws.s) / 2];
    for (const at of [0.1, 0.3, 0.5]) { const u = (t - at) / 0.13; if (u > 0 && u < 1) for (let i = 0; i < 7; i++) { const a = i * 0.9 + at * 9, r0 = 26 + 40 * u, r1 = r0 + 34 * (1 - u); K.line(g, [[md[0] + Math.cos(a) * r0, md[1] + Math.sin(a) * r0], [md[0] + Math.cos(a) * r1, md[1] + Math.sin(a) * r1]], 7, `rgba(255,244,206,${(1 - u).toFixed(3)})`); } } }) };      /* (v2: a burst of fibres at each strand's parting, so that each of the three snaps is seen) */

// ==== s9 (19.3-21.0): the tavern: the rope parts; the slate drops between the two traders and smashes down behind the table; dust comes up, the
//      papers on the table fly; the two step back from it, their mouths open ====
const FALL9 = (t: number) => clamp(t / 0.42) ** 2;
const s9: Shot = { id: "s9", drift: [1.0, 1.02, 0, 0], capForce: 1640, blur: 2, shake: (t) => [0, 9 * pulse(t, 0.42, 0.16)],
  under: start("s9", (g, t) => { const s = pxm("s9", SLT), d = P("s9", [TV, 2.52, 0.0])[1] - P("s9", SLT)[1]; wallSlate(g, "s9", 1, FALL9(t) * d, 1, 0.09 + 0.13 * FALL9(t), 1); K.puff(g, P("s9", [TV, 2.3, 0.9]), 0.9 * s, clamp((t - 0.42) / 0.9)); }),
  over: (g, t) => { tavernTable(g, "s9"); const c = P("s9", [TV, 0.8, 0.78]), s = pxm("s9", [TV, 0.8, 0.78]), k = clamp((t - 0.42) / 0.95); K.papersFly(g, [c[0], c[1] - 0.05 * s], 0.25 * s, Math.max(k, 0.0004), 8, 2, 0.062 * s); },      /* (the bundle of contracts lies there from the first frame; the same sheets fly) */
  actors: [person(TRADER, TRH, 41, 0, () => [TA[0] + 0.05, TA[1]], (t) => stand({ facing: t < 0.5 ? 1 : 0, look: t < 0.5 ? 0.9 : 0.6, expr: t < 0.12 ? "grin" : "shock", headTilt: -3 * ease((t - 0.44) / 0.2), reachL: lerp2(HANG_L, [196, 610], ease((t - 0.44) / 0.2)), reachR: lerp2(HANG_R, [404, 610], ease((t - 0.44) / 0.2)) }),
      { rot: (t) => -1.5 * ease((t - 0.44) / 0.22), lift: (t) => 0.04 * pulse(t, 0.5, 0.24), floor: () => 0, fx: (p, t) => dress((tt) => ({ headTilt: -3 * ease((tt - 0.44) / 0.2) } as FrontOpts), { hat: HAT.trader, collar: 0.06 })(p, t), hold: (_p, h, t) => ends("hands", t, h) }),
    person(BUYER, BUH, 44, 0, () => [TB[0] - 0.05, TB[1]], (t) => stand({ facing: t < 0.5 ? -1 : 0, look: t < 0.5 ? -0.9 : -0.6, expr: t < 0.15 ? "grin" : "shock", headTilt: 3 * ease((t - 0.47) / 0.2), reachL: lerp2(HANG_L, [196, 610], ease((t - 0.47) / 0.2)), reachR: lerp2(HANG_R, [404, 610], ease((t - 0.47) / 0.2)) }),
      { rot: (t) => 1.5 * ease((t - 0.47) / 0.22), lift: (t) => 0.04 * pulse(t, 0.53, 0.24), floor: () => 0, fx: (p, t) => dress((tt) => ({ headTilt: 3 * ease((tt - 0.47) / 0.2) } as FrontOpts), { hat: HAT.tall, collar: 0.06 })(p, t), hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s10 (21.0-23.6): a street door: the young trader holds a contract up and jabs his finger at it; the buyer in the doorway shakes his
//      head; the door swings shut on him; the trader's contract droops, and he looks at us ====
const DSH = (t: number) => ease((t - 1.3) / 0.42), SX: [number, number] = [SD - 0.66, -0.4], BX: [number, number] = [SD + 0.1, 1.5];
const doorBox = (id: string) => { const a = P(id, [SD - 0.55, 0.62, 2.72]), b = P(id, [SD + 0.55, 0.62, 0.36]); return { c: [(a[0] + b[0]) / 2, b[1]] as P2, w: b[0] - a[0], h: b[1] - a[1] }; };
const s10: Shot = { id: "s10", drift: [1.0, 1.05, 0, 0], capForce: 1640, blur: 2, shake: (t) => [0, 6 * pulse(t, 1.7, 0.12)],
  under: start("s10", (g, t) => { const d = doorBox("s10"); g.fillStyle = "#1c1814"; g.fillRect(d.c[0] - d.w / 2, d.c[1] - d.h, d.w, d.h); K.door(g, d.c, d.w, d.h, DSH(t), false); }),      /* (the door leaf swings shut behind the trader and in front of the buyer, who is clipped to the open part) */
  over: (g, t) => { replayDoor(g, t); },
  actors: [person(BUYER, BUH, 44, 0.36, still(...BX), (t) => { const sh = t > 0.5 && t < 1.3; return stand({ facing: sh ? (Math.sin((t - 0.5) * 16) > 0 ? 1 : -1) : -1, look: sh ? 0 : -0.9, expr: "stern", headTilt: sh ? 4 * Math.sin((t - 0.5) * 16) : -4 }); },
      { clip: (t) => { const d = doorBox("s10"), x = d.c[0] - d.w / 2 + d.w * DSH(t); return [[x, d.c[1] - d.h], [d.c[0] + d.w / 2, d.c[1] - d.h], [d.c[0] + d.w / 2, d.c[1]], [x, d.c[1]]]; }, fx: (p, t) => dress((tt) => ({ headTilt: tt > 0.5 && tt < 1.3 ? 4 * Math.sin((tt - 0.5) * 16) : -4 } as FrontOpts), { hat: HAT.tall, collar: 0.06 })(p, t), hold: (_p, h, t) => ends("hands", t, h) }),
    person(TRADER, TRH, 41, 0, still(...SX), (t) => { const dr = ease((t - 1.75) / 0.3), jab = pulse(t, 0.35, 0.2) + pulse(t, 0.7, 0.2); return stand({ facing: t < 1.9 ? 1 : 0, look: t < 1.9 ? 0.9 : 0, expr: t < 1.4 ? "shout" : t < 1.9 ? "shock" : "dazed", headTilt: 4 * Math.sin(t * 6) * (t < 1.3 ? 1 : 0) + 8 * dr,
        reachR: lerp2([452, 530], [468, 560], dr), reachL: lerp2(lerp2(HANG_L, [352 + 14 * jab, 520], ease(t / 0.2)), HANG_L, ease((t - 1.5) / 0.3)) }); },
      { talk: () => 0, fx: (p, t) => dress((tt) => ({ headTilt: 4 * Math.sin(tt * 6) * (tt < 1.3 ? 1 : 0) + 8 * ease((tt - 1.75) / 0.3) } as FrontOpts), { hat: HAT.trader, collar: 0.06 })(p, t),
        hold: (p, hands, t) => { const H = hands[1], dr = ease((t - 1.75) / 0.3), c: P2 = [H[0] + 22, H[1] - 50 + 92 * dr]; K.contract(p.g, c, 84, 0.08 + 0.5 * dr, dr); p.dot(H[0], H[1], 14); p.dot(hands[0][0], hands[0][1], 14); ends("contract", t, [...hands, [c[0] - 42, c[1] - 55], [c[0] + 42, c[1] - 55]]); } })] };
function replayDoor(_g: G, _t: number) { /* (nothing of the buyer shows in front of the door: he is clipped to the doorway's open part) */ }

// ==== s11 (23.6-25.4): the old merchant alone, one flamed tulip in a pot in his hand at chest height, out to one side: he looks down at it,
//      then at us: "...Lovely flower, though." ====
const MX: [number, number] = [RM + 1.62, 1.6], STAND: V3 = [RM + 2.23, 1.6, 0];
const potInHand = (g: G, H: P2, t: number, open = 1) => { const top = K.pot(g, [H[0], H[1] - 6], 78); K.tulipPlant(g, top, 112, open, 1, 0.05 * Math.sin(t * 2.6)); return [[H[0], top[1] - 160], [H[0] - 32, top[1] - 112], [H[0] + 32, top[1] - 112]] as P2[]; };
const s11: Shot = { id: "s11", drift: [1.0, 1.06, 0, 0], capForce: 1560, blur: 2.5, under: start("s11"),
  actors: [person(MERCHANT, MEH, 45, 0, still(...MX), (t) => { const T = t + T0.s11, say = talkOf(["d10"], T) > 0; return stand({ facing: t < 0.28 ? 1 : 0, look: t < 0.28 ? 0.9 : 0, expr: t < 0.28 ? "doubt" : say ? "neutral" : t > 1.4 ? "smile" : "neutral", headTilt: (t < 0.28 ? 6 : 0) + (say ? 3 * Math.sin(t * 9) : 0), reachR: [462, 632] }); },
    { talk: (t) => talkOf(["d10"], t + T0.s11), fx: (p, t) => dress((tt) => ({ headTilt: (tt < 0.28 ? 6 : 0) + (talkOf(["d10"], tt + T0.s11) > 0 ? 3 * Math.sin(tt * 9) : 0) } as FrontOpts), { collar: 0.5 })(p, t),
      hold: (p, hands, t) => { const H = hands[1], top = potInHand(p.g, H, t); p.dot(H[0], H[1] + 2, 15); ends("pot", t, [...hands, ...top]); } })] };

// ==== s12 (25.4-27.0): a desk from above: two hands set a thick book down: 1841; it is opened at a woodcut of a merchant in rags, weeping; a
//      finger taps the picture twice ====
const s12: Shot = { id: "s12", actors: [], drift: [1.0, 1.05, 0, 0], capForce: 330, blur: 1.5, shake: (t) => [0, 8 * pulse(t, 0.26, 0.14)],
  over: start("s12", (g, t) => { const dn = ease(t / 0.26), op = ease((t - 0.5) / 0.4), c: P2 = [540, 1010 - 150 * (1 - dn)], w = 400, h = 560; K.oldBook(g, c, w, h, op);
    const lo = ease((t - 0.28) / 0.4); if (lo < 1) K.armHand(g, [c[0] - 160 - 260 * lo, 2140 + 500 * lo], [c[0] - 30 - 260 * lo, c[1] + h * 0.34 + 900 * lo], "#2e3a5a", SKIN, "#f2eee2", 62);      /* (the left hand lets go and leaves by the frame's foot) */
    const tap = pulse(t, 1.14, 0.16) + pulse(t, 1.38, 0.16), f: P2 = [c[0] - w * 0.36, c[1] + h * 0.2 + 36 * (1 - tap)], R0: P2 = [c[0] + w + 30, c[1] + h * 0.34], R1: P2 = [c[0] + w * 0.9, c[1] + h * 0.3], R2: P2 = [c[0] - w * 0.85, c[1] + h * 0.3], R3: P2 = [f[0] - 6, f[1] + 60], go = ease((t - 0.92) / 0.16);
    const hr: P2 = t < 0.5 ? lerp2(R0, R1, ease((t - 0.26) / 0.24)) : t < 0.92 ? [lerp(R1[0], R2[0], op), R1[1]] : lerp2(R2, R3, go);      /* (the right hand: on the book's side, then turning the cover over, then to the woodcut) */
    K.armHand(g, [hr[0] + 300, 2140], hr, "#2e3a5a", SKIN, "#f2eee2", 60);
    if (go > 0) { const tipq: P2 = lerp2([hr[0] + 26, hr[1] - 30], [hr[0] + 12, hr[1] - 86], go); K.line(g, [[hr[0] + 26, hr[1] - 30], tipq], 30, INK); K.line(g, [[hr[0] + 26, hr[1] - 30], tipq], 20, SKIN); } }) };      // (his finger comes out and taps the woodcut twice)      // (his finger on the woodcut)

// ==== s12b (27.0-28.3): the reader behind his desk, the open book before him: his brows shoot up; he draws back and shakes his head once ====
const STD = { x0: ST - 0.9, x1: ST + 0.9, y0: 0.9, y1: 1.55, h: 0.78 };
const s12b: Shot = { id: "s12b", drift: [1.0, 1.06, 0, 0], capForce: 1560, blur: 2.5, under: start("s12b"),
  over: (g) => { const T = table(g, "s12b", STD.x0, STD.x1, STD.y0, STD.y1, STD.h, "#6a4a32", "#4a3222", "#5a2e26"), at = (a: number, b: number): P2 => lerp2(lerp2(T[0], T[1], a), lerp2(T[3], T[2], a), b);
    K.poly(g, [at(0.3, 0.2), at(0.5, 0.17), at(0.5, 0.78), at(0.3, 0.82)], "#efe4c8", 5); K.poly(g, [at(0.5, 0.17), at(0.7, 0.2), at(0.7, 0.82), at(0.5, 0.78)], "#e8dcc0", 5); K.line(g, [at(0.5, 0.17), at(0.5, 0.78)], 5); const p0 = at(0.36, 0.3), p1 = at(0.45, 0.66); g.lineWidth = 4; g.strokeStyle = "#2a2420"; g.strokeRect(p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]); },      // (the open book lying on the desk, the woodcut's frame on its left page)
  actors: [person(READER, REH, 46, 0, still(ST, 1.9), (t) => stand({ facing: 0, look: t < 0.5 ? -0.3 : 0, expr: t < 0.22 ? "neutral" : t < 0.8 ? "startled" : "stern", headTilt: t > 0.8 && t < 1.2 ? 5 * Math.sin((t - 0.8) * 16) : 0 }),
    { glasses: "#8a8a92", rot: (t) => -4 * ease((t - 0.22) / 0.2) * (1 - 0.6 * ease((t - 0.8) / 0.3)), hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s13 (28.3-30.2): an archive's shelves, close: two hands draw a thick ledger out from between the bundles; dust comes with it ====
const s13: Shot = { id: "s13", actors: [], drift: [1.0, 1.05, 0, 0], capForce: 330, blur: 1.5,
  over: start("s13", (g, t) => { const c = P("s13", [AR - 0.2, 1.93, 1.5]), s = pxm("s13", [AR - 0.2, 1.93, 1.5]), reach = ease(t / 0.4), out = ease((t - 0.5) / 0.7), k = 1 + 0.9 * out, w = 0.16 * s * k, h = 0.4 * s * k, y = c[1] + 0.17 * s + 0.5 * s * out;
    K.rrect(g, c[0] - w / 2, y - h, w, h, 6, "#6a3a2a", Math.max(4, 0.01 * s)); for (const u of [0.18, 0.82]) K.line(g, [[c[0] - w / 2, y - h * u], [c[0] + w / 2, y - h * u]], Math.max(3, 0.012 * s * k), "#c8a24a", "butt"); K.rrect(g, c[0] - w * 0.3, y - h * 0.62, w * 0.6, h * 0.2, 3, "#ead9b0", 3);      // (the ledger's spine: bands, a blank label)
    K.puff(g, [c[0], y - h * 0.9], 0.3 * s, clamp((t - 0.55) / 0.9)); for (const sd of [-1, 1]) { const hx = c[0] + sd * (w / 2 + 0.03 * s), hy = y - h * 0.3; K.armHand(g, [hx + sd * 300, 2160], [lerp(hx + sd * 200, hx, reach), lerp(hy + 400, hy, reach)], CARD, SKIN, null, 0.05 * s * (1 + 0.5 * out)); } }) };

// ==== s13b (30.2-31.2): the reading desk from above, under the lamp: a hand opens the ledger at a page of names ====
const LG: [number, number, number, number] = [110, 540, 790, 1640], STAMP: P2 = [915, 1010];
const ledgerCover = (g: G, k: number) => { const [x0, y0, x1, y1] = LG, w = x1 - x0, c = Math.cos(clamp(k) * Math.PI); g.save(); g.translate(x0 - 14, 0);
  if (c > 0.015) { g.transform(c, 0, 0, 1, 0, 0); K.rrect(g, 0, y0 - 14, w + 28, y1 - y0 + 28, 10, "#6a3a2a", 9); K.rrect(g, w * 0.25, y0 + (y1 - y0) * 0.36, w * 0.5, (y1 - y0) * 0.14, 4, "#ead9b0", 5); }      // (its outside, with the label, while it stands less than upright)
  else if (c < -0.015) { g.transform(-c, 0, 0, 1, 0, 0); K.rrect(g, -w - 28, y0 - 14, w + 28, y1 - y0 + 28, 10, "#6a3a2a", 9); K.rrect(g, -w - 6, y0 + 8, w - 16, y1 - y0 - 16, 6, "#d8c6a2", 4); }      // (its inside, the endpaper, once it has passed upright and lies open to the left)
  g.restore(); };      // (hinged at its left edge, like a book: k 0 shut .. 1 open flat)
const s13b: Shot = { id: "s13b", actors: [], drift: [1.0, 1.015, 0, 0], capForce: 330, blur: 1.5,
  over: start("s13b", (g, t) => { const op = ease((t - 0.15) / 0.45); K.rrect(g, LG[0] - 14, LG[1] - 14, LG[2] - LG[0] + 28, LG[3] - LG[1] + 28, 10, "#5a3022", 9); const R13 = K.ledger(g, ...LG, 0); ledgerCover(g, op); K.bankruptStamp(g, STAMP, 170);      /* (no dust puff: it lay over the label and the page's lines as a smear) */
    const hx = lerp(LG[2] - 50, LG[0] + 330, clamp(op / 0.5)), go = ease((t - 0.56) / 0.36), fp: P2 = [R13[0][0] + 230, R13[0][1] + 20], hd = lerp2([hx, 1500], [fp[0] + 70, fp[1] + 100], go);
    if (go > 0) { const k0: P2 = [hd[0] - 30, hd[1] - 50], tipq: P2 = [k0[0] - 40 * go, k0[1] - 50 * go]; K.line(g, [k0, tipq], 34, INK); K.line(g, [k0, tipq], 23, SKIN); }      /* (the finger comes out of the hand as it travels) */
    K.armHand(g, [lerp(hx + 260, fp[0] + 420, go), 2160], hd, CARD, SKIN, null, lerp(64, 62, go)); }) };      /* (v2: the hand that opened the cover goes on to the first name, its finger out; shot 14 begins on the same hand) */      /* (the hand lifts the cover by its free edge to upright and lets it fall open; then it leaves) */

// ==== s14 (31.2-32.7): the ledger's page: a finger runs down the list of names, and a tick appears by each as it passes; the red stamp that
//      reads BANKRUPT stands unused beside the page; the lamp's light wavers ====
const s14: Shot = { id: "s14", actors: [], drift: [1.015, 1.03, 0, 0], capForce: 330, blur: 1.5,
  over: start("s14", (g, t) => { const n = 7 * clamp((t - 0.08) / 1.05), inn = 0;      /* (v2: the hand is already at the first name when the shot begins) */ K.rrect(g, LG[0] - 14, LG[1] - 14, LG[2] - LG[0] + 28, LG[3] - LG[1] + 28, 10, "#5a3022", 9); const R = K.ledger(g, ...LG, n); ledgerCover(g, 1); K.bankruptStamp(g, STAMP, 170);      /* (v2: no wavering pool of lamplight here: it came on at the cut from shot 13b, which has none) */
    const i = Math.min(6, Math.floor(n)), f = lerp2(R[i], R[Math.min(6, i + 1)], n - i), fp: P2 = [f[0] + 230 + 160 * inn, f[1] + 20 + 1100 * inn]; K.line(g, [[fp[0] + 40, fp[1] + 50], [fp[0], fp[1]]], 34, INK); K.line(g, [[fp[0] + 40, fp[1] + 50], [fp[0], fp[1]]], 23, SKIN); K.armHand(g, [fp[0] + 420, 2160], [fp[0] + 70, fp[1] + 100], CARD, SKIN, null, 62); }) };

// ==== s13c (v2, 29.93-30.63): the young trader in the tavern, between the archive's two inserts: he lifts the bulb a little and peers at it, doubtful ====
const s13c: Shot = { id: "s13c", drift: [1.0, 1.03, 0, 0], capForce: 1730, blur: 2.5, under: start("s13c"), over: (g) => { tavernTable(g, "s13c"); },
  actors: [person(TRADER, TRH, 41, 0, still(...TC), (t) => stand({ facing: 0, look: 0.8, expr: t < 0.3 ? "neutral" : "doubt", headTilt: 7 * ease((t - 0.1) / 0.3), reachR: [440, 560 - 16 * ease((t - 0.08) / 0.3)] }),
    { fx: (p, t) => dress((tt) => ({ headTilt: 7 * ease((tt - 0.1) / 0.3) } as FrontOpts), { hat: HAT.trader, collar: 0.06 })(p, t),
      hold: (p, hands, t) => { const H = hands[1], c: P2 = [H[0] + 2, H[1] - 12]; K.bulb(p.g, c, 56, 0.1 + 0.12 * Math.sin(t * 7)); p.dot(H[0] - 12, H[1] + 4, 11); p.dot(H[0] + 14, H[1] + 2, 11); ends("bulb", t, [...hands, [c[0], c[1] - 60]]); } })] };

// ==== s14b (32.7-33.8): the young trader in the tavern: he looks at the bulb in his hand, shrugs with his free hand, and puts the bulb away
//      under the table's edge ====
const s14b: Shot = { id: "s14b", drift: [1.0, 1.05, 0, 0], capForce: 1730, blur: 2.5, under: start("s14b"), over: (g) => { tavernTable(g, "s14b"); },
  actors: [person(TRADER, TRH, 41, 0, still(...TC), (t) => { const sh = ease((t - 0.2) / 0.2) * (1 - ease((t - 0.62) / 0.2)), dn = ease((t - 0.6) / 0.3); return stand({ facing: 0, look: t < 0.25 ? 0.8 : 0, expr: t < 0.25 ? "doubt" : "smile", headTilt: 8 * sh, reachR: lerp2([440, 560], HANG_R, dn), reachL: lerp2(HANG_L, [170, 590], sh) }); },
    { lift: (t) => 0.02 * ease((t - 0.2) / 0.2) * (1 - ease((t - 0.62) / 0.2)), floor: () => 0, fx: (p, t) => dress((tt) => ({ headTilt: 8 * ease((tt - 0.2) / 0.2) * (1 - ease((tt - 0.62) / 0.2)) } as FrontOpts), { hat: HAT.trader, collar: 0.06 })(p, t),
      hold: (p, hands, t) => { const H = hands[1], c: P2 = [H[0] + 2, H[1] - 12]; K.bulb(p.g, c, 56, 0.1); p.dot(H[0] - 12, H[1] + 4, 11); p.dot(H[0] + 14, H[1] + 2, 11); p.dot(hands[0][0], hands[0][1], 14); ends("bulb", t, [...hands, [c[0], c[1] - 60]]); } })] };

// ==== s14c (33.8-34.9): the ledger again: the hand shuts it; the stamp still stands unused ====
const s14c: Shot = { id: "s14c", actors: [], drift: [1.03, 1.015, 0, 0], capForce: 330, blur: 1.5, shake: (t) => [0, 5 * pulse(t, 0.62, 0.12)],
  over: start("s14c", (g, t) => { const cl = 1 - ease((t - 0.1) / 0.52); K.rrect(g, LG[0] - 14, LG[1] - 14, LG[2] - LG[0] + 28, LG[3] - LG[1] + 28, 10, "#5a3022", 9); K.ledger(g, ...LG, 7); ledgerCover(g, cl); K.bankruptStamp(g, STAMP, 170);
    const hx = lerp(LG[0] + 70, LG[2] - 250, 1 - cl), pat = pulse(t, 0.8, 0.2); K.armHand(g, [hx + 260, 2160], [hx, 1380 - 30 * pat], CARD, SKIN, null, 64); }) };      /* (the hand brings the cover over from the left and pats it shut) */

// ==== s14d (34.9-36.2): the old merchant waters his tulip: the can tips, the water falls into the pot on its stand, the flower nods; he smiles ====
const s14d: Shot = { id: "s14d", drift: [1.0, 1.05, 0, 0], capForce: 1560, blur: 2.5,
  under: start("s14d", (g, t) => { const c = P("s14d", STAND), s = pxm("s14d", STAND), top: P2 = [c[0], c[1] - 0.5 * s]; K.line(g, [[c[0] - 0.14 * s, c[1]], [c[0] - 0.08 * s, top[1]]], 0.035 * s, "#5e4028"); K.line(g, [[c[0] + 0.14 * s, c[1]], [c[0] + 0.08 * s, top[1]]], 0.035 * s, "#5e4028"); K.rrect(g, c[0] - 0.19 * s, top[1] - 0.04 * s, 0.38 * s, 0.05 * s, 4, "#7a5636", Math.max(4, 0.012 * s));      // (a plant stand)
    const soil = K.pot(g, [c[0], top[1] - 0.04 * s], 0.22 * s); K.tulipPlant(g, soil, 0.36 * s, 1, 1, 0.05 * Math.sin(t * 2.6) + 0.07 * pulse(t, 0.6, 0.6)); }),
  actors: [person(MERCHANT, MEH, 45, 0, still(...MX), (t) => stand({ facing: 1, look: 0.9, expr: t < 0.9 ? "neutral" : "smile", headTilt: 5, reachR: [468, 474 - 8 * pulse(t, 0.3, 0.6)] }),
    { fx: (p, t) => dress(() => ({ headTilt: 5 } as FrontOpts), { collar: 0.5 })(p, t),
      hold: (p, hands, t, toD) => { const H = hands[1], tip = -0.75 * ease((t - 0.25) / 0.3) * (1 - ease((t - 1.0) / 0.25)), g = p.g; g.save(); g.translate(H[0] + 6, H[1] + 4); g.scale(-1, 1); const sp = K.wateringCan(g, [0, 0], 74, tip); g.restore(); const mouth: P2 = [H[0] + 6 - sp[0], H[1] + 4 + sp[1]];
        const c = P("s14d", STAND), s = pxm("s14d", STAND), yb = toD([c[0], c[1] - 0.71 * s])[1]; if (t > 0.5 && t < 1.14) { g.save(); g.translate(mouth[0], 0); g.scale(-1, 1); K.pour(g, [0, mouth[1]], yb, t, 1, clamp((t - 0.96) / 0.16), clamp((t - 0.5) / 0.16)); g.restore(); } p.dot(H[0], H[1], 15); ends("can", t, [...hands, mouth, [H[0] + 6, H[1] - 60]]); } })] };

// ==== s15 (36.2-38.0): the fish stall on the harbour quay: the old merchant lays a coin on the counter, and the fishmonger's hand slides a
//      fish across to him; the young trader beside him points at another and nods; behind them ships lie at the quay ====
const FX1: [number, number] = [HB - 0.44, 2.1], FX2: [number, number] = [HB + 0.46, 2.1];
const s15: Shot = { id: "s15", drift: [1.0, 1.05, 0, 0], capForce: 330, blur: 2,
  under: start("s15", (g, t) => { for (const [x, L, k] of [[-22, 22, 1], [20, 26, 2]] as [number, number, number][]) { const q: V3 = [HB + x, 60, -1.2]; K.fluyt(g, P("s15", q), L * pxm("s15", q), t, k); } const y0 = Math.min(1105, P("s15", [HB, 9.2, -1.2])[1]), yh = P("s15", [HB, 900, -1.2])[1]; K.crests(g, t, yh + 6, y0, 18, 71, "240,246,250", 0.4); }),      /* (the quay's edge is at 1118 px in the plate) */
  over: (g, t) => { const T = table(g, "s15", HB - 1.2, HB + 1.2, 0.55, 1.3, 0.85, "#8a6a48", "#5e4028"), at = (a: number, b: number): P2 => lerp2(lerp2(T[0], T[1], a), lerp2(T[3], T[2], a), b), s = pxm("s15", [HB, 0.9, 0.85]);
    for (const [a, b, r, col] of [[0.12, 0.6, 0.1, "#9fb2c0"], [0.26, 0.42, -0.08, "#b8a890"], [0.36, 0.72, 0.16, "#8fa6b6"], [0.9, 0.66, -0.2, "#9fb2c0"]] as [number, number, number, string][]) K.fish(g, at(a, b), 0.34 * s, r, col);
    const sl = ease((t - 0.9) / 0.35), f0 = at(0.5, 0.72), f1 = at(0.55, 0.44), fp = lerp2(f0, f1, sl); K.fish(g, fp, 0.38 * s, -0.1, "#a8b8c6"); const out = ease((t - 1.3) / 0.3); if (out < 1) K.armHand(g, [fp[0] - 200, 2160], [fp[0] - 0.1 * s - 120 * out, fp[1] + 0.07 * s + 300 * out], "#e8e2d0", SKIN, null, 0.07 * s);      // (the fishmonger's hand slides a fish across)
    const cn = P("s15", [HB + 0.52, 1.22, 0.86]); if (t > 0.62) K.ell(g, cn, 0.03 * s, 0.014 * s, "#e2ba4a", 4); replay(g); },      /* (the coin on the counter where his hand has laid it) */
  actors: [person(TRADER, TRH, 41, 0, still(...FX1), (t) => { const pt = ease((t - 0.3) / 0.25), c = P("s15", [HB - 0.5, 1.22, 0.86]), d = toDes("s15", FX1[0], FX1[1], 0, TRH, [c[0], c[1] - 40]); return stand({ facing: t < 1.2 ? -1 : 1, look: t < 1.2 ? -0.7 : 0.8, expr: "smile", headTilt: 5 * pulse(t, 0.75, 0.3) + 4 * pulse(t, 1.3, 0.3), reachL: lerp2(HANG_L, d, pt) }); },
      { fx: (p, t) => dress((tt) => ({ headTilt: 5 * pulse(tt, 0.75, 0.3) + 4 * pulse(tt, 1.3, 0.3) } as FrontOpts), { hat: HAT.trader, collar: 0.06 })(p, t), hold: (_p, hands, t, toD) => { const m = fromD(toD), arms = armsOver(TRADER, [true, false]); ends("hands", t, hands); REP.push({ m, draw: (pp) => arms(pp) }); } }),
    person(MERCHANT, MEH, 45, 0, still(...FX2), (t) => { const dn = ease((t - 0.35) / 0.25), up = ease((t - 0.7) / 0.3), c = P("s15", [HB + 0.52, 1.22, 0.86]), d = toDes("s15", FX2[0], FX2[1], 0, MEH, [c[0], c[1] - 30]); return stand({ facing: t < 1.0 ? 0 : -1, look: t < 1.0 ? 0.3 : -0.6, expr: t < 1.0 ? "neutral" : "smile", headTilt: 4 * pulse(t, 0.6, 0.3), reachR: lerp2(lerp2([420, 600], d, dn), HANG_R, up) }); },
      { fx: (p, t) => dress((tt) => ({ headTilt: 4 * pulse(tt, 0.6, 0.3) } as FrontOpts), { hat: HAT.plain, collar: 0.5 })(p, t), hold: (_p, hands, t, toD) => { const m = fromD(toD), H: P2 = [hands[1][0], hands[1][1]], arms = armsOver(MERCHANT, [false, true]), has = t < 0.62; ends("coin", t, [...hands]); REP.push({ m, draw: (pp) => { if (has) K.ell(pp.g, [H[0] + 4, H[1] - 14], 13, 13, "#e2ba4a", 4); arms(pp); } }); } })] };      /* (his arm stays on the one layer for the whole shot) */

// ==== s16 (38.0-39.5): the 1841 book, open at its woodcut: a hand swings the cover over and slams it shut; dust jumps ====
const s16: Shot = { id: "s16", actors: [], drift: [1.05, 1.0, 0, 0], capForce: 330, blur: 1.5, shake: (t) => [0, 10 * pulse(t, 0.5, 0.14)],
  over: start("s16", (g, t) => { const op = 1 - ease((t - 0.22) / 0.28), c: P2 = [540, 1010], w = 400, h = 560; K.oldBook(g, c, w, h, op); K.puff(g, [c[0] + w * 0.5, c[1]], 330, clamp((t - 0.5) / 0.8));
    const hx = lerp(c[0] + w * 0.6, c[0] - w * 0.7, op), out = ease((t - 0.95) / 0.35); K.armHand(g, [hx + 300, 2160], [hx + 160 * out, c[1] + h * 0.22 + 500 * out], "#2e3a5a", SKIN, "#f2eee2", 66); }) };

const CUTS = SPECS.filter((q) => q.t0 < 90 && q.t0 > 0).map((q) => q.t0);
const WORDS_CUT = WORDS.map((w) => { const c = CUTS.find((q) => q > w.a + 0.001 && q < w.b); return c === undefined ? w : c - w.a >= 0.14 ? { ...w, b: c } : { ...w, a: c }; });
const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s7b, s8, s8b, s9, s10, s11, s12, s12b, s13, s13c, s13b, s14, s14b, s14c, s14d, s15, s16, s17];
export const TULIP_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const FILM = SPECS.filter((q) => q.t0 < 90);
void [pxx, C1H, C2H, MEH, REH];

export const TulipFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = FILM.find((q) => T >= q.t0 && T < q.t1) ?? FILM[FILM.length - 1];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS_CUT} T={T} />
    {muted ? null : <Audio src={staticFile("craft/tulip-mania.wav")} />}
  </>; };
