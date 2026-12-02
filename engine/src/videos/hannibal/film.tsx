// Hannibal (batch 2, Short 6): the film. Blender plates of our own Alps (public/hannibal; blender/deck/hannibal_set.py: the summit crest,
// the cliff ledge, the gorge, the icy path, the valley and plain, the map table), our own war elephant (elephant.ts) and the Emu toon cast
// over them; the map, mule, stones, banner, boulder, jar, scroll, standards and snow drawn here (props.ts). Shot list
// granskning/hannibal/bildlista-v1.md: something happens every 1-2 s, every action from an approved film (the decision
// 06-hannibal-beslut.md). The march (shots 4, 5, 15) has no walking rig: the walkers' legs are hidden behind an edge (the rock band, the
// ledge's lip, the drift), each clipped at that edge's own line in the picture, the bodies bobbing (sheet ark-v3: the blind sweep caught its
// planted foot). Arm paths start where the hand is held; bendside.py checks.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, LAST_HEAD, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, END, talkOf, HANNIBAL, ELDER, TRIBESMAN, YOUNG, SAPPER_A, SAPPER_B, SOLDIER, TRIBE, HH, EH, TH, YH, SAH, SBH, SOH } from "./cast";
import { sword, crowbar, crest, cloak, cloakFront, fur, braids, shield, spear, bowl, jar, jarMouth, mule, mapPaper, routeAt, token, yearStone, stone, dust, snowfall, steam, blast, boulder, scroll, helmetDown, sun, standard, banner, staff9, sled } from "./props";
import { elephant, trunkTip, type EleOpts } from "./elephant";
import { fire, smoke } from "../nightWitches/props";
import PLACES from "./places.json";

const L0 = 2.3;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o } as FrontOpts);
const still = (x: number, y: number) => () => [x, y] as [number, number];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
type Place = { places: Record<string, number[]>; edges: Record<string, number[][]> };
const PL = PLACES as unknown as Place;
const [SX, SY] = PL.places.summit;
const SZC = PL.places.summit_mound[2];      // (the summit mound's centre height: its top at SZC + 12)
/** the summit snow's height over (x, y) (the mound: half-axes 60, 40, 12 about its centre) */
const gS = (x: number, y: number) => SZC + 12 * Math.sqrt(Math.max(0, 1 - ((x - SX) / 60) ** 2 - ((y - SY) / 40) ** 2));
const CX = 34200, CY = 0, CZ = 300, GX = 34200, GY = -900, IX = 34200, IY = -2200, IZ = 500, VX = 30000, VY = -2600, VZ = 60, TX = 36000;
/** the icy slope's surface below the path (28 degrees, falling to the south from the path's edge at y = IY - 2.5) */
const iceZ = (y: number) => IZ + 0.06 - Math.max(0, IY - 2.5 - y) * Math.tan((28 * Math.PI) / 180);

/** a hiding edge's top polyline (world) as a clip region in a shot's picture: everything above the line, its ends carried out sideways */
const above = (id: string, pts: V3[]): P2[] => { const q = pts.map((v) => P(id, v)).sort((a, b) => a[0] - b[0]); const L = q[0], R = q[q.length - 1];
  return [[L[0] - 3000, L[1]], ...q, [R[0] + 3000, R[1]], [R[0] + 3000, -6000], [L[0] - 3000, -6000]]; };
const clipTo = (g: CanvasRenderingContext2D, reg: P2[]) => { g.beginPath(); reg.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); };
const EDGE = (k: string): V3[] => PL.edges[k].map((v) => [v[0], v[1], v[2]] as V3);

/** a figure standing on ground height z (world metres) */
const person = (o: Outfit, h: number, seed: number, z: number | ((t: number) => number), at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => {
  const zf = typeof z === "number" ? () => z : z; return { o, h, seed, sharp: true, at, f, lift: zf, floor: zf, ...x }; };
/** our elephant on a shot's picture: its feet's midpoint at world point q, facing +1 right / -1 left, its shoulder 2.6 m high */
const EPM = 250 / 2.6;
const ele = (g: CanvasRenderingContext2D, id: string, q: V3, face: number, o: EleOpts, sc = 1) => { const c = P(id, q), k = (pxm(id, q) / EPM) * sc; { g.save(); g.translate(c[0], c[1]); g.scale(1, 0.22); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 230 * k); gr.addColorStop(0, "rgba(20,20,30,0.4)"); gr.addColorStop(1, "rgba(20,20,30,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 230 * k, 0, 7); g.fill(); g.restore(); } g.save(); g.translate(c[0], c[1]); g.scale(face * k, k); elephant(g, o); g.restore(); return { c, k }; };
const eleTip = (id: string, q: V3, face: number, o: EleOpts): P2 => { const c = P(id, q), k = pxm(id, q) / EPM, t = trunkTip(o); return [c[0] + face * k * t[0], c[1] + k * t[1]]; };
/** the column's walkers: a bob with each step and a slight sway (the sheet's method) */
const bob = (t: number, ph: number, amp: number) => amp * Math.abs(Math.sin(t * Math.PI * 2.5 + ph));
const sway = (t: number, ph: number) => 2.6 * Math.sin(t * Math.PI * 2.5 + ph);
/** a soldier's own gear over his figure (design units): a spear upright in the near hand, a shield on his back (drawn before) */
const spearUp = (p: Pen, hands: P2[], f: number) => { const h = hands[f >= 0 ? 1 : 0]; spear(p, [h[0], h[1] + 160], [h[0] + f * 6, 110], 9); p.dot(h[0], h[1], 15); };

// ==== s1 (0-1.9) / s23 (43-46.04): low on the snowy crest: the elephant raises its trunk and trumpets against the sky, snow blowing across.
//      s23 ends on s1's first frame (the loop) ====
const E1: V3 = [SX - 0.87, SY + 2.03, gS(SX - 0.87, SY + 2.03)];
const s1pose = (u: number): EleOpts => ({ trunk: 0.92 - 0.25 * ease((u - 0.55) / 0.45), mouth: 1 - ease((u - 0.5) / 0.3), ear: 0.6 + 0.4 * Math.sin(u * 14), head: 8 - 4 * ease((u - 0.55) / 0.45) });
const s23pose = (t: number): EleOpts => { const r = ease((t - 1.2) / 1.6), hd = (1 - r) * 5 * Math.sin(t * 2.4); return { trunk: lerp(0.15, 0.92, r), mouth: ease((t - 2.4) / 0.5), ear: r * (0.6 + 0.4 * Math.sin(t * 14 - 46.04 * 14)), head: hd + 8 * r }; };
const crestShot = (id: "s1" | "s23", pose: (t: number) => EleOpts, T0: number, blastOn: (t: number) => number): Shot => ({ id, drift: [1.0, 1.0, 0, 0], capForce: 1720,
  under: (g, t) => { snowfall(g, t + T0, 40, 260, 1); const o = pose(t); ele(g, id, E1, 1, o); const b = blastOn(t); if (b > 0) { const tip = eleTip(id, E1, 1, o); blast(g, tip, -1.2, 150, b); } snowfall(g, t + T0 + 7, 14, 380, 1, true); },
  actors: [] });
const s1: Shot = crestShot("s1", (t) => s1pose(t / 1.9), 0, (t) => (t < 1.0 ? ((t * 2.2) % 1) : 0));
const s23: Shot = crestShot("s23", s23pose, 43 - 46.04, (t) => (t > 2.55 ? (((t - 2.55) * 2.2) % 1) : 0));

// ==== s2 (1.9-4.2): the map from above: tokens slide from Spain over the Alps toward Italy; a carved stone reads 218 BC ====
const mapF = (id: string) => (q: P2): P2 => P(id, [TX - 0.375 + q[0] * 0.0075, 0.6 - q[1] * 0.0075, 0.905]);
const s2: Shot = { id: "s2", drift: [1.0, 1.07, 0, 0], capForce: 1720,
  under: (g, t) => { const f = mapF("s2"), p = new Pen(g); mapPaper(g, f); const r = Math.abs(f([5, 0])[0] - f([0, 0])[0]);
    { g.save(); g.setLineDash([r * 0.5, r * 0.4]); g.strokeStyle = "rgba(120,30,20,0.7)"; g.lineWidth = r * 0.22; g.beginPath(); for (let i = 0; i <= 40; i++) { const u = (i / 40) * clamp((t - 0.1) / 2.0); const q = f(routeAt(u)); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } g.stroke(); g.restore(); }      // (the route drawn on behind them)
    const u = ease((t - 0.2) / 1.9); [0, 1, 2].forEach((i) => { const q = f(routeAt(Math.max(0, u - i * 0.06))); token(p, [q[0] + (i - 1) * r * 0.6, q[1] + (i % 2) * r * 0.4], r * 0.9, i === 1 ? "ele" : "men"); });
    yearStone(p, f([74, 140]), r * 7.5, "218 BC"); },
  actors: [] };

// ==== s3 (4.2-6.6): the valley: Hannibal (red cloak, crested helmet, curly beard) sweeps his arm out toward the mountains; his cloak flaps ====
const HAN3: [number, number] = [VX + 1.8, VY - 3.2];
const s3u = (t: number) => ease((t - 0.25) / 0.9);
const s3reach = (t: number): P2 => { const u = s3u(t); return [lerp(372, 268, u), lerp(690, 478, u)] as P2; };      // (his right hand up from his side to his chest; the sword in it swings up to point at the mountains)      // (his near arm swept out wide toward the mountains, the elbow keeping its side)
const hanHold = (fOf: (t: number) => number, extra?: (p: Pen, hands: P2[], t: number, toD: (q: P2) => P2) => void): Actor["hold"] => (p, hands, t, toD) => { const h = LAST_HEAD; cloakFront(p, h, fOf(t)); crest(p, h, fOf(t), t); extra?.(p, hands, t, toD); };
const s3: Shot = { id: "s3", drift: [1.0, 1.12, -40, 0],
  actors: [person(HANNIBAL, HH, 31, VZ, still(...HAN3), (t) => stand({ facing: 0, expr: t < 0.9 ? "stern" : "grin", look: -0.6, reachR: s3reach(t), headTilt: -3 * ease((t - 0.8) / 0.4) + 2 * Math.sin(t * 2.6) }),
    { behind: (p, t, h) => cloak(p, h, 0, t, "#a82a24", 0.75), hold: hanHold(() => 0, (p, hh, t) => sword(p, hh[1], lerp(Math.PI / 2 - 0.15, Math.PI + 0.3, s3u(t)), 330)) })] };

// ==== s4 (6.6-8.4): wide: the column goes along the valley behind a rock band: heads, spear tips and the elephants' backs bob along above it;
//      far off, the column winds up the slope ====
const BAND = (id: string): V3[] => { const o: V3[] = []; for (let x = VX - 20; x <= VX + 20; x += 0.4) o.push([x, VY + 39, VZ + 1.1 + 0.08 + 0.07 * Math.sin(x * 2.3) + 0.04 * Math.sin(x * 5.1)]); void id; return o; };
const bandDraw = (g: CanvasRenderingContext2D, id: string) => { const top = BAND(id).map((v) => P(id, v)), bot = BAND(id).map((v) => P(id, [v[0], v[1], VZ + 0.6] as V3)); const p = new Pen(g);
  p.poly([...top, ...bot.slice().reverse()], "#7a6c60", 6); g.save(); g.strokeStyle = "rgba(40,30,24,0.45)"; g.lineWidth = 3; for (let i = 0; i < top.length; i += 7) { g.beginPath(); g.moveTo(top[i][0], top[i][1] + 6); g.lineTo(top[i][0] + 8, bot[i][1]); g.stroke(); } g.restore(); };      // (the band's rocky top over the plate's box: the line that hides the legs)
const V4 = 1.15, ROW4 = Array.from({ length: 13 }, (_, i) => i);
const s4x = (i: number, t: number) => VX - 9.5 + i * 1.25 + (i % 2) * 0.3 + V4 * t;
const s4: Shot = { id: "s4", drift: [1.0, 1.05, 0, 0],
  under: (g, t) => { const p = new Pen(g); for (let i = 0; i < 60; i++) { const u = ((i / 60 + t * 0.012) % 1), q = P("s4", [VX - 260 + u * 420, VY + 900 + u * 500, VZ + 40 + u * 260]); p.dot(q[0], q[1], 4.2); }      // (far up the valley's side the column winds on, tiny)
    g.save(); clipTo(g, above("s4", BAND("s4"))); for (const k of [0, 1, 2]) { const x = VX - 9 + k * 6.5 + V4 * t, q: V3 = [x, VY + 47, VZ - bob(t, k * 1.3, 0.05)]; ele(g, "s4", q, 1, { walk: t * 0.8 + k * 0.4, head: 3 * Math.sin(t * 5 + k), trunk: 0.32 + 0.06 * Math.sin(t * 3 + k) }); } g.restore(); },
  actors: ROW4.map((i) => person(SOLDIER(i), SOH, 60 + i, (t) => VZ + bob(t, i * 0.9, 0.06), (t) => [s4x(i, t), VY + 44 + (i % 3) * 0.6], (t) => stand({ facing: 1, expr: i % 2 ? "stern" : "neutral", look: 0.3}), {
    rot: (t) => sway(t, i * 0.9), clip: () => above("s4", BAND("s4")), hold: (p, h) => spearUp(p, h, 1),
    behind: (p, t, hd) => { if (i % 2 === 0) shield(p, [hd.x - 30, hd.y + 190], 150, ["#8a2c22", "#c49a44", "#5a6a3a"][i % 3], 0.9); } })),
  over: (g) => bandDraw(g, "s4") };

// ==== s5 (8.4-10.0): elephants plod one behind another along the cliff path; the path's lip hides their legs; their backs sway; a handler
//      walks at each one's head ====
const LIP: V3[] = EDGE("lip");
const V5 = 0.95;
const s5: Shot = { id: "s5", drift: [1.0, 1.04, 0, 0],
  under: (g, t) => { g.save(); clipTo(g, above("s5", LIP)); for (const k of [0, 1, 2, 3]) { const x = CX - 11 + k * 5.4 + V5 * t, q: V3 = [x, CY - 1.4, CZ - bob(t, k * 1.1, 0.05)]; ele(g, "s5", q, 1, { walk: t * 0.8 + k * 0.33, head: 3 * Math.sin(t * 4.5 + k), trunk: 0.2 + 0.08 * Math.sin(t * 3 + k), ear: 0.2 + 0.2 * Math.sin(t * 6 + k) }); } g.restore(); },
  actors: [] };

// ==== s6 (10.0-12.2): high on the cliff top, small tribesmen at the edge; one levers a stone over with a pole (the cause first), then another;
//      the stones tumble down the face with dust ====
const CAP: V3[] = EDGE("cap");
const T6 = [[CX - 2.6, CY + 1.4], [CX - 0.9, CY + 1.0], [CX + 0.9, CY + 1.6], [CX + 2.7, CY + 1.2]] as [number, number][];
const LEV6 = [0.25, 0.95];      // (when each lever's push starts: tribesman 1, then tribesman 2)
const rock6 = (k: number, t: number): { q: V3; rot: number; on: boolean } => { const t0 = LEV6[k] + 0.4, x0 = T6[k + 1][0] + (k ? -0.7 : 0.7), d = t - t0, push = ease((t - LEV6[k]) / 0.4);
  if (d < 0) return { q: [x0, CY - 1.1 - 0.5 * push, CZ + 61.4], rot: 0.4 * push, on: true };      // (on the edge, rocked out by the lever)
  return { q: [x0 + 0.4 * d, CY - 1.6 - 2.2 * d, CZ + 61.4 - 4.9 * d * d], rot: 0.4 + d * 5, on: false }; };
const leverTip = (k: number, t: number): V3 => { const r = rock6(k, Math.min(t, LEV6[k] + 0.4)); return [r.q[0] + (k ? 0.3 : -0.3), r.q[1] + 0.3, CZ + 61.15]; };      // (under the stone; it stays at the edge once the stone is gone)
const hands6 = (k: number, t: number): [P2, P2] => { const u = ease((t - LEV6[k]) / 0.4); return [[lerp(320, 335, u), lerp(545, 600, u)], [lerp(385, 400, u), lerp(560, 615, u)]]; };
const s6: Shot = { id: "s6", drift: [1.0, 1.1, 0, 30],
  actors: T6.map((at, i) => person(TRIBE(i), TH, 80 + i, CZ + 61, still(...at), (t) => { const k = i - 1, lev = k === 0 || k === 1;
    return stand({ facing: i < 2 ? 1 : -1, expr: lev ? (t < LEV6[k] + 0.4 ? "stern" : "shout") : t > 0.7 ? "shout" : "neutral", look: 0.5, ...(lev ? { reachL: hands6(k, t)[0], reachR: hands6(k, t)[1] } : {}), headTilt: 5 * pulse(t, 0.7 + i * 0.25, 0.4) + 3 * Math.sin(t * 3 + i) }); },
    { clip: () => above("s6", CAP), behind: (p, t, h) => fur(p, h, ["#7a5a3a", "#6a5040", "#8a6a48", "#5e4a36"][i], false, t), hold: (p, h, t, toD) => { const k = i - 1; fur(p, LAST_HEAD, ["#7a5a3a", "#6a5040", "#8a6a48", "#5e4a36"][i], true); if (k !== 0 && k !== 1) return;
      const tip = toD(P("s6", leverTip(k, t))), mid: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2];
      p.line([[mid[0] - (tip[0] - mid[0]) * 0.3, mid[1] - (tip[1] - mid[1]) * 0.3], tip], "#7a5a3a", 13); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); } })),      // (both hands on the lever from first frame to last)
  over: (g, t) => { const p = new Pen(g); for (let i = 0; i < 14; i++) { const d = t + 0.6 - i * 0.18; if (d < 0) continue; const q: V3 = [CX - 3 + rnd(i) * 6, CY - 1.7 - 2 * d, CZ + 60 - 4.9 * d * d]; const c = P("s6", q), m = pxm("s6", q); stone(p, c, (0.08 + 0.08 * rnd(i + 9)) * m, d * 9 + i, 20 + i, "#7a7268"); }      // (grit rattling down the face all along)
    for (const k of [0, 1]) { const r = rock6(k, t), c = P("s6", r.q), m = pxm("s6", r.q), d = t - LEV6[k] - 0.4; if (!r.on) dust(g, P("s6", [r.q[0], CY - 1.7, CZ + 60.8]), 1.0 * m, clamp(d / 0.8), "200,185,160"); stone(p, c, 0.42 * m, r.rot, 3 + k, "#8a8278"); } } };      // (one drawing of each stone, on the edge and falling)      // (a puff where it left the edge; the stone itself the same as on the edge, in front of it)

// ==== s7 (12.2-14.5): far and quick, from across the chasm: a loaded mule at the path's bare edge stumbles, its packs slide, it tips over
//      and drops out of the picture below; its handler starts back; dust and grain come up from below. No landing is shown ====
const M7: V3 = [CX + 39.4, CY - 2.6, CZ];
const MPM = 130 / 1.35;
const s7mule = (t: number) => { const s = ease((t - 0.05) / 0.5), tip = ease((t - 0.6) / 0.3), d = Math.max(0, t - 0.85);
  return { q: [M7[0] - 0.15 * s, M7[1] - 0.35 * s - 0.5 * tip - 1.0 * d, CZ - 4.9 * d * d] as V3, rot: -0.1 * s - 0.25 * tip - 0.5 * d, packs: 0.25 * s, d }; };      // (it slips at the bare edge, its hind end going first, and drops; seen far off)
const s7: Shot = { id: "s7", drift: [1.0, 1.06, 0, 20], capForce: 300,
  actors: [],
  under: (g, t) => { const m = s7mule(t), c = P("s7", m.q), k = pxm("s7", m.q) / MPM; if (c[1] < 2300) { g.save(); g.translate(c[0], c[1]); g.rotate(m.rot); g.scale(-k, k); mule(g, { packs: m.packs, legs: "stand", head: 12 * m.packs + 25 * Math.min(1, m.d * 3), ear: m.packs * 3 }); g.restore(); } } };

// ==== s8 (14.5-16.2): in the gorge: the tribal elder holds up a bronze gift bowl at chest height; Hannibal eyes him, brows lowered ====
const ELD8: [number, number] = [GX - 0.45, GY - 1.9], HAN8: [number, number] = [GX + 0.42, GY - 1.75];
const bowlH = (t: number): [P2, P2] => { const u = ease(t / 0.55), y = lerp(650, 560, u); return [[230, y], [370, y]]; };
const s8: Shot = { id: "s8", drift: [1.0, 1.06, 0, 0],
  actors: [person(ELDER, EH, 41, 0, still(...ELD8), (t) => stand({ facing: 1, expr: t < 0.7 ? "neutral" : "smile", look: 0.4, reachL: bowlH(t)[0], reachR: bowlH(t)[1], headTilt: 4 * pulse(t, 0.8, 0.5) }),
      { behind: (p, t, h) => fur(p, h, "#8a6a48", false, t), hold: (p, hands) => { fur(p, LAST_HEAD, "#8a6a48", true); bowl(p, hands[0], hands[1]); p.dot(hands[0][0], hands[0][1], 15); p.dot(hands[1][0], hands[1][1], 15); } }),
    person(HANNIBAL, HH, 31, 0, still(...HAN8), (t) => stand({ facing: -1, expr: t < 0.5 ? "neutral" : "doubt", look: t < 1.1 ? -0.4 : 0.1, blink: t > 0.5 ? 0.45 : undefined, headTilt: -3 * ease((t - 1.1) / 0.3) }),
      { behind: (p, t, h) => cloak(p, h, -1, t, "#a82a24", 0.3), hold: hanHold(() => -1) })] };

// ==== s9 (16.2-17.6): the ambush: in the gorge, soldiers lean back and stare up as stones and dust come crashing down the wall from the
//      top, landing behind them ====
const GCAP: V3[] = EDGE("gcap");
const SOL9: [number, number][] = [[GX - 1.0, GY - 1.0], [GX + 1.2, GY + 0.5], [GX + 2.7, GY - 2.2], [GX - 2.4, GY - 5.3]];      // (the last near us: big in the picture)
/** stone i's place at shot time t (already falling when the shot opens; each lands behind the soldiers and bursts into dust) */
/** (every stone falls and lands in a band left of all the soldiers in the picture: a stone landing behind a soldier showed its outline either side of him, read as arms (decision v5e)) */
const S9T = Math.sqrt(46 / 4.9);      // (a stone's fall from the top: 3.06 s)
const S9N = 7;
const s9rock = (i: number, t: number): { q: V3; landed: number; rot: number } => { const d = t + 2.0 - i * 0.2, x0 = GX - 3.3 + i * 0.52, vy = 1.9, y0 = GY + 10.4;
  if (d < S9T) return { q: [x0, y0 - vy * d, Math.max(0.3, 46 - 4.9 * d * d)], landed: -1, rot: t * 5 + i };
  return { q: [x0, y0 - vy * S9T, 0.3], landed: d - S9T, rot: (S9T - 2.0 + i * 0.2) * 5 + i }; };      // (each lands beside the one before, in a row left of the soldiers: none on another; its turn kept as it landed)
const soldiers9 = (shock: (t: number) => number) => SOL9.map((at, i) => person(SOLDIER(i + 1), SOH, 140 + i, 0, still(...at), (t) => stand({ facing: i === 2 || i === 3 ? -1 : 0, back: false, expr: shock(t) > 0.3 ? "shock" : "stern", look: 0.1, headTilt: -8 * shock(t) }),
  { rot: (t) => -5 * shock(t) * (i % 2 ? 1 : -1) }));
const rocks9 = (g: CanvasRenderingContext2D, id: string, t: number, dk = 0.4) => { const p = new Pen(g), R = Array.from({ length: S9N }, (_, i) => ({ i, ...s9rock(i, t) })).map((r) => ({ ...r, c: P(id, r.q), m: pxm(id, r.q) }));
  for (const r of R) { if (r.landed < 0) dust(g, [r.c[0], r.c[1] - 1.1 * r.m], 0.9 * r.m, 0.55, "170,160,150"); else dust(g, [r.c[0], r.c[1] - 0.5 * r.m], 3.2 * r.m * dk, clamp(r.landed / 1.2), "200,185,160"); }      // (all the dust first)
  for (const r of R.filter((r) => r.landed >= 0)) stone(p, r.c, (0.4 + 0.12 * rnd(r.i)) * r.m, r.rot, 40 + r.i, r.i % 3 ? "#6e665e" : "#5e564e");      // (then the stones on the ground in the order they landed, far to near: solid, they stay)
  for (const r of R.filter((r) => r.landed < 0)) stone(p, r.c, (0.4 + 0.12 * rnd(r.i)) * r.m, r.rot, 40 + r.i, r.i % 3 ? "#6e665e" : "#5e564e"); };
const s9: Shot = { id: "s9", drift: [1.0, 1.08, 0, 30], capForce: 1720, shake: (t) => [6 * Math.sin(t * 61) * clamp((t - 0.2) / 0.2) * (1 - clamp((t - 1.2) / 0.2)), 4 * Math.sin(t * 47) * clamp((t - 0.2) / 0.2) * (1 - clamp((t - 1.2) / 0.2))],
  under: (g, t) => { ele(g, "s9", E10, 1, e10(0)); rocks9(g, "s9", t); },      // (the elephant already there at the back, standing in the dust: shot 10 opens on the same picture)
  actors: soldiers9((t) => ease((t - 0.15) / 0.3)) };

// ==== s10 (17.6-18.6): the elephant comes up the gorge, swings its head up at the cliff and trumpets; the soldiers behind it look up ====
const E10: V3 = [GX - 2.6, GY + 7.0, 0];      // (beyond where the stones land, the soldiers nearer us still)
const e10 = (t: number): EleOpts => { const r = ease((t - 0.05) / 0.35); return { trunk: 0.15 + 0.8 * r, mouth: ease((t - 0.3) / 0.2), ear: r * (0.6 + 0.4 * Math.sin(t * 13)), head: 6 * r + 6 * Math.sin(t * 3.5) * r }; };
const s10: Shot = { id: "s10", drift: [1.08, 1.12, 0, 15, 0, 30], capForce: 1720,      // (from where shot 9 ends: no jump at the cut)
  under: (g, t) => { const o = e10(t); ele(g, "s10", E10, 1, o); if (t > 0.35) blast(g, eleTip("s10", E10, 1, o), -1.0, 140, ((t - 0.35) * 2.2) % 1); rocks9(g, "s10", t + 1.4); },      // (elephant, then stones (their dust settling as in shot 9), then the soldiers)      // (the elephant nearer us than the soldiers)
  actors: soldiers9(() => 1) } as Shot;

// ==== s10b (18.6-19.4): on the gorge's top: the tribesmen back away from the edge, staring down at it ====
const TRB10: [number, number, number][] = [[GX + 4.6, GY + 14.3, 0], [GX + 6.2, GY + 15.1, 0.1]];
const s10b: Shot = { id: "s10b", drift: [1.0, 1.06, 0, 0],
  actors: TRB10.map(([x, y, d], i) => person(TRIBE(i), TH, 150 + i, 45.8, (t) => [x, y + 0.3 * ease((t - d) / 0.6)], (t) => stand({ facing: 1, expr: "shock", look: 0.5, headTilt: 4 * Math.sin(t * 9 + i) }),
    { behind: (p, t, h) => fur(p, h, ["#7a5a3a", "#6a5040", "#8a6a48"][i], false, t), hold: (p) => fur(p, LAST_HEAD, ["#7a5a3a", "#6a5040", "#8a6a48"][i], true) })) };      // (their feet below the frame's edge: walking backwards, no feet shown)

// ==== s11 (19.4-20.8): close: the tribesman (fur cloak, fair braids), brows up: "...What is that?" ====
const TRB11: [number, number] = [GX + 1.6, GY + 15.1];
const s11: Shot = { id: "s11", drift: [1.0, 1.05, 0, 0], capForce: 1720,
  actors: [person(TRIBESMAN, TH, 51, 45.8, still(...TRB11), (t) => stand({ facing: 0, expr: "startled", look: t < 0.3 ? 0.45 : 0.15, headTilt: 3 * Math.sin(t * 2.2) }),
    { talk: (t) => talkOf(["d7"], 19.4 + t), behind: (p, t, h) => fur(p, h, "#7a5a3a", false, t), hold: (p, _h, t) => { fur(p, LAST_HEAD, "#7a5a3a", true); braids(p, LAST_HEAD, 0, "#e0c070"); void t; } })] };

// ==== s12 (20.8-22.4): snow begins and the wind blows; soldiers stand hunched in their cloaks: one cloak flaps, one man pulls up his hood ====
const S12 = [[SX + 0.3, SY - 1.6], [SX - 1.2, SY + 1.4], [SX + 2.2, SY - 0.4]] as [number, number][];
const HOODED: Outfit = { ...SOLDIER(2), hat: "hair", hair: "#3a2a1a" };
const hoodK = (t: number) => ease((t - 0.45) / 0.6);
const s12: Shot = { id: "s12", drift: [1.0, 1.06, 0, 0],
  under: (g, t) => snowfall(g, t + 20.8, Math.round(30 + 60 * clamp(t / 0.8)), 300),
  actors: S12.map((at, i) => person(i === 1 ? HOODED : SOLDIER(i * 2), SOH, 100 + i, gS(...at), still(...at), (t) => {
    if (i === 1) { const u = hoodK(t); return stand({ facing: 0, expr: "pained", blink: 0.5, headTilt: 6 * u, reachL: [lerp(270, 345, u), lerp(600, 545, u)] as P2, reachR: [lerp(330, 255, u), lerp(600, 560, u)] as P2 }); }      // (he pulls his cloak tight round him: each hand across his chest)
    return stand({ facing: i === 0 ? 1 : -1, expr: i === 0 ? "stern" : "nervous", blink: 0.55, look: i === 0 ? 0.3 : -0.3, headTilt: 4 * Math.sin(t * 1.5 + i) }); },
    { behind: (p, t, h) => cloak(p, h, i === 0 ? 1 : i === 2 ? -1 : 0, t * (i === 0 ? 1.6 : 1), ["#6a5a44", "#5a4a3a", "#7a6a50"][i], i === 0 ? 1.0 : 0.5, 1.15),
      hold: (p, hands, t) => { if (i !== 1) return; const h = LAST_HEAD, u = hoodK(t), sy = h.y + h.b * 1.25, w = 70 * (h.a / 50);
        for (const [hd, s0] of [[hands[0], -1], [hands[1], 1]] as [P2, number][]) p.poly([[h.x + s0 * w, sy], [h.x + s0 * w * 1.25, sy + 300], [hd[0] + s0 * 10, hd[1] + 40], [hd[0], hd[1] - 30]], "#5a4a3a", 7);      // (the cloak's two fronts drawn across him by his hands)
        void u; p.dot(hands[0][0], hands[0][1], 15); p.dot(hands[1][0], hands[1][1], 15); } })),
  over: (g, t) => snowfall(g, t + 27.8, Math.round(10 + 20 * clamp(t / 0.8)), 520, 1, true) };

// ==== s13 (22.4-23.9): the summit camp: a banner runs up a pole in the snow beside a staff with nine notches ====
/** the banner's hauling, hand over hand: three pulls, each hand by turns pulling down from his shoulder to his waist while the other goes up */
const HAULER: [number, number] = [SX + 0.55, SY + 0.85];
/** the pole's top in the hauler's own design space (his feet and height on the picture, as the engine places him) */
const haulDes = (q: P2): P2 => { const z = gS(...HAULER), ft = proj("s13", [HAULER[0], HAULER[1], z]), hd = proj("s13", [HAULER[0], HAULER[1], z + SOH]), k = (ft[1] - hd[1]) / 835; return [(q[0] - ft[0]) / k + 300, (q[1] - ft[1]) / k + 985]; };
/** the pole's foot and top in the picture, and the flag's corner at the pole (as props.ts banner() places it) */
const pole13 = () => { const a = P("s13", POLE13), b = P("s13", [POLE13[0], POLE13[1], POLE13[2] + 4.2]); return { a, b }; };
const flagCorner = (up: number): P2 => { const { a, b } = pole13(), L = Math.hypot(b[0] - a[0], b[1] - a[1]), y0 = lerp(a[1] - L * 0.12, b[1] + L * 0.04, up); return [lerp(a[0], b[0], (a[1] - y0) / (a[1] - b[1])), y0]; };
const haul13 = (t: number) => { const u = clamp((t - 0.1) / 1.05) * 3, k = Math.min(2, Math.floor(u)), f = ease(u - k), down = (x: number): P2 => [x, lerp(645, 750, f)], up = (x: number): P2 => [x, lerp(750, 645, f)];      // (his hands at his left side, toward the pole: each in turn pulls down from his chest to his hip)
  const rPulls = k % 2 === 0, done = t > 1.15; return { up: clamp((t - 0.1) / 1.05), gripR: done ? true : rPulls, R: (done ? [168, 750] : rPulls ? down(168) : up(168)) as P2, L: (done ? [122, 650] : rPulls ? up(122) : down(122)) as P2 }; };
const POLE13: V3 = [SX - 0.62, SY + 1.2, gS(SX - 0.62, SY + 1.2)], STAFF13: V3 = [SX - 1.3, SY + 0.35, gS(SX - 1.3, SY + 0.35)];
const s13: Shot = { id: "s13", drift: [1.0, 1.07, 0, 0],
  under: (g, t) => { snowfall(g, t + 22.4, 50, 260); const p = new Pen(g), a = P("s13", POLE13), b = P("s13", [POLE13[0], POLE13[1], POLE13[2] + 4.2]);
    banner(p, a, b, haul13(t).up, t, pxm("s13", POLE13) * 0.8, false);
    const sa = P("s13", STAFF13), sb = P("s13", [STAFF13[0], STAFF13[1], STAFF13[2] + 1.6]); staff9(p, sa, sb, Math.max(12, 0.07 * pxm("s13", STAFF13))); },
  actors: [person(SOLDIER(4), SOH, 165, gS(...HAULER), still(...HAULER), (t) => { const h = haul13(t); return stand({ facing: 0, expr: "stern", look: -0.6, headTilt: -5, reachR: h.R, reachL: h.L }); },      // (front-on: his beard stays clear of the rope at his side)
    { hold: (p, hands, t) => { const h = haul13(t), top = haulDes(pole13().b), corner = haulDes(flagCorner(h.up)), blk = haulDes(P("s13", [POLE13[0], POLE13[1], POLE13[2] + 0.85])), hi = hands[0][0] < hands[1][0] ? hands[0] : hands[1], lo = hi === hands[0] ? hands[1] : hands[0];
      p.g.save(); p.g.strokeStyle = "#d8c8a0"; p.g.lineWidth = 7; p.g.lineCap = "round"; p.g.lineJoin = "round"; p.g.beginPath(); p.g.moveTo(corner[0], corner[1]); p.g.lineTo(top[0], top[1]); p.g.lineTo(blk[0], blk[1]); p.g.lineTo(hi[0], hi[1]); p.g.lineTo(lo[0], lo[1]); p.g.lineTo(lo[0] + 10, lo[1] + 200); p.g.stroke(); p.g.restore(); p.ell(blk[0], blk[1], 16, 16, "#4a3a2a", 5);      // (over the pole's top, down the pole to a block at its foot, across to his hands)
      p.dot(hands[0][0], hands[0][1], 15); p.dot(hands[1][0], hands[1][1], 15); } })] };      // (the rope from the flag's corner over the pole's top, down beside his face through both his hands, its end hanging)

// ==== s14 (23.9-25.8): Hannibal on a rock at the crest's edge points down at the green plains far below, then looks back at his men ====
const ROCK14 = PL.places.rocktop;
const s14u = (t: number) => ease((t - 0.25) / 0.7);
const s14reach = (t: number): P2 => { const u = s14u(t); return [lerp(372, 270, u), lerp(690, 500, u)]; };      // (his left arm swung out and down at the plains: the elbow keeps its side)
const haze = (g: CanvasRenderingContext2D, y0: number, y1: number, a = 0.45) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(226,230,224,${a})`); gr.addColorStop(1, "rgba(226,230,224,0)"); g.fillStyle = gr; g.fillRect(0, y0, 1080, y1 - y0); };
const s14: Shot = { id: "s14", drift: [1.0, 1.05, 0, 0],
  under: (g) => { const hz = P("s14", [SX + 400, SY - 8000, 60]); haze(g, hz[1] - 30, hz[1] + 260, 0.3); },
  actors: [person(HANNIBAL, HH, 31, ROCK14[2], still(ROCK14[0], ROCK14[1]), (t) => stand({ facing: 0, expr: t < 1.3 ? "stern" : "grin", look: t < 1.3 ? -0.7 : 0.1, reachR: s14reach(t), headTilt: 4 * ease((t - 1.3) / 0.3) }),
    { behind: (p, t, h) => cloak(p, h, 0, t, "#a82a24", 0.9), hold: hanHold(() => 0, (p, hh, t) => sword(p, hh[1], lerp(Math.PI / 2 - 0.15, Math.PI - 0.45, s14u(t)), 330)) }),
    ...[[SX + 1.5, SY - 31.6], [SX + 2.4, SY - 32.4]].map(([x, y], i) => person(SOLDIER(i + 1), SOH, 170 + i, gS(x, y), still(x, y), () => stand({ back: true, facing: 0 }), { behind: (p, t, h) => cloak(p, h, 0, t, ["#6a5a44", "#7a6a50"][i], 0.6, 1.1) }))] };

// ==== s15 (25.8-27.0): close: the young soldier, eyes wide: "Is that Italy?"; behind him the column passes, its legs hidden by the drift ====
const DRIFT: V3[] = EDGE("drift");
const driftCrest = (g: CanvasRenderingContext2D, id: string) => { const q = DRIFT.map((v) => P(id, v)).sort((a, b) => a[0] - b[0]); g.save(); g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = "rgba(120,140,170,0.55)"; g.lineWidth = 16; g.beginPath(); q.forEach((v, i) => (i ? g.lineTo(v[0], v[1] + 10) : g.moveTo(v[0], v[1] + 10))); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 7; g.beginPath(); q.forEach((v, i) => (i ? g.lineTo(v[0], v[1] + 1) : g.moveTo(v[0], v[1] + 1))); g.stroke(); g.restore(); };      // (the drift's crest: a lit lip over a shaded fold)
const s15: Shot = { id: "s15", drift: [1.0, 1.04, 0, 0], capForce: 1720,
  under: (g, t) => { g.save(); clipTo(g, above("s15", DRIFT)); const q: V3 = [SX - 5.6 + 0.9 * t, SY + 7.6, gS(SX - 5.6, SY + 7.6) - bob(t, 0, 0.05)]; ele(g, "s15", q, 1, { walk: t * 0.8, head: 3 * Math.sin(t * 5), trunk: 0.32 }); g.restore(); },
  actors: [...[0, 1, 2].map((i) => { const x0 = SX - 2.5 + i * 1.6; return person(SOLDIER(i + 5), SOH, 110 + i, (t) => gS(x0 + 0.9 * t, SY + 5.6) + bob(t, i, 0.05), (t) => [x0 + 0.9 * t, SY + 5.6], () => stand({ facing: 1, expr: "stern", blink: 0.5 }), { rot: (t) => sway(t, i), clip: () => above("s15", DRIFT), hold: (p, h) => spearUp(p, h, 1) }); }),
    person(YOUNG, YH, 61, gS(SX + 0.35, SY - 2.2), still(SX + 0.35, SY - 2.2), (t) => stand({ facing: 0, expr: "startled", look: 0.25, headTilt: 3 * pulse(t, 0.5, 0.5) }), { talk: (t) => talkOf(["w10"], 25.8 + t) })] };

// ==== s16 (27.0-30.4): the icy descent: a supply sled and a mule slide down the slope across the picture, snow spraying ====
const sl16 = (t: number, t0: number, x0: number): V3 => { const d = Math.max(0, t - t0), y = IY - 3.2 - 1.0 * d * d; return [x0, y, iceZ(y)]; };      // (straight down the fall line, gathering speed; seen from the side)
const spray = (g: CanvasRenderingContext2D, c: P2, s: number, t: number, dir: number) => { g.save(); for (let i = 0; i < 16; i++) { const u = ((t * 2.5 + i / 16) % 1), a = -Math.PI / 2 - dir * (0.4 + 0.9 * rnd(i)); g.fillStyle = `rgba(250,252,255,${0.9 * (1 - u)})`; g.beginPath(); g.arc(c[0] + Math.cos(a) * s * u * 1.4 - dir * s * 0.3, c[1] + Math.sin(a) * s * u + s * 0.9 * u * u, s * 0.07 * (1.2 - u), 0, 7); g.fill(); } g.restore(); };
const s16: Shot = { id: "s16", drift: [1.0, 1.1, -30, 0],
  under: (g, t) => { const p = new Pen(g);
    const at = (o: V3) => { const c = P("s16", o), n = P("s16", [o[0], o[1] - 0.5, iceZ(o[1] - 0.5)]); return { c, m: pxm("s16", o), ang: Math.atan2(n[1] - c[1], n[0] - c[0]) + Math.PI }; };      // (the slope's own line in the picture where it is)
    const trail = (x0: number, t0: number) => { const d = Math.max(0, t - t0); if (d <= 0) return; const q0 = P("s16", sl16(t0, t0, x0)), q1 = P("s16", sl16(t, t0, x0)), m = pxm("s16", sl16(t, t0, x0)); g.save(); g.strokeStyle = "rgba(150,165,185,0.35)"; g.lineWidth = 0.12 * m; g.lineCap = "round"; g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); g.stroke();
      const gr = g.createRadialGradient(q1[0], q1[1], 0, q1[0], q1[1], 1.1 * m); gr.addColorStop(0, "rgba(60,70,90,0.35)"); gr.addColorStop(1, "rgba(60,70,90,0)"); g.fillStyle = gr; g.save(); g.translate(q1[0], q1[1]); g.scale(1, 0.35); g.beginPath(); g.arc(0, 0, 1.1 * m, 0, 7); g.fill(); g.restore(); g.restore(); };      // (the groove it cuts in the snow, and its shadow on it)
    trail(IX + 3.5, -1.3); trail(IX + 5.5, 0.5);
    { const a = at(sl16(t, -1.3, IX + 3.5)); if (a.c[0] > -300) { g.save(); g.translate(a.c[0], a.c[1]); g.rotate(a.ang); g.scale(-1, 1); sled(p, [0, 0], 1.0 * a.m, 0); g.restore();      /* (front downhill) */ spray(g, [a.c[0] + 0.9 * a.m, a.c[1]], 0.9 * a.m, t, -1); } }
    { const b = at(sl16(t, 0.5, IX + 5.5)); if (b.c[0] > -300) { g.save(); g.translate(b.c[0], b.c[1]); g.rotate(b.ang); g.scale(-b.m / 96, b.m / 96); mule(g, { legs: "stand", packs: 0.15, head: 22, ear: 0.8 }); g.restore(); if (t > 0.7) spray(g, [b.c[0] + 0.6 * b.m, b.c[1]], 1.0 * b.m, t + 0.3, -1); } } },
  actors: [] };

// ==== s17 (30.4-32.6): a huge boulder blocks the narrow path; two sappers stand before it: one points at it, one scratches his helmet; they
//      look at each other ====
const BLD: V3 = [IX + 3.6, IY - 0.8, IZ], BR = 1.6;
const s17u = (t: number) => ease((t - 0.1) / 0.45) * (1 - ease((t - 1.45) / 0.45));
const SAPA: [number, number] = [IX - 2.0, IY - 1.6], SAPB: [number, number] = [IX - 0.6, IY - 0.2];
const s17: Shot = { id: "s17", drift: [1.0, 1.12, 0, 0],
  over: (g, t) => snowfall(g, t + 30.4, 45, 220),
  under: (g) => { const c = P("s17", BLD), p = new Pen(g); boulder(p, c, BR * pxm("s17", BLD), 0, 0); },
  actors: [person(SAPPER_A, SAH, 121, IZ, still(...SAPA), (t) => stand({ facing: 0, expr: t < 1.3 ? "stern" : "doubt", look: t < 1.3 ? -0.7 : -0.2, reachR: [lerp(372, 455, s17u(t)), lerp(690, 640, s17u(t))] as P2 }), { hold: (p, hh, t) => crowbar(p, hh[1], lerp(Math.PI / 2 - 0.2, -1.3, s17u(t)), 330) }),      // (his arm out at his side, clear of his body and beard; the bar raised up at the rock)      // (he points his crowbar at the rock)      // (his near arm out and down at the boulder's foot)
    person(SAPPER_B, SBH, 123, IZ, still(...SAPB), (t) => { const u = ease((t - 0.5) / 0.45); return stand({ facing: 1, expr: "doubt", look: t < 1.2 ? 0.4 : 0.1, headTilt: t > 1.1 ? 14 * Math.sin((t - 1.1) * 13) * (1 - ease((t - 2.0) / 0.15)) : 0, reachL: [lerp(272, 285, u), lerp(625, 655, u)] as P2, reachR: [lerp(328, 315, u), lerp(625, 655, u)] as P2 }); },
      { hold: (p, h, t, toD) => { const u = ease((t - 0.5) / 0.45), mid: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2], foot = toD(P("s17", [SAPB[0] + 0.55, SAPB[1] - 0.1, IZ])), head: P2 = [lerp(mid[0] + 190, foot[0], u), lerp(mid[1] - 70, foot[1], u)];      // (the pick held low across him, its head out at his side below his chin)
        p.line([[mid[0] - (head[0] - mid[0]) * 0.15, mid[1] - (head[1] - mid[1]) * 0.15], head], "#7a5a3a", 13); const d = Math.atan2(head[1] - mid[1], head[0] - mid[0]); p.poly([[head[0] - Math.sin(d) * 70, head[1] + Math.cos(d) * 70], [head[0] + Math.cos(d) * 14, head[1] + Math.sin(d) * 14], [head[0] + Math.sin(d) * 60, head[1] - Math.cos(d) * 60]], "#8a8a90", 6);
        p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); } })] };      // (he lets his pick's head down to the snow and shakes his head: hopeless)

// ==== s18 (32.6-35.0): bonfires roar against the boulder; a sapper tips a jar held at chest height over it; steam bursts, then the rock
//      cracks in two (the cause first) ====
const SAP18: [number, number] = [IX + 1.85, IY + 0.35];
const WINE18: V3 = [BLD[0] - 1.25, BLD[1] + 0.75, IZ + 0.75];      // (where the wine lands: the rock's near flank, below the jar)
const jarT = (t: number) => ease((t - 0.7) / 0.4) * (1 - ease((t - 1.75) / 0.4));
const s18: Shot = { id: "s18", drift: [1.0, 1.08, 0, 0],
  under: (g, t) => { const c = P("s18", BLD), r = BR * pxm("s18", BLD), p = new Pen(g), heat = 0.25 + 0.3 * clamp(t / 0.8), crack = ease((t - 1.45) / 0.35), split = ease((t - 1.85) / 0.4);
    boulder(p, c, r, crack, split, heat * (1 - split * 0.7));
    for (const dy of [-0.6, -1.4]) { const q: V3 = [BLD[0] - 1.3, BLD[1] + dy, IZ]; const b = P("s18", q), m = pxm("s18", q); fire(g, b, 0.85 * m * (1 - 0.5 * split), t + dy * 3); }      // (against the rock, on the side away from him)
    const st = clamp((t - 1.0) / 1.2); if (st > 0) { const w = P("s18", WINE18); steam(g, w, r * 0.45, st * (1 - 0.4 * split)); }
    void p; },
  actors: [person(SAPPER_A, SAH, 121, IZ, still(...SAP18), (t) => { const a = jarT(t); return stand({ facing: 1, expr: t < 1.4 ? "stern" : "shock", look: 0.3, reachL: [lerp(330, 360, a), lerp(560, 525, a)] as P2, reachR: [lerp(400, 425, a), lerp(575, 560, a)] as P2 }); },
    { hold: (p, h, t, toD) => { const a = jarT(t), c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 20], ang = 1.6 * a; jar(p, c, ang, 170); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15);
      const hd = clamp((t - 0.93) / 0.15), tl = clamp((t - 1.82) / 0.15); if (hd > 0 && tl < 1) { const m = jarMouth(c, ang, 170), tgt = toD(P("s18", WINE18)), cq: P2 = [m[0] + (tgt[0] - m[0]) * 0.8, m[1] - 10], bz = (u: number): P2 => [(1 - u) * (1 - u) * m[0] + 2 * u * (1 - u) * cq[0] + u * u * tgt[0], (1 - u) * (1 - u) * m[1] + 2 * u * (1 - u) * cq[1] + u * u * tgt[1]];
        p.g.save(); p.g.strokeStyle = "rgba(120,18,34,0.95)"; p.g.lineWidth = 26; p.g.lineCap = "round"; p.g.beginPath(); for (let k = 0; k <= 16; k++) { const q = bz(lerp(tl, hd, k / 16)); if (k) p.g.lineTo(q[0], q[1]); else p.g.moveTo(q[0], q[1]); }      // (the stream runs out of the jar and, at the end, leaves it)
        if (hd >= 1) for (let i = 0; i < 6; i++) { const a2 = -Math.PI / 2 + (i - 2.5) * 0.4, rr = 30 + 18 * Math.abs(Math.sin(t * 20 + i)); p.g.moveTo(tgt[0], tgt[1]); p.g.lineTo(tgt[0] + Math.cos(a2) * rr, tgt[1] + Math.sin(a2) * rr); } p.g.stroke(); p.g.restore(); } } })] };

// ==== s19 (35.0-36.5): hands unroll a scroll marked LIVIUS on the table, then roll it up again ("It may be legend") ====
const hand = (p: Pen, c: P2, side: number, sk = "#d8a27a") => { const bx = c[0] - side * 160; p.poly([[bx - 75, 2100], [bx + 75, 2100], [c[0] + 48, c[1] + 40], [c[0] - 48, c[1] + 40]], "#7a5a3a", 8);      // (the sleeve up from below the frame)
  p.ell(c[0], c[1] + 20, 62, 54, sk, 8); p.ell(c[0] - side * 52, c[1] - 6, 20, 34, sk, 6); for (let i = 0; i < 4; i++) p.ell(c[0] - 36 + i * 24, c[1] - 34, 13, 26, sk, 5); };
const s19: Shot = { id: "s19", drift: [1.0, 1.04, 0, 0], capForce: 1720,
  under: (g, t) => { const o = 0.22 + 0.78 * ease(t / 0.45) * (1 - ease((t - 0.95) / 0.45)), cx = 540, L: P2 = [cx - 20 - 380 * o, 860], R: P2 = [cx + 20 + 380 * o, 860]; scroll(g, L, R, 560); const p = new Pen(g); hand(p, [L[0], 860 + 300], 1); hand(p, [R[0], 860 + 300], -1); },
  actors: [] };

// ==== s20 (36.5-38.0): snow settles on helmets and spears left along the trail. No bodies ====
const S20: { q: V3; kind: "helm" | "spear"; a: number }[] = [{ q: [SX + 2.9, SY + 2.0, 0], kind: "helm", a: 0.2 }, { q: [SX + 3.9, SY + 3.4, 0], kind: "helm", a: -0.3 }, { q: [SX + 2.7, SY + 3.6, 0], kind: "spear", a: 0.35 }, { q: [SX + 4.6, SY + 2.4, 0], kind: "spear", a: -0.2 }, { q: [SX + 3.3, SY + 4.8, 0], kind: "helm", a: 0.4 }];
const s20: Shot = { id: "s20", drift: [1.0, 1.14, 0, 40], actors: [],
  under: (g, t) => { const p = new Pen(g); for (const o of S20) { const q: V3 = [o.q[0], o.q[1], gS(o.q[0], o.q[1])], c = P("s20", q), m = pxm("s20", q);
      { const gr = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], 0.3 * m); gr.addColorStop(0, "rgba(60,70,90,0.35)"); gr.addColorStop(1, "rgba(60,70,90,0)"); g.save(); g.translate(c[0], c[1]); g.scale(1, 0.35); g.translate(-c[0], -c[1]); g.fillStyle = gr; g.beginPath(); g.arc(c[0], c[1], 0.3 * m, 0, 7); g.fill(); g.restore(); }      // (its shadow on the snow)
      if (o.kind === "helm") helmetDown(p, c, 0.17 * m, o.a, 0.35 + 0.65 * clamp(t / 1.5)); else { const e = P("s20", [q[0] + 1.6 * Math.cos(o.a), q[1] + 1.6 * Math.sin(o.a) + 0.4, q[2]]); spear(p, c, e, Math.max(4, 0.035 * m)); g.fillStyle = "#f6f8fb"; for (let i = 0; i < 4; i++) { const u = 0.15 + i * 0.22; g.beginPath(); g.ellipse(lerp(c[0], e[0], u), lerp(c[1], e[1], u) - 3, 10 * clamp(t / 1.2 + 0.3), 4, 0, 0, 7); g.fill(); } } }
    snowfall(g, t + 36.5, 80, 70); },
  over: (g, t) => snowfall(g, t + 41.5, 22, 90, 1, true) };

// ==== s21 (38.0-40.4): time passing: the sun crosses the sky again and again while the snowy heights give way to the green valley ====
const s21: Shot = { id: "s21", drift: [1.0, 1.0, 0, 0], mix: { id: "s21", k: (t) => ease((t - 0.3) / 1.5) }, capForce: 1720,
  back: (g, t) => { for (let k = 0; k < 4; k++) { const u = (t - k * 0.62) / 0.62; if (u < 0 || u > 1) continue; sun(g, [lerp(-220, 1300, u), 520 - 360 * Math.sin(Math.PI * u)], 46); } },
  actors: [] };

// ==== s22 (40.4-43.0): wide over the plain: a Roman line backs away in the dust, their standards topple one after another; the elephant
//      trumpets at them. (Their legs are hidden in the dust bank rolling before them: the march's method.) ====
const E22: V3 = [VX + 5.5, VY - 40, VZ];
const ROMAN = (i: number): Outfit => ({ jacket: "#a8241e", pants: "#e0b090", boots: "#4a3422", hat: "helmet", cap: ["#a8a8b0", "#9a9aa2", "#b4b4bc"][i % 3], build: i % 3 === 2 ? "stout" : "adult", skin: ["#e0b088", "#c89068", "#d8a27a"][i % 3] });
const RY = VY - 35, DUSTY = VY - 36.6;
const dustTop = (x: number, t: number) => VZ + 1.05 + 0.18 * Math.sin(x * 1.7 + t * 2.2) + 0.1 * Math.sin(x * 4.1 - t * 3.1);
const DUSTLINE = (t: number): V3[] => { const o: V3[] = []; for (let x = VX - 12; x <= VX + 12; x += 0.25) o.push([x, DUSTY, dustTop(x, t)]); return o; };
const back22 = (i: number, t: number) => 1.6 * ease((t - 0.7 - i * 0.12) / 1.2);      // (each man backing off, a little after the one before)
const STD22: [number, number, number][] = [[VX - 1.0, DUSTY - 1.2, 0.95], [VX + 1.1, DUSTY - 1.4, 1.5], [VX + 2.9, DUSTY - 1.1, 2.05]];      // (planted in front of the dust bank: they fall in full view)
const s22: Shot = { id: "s22", drift: [1.0, 1.06, 0, 0],
  under: (g) => { const hz = P("s22", [VX, VY + 3000, VZ]); haze(g, hz[1] - 120, hz[1] + 160, 0.35); },
  actors: Array.from({ length: 6 }, (_, i) => person(ROMAN(i), 1.76, 180 + i, VZ, (t) => [VX - 1.5 + i * 1.0 - 0.3 * back22(i, t), RY + (i % 2) * 0.5 + back22(i, t)], (t) => stand({ facing: 0, expr: t < 0.6 ? "stern" : "shock", look: 0.4, headTilt: 3 * Math.sin(t * 5 + i), reachL: [250, 540] as P2, reachR: [350, 540] as P2 }),
    { rot: (t) => sway(t, i), clip: (t) => above("s22", DUSTLINE(t)),
      hold: (p, h) => { const c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 + 30]; p.poly([[c[0] - 62, c[1] - 110], [c[0] + 62, c[1] - 110], [c[0] + 66, c[1] + 150], [c[0] - 66, c[1] + 150]], "#9a2a22", 8); p.ell(c[0], c[1], 18, 18, "#c49a44", 5); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); } })),      // (a tall red shield held up before him, a hand on each side)      // (a tall red shield before him)
  over: (g, t) => { const top = DUSTLINE(t).map((v) => P("s22", v)), bot = DUSTLINE(t).map((v) => P("s22", [v[0], v[1], VZ - 0.3] as V3)); g.save(); g.fillStyle = "rgb(206,186,148)"; g.beginPath(); top.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); bot.slice().reverse().forEach((q) => g.lineTo(q[0], q[1])); g.closePath(); g.fill(); g.restore();      // (the dust bank before them, solid where it hides them)
    for (let i = 0; i < 9; i++) { const x = VX - 9 + i * 2.2, c = P("s22", [x, DUSTY - 0.2, dustTop(x, t) + 0.2]), m = pxm("s22", [x, DUSTY, VZ]); dust(g, c, (1.2 + 0.4 * Math.sin(i)) * m, 0.35 + 0.25 * Math.sin(t * 1.3 + i), "206,186,148"); }      // (its rolling top)
    for (let i = 0; i < 5; i++) { const at = 0.2 + i * 0.45, k = (t - at) / 0.25; if (k < 0 || k > 1) continue; const q: V3 = [VX - 4 + i * 1.6, RY, VZ + 1.4], c = P("s22", q); g.save(); g.globalCompositeOperation = "screen"; const r = 0.8 * pxm("s22", q) * (1 - k); const gr = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], r); gr.addColorStop(0, "rgba(255,250,220,0.95)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fill(); g.restore(); }      // (sun flashing on bronze and iron)
    { const p = new Pen(g);
    STD22.forEach(([x, y, at], i) => { const q: V3 = [x, y, VZ], a = P("s22", q), m = pxm("s22", q), d = t - at, lean = d > 0 ? -Math.min(1.45, 2.4 * d * d) : 0.05 * Math.sin(t * 2 + i);      // (all fall away from the elephant)
      standard(p, a, 3.4 * m, lean); }); }
    const o: EleOpts = { trunk: 0.2 + 0.72 * ease((t - 0.3) / 0.5) * (1 - ease((t - 1.9) / 0.5)), mouth: ease((t - 0.6) / 0.3) * (1 - ease((t - 1.8) / 0.3)), ear: 0.5 + 0.5 * Math.sin(t * 12), head: 6 * ease((t - 0.3) / 0.5) };
    ele(g, "s22", E22, -1, o); if (t > 0.75 && t < 1.8) blast(g, eleTip("s22", E22, -1, o), -2.0, 170, ((t - 0.75) * 2.2) % 1); } };

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s10b, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23];
export const HANNIBAL_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
void YH; void SAH; void SBH; void SAPPER_B; void ELDER;

export const HannibalFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = SPECS.find((q) => T >= q.t0 && T < q.t1) ?? SPECS[SPECS.length - 1];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS} T={T} />
    {muted ? null : <Audio src={staticFile("craft/hannibal.wav")} />}
  </>; };
