// The Toledo War 1835 in the Emu look: the film. Our own Blender plates (public/toledoWar; blender/deck/toledo_set.py), the Emu toon cast
// over them, every prop drawn here or in props.ts. Script granskning/manus-batch-3/06-toledo-war-OVERIFIERAD.md as rewritten by the
// reviewer's decision 06-toledo-war-beslut.md (the 1,200 men, the midnight court and the "wasteland" are struck; Two Stickney and his
// brother One are in; shots fired and no one hit; the deputy unarmed, the stabbing never shown: no blow, no blade, no blood, nothing marks
// where he was hurt). Muskets stay grounded: nobody marches or aims.
import React from "react";
import { Audio, staticFile, getInputProps } from "remotion";
import { Pen, LAST_HEAD, LAST_ARMS, LAST_ELBOWS, armPath, mix, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, END, talkOf, VOICE, YOUNG, OLDER, SURV2, MICH, MICH2, OHIO, OHIO2, OFF_O, OFF_M, MASON, DEPUTY, DEPUTY_PALE, TWO, ONE, JACKSON, UPMAN, YH, OH, S2H, MH, OFH, MAH, DEH, TWH, ONH, JAH, UPH } from "./cast";
import * as K from "./props";

const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
const W0 = 48000, FL = W0, MP = W0 + 300, OF = W0 + 500, CL = W0 + 700, ST = W0 + 900, PR = W0 + 1100, SN = W0 + 1300, RK = W0 + 1500;
const L0 = 2.3, INK = K.INK, SKIN = "#f0c8a8";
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

// ---- the cast's own parts, drawn by the film ----
type HD = { x: number; y: number; a: number; b: number };
const headNow = (): HD => ({ x: LAST_HEAD.x, y: LAST_HEAD.y, a: LAST_HEAD.a, b: LAST_HEAD.b });
/** a hat drawn by the film on a toon's bare head: it turns with the head's own tilt about the chin */
const hat = (tilt: (t: number) => number, o: Parameters<typeof K.dutchHat>[5], off = 0) => (p: Pen, t: number) => { const hd = headNow(), g = p.g, chin = hd.y + hd.b; g.save(); g.translate(hd.x, chin); g.rotate(((tilt(t) + off) * Math.PI) / 180); g.translate(-hd.x, -chin); K.dutchHat(g, hd.x, hd.y, hd.a, hd.b, o); g.restore(); };
const ROUND = { tall: 0.62, big: 1.0, col: "#2e2a30", band: "#5a5a66" }, YOUNGHAT = { tall: 0.72, big: 1.1, col: "#2e2a30", band: "#b8282e" }, LOW = { tall: 0.5, big: 1.0, col: "#6a4a2e", band: "#3a2a1e" }, WIDE = { tall: 0.6, big: 1.14, col: "#7a5a3a", band: "#3a2a1e" };      // (brims narrow enough to stay inside the frame)
const noTilt = () => 0;
/** the governor's high white collar: two points up to the cheeks */
const highCollar = (p: Pen) => { const hd = headNow(), g = p.g, chin = hd.y + hd.b; for (const sd of [-1, 1]) K.poly(g, [[hd.x + sd * 12, chin + 46], [hd.x + sd * 78, chin + 30], [hd.x + sd * 66, chin - 34], [hd.x + sd * 30, chin + 8]], "#f4f0e6", 4.5); K.poly(g, [[hd.x - 16, chin + 40], [hd.x + 16, chin + 40], [hd.x + 10, chin + 74], [hd.x - 10, chin + 74]], "#2a2420", 4); };
/** Jackson's white hair: a thick mane swept up and back from a widow's peak, tufts over the ears */
const sweptHair = (p: Pen) => { const hd = headNow(), g = p.g, y0 = hd.y - hd.b * 0.5, X = (k: number) => hd.x + hd.a * k, Y = (k: number) => y0 + hd.b * k, col = "#e8e8e4";
  for (const sd of [-1, 1]) K.ell(g, [X(sd * 1.0), Y(0.52)], hd.a * 0.17, hd.b * 0.24, col, 4.5);
  const top: [number, number][] = [[-1.04, 0.3], [-1.14, -0.18], [-0.86, -0.56], [-0.7, -0.4], [-0.5, -0.78], [-0.3, -0.54], [-0.08, -0.9], [0.12, -0.6], [0.34, -0.94], [0.54, -0.62], [0.78, -0.82], [0.92, -0.46], [1.16, -0.4], [1.04, 0.3], [0.62, 0.02], [0.3, 0.1], [0, 0.28], [-0.3, 0.1], [-0.62, 0.02]];
  K.poly(g, top.map(([a, b]) => [X(a), Y(b)] as P2), col, 5);
  for (const [a, b, c2, d] of [[-0.62, 0.0, -0.52, -0.6], [-0.3, 0.08, -0.1, -0.72], [0.0, 0.2, 0.3, -0.76], [0.34, 0.08, 0.72, -0.66], [0.66, 0.0, 0.98, -0.36]] as [number, number, number, number][]) K.line(g, [[X(a), Y(b)], [X(c2), Y(d)]], 4, "rgba(96,100,116,0.8)"); };
/** the Upper Peninsula man's fur collar */
const furCollar = (p: Pen) => { const hd = headNow(), g = p.g, chin = hd.y + hd.b; K.rrect(g, hd.x + 26, chin + 26, 38, 86, 9, "#c9a646", 4); K.rrect(g, hd.x - 78, chin + 6, 156, 38, 17, "#c9a646", 4); for (const y of [chin + 78, chin + 94]) K.line(g, [[hd.x + 30, y], [hd.x + 60, y]], 4, "#8a6a2a", "butt"); };      // (a knitted scarf)
const cardTop = (g: G, txt: string, k = 1, y = 205, col = "#2a2420") => { if (k <= 0) return; g.save(); g.globalAlpha = k; K.card(g, [540, y], txt, 48, -0.02, col); g.restore(); };

// ==== the meadow: s1 (0-2.1) and s19 (38.7-40.2, the loop): the young Michigan militiaman jabs his finger at the Ohio line; the older Ohioan
//      opposite frowns and shakes his head; a file of three stands behind each, muskets grounded; a flag flaps on each side. u is the scene's
//      clock: 0 at the film's first frame. In the last shot the young man sighs, then squares up and points again: frame 1 ====
const YX: [number, number] = [FL - 0.45, 1.6], OX: [number, number] = [FL + 0.45, 1.6];
const FILE_L: [number, number][] = [[FL - 1.4, 3.4], [FL - 2.5, 3.4], [FL - 1.95, 3.4]], FILE_R: [number, number][] = FILE_L.map(([x, y]) => [2 * FL - x, y] as [number, number]);
const POLE_L: V3 = [FL - 3.2, 6.0, 0], POLE_R: V3 = [FL + 3.2, 6.0, 0], SIGN: V3 = [FL, 12.0, 0];
const flags = (g: G, id: string, t: number, up = 1) => { for (const [q, letter, col, dir] of [[POLE_L, "M", "#2e4a8a", 1], [POLE_R, "O", "#a8322a", -1]] as [V3, string, string, number][]) { const f = P(id, q), top = P(id, [q[0], q[1], 4.0]), s = pxm(id, q); K.letterFlag(g, f, top, 1.5 * s, letter, col, t + (dir > 0 ? 0 : 1.3), dir, up); } };
const soldier = (o: Outfit, seed: number, at: [number, number], left: boolean, sway = 0, look?: (t: number) => number): Actor => person(o, MH, seed, 0, still(...at), (t) => stand({ facing: left ? 1 : -1, look: look ? look(t) : left ? 0.8 : -0.8, expr: "stern", headTilt: 2 * Math.sin(t * 2 + seed), ...(left ? { reachL: [150, 600 + 3 * Math.sin(t * 2 + sway)] as P2 } : { reachR: [450, 600 + 3 * Math.sin(t * 2 + sway)] as P2 }) }),
  { fx: hat(noTilt, ROUND), hold: (p, h, t) => { const H = h[left ? 0 : 1]; K.musket(p.g, H); p.dot(H[0], H[1], 15); ends("musket", t, [...h, [H[0], 352]]); } });      /* (his musket grounded at his outer side, his hand on it at the chest) */
const files = (n = 3): Actor[] => [...FILE_L.slice(0, n).map((q, i) => soldier(i % 2 ? MICH2 : MICH, 21 + i, q, true, i)).reverse(), ...FILE_R.slice(0, n).map((q, i) => soldier(i % 2 ? OHIO2 : OHIO, 31 + i, q, false, i + 2)).reverse()];
const youngTilt = (u: number) => 2.2 * Math.sin(u * 5) * ease((u + 0.4) / 0.2) + 5 * ease((u + 1.35) / 0.25) * (1 - ease((u + 0.65) / 0.25));
const meadow = (id: string, u0: number, drift: Shot["drift"]): Shot => ({ id, drift, capForce: 1660, blur: 2, under: start(id),
  actors: [
    person(YOUNG, YH, 11, 0, still(YX[0] + 0.04, YX[1]), (t) => { const u = t + u0, sag = ease((u + 1.35) / 0.25) * (1 - ease((u + 0.65) / 0.25)), jab = pulse(u, 0.35, 0.22) + pulse(u, 0.8, 0.22) + pulse(u, 1.4, 0.22); return stand({ facing: 1, look: u < -0.55 ? 0.2 : 1, expr: u < -0.55 ? "pained" : "shout", headTilt: youngTilt(u), reachR: [466 + 12 * jab, 506 + 16 * sag] }); },      /* (his arm is out at chest height from each shot's first frame; in the last shot it only sags while he sighs) */
      { fx: (p, t) => hat((tt) => youngTilt(tt + u0), YOUNGHAT)(p, t), hold: (p, h, t) => { p.dot(h[1][0], h[1][1], 14); ends("hands", t, h); } }),
    person(OLDER, OH, 12, 0, still(OX[0] - 0.04, OX[1]), (t) => { const u = t + u0, sh = u > 0.5 && u < 1.6; return stand({ facing: sh ? (Math.sin((u - 0.5) * 13) > 0 ? -1 : 0) : -1, look: -0.9, expr: u < -0.45 ? "grin" : "stern", headTilt: sh ? 4 * Math.sin((u - 0.5) * 13) : -3 }); },
      { fx: hat(noTilt, LOW), hold: (_p, h, t) => ends("hands", t, h) })] });
const s1 = meadow("s1", 0, [1.0, 1.03, 0, 0]), s19 = meadow("s19", -(END - T0.s19), [1.03, 1.0, 0, 0]);

// ==== the meadow, wide: s1b (2.1-3.7) both files, both flags, and between them a signpost: TOLEDO; s6 (10.4-12.0) "Both sides raised
//      militias": a man at each pole hauls his side's flag up; s18 (37.2-38.7) a second board drops onto the post under the first: OHIO ====
const wide = (id: string, o: { up?: (t: number) => number; ohio?: (t: number) => number; haul?: boolean }): Shot => ({ id, drift: [1.0, 1.04, 0, 0], capForce: 1640, blur: 1.5,
  under: start(id, (g, t) => { flags(g, id, t, o.up ? o.up(t) : 1); const f = P(id, SIGN), s = pxm(id, SIGN), k = o.ohio ? o.ohio(t) : 0; K.signpost(g, f, s * 1.6, k); if (id === "s1b") K.glow(g, [f[0], f[1] - 3.1 * s], 3.4 * s, 2 * s, 0.5 * pulse(t, 0.9, 0.6), "255,236,170"); }),
  actors: [...(o.haul ? [soldier(MICH, 23, [FL - 2.8, 6.0], true, 0), soldier(OHIO, 33, [FL + 2.8, 6.0], false, 2)] : []), ...files(o.haul ? 2 : 3),
    person(YOUNG, YH, 11, 0, still(...YX), (t) => stand({ facing: t > 0.8 && t < 1.4 ? 0 : 1, look: t > 0.8 && t < 1.4 ? 0.3 : 1, expr: id === "s18" && t > 0.7 ? "pained" : "stern", headTilt: 3 * Math.sin(t * 3) }), { fx: hat((t) => 3 * Math.sin(t * 3), YOUNGHAT), hold: (_p, h, t) => ends("hands", t, h) }),
    person(OLDER, OH, 12, 0, still(...OX), (t) => stand({ facing: t > 0.9 && t < 1.5 ? 0 : -1, look: t > 0.9 && t < 1.5 ? -0.3 : -1, expr: id === "s18" && t > 0.7 ? "grin" : "stern", headTilt: -3 * Math.sin(t * 2.6) }), { fx: hat(noTilt, LOW), hold: (_p, h, t) => ends("hands", t, h) })] });
const s1b = wide("s1b", { up: () => -1 }), s6 = wide("s6", { up: (t) => ease((t - 0.15) / 1.0), haul: true }), s18 = wide("s18", { ohio: (t) => clamp((t - 0.25) / 0.9) });

// ==== s2 (3.7-5.6) and s15 (31.7-33.0): the map table from above: two inked borders a little apart; a hand sets the town's token down
//      between them: TOLEDO; a card reads 1835. Later the token is slid south across the lower line into OHIO, and a gold star lands on MICHIGAN ====
const toM = (id: string) => (u: number, v: number): P2 => P(id, [MP + u, v, 0.806]);
const sM = (id: string) => pxx(id, [MP, -0.1, 0.806]);
const yearCard = (g: G, to: (u: number, v: number) => P2, s: number, txt: string) => { const c = to(-0.36, 0.83), a = Math.atan2(to(-0.26, 0.83)[1] - c[1], to(-0.26, 0.83)[0] - c[0]); K.card(g, c, txt, 0.066 * s, a - 0.04); };
const s2: Shot = { id: "s2", actors: [], drift: [1.0, 1.06, 0, 0], capForce: 330, blur: 1.2, shake: (t) => [0, 5 * pulse(t, 0.62, 0.1)],
  over: start("s2", (g, t) => { const to = toM("s2"), s = sM("s2"); K.stripMap(g, to, s); yearCard(g, to, s, "1835"); const dn = ease((t - 0.3) / 0.32), lift = 0.3 * s * (1 - dn); K.townToken(g, to, K.TOLEDO_AT, s, lift);
    const c = to(...K.TOLEDO_AT), away = ease((t - 0.75) / 0.55); if (away < 1) K.armHand(g, [c[0] + 320 + 260 * away, 2100 + 300 * away], [c[0] + 0.05 * s + 260 * away, c[1] - lift + 0.03 * s + 1500 * away], "#26304e", SKIN, "#f2eee2", 60); }) };
const s15: Shot = { id: "s15", actors: [], drift: [1.04, 1.0, 0, 0], capForce: 330, blur: 1.2, shake: (t) => [0, 5 * pulse(t, 1.02, 0.1)],
  over: start("s15", (g, t) => { const to = toM("s15"), s = sM("s15"); K.stripMap(g, to, s); yearCard(g, to, s, "1837"); const k = ease((t - 0.1) / 0.5), at: [number, number] = [K.TOLEDO_AT[0] - 0.05 * k, K.TOLEDO_AT[1] - 0.31 * k]; K.townToken(g, to, at, s, 0);
    const c = to(at[0], at[1]), away = ease((t - 0.6) / 0.55); if (away < 1) K.armHand(g, [c[0] + 340 + 260 * away, 2100 + 300 * away], [c[0] + 0.06 * s + 260 * away, c[1] + 0.03 * s + 1500 * away], "#2a2a30", SKIN, "#f2eee2", 60);
    const dn = clamp((t - 0.6) / 0.4) ** 2; if (t > 0.6) { K.starToken(g, to, [-0.2, 0.44], s, (to(-0.2, 0.44)[1] + 160) * (1 - dn)); K.glow(g, to(-0.2, 0.44), 0.3 * s, 0.3 * s, 0.9 * pulse(t, 1.04, 0.4), "255,236,170"); } }) };

// ==== s3 (5.6-7.1): the office: the Michigan official and the Ohio official stand behind the table, each holding up his own survey at his
//      chest: one inked line on each, not the same line; they shake them and glare at each other ====
const OA: [number, number] = [OF - 0.44, 1.7], OB: [number, number] = [OF + 0.44, 1.7];
const officeTable = (g: G, id: string) => table(g, id, OF - 1.2, OF + 1.2, 0.5, 1.2, 0.78, "#6a4a32", "#4a3222");
const survey = (g: G, c: P2, ang: number, col: string, hi: boolean) => { g.save(); g.translate(c[0], c[1]); g.rotate(ang); K.poly(g, [[-62, -80], [62, -80], [62, 80], [-62, 80]], "#efe6cf", 5); K.poly(g, [[62, -38], [26, -28], [20, 0], [36, 24], [62, 32]], "rgba(122,170,196,0.8)", 3, "#4a6a82"); g.setLineDash([14, 9]); K.line(g, [[-62, hi ? -22 : 24], [30, hi ? -34 : 12]], 8, col, "butt"); g.setLineDash([]); g.restore(); };
const s3: Shot = { id: "s3", drift: [1.0, 1.03, 0, 0], capForce: 1640, blur: 2, under: start("s3"), over: (g) => { officeTable(g, "s3"); },
  actors: [person(OFF_M, OFH, 13, 0, still(...OA), (t) => stand({ facing: t < 0.7 ? 0 : 1, look: t < 0.7 ? 0.2 : 1, expr: t < 0.7 ? "stern" : "shout", headTilt: 3 * Math.sin(t * 9), reachR: [450, 606 + 8 * Math.sin(t * 12)] }),
      { hold: (p, hands, t) => { const H = hands[1], c: P2 = [H[0] + 16, H[1] - 40]; survey(p.g, c, -0.06 + 0.05 * Math.sin(t * 12), "#3a2a6a", true); p.dot(H[0], H[1], 15); ends("survey", t, [...hands, [c[0] - 62, c[1] - 80], [c[0] + 62, c[1] - 80]]); } }),
    person(OFF_O, OFH, 14, 0, still(...OB), (t) => stand({ facing: t < 0.8 ? 0 : -1, look: t < 0.8 ? -0.2 : -1, expr: t < 0.8 ? "stern" : "shout", headTilt: -3 * Math.sin(t * 8), reachL: [150, 606 + 8 * Math.sin(t * 11 + 1)] }),
      { hold: (p, hands, t) => { const H = hands[0], c: P2 = [H[0] - 16, H[1] - 40]; survey(p.g, c, 0.06 + 0.05 * Math.sin(t * 11 + 1), "#7a2a1e", false); p.dot(H[0], H[1], 15); ends("survey", t, [...hands, [c[0] - 62, c[1] - 80], [c[0] + 62, c[1] - 80]]); } })] };

// ==== s4 (7.1-9.3): the boy governor, close: chin up, a proclamation held in front of his chest; a card reads THE BOY GOVERNOR ====
const GX: [number, number] = [OF, 1.7];
const s4: Shot = { id: "s4", drift: [1.04, 1.1, 0, 0], capForce: 1640, blur: 2.5, under: start("s4"), over: (g, t) => cardTop(g, "THE BOY GOVERNOR", ease((t - 0.3) / 0.3)),
  actors: [person(MASON, MAH, 15, 0, still(...GX), (t) => stand({ facing: 0, look: t < 0.5 ? 0.6 : 0, expr: t < 1.3 ? "smile" : "grin", headTilt: -5 * ease(t / 0.3) + 3 * pulse(t, 1.3, 0.4), reachR: [462, 606 - 8 * pulse(t, 0.4, 0.5)] }),
    { fx: highCollar, hold: (p, hands, t) => { const H = hands[1], c: P2 = [H[0] - 84, H[1] + 6]; K.sheet(p.g, c, 176, -0.04 + 0.02 * Math.sin(t * 3)); p.dot(H[0], H[1], 15); ends("sheet", t, [...hands, [c[0] - 88, c[1] - 114], [c[0], c[1] - 114], [c[0] + 88, c[1] - 114]]); } })] };

// ==== s5 (9.3-10.4): the young militiaman, close: he shakes his fist at his chest: "...Toledo's ours!" ====
const lineEnv = (id: string, T: number) => { const v = VOICE.find((q) => q.id === id)!, a = v.at + v.words[0].a, b = v.at + v.words[v.words.length - 1].b; return ease((T - a) / 0.16) * (1 - ease((T - b + 0.06) / 0.16)); };      // (0..1: a spoken line's span, eased in and out)
const youngTalk = (t: number) => 2.2 * Math.sin(t * 13) * lineEnv("w4", t + T0.s5) + 1.6 * Math.sin(t * 4);
const s5: Shot = { id: "s5", drift: [1.0, 1.02, 0, 0], capForce: 1640, blur: 2.5, under: start("s5"),
  actors: [person(YOUNG, YH, 11, 0, still(...YX), (t) => stand({ facing: 0, look: 0.4, expr: "shout", headTilt: youngTalk(t), reachR: [428, 548 + 16 * Math.sin(t * 13)] }),
    { talk: (t) => talkOf(["w4"], t + T0.s5), fx: (p, t) => hat(youngTalk, YOUNGHAT)(p, t), hold: (p, h, t) => { p.dot(h[1][0], h[1][1], 16); ends("fist", t, h); } })] };

// ==== s7 (12.0-13.6): the clearing: two Ohio surveyors by their rod, one with the chain's end in his fist; smoke puffs from the far trees;
//      leaves come down over them; their heads jerk back. No one is hit ====
const SA: [number, number] = [CL - 0.4, 1.6], SB: [number, number] = [CL + 0.44, 1.8];
const jerk = (t: number, at: number) => ease((t - at) / 0.1) * (1 - 0.5 * ease((t - at - 0.3) / 0.4));
const s7: Shot = { id: "s7", drift: [1.0, 1.02, 0, 0], capForce: 1640, blur: 2, shake: (t) => [0, 4 * (pulse(t, 0.3, 0.1) + pulse(t, 0.48, 0.1) + pulse(t, 0.66, 0.1))],
  under: start("s7", (g, t) => { for (const [x, at, k] of [[2.2, 0.26, 1], [8.8, 0.44, 2], [1.8, 0.62, 3]] as [number, number, number][]) { const q: V3 = [CL + x, 25, 1.2]; K.puff(g, P("s7", q), 2.6 * pxm("s7", q), (t - at) / 0.9, "232,230,224"); K.glow(g, P("s7", q), 1.5 * pxm("s7", q), pxm("s7", q), 2 * (1 - clamp((t - at) / 0.12)) * (t > at ? 1 : 0), "255,220,140"); }
    const c = P("s7", [CL, 1.7, 2.6]), s = pxm("s7", [CL, 1.7, 2.6]); K.leaves(g, c, 1.2 * s, (t - 0.4) / 1.1); }),      /* (the leaves come down behind the men: none crosses a face) */
  actors: [person(OLDER, OH, 12, 0, still(SA[0] + 0.05, SA[1]), (t) => stand({ facing: t < 0.3 ? 1 : 0, look: t < 0.3 ? 0.8 : 0, expr: t < 0.3 ? "neutral" : "startled", headTilt: -5 * jerk(t, 0.3), reachL: lerp2(HANG_L, [186, 604], ease((t - 0.32) / 0.2)), reachR: lerp2(HANG_R, [414, 604], ease((t - 0.32) / 0.2)) }),
      { lift: (t) => 0.05 * pulse(t, 0.3, 0.22), floor: () => 0, fx: (p, t) => hat((tt) => -5 * jerk(tt, 0.3), LOW, 0)(p, t), hold: (p, h, t) => { p.dot(h[0][0], h[0][1], 14); p.dot(h[1][0], h[1][1], 14); ends("hands", t, h); } }),
    person(SURV2, S2H, 16, 0, still(...SB), (t) => stand({ facing: t < 0.36 ? -1 : 0, look: t < 0.36 ? -0.8 : 0, expr: t < 0.36 ? "neutral" : "startled", headTilt: 5 * jerk(t, 0.36), reachR: [440, 586 - 20 * pulse(t, 0.36, 0.3)] }),
      { lift: (t) => 0.05 * pulse(t, 0.36, 0.22), floor: () => 0, hold: (p, h, t) => { const H = h[1]; K.chain(p.g, [H[0], H[1] + 6], [H[0] + 70, 970], 30, 20); p.dot(H[0], H[1], 15); ends("chain", t, h); } })] };

// ==== s7b (13.6-16.0): Michigan men stand round the two surveyors, muskets grounded; a slate on a tree reads 9 ARRESTED; the surveyors look
//      at each other; the older one opens his palms ====
const RING: [number, number][] = [[CL - 1.3, 2.4], [CL + 1.3, 2.4]];
const s7b: Shot = { id: "s7b", drift: [1.2, 1.24, 0, 0], capForce: 1640, blur: 1.5,
  under: start("s7b", (g, t) => { const c: P2 = [330, 590], w = 330; for (const sd of [-1, 1]) K.line(g, [[c[0] + sd * w * 0.36, -60], [c[0] + sd * w * 0.3, c[1] - w * 0.3]], 6, "#8a7a52"); g.save(); g.translate(c[0], c[1]); g.rotate(-0.03 + 0.012 * Math.sin(t * 2)); K.rrect(g, -w / 2, -w * 0.32, w, w * 0.64, 8, "#8a6a48", 7); K.rrect(g, -w * 0.45, -w * 0.27, w * 0.9, w * 0.54, 4, "#2e3a3a", 0); K.typed(g, "9", [0, -w * 0.1], w * 0.2, "#f0ece0", 0, "Georgia, serif", 900); K.typed(g, "ARRESTED", [0, w * 0.14], w * 0.1, "#f0ece0", 0, "Georgia, serif", 900); g.restore(); }),      /* (a slate drawn large so that it reads on a phone, hung by two cords from a branch above the frame) */
  actors: [soldier(MICH2, 26, RING[0], true, 0, () => 0.9), soldier(MICH, 27, RING[1], false, 3, () => -0.9),
    person(OLDER, OH, 12, 0, still(...SA), (t) => { const sh = ease((t - 1.1) / 0.25); return stand({ facing: t < 0.5 ? 0 : t < 1.0 ? 1 : 0, look: t < 0.5 ? -0.6 : t < 1.0 ? 0.9 : 0, expr: t < 1.0 ? "nervous" : "doubt", headTilt: 4 * Math.sin(t * 3), reachL: lerp2(HANG_L, [172, 604], sh), reachR: lerp2(HANG_R, [428, 604], sh) }); }, { fx: hat((t) => 4 * Math.sin(t * 3), LOW), hold: (p, h, t) => { p.dot(h[0][0], h[0][1], 14); p.dot(h[1][0], h[1][1], 14); ends("hands", t, h); } }),
    person(SURV2, S2H, 16, 0, still(...SB), (t) => stand({ facing: t < 0.6 ? 0 : t < 1.2 ? -1 : 0, look: t < 0.6 ? 0.6 : t < 1.2 ? -0.9 : 0, expr: "nervous", headTilt: -3 * Math.sin(t * 2.4) }), { hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s8 (16.0-17.5): the older surveyor, close, his hat askew: "...We were only measuring!" his palms open at his waist ====
const olderTalk = (t: number) => 3 * Math.sin(t * 12) * lineEnv("d7", t + T0.s8) + 1.5 * Math.sin(t * 3);
const s8: Shot = { id: "s8", drift: [1.0, 1.06, 0, 0], capForce: 1640, blur: 2.5, under: start("s8"),
  actors: [person(OLDER, OH, 12, 0, still(SA[0] - 0.05, SA[1]), (t) => stand({ facing: 0, look: t < 0.3 ? 0.7 : 0, expr: "shout", headTilt: olderTalk(t), reachL: [172, 604 - 8 * pulse(t, 0.5, 0.3)], reachR: [428, 604 - 8 * pulse(t, 0.5, 0.3)] }),
    { talk: (t) => talkOf(["d7"], t + T0.s8), fx: (p, t) => hat(olderTalk, LOW, 8)(p, t), hold: (p, h, t) => { p.dot(h[0][0], h[0][1], 14); p.dot(h[1][0], h[1][1], 14); ends("hands", t, h); } })] };

// ==== s9 (17.5-20.3): a Toledo street by day: the Michigan deputy, a star on his coat and no weapon, holds a warrant up at his chest before a
//      house door; the young man on its sill shakes his head ====
const DX: [number, number] = [ST - 0.9, 1.6], TX: [number, number] = [ST + 0.05, 2.75], SILL = 0.3;
const deputyStar = (p: Pen) => K.star(p.g, [262, 566], 24);
const s9: Shot = { id: "s9", drift: [1.07, 1.11, 0, 0], capForce: 1640, blur: 2, under: start("s9"),
  actors: [person(TWO, TWH, 17, SILL, still(...TX), (t) => { const sh = t > 1.1 && t < 2.3; return stand({ facing: sh ? (Math.sin((t - 1.1) * 12) > 0 ? -1 : 0) : -1, look: -0.9, expr: "stern", headTilt: sh ? 4 * Math.sin((t - 1.1) * 12) : -3 }); }, { hold: (_p, h, t) => ends("hands", t, h) }),
    person(DEPUTY, DEH, 18, 0, still(...DX), (t) => { const up = ease((t - 0.3) / 0.3); return stand({ facing: 1, look: 0.9, expr: t < 1.0 ? "neutral" : "stern", headTilt: 3 * Math.sin(t * 2.5), reachR: lerp2(HANG_R, [452, 590 - 6 * pulse(t, 0.9, 0.4)], up) }); },
      { fx: deputyStar, hold: (p, hands, t) => { const H = hands[1], up = ease((t - 0.3) / 0.3), c: P2 = [H[0] + 10, H[1] - 62]; g2(p, c, up, t); p.dot(H[0], H[1], 15); ends("warrant", t, [...hands, [c[0] - 44, c[1] - 57], [c[0] + 44, c[1] - 57]]); } })] };
function g2(p: Pen, c: P2, up: number, t: number) { p.g.save(); p.g.globalAlpha = 1; K.sheet(p.g, [c[0], c[1] + 70 * (1 - up)], 88, 0.06 + 0.03 * Math.sin(t * 4)); p.g.restore(); }

// ==== s10 (20.3-22.0): the young man in the doorway, close: chin up, a scowl. A card: TWO STICKNEY ====
const s10: Shot = { id: "s10", drift: [1.07, 1.12, 0, 0], capForce: 1640, blur: 2.5, under: start("s10"), over: (g, t) => cardTop(g, "TWO STICKNEY", ease((t - 0.2) / 0.25)),
  actors: [person(TWO, TWH, 17, SILL, still(...TX), (t) => stand({ facing: t < 0.5 ? -1 : 0, look: t < 0.5 ? -0.9 : 0, expr: t < 1.1 ? "stern" : "doubt", headTilt: -6 * ease((t - 0.5) / 0.3) }), { hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s10b (22.0-23.5): a window of the same house: an older man who looks just like him looks out, then at us. A card: HIS BROTHER: ONE ====
const WX: [number, number] = [ST + 2.1, 3.5];
const winClip = (id: string) => (): P2[] => { const a = P(id, [ST + 1.6, 3.0, 2.2]), b = P(id, [ST + 2.6, 3.0, 2.2]), c = P(id, [ST + 2.6, 3.0, 1.2]), d = P(id, [ST + 1.6, 3.0, 1.2]); return [a, b, c, d]; };
const s10b: Shot = { id: "s10b", drift: [1.06, 1.1, 0, 0, 0, 44], capForce: 1640, blur: 2,
  under: start("s10b"), over: (g, t) => cardTop(g, "HIS BROTHER: ONE", ease((t - 0.2) / 0.25), 250),
  actors: [person(ONE, ONH, 19, SILL, still(...WX), (t) => stand({ facing: t < 0.6 ? -1 : 0, look: t < 0.6 ? -0.9 : 0, expr: t < 0.7 ? "neutral" : "doubt", headTilt: 5 * ease((t - 0.7) / 0.25) }), { sharp: true, floor: () => 9, clip: winClip("s10b"), hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s11 (23.5-25.1): "Two stabbed the deputy.": the house's step, close: the door bangs (it is not seen); the deputy's tall hat drops onto
//      the step and rocks. No blow, no blade, no blood ====
const s11: Shot = { id: "s11", actors: [], drift: [1.04, 1.08, 0, 0], capForce: 1640, blur: 1.5, shake: (t) => [0, 9 * pulse(t, 0.08, 0.14) + 4 * pulse(t, 0.4, 0.1)],
  over: start("s11", (g, t) => { const c = P("s11", [ST - 0.1, 2.75, SILL]), s = pxm("s11", [ST - 0.1, 2.75, SILL]), fall = clamp((t - 0.08) / 0.32), y = c[1] - 1.5 * s * (1 - fall * fall) - 0.12 * s * Math.abs(Math.sin(clamp((t - 0.4) / 0.5) * Math.PI * 2)) * (1 - clamp((t - 0.4) / 0.5));
    if (t > 0.08) K.hatDown(g, [c[0] + 0.2 * s * (1 - fall), y], 0.42 * s, 1.2 * (1 - fall) + 0.14 * Math.sin((t - 0.4) * 9) * Math.exp(-2.2 * Math.max(0, t - 0.4))); K.puff(g, [c[0], c[1]], 0.4 * s, (t - 0.4) / 0.7); }) };

// ==== s12 (25.1-28.2): the deputy, close, bare-headed and pale: he stands; he nods once. A card: THE WAR'S ONLY CASUALTY ====
const s12: Shot = { id: "s12", drift: [1.0, 1.06, 0, 0], capForce: 1640, blur: 2.5, under: start("s12"),
  actors: [person(DEPUTY_PALE, DEH, 18, 0, still(...DX), (t) => stand({ facing: 0, look: 0, expr: t < 1.0 ? "pained" : "neutral", headTilt: 8 * pulse(t, 1.1, 0.5), blink: t > 0.4 && t < 0.6 ? 1 : undefined }),
    { lift: (t) => 0.012 * Math.sin(t * 2.4), floor: () => 0, fx: deputyStar, hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s13 (28.2-30.5): Washington: President Jackson behind his desk: he frowns at a letter on it and brings a stamp down: REMOVED ====
const PX: [number, number] = [PR, 1.8], LET: V3 = [PR + 0.28, 1.0, 0.78], HIT13 = 1.15;
const presDesk = (g: G, id: string) => table(g, id, PR - 1.0, PR + 1.0, 0.6, 1.3, 0.78, "#5a3a2a", "#3e2a1e");
const s13: Shot = { id: "s13", drift: [1.0, 1.05, 0, 0], capForce: 1640, blur: 2, shake: (t) => [0, 7 * pulse(t, HIT13, 0.12)], under: start("s13"),
  over: (g, t) => { presDesk(g, "s13"); const c = P("s13", LET), s = pxm("s13", LET); g.save(); g.translate(c[0], c[1]); g.transform(1, 0, -0.25, 0.3, 0, 0); K.sheet(g, [0, 0], 0.26 * s, 0, t > HIT13 ? "REMOVED" : null); g.restore(); replay(g); },
  actors: [person(JACKSON, JAH, 20, 0, still(...PX), (t) => { const c = P("s13", LET), s = pxm("s13", LET), d = toDes("s13", PX[0], PX[1], 0, JAH, [c[0], c[1] - 0.055 * s]), dn = ease((t - HIT13 + 0.3) / 0.3), back = ease((t - HIT13 - 0.1) / 0.3);
        return stand({ facing: 0, look: 0.4, expr: "stern", headTilt: 6 * ease(t / 0.4) * (1 - 0.6 * back), reachR: lerp2(lerp2([430, 600], d, dn), [430, 600], back) }); },
    { fx: sweptHair, hold: (_p, hands, t, toD) => { const m = fromD(toD), H: P2 = [hands[1][0], hands[1][1]], arms = armsOver(JACKSON, [false, true]); ends("stamp", t, [...hands, [H[0], H[1] - 30]]); REP.push({ m, draw: (pp) => { K.rrect(pp.g, H[0] - 26, H[1] + 32, 52, 30, 5, "#7a2222", 5); K.rrect(pp.g, H[0] - 12, H[1] - 30, 24, 66, 6, "#8a6238", 5); arms(pp); } }); } })] };      /* (the stamp in his fist: at his chest, down on the letter, back) */

// ==== s14 (30.5-31.7): the boy governor reads the letter in front of his chest; his face falls; he lowers it ====
const s14: Shot = { id: "s14", drift: [1.06, 1.02, 0, 0], capForce: 236, blur: 2.5, under: start("s14"),
  actors: [person(MASON, MAH, 15, 0, still(...GX), (t) => { const dn = ease((t - 0.7) / 0.3); return stand({ facing: 0, look: t < 0.6 ? 0.5 : 0, expr: t < 0.3 ? "neutral" : t < 0.7 ? "shock" : "pained", headTilt: 7 * dn, reachR: lerp2([462, 606], [440, 660], dn) }); },
    { fx: highCollar, hold: (p, hands, t) => { const H = hands[1], dn = ease((t - 0.7) / 0.3), c: P2 = [H[0] - 84 + 40 * dn, H[1] + 6 + 30 * dn]; K.sheet(p.g, c, 176 - 50 * dn, -0.04 + 0.5 * dn, "REMOVED"); p.dot(H[0], H[1], 15); ends("letter", t, [...hands, [c[0] - 88, c[1] - 114 + 60 * dn], [c[0] + 88, c[1] - 114 + 60 * dn]]); } })] };

// ==== s16 (33.0-35.3): the Upper Peninsula in snow: a lone Michigan man in a drift: his breath puffs; he looks one way and the other, and
//      opens his palms ====
const UX: [number, number] = [SN, 1.8];
const s16: Shot = { id: "s16", drift: [1.0, 1.05, 0, 0], capForce: 1640, blur: 2, under: start("s16", (g, t) => K.snow(g, t, -20, -20, 1100, 1940, 70)),
  over: (g, t) => { const f = P("s16", [SN, 1.8, 0]), s = pxm("s16", [SN, 1.8, 0]); g.beginPath(); g.moveTo(-60, f[1] - 0.3 * s); g.quadraticCurveTo(f[0] - 0.5 * s, f[1] - 0.62 * s, f[0], f[1] - 0.46 * s); g.quadraticCurveTo(f[0] + 0.6 * s, f[1] - 0.3 * s, 1140, f[1] - 0.5 * s); g.lineTo(1140, 2000); g.lineTo(-60, 2000); g.closePath(); g.fillStyle = "#eef2f8"; g.fill(); g.lineWidth = 5; g.strokeStyle = "rgba(150,165,190,0.7)"; g.stroke(); void t; },      // (the drift he stands in; snow falling)
  actors: [person(UPMAN, UPH, 28, 0, still(...UX), (t) => { const sh = ease((t - 1.5) / 0.25); return stand({ facing: t < 0.6 ? -1 : t < 1.2 ? 1 : 0, look: t < 0.6 ? -0.9 : t < 1.2 ? 0.9 : 0, expr: t < 1.4 ? "neutral" : "doubt", headTilt: 5 * sh, reachL: lerp2(HANG_L, [172, 604], sh), reachR: lerp2(HANG_R, [428, 604], sh) }); },
    { fx: (p, t) => { furCollar(p); hat((tt) => 5 * ease((tt - 1.5) / 0.25), WIDE)(p, t); const hd = headNow(); K.breath(p.g, [hd.x, hd.y + 0.45 * hd.b], t < 0.6 ? (t - 0.06) / 0.5 : t < 1.2 ? (t - 0.66) / 0.5 : ((t - 1.3) / 0.7) % 1, t < 0.6 ? -1 : 1, hd.a + 18); }, hold: (p, h, t) => { p.dot(h[0][0], h[0][1], 14); p.dot(h[1][0], h[1][1], 14); ends("hands", t, h); } })] };

// ==== s17 (35.3-37.2): summer: the rock face beside him cracks open on a seam that glints; his eyes go wide; he grins and pats the rock ====
const RX: [number, number] = [RK + 0.78, 1.9], CRK = (t: number) => clamp((t - 0.15) / 0.75);
const s17: Shot = { id: "s17", drift: [1.0, 1.03, 0, 0], capForce: 1640, blur: 2, shake: (t) => [0, 6 * pulse(t, 0.2, 0.3)],
  under: start("s17", (g, t) => { const a = P("s17", [RK - 0.7, 3.0, 2.45]), b = P("s17", [RK - 1.0, 3.0, 0.55]); K.seam(g, a, b, CRK(t), t); K.chips(g, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 220, (t - 0.2) / 0.7); }),
  actors: [person(UPMAN, UPH, 28, 0, still(...RX), (t) => { const pat = ease((t - 1.1) / 0.25); return stand({ facing: -1, look: -0.9, expr: t < 0.25 ? "neutral" : t < 1.0 ? "startled" : "grin", headTilt: -4 * ease((t - 0.25) / 0.2), reachL: lerp2(HANG_L, [150 - 10 * pulse(t, 1.45, 0.2), 600], pat) }); },
    { lift: (t) => 0.05 * pulse(t, 0.22, 0.26), floor: () => 0, fx: (p, t) => { hat((tt) => -4 * ease((tt - 0.25) / 0.2), WIDE)(p, t); }, hold: (p, h, t) => { p.dot(h[0][0], h[0][1], 14); ends("hands", t, h); } })] };

/** a caption ends at the cut: a word begun before a cut does not run on into the next shot (it would jump to that shot's caption place) */
const CUTS = SPECS.filter((q) => q.t0 < 90 && q.t0 > 0).map((q) => q.t0);
const WORDS_CUT = WORDS.map((w) => { const c = CUTS.find((q) => q > w.a + 0.001 && q < w.b); return c === undefined ? w : c - w.a >= 0.14 ? { ...w, b: c } : { ...w, a: c }; });
const SHOTS: Shot[] = [s1, s1b, s2, s3, s4, s5, s6, s7, s7b, s8, s9, s10, s10b, s11, s12, s13, s14, s15, s16, s17, s18, s19];
export const TOLEDO_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const FILM = SPECS.filter((q) => q.t0 < 90);
void [mix, OH, S2H, TWH, ONH, sM];

export const ToledoFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = FILM.find((q) => T >= q.t0 && T < q.t1) ?? FILM[FILM.length - 1];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS_CUT} T={T} />
    {muted ? null : <Audio src={staticFile("craft/toledo-war.wav")} />}
  </>; };
