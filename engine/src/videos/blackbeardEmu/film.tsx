// Short 2, Blackbeard at Charleston (May 1718), in the Emu look: the shots of the approved script (ecf074d) with the reviewer's seven changes
// (granskning/blackbeard-charleston/manus-beslut.md): hostages plural, the passenger carries the demand down in the net, smoke never over a
// face, a green leaf (no red cross) on the bottle and the chest, the passenger beside Blackbeard, a weighted sit on the coil, one or two steps
// back on the quay. Something new every 1-2 s; nobody walks, nothing is seen from behind.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, fxPuff, fxStars, fxBurst, INK, GOLD, bodyFront, LAST_HANDS, LAST_HEAD, LAST_TIPS, LAST_ARMS, LAST_REST, curve, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, armlog, type Shot, type Actor, type P2, type V3 } from "./engine";
import { BLACKBEARD, GOVERNOR, PASSENGER, LAD, SAILOR1, SAILOR2, GUNNER2, hand } from "./looks";
import { WORDS, talkOf, medBottle, whiff, cannon, chart, slate, whiteFlag, grapnel, ropeCoil, note, quill, stamp, medChest, strongbox, coin, sack, keg, plumedHat, cutlass, taper, sleeveHand, noteNib, NOTE_LINES, chestLidTop } from "./cast";

const L0 = 2.3;      // (the key light's angle in the plates: the high sun over the port quarter)
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, ...o });
const still = (x: number, y: number) => () => [x, y] as [number, number];
type Fr = { ft: number[]; k: number };
const frameOf = (id: string, x: number, y: number, h: number, z = 0): Fr => { const ft = proj(id, [x, y, z]), hd = proj(id, [x, y, z + h]); return { ft, k: (ft[1] - hd[1]) / 835 }; };
const toPic = (F: Fr, d: P2): P2 => [F.ft[0] + (d[0] - 300) * F.k, F.ft[1] + (d[1] - 985) * F.k];
const toDes = (F: Fr, q: P2): P2 => [(q[0] - F.ft[0]) / F.k + 300, (q[1] - F.ft[1]) / F.k + 985];
/** px per metre (upright) at a world point in a shot */
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const fxBurstC = (p: Pen, u: number, col?: string) => { p.g.save(); p.g.translate(-250, -250); fxBurst(p, u, col); p.g.restore(); };
const fxPuffC = (p: Pen, u: number) => { p.g.save(); p.g.translate(-150, -180); fxPuff(p, u); p.g.restore(); };
const FIST = 19;
const fist = (p: Pen, h: P2) => p.dot(h[0], h[1], FIST);
let SCR: Pen | null = null;
const SEED_OF = new Map<Outfit, number>([[BLACKBEARD, 11], [GOVERNOR, 23], [PASSENGER, 37], [LAD, 41]]);      // (the named looks' face seeds, as the shots draw them)
/** where a pose puts its hands (design space), read by drawing it on a scratch canvas */
const handsOf = (o: Outfit, f: FrontOpts): P2[] => { if (!SCR) { const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(600, 1000) : document.createElement("canvas"); SCR = new Pen(cv.getContext("2d") as CanvasRenderingContext2D); }
  bodyFront(SCR, o, { seed: SEED_OF.get(o) ?? 1, ...f }); return LAST_HANDS.map((q) => [q[0], q[1]] as P2); };
/** where a pose puts the head (centre, half sizes) and the slow matches' tips, read the same way */
const headOf = (o: Outfit, f: FrontOpts) => { handsOf(o, f); return { ...LAST_HEAD, tips: LAST_TIPS.map((q) => [q[0], q[1]] as P2) }; };
const mixP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
/** a puff of grey smoke at (x, y), u its life 0-1, r its size */
const smoke = (g: CanvasRenderingContext2D, x: number, y: number, u: number, r: number, toNothing = false) => { for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, d = r * u * (0.6 + 0.4 * Math.sin(i * 7)); g.fillStyle = `rgba(232,232,236,${(0.8 * (toNothing ? 1 - u : 1 - u * 0.75)).toFixed(3)})`; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6 - 40 * u, r * (0.35 + 0.4 * u), 0, 7); g.fill(); } };
/** a cannonball's splash on the water at (x, y), u its life, s its size */
const splash = (g: CanvasRenderingContext2D, x: number, y: number, u: number, s = 1) => { const hgt = 230 * s * Math.sin(Math.PI * Math.min(1, u * 1.2)), a = 1 - Math.max(0, u - 0.7) / 0.3;
  g.save(); g.globalAlpha = a; g.lineWidth = 5 * s; g.strokeStyle = "#5d7690"; g.fillStyle = "#f2f7fb"; g.beginPath(); g.ellipse(x, y, 70 * s, 14 * s, 0, 0, 7); g.fill(); g.stroke();
  for (const [dx, sc] of [[-26, 0.75], [26, 0.8], [0, 1]] as [number, number][]) { const top = y - hgt * sc; g.beginPath(); g.moveTo(x + (dx - 20) * s, y); g.quadraticCurveTo(x + (dx * 1.6 - 14) * s, (y + top) / 2, x + dx * 1.8 * s, top); g.quadraticCurveTo(x + (dx * 1.6 + 14) * s, (y + top) / 2, x + (dx + 20) * s, y); g.closePath(); g.fill(); g.stroke(); }
  g.restore(); };
/** a rope drawn as a line in the picture */
const rope = (g: CanvasRenderingContext2D, pts: P2[], w = 7) => { g.save(); g.lineCap = "round"; g.lineJoin = "round"; for (const [lw, col] of [[w + 5, INK], [w, "#c9a86a"]] as [number, string][]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); } g.restore(); };
/** a cargo net bag round a figure in the net: a rope mesh from its knees down, gathered at the hook above (picture space) */
const netBag = (g: CanvasRenderingContext2D, top: P2, bl: P2, br: P2) => { g.save(); g.lineCap = "round"; rope(g, [top, [top[0], top[1] - 2000]], 6);
  for (const [lw, col] of [[8, INK], [4, "#c9a86a"]] as [number, string][]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath();
    for (let i = 0; i <= 6; i++) { const b = mixP(bl, br, i / 6); g.moveTo(top[0], top[1]); g.quadraticCurveTo(b[0], (top[1] + b[1]) / 2, b[0], b[1]); }
    for (let j = 1; j <= 4; j++) { const v = 0.55 + j * 0.11; g.moveTo(lerp(top[0], bl[0], v), lerp(top[1], bl[1], v)); g.quadraticCurveTo((bl[0] + br[0]) / 2, lerp(top[1], bl[1], v) + 40, lerp(top[0], br[0], v), lerp(top[1], br[1], v)); }
    g.moveTo(bl[0], bl[1]); g.quadraticCurveTo((bl[0] + br[0]) / 2, bl[1] + 60, br[0], br[1]); g.stroke(); } g.restore(); };
/** a cork popped from a bottle (scale 0.85) whose base is at hand (design) of the figure at F: up and out of the top, turning; never back in */
const corkFly = (g: CanvasRenderingContext2D, F: Fr, hand: P2, u: number) => { const b = toPic(F, [hand[0] - 10, hand[1] - 112]), y = b[1] - 900 * u * F.k;
  if (u < 0.3) { g.save(); g.translate(b[0], b[1]); g.scale(F.k * 0.35, F.k * 0.35); fxBurstC(new Pen(g), u / 0.3, "#f4f0e0"); g.restore(); }      // (the pop at the neck)
  if (y < -60) return;
  g.save(); g.translate(b[0] + 120 * u * F.k, y); g.rotate(u * 6); g.scale(F.k, F.k); new Pen(g).poly([[-10, 0], [10, 0], [8, -22], [-8, -22]], "#c9a06a", 5); g.restore(); };
/** the cargo net seen from the front: two ropes from the hook down beside the body to a rim at the waist, the mesh only below the rim and under the feet
 *  (its front is open: no rope ever crosses a face) */
const netFront = (g: CanvasRenderingContext2D, top: P2, rl: P2, rr: P2, bl: P2, br: P2) => { const up = top[1] + 0.25 * (rl[1] - top[1]); rope(g, [top, [top[0], top[1] - 2000]], 6); rope(g, [top, [rl[0], up], rl], 5); rope(g, [top, [rr[0], up], rr], 5);      // (straight up beside the bodies, meeting above the heads)
  g.save(); g.lineCap = "round"; for (const [lw, col] of [[8, INK], [4, "#c9a86a"]] as [number, string][]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath();
    g.moveTo(rl[0], rl[1]); g.quadraticCurveTo((rl[0] + rr[0]) / 2, rl[1] + 30, rr[0], rr[1]);
    for (let i = 0; i <= 6; i++) { const a = mixP(rl, rr, i / 6), b = mixP(bl, br, i / 6); g.moveTo(a[0], a[1] + 15 * Math.sin((Math.PI * i) / 6)); g.lineTo(b[0], b[1] + 40 * Math.sin((Math.PI * i) / 6)); }
    for (let j = 1; j <= 3; j++) { const v = j / 4, a = mixP(rl, bl, v), b = mixP(rr, br, v); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + 30 + 20 * v, b[0], b[1]); }
    g.moveTo(bl[0], bl[1]); g.quadraticCurveTo((bl[0] + br[0]) / 2, bl[1] + 60, br[0], br[1]); g.stroke(); } g.restore(); };
/** tears running from the eyes (design space of the figure, its eyes near y 300) */
const tears = (p: Pen, t: number, fade: number) => { const hd = LAST_HEAD; p.g.save(); p.g.globalAlpha = fade; for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i * 0.5) % 1; p.ell(hd.x + sx * 0.5 * hd.a, hd.y - 0.05 * hd.b + 0.3 * hd.b * u, 7, 10, "#9fd4ff", 3); } p.g.restore(); };      // (from the eyes down the outer cheeks, clear of the mouth)

// ---- the cast ----
const BBH = 1.95, GOVH = 1.85, PASH = 1.6, LADH = 1.45;
const BB = (at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o: BLACKBEARD, h: BBH, seed: 11, sharp: true, at, f, ...x });
const GOV = (at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o: GOVERNOR, h: GOVH, seed: 23, sharp: true, at, f, ...x });
const PAS = (at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o: PASSENGER, h: PASH, seed: 37, sharp: true, at, f, ...x });
const LADA = (at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o: LAD, h: LADH, seed: 41, sharp: true, at, f, ...x });
const TOWNMAN: Outfit = { jacket: "#6a5a3a", pants: "#4a3a2a", boots: "#2a2220", hat: "tricorn", feather: false, build: "adult", buttons: "#c9a23a" };
const TOWNWOMAN: Outfit = { jacket: "#8a3a4a", pants: "#3a2a2a", boots: "#2a2220", hat: "bonnet", dress: "#8a3a4a", build: "adult" };
const TOWNBOY: Outfit = { jacket: "#4a6a8a", pants: "#6a5a44", boots: "#3a2a20", hat: "hair", hair: "#3a2a1a", build: "kid" };
const MERCHCAPT: Outfit = { jacket: "#2a3a5a", pants: "#d8d0c0", boots: "#1d1a20", hat: "tricorn", feather: false, build: "adult" };

// ---- s1 (0-1.3): "Blackbeard blockaded a city.": he flings his arm at the town across the water, his ships beyond; the matches smoke ----
const s1: Shot = { id: "s1", blur: 1.5, focus: 2.2, drift: [1.0, 1.05, -20, 0],
  actors: [BB(still(-1.5, 1.2), (t) => stand({ facing: 1, expr: "grin", reachR: mixP([520, 470], [610, 150], ease(t / 0.2)), headTilt: -3 + 2 * Math.sin(t * 3), look: 0.6 }))] };

// ---- s2 (1.3-2.0): the cannon beside him runs out with a thump and a puff, his hand on its breech ----
const S2C: V3 = [0.2, 1.6, 0];
const s2run = (t: number) => ease((t - 0.12) / 0.14);
const s2s = () => (pxm("s2", S2C) * 1.1) / 340;
const s2Breech = (t: number): P2 => { const c = proj("s2", S2C), s = s2s(); return [c[0] + (-150 + 140 * s2run(t)) * s, c[1] - 103 * s]; };
const s2BBF = frameOf("s2", -0.6, 1.5, BBH);
const s2: Shot = { id: "s2", blur: 1.5, focus: 1.6, drift: [1.04, 1.0, 0, 0],
  under: (g, t) => { const c = proj("s2", S2C), s = s2s(); cannon(g, [c[0], c[1]], s, s2run(t) * 140 / 60); },
  over: (g, t) => { if (t < 0.26) return; const c = proj("s2", S2C), s = s2s(), m: P2 = [c[0] + (190 + 140) * s + 40 * s, c[1] - 94 * s]; smoke(g, m[0], m[1], clamp((t - 0.26) / 0.44), 40 * s); },
  actors: [BB(still(-0.6, 1.5), (t) => stand({ facing: 1, expr: t < 0.27 ? "stern" : "laugh", look: 0.8, reachR: t < 0.18 ? toDes(s2BBF, s2Breech(t)) : mixP(toDes(s2BBF, s2Breech(0.18)), [480, 600], ease((t - 0.18) / 0.15)), reachFront: false }),      /* (he shoves, and lets the gun run on) */
    { hold: (p, h) => fist(p, h[1]) })] };

// ---- s3 (2.0-3.8): "His ransom? Medicine.": close, he holds up a small medicine bottle beside his head, pulls the cork, sniffs the whiff, grins ----
const S3HAND: P2 = [470, 400];
const s3: Shot = { id: "s3", blur: 2, focus: 1.3, drift: [1.0, 1.06, 0, 10],
  actors: [BB(still(-0.8, 1.6), (t) => stand({ facing: -1, expr: t < 0.55 ? "neutral" : t < 1.2 ? "sniff" : "grin", look: 0.9 * (1 - ease((t - 1.05) / 0.2)),
      headTilt: 5 * ease((t - 0.5) / 0.15) * (1 - ease((t - 1.1) / 0.15)), reachR: mixP([490, 660], S3HAND, ease(t / 0.3)), reachFront: false }),
    { hold: (p, h, t) => { medBottle(p, h[1], -6, 0.85, t > 0.5); fist(p, h[1]); if (t > 0.5) whiff(p.g, h[1][0] - 10, h[1][1] - 100, (t - 0.5) / 1.1, 0.9, 0); } })],
  over: (g, t) => { if (t > 0.5 && t < 0.9) corkFly(g, frameOf("s3", -0.8, 1.6, BBH), S3HAND, (t - 0.5) / 0.4); } };

// ---- s4 (3.8-5.5): "In May 1718, his pirate ships ...": his hand slides four ship tokens across the mouth of the harbour on the chart ----
const TOK0: P2[] = [[-0.3, 0.38], [-0.08, 0.42], [0.14, 0.37], [0.34, 0.41]], TOK1: P2[] = [[-0.3, 0.2], [-0.1, 0.2], [0.1, 0.2], [0.3, 0.2]];
const S4A = 0.12, S4SL = 0.2, S4RET = 0.12, S4OFF: P2 = [0.55, 1.5];      // (each token slid 0.2 s under his hand, then 0.12 s back to the next)
const s4tok = (k: number, t: number) => ease((t - S4A - (S4SL + S4RET) * k) / S4SL);
const s4hand = (t: number): P2 => { if (t < S4A) return mixP(S4OFF, TOK0[0], ease(t / S4A)); const per = S4SL + S4RET, k = Math.min(3, Math.floor((t - S4A) / per)), lc = t - S4A - per * k;
  if (lc < S4SL) return mixP(TOK0[k], TOK1[k], ease(lc / S4SL)); return k < 3 ? mixP(TOK1[k], TOK0[k + 1], ease((lc - S4SL) / S4RET)) : mixP(TOK1[3], S4OFF, ease((lc - S4SL) / 0.3)); };
const s4: Shot = { id: "s4", blur: 1.5, focus: 1, drift: [1.0, 1.04, 0, 0], actors: [], extraZones: () => [[140, 480, 940, 1520]],
  over: (g, t) => { const toks = TOK0.map((a, k) => mixP(a, TOK1[k], s4tok(k, t))); chart(g, 540, 1000, 780, toks, s4hand(t)); } };

// ---- s5 (5.5-7.0): from the town's wharf: the four ships in a line; townsfolk point at them and step back once ----
const s5step = (t: number) => ease((t - 0.45) / 0.5) * 2;      // (two steps back, 0.5 m)
const s5: Shot = { id: "s5", blur: 1.5, focus: 3, drift: [1.0, 1.05, 0, 0],
  actors: [
    { o: TOWNMAN, h: 1.75, seed: 131, sharp: true, at: (t) => [7.46 + 0.14 * s5step(t), 92.12 + 0.26 * s5step(t)], f: (t) => stand({ facing: -1, expr: "shock", reachL: mixP([110, 650], [-20, 330], ease(t / 0.2)), reachFront: false, mode: t > 0.45 && t < 0.95 ? "march" : "stand", phase: (t - 0.45) * 2, lift: 50 }) },
    { o: TOWNWOMAN, h: 1.6, seed: 137, sharp: true, at: (t) => [6.94 + 0.12 * s5step(t - 0.1), 91.84 + 0.22 * s5step(t - 0.1)], f: (t) => stand({ facing: -1, expr: "shock", cheer: t > 0.5 ? 0.6 : 0.3, mode: t > 0.55 && t < 1.05 ? "march" : "stand", phase: (t - 0.55) * 2, lift: 50 }) },
    { o: TOWNBOY, h: 1.3, seed: 139, sharp: true, at: still(7.31, 92.58), f: (t) => stand({ facing: -1, expr: t < 0.6 ? "nervous" : "shock", point: 0.001, reachL: [80, 300 + 30 * Math.sin(t * 9)] }) },
  ] };

// ---- s6 (7.0-8.2): "... for about a week": the sun crosses the sky twice, fast; the sky darkens and brightens; the ships stay ----
const s6: Shot = { id: "s6", blur: 1.5, focus: 30, drift: [1.0, 1.02, 0, 0], actors: [],
  under: (g, t) => { const ph = (t / 1.2) * 2, u = ph % 1, x = lerp(-120, 1200, u), y = 560 - 420 * Math.sin(Math.PI * u), day = Math.sin(Math.PI * u);
    g.save(); g.fillStyle = `rgba(10,16,48,${(0.62 * (1 - day)).toFixed(3)})`; g.fillRect(0, 0, 1080, 1920);
    if (day < 0.5) { g.globalAlpha = 1 - day * 2; g.fillStyle = "#f4f2e6"; for (let i = 0; i < 30; i++) g.fillRect((i * 337) % 1080, (i * 191) % 700, 5, 5); g.globalAlpha = 1; }
    g.globalAlpha = clamp((day - 0.35) / 0.2); const p = new Pen(g); p.ell(x, y, 70, 70, "#ffd24a", 8); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28; p.stroke([[x + Math.cos(a) * 90, y + Math.sin(a) * 90], [x + Math.cos(a) * 120, y + Math.sin(a) * 120]], 8, "#ffd24a"); } g.restore(); } };

// ---- s7 (8.2-9.25): "... a week.": the lad yawns and chalks the seventh mark on a slate nailed to the mast ----
const S7SL: V3 = [0.48, 0.06, 1.3];
const s7Mark = (t: number) => ease((t - 0.45) / 0.4);
const s7Hand = (t: number): P2 => { const c = proj("s7", S7SL), w = pxm("s7", S7SL) * 0.5, x = c[0] - w * 0.38 + 6 * w * 0.11; return [x, c[1] - w * 0.62 * 0.3 + w * 0.62 * 0.6 * s7Mark(t)]; };
const s7: Shot = { id: "s7", blur: 1.5, focus: 1.6, drift: [1.0, 1.04, 0, 0],
  under: (g, t) => { const c = proj("s7", S7SL), w = pxm("s7", S7SL) * 0.5; slate(g, [c[0], c[1]], w, 7, s7Mark(t)); },
  actors: [LADA(still(0.12, -0.26), (t) => { const F = frameOf("s7", 0.12, -0.26, LADH), y = Math.sin(Math.PI * clamp(t / 0.4)); return stand({ facing: 1, expr: t < 0.4 ? "yawn" : "neutral", look: 1, reachL: mixP([110, 640], [70, 330], y), reachR: t < 0.3 ? mixP([490, 640], [530, 330], y) : mixP([490 + 40 * (1 - ease((t - 0.3) / 0.15)), 640 - 310 * (1 - ease((t - 0.3) / 0.15))], toDes(F, s7Hand(t)), ease((t - 0.3) / 0.15)), reachFront: false }); },      /* (both arms stretched in the yawn, eased down; the right hand on to the slate) */
    { hold: (p, h, t) => { if (t >= 0.35) { p.poly([[h[1][0] - 6, h[1][1] - 30], [h[1][0] + 6, h[1][1] - 30], [h[1][0] + 6, h[1][1]], [h[1][0] - 6, h[1][1]]], "#f4f2ea", 3); fist(p, h[1]); } } })] };

// ---- s8 (9.25-10.35): "Ships trying to come in or get out": the gunner touches his taper to the cannon's breech; it fires toward the merchant at
//      the left; a warning shot splashes up in front of its bow ----
const u8 = (t: number) => clamp((t - 0.3) / 0.7);
const S8C: V3 = [4.48, -1.31, 0];      // (the cannon beside the gunner, further off, its muzzle toward the merchant at the left)
const S8G: [number, number] = [3.53, -1.27], s8GF = frameOf("s8", S8G[0], S8G[1], 1.7);
const s8s = () => (pxm("s8", S8C) * 1.1) / 340;      // (a smaller gun, 1.1 m: the whole of it in the picture)
const s8Breech = (): P2 => { const c = proj("s8", S8C), s = s8s(); return [c[0] + 150 * s, c[1] - 103 * s]; };
/** his hand where the taper's flame (104 along it at -60 degrees) sits on the breech's touch-hole */
const s8Hold = (): P2 => { const b = toDes(s8GF, s8Breech()), a = (-60 * Math.PI) / 180; return [b[0] - 104 * Math.sin(a), b[1] + 104 * Math.cos(a)]; };
const s8: Shot = { id: "s8", blur: 1.5, focus: 2.6, drift: [1.0, 1.05, 0, 0],
  under: (g, t) => { const c = proj("s8", S8C), s = s8s(); cannon(g, [c[0], c[1]], s, -0.5 * Math.sin(Math.PI * clamp((t - 0.3) / 0.3)), -1);      // (the recoil: back and in again)
    if (t > 0.45) { const w = proj("s8", [50, -24, -1.4]); splash(g, w[0], w[1], clamp((t - 0.45) / 0.6), 0.8); } },
  over: (g, t) => { const c = proj("s8", S8C), s = s8s(), m: P2 = [c[0] - 210 * s, c[1] - 94 * s];
    if (t > 0.3 && t < 0.42) { g.save(); g.translate(m[0] - 70 * s, m[1]); const p = new Pen(g); g.scale(s * 0.7, s * 0.7); fxBurstC(p, (t - 0.3) / 0.12, "#ffcf5a"); g.restore(); }
    if (t > 0.3) smoke(g, m[0] + 30 * s * u8(t), m[1], u8(t), 40 * s); },      /* (the smoke from the muzzle drifts back over the barrel, inside the picture) */
  actors: [{ o: GUNNER2, h: 1.7, seed: 71, sharp: true, at: still(S8G[0], S8G[1]), f: (t) => stand({ facing: -1, expr: t < 0.3 ? "stern" : "laugh", look: -1, reachL: t < 0.3 ? mixP([150, 640], s8Hold(), ease(t / 0.2)) : mixP(s8Hold(), [120, 560], ease((t - 0.3) / 0.15)), reachFront: true }),
    hold: (p, h, t) => { taper(p, h[0], -60, t); fist(p, h[0]); } }] };

// ---- s9 (10.35-11.15): "... get out were ...": a white flag runs up the merchant's halyard; its captain throws up his hands ----
const s9: Shot = { id: "s9", blur: 0.8, focus: 60, drift: [1.0, 1.03, 0, 0], actors: [],
  over: (g, t) => { g.save(); g.strokeStyle = "#2a2a30"; g.lineWidth = 4; g.beginPath(); g.moveTo(596, 1262); g.lineTo(596, 600); g.stroke(); g.restore();      // (the halyard)
    const up = ease(t / 0.5), q: P2 = [598, lerp(1080, 620, up)]; whiteFlag(g, q, 150, t);
    const k = 0.34, cx = 520, line = 300 + (596 - cx) / k, haul = t < 0.5, ph = t * 9, hu = ease((t - 0.5) / 0.15);
    const hl: P2 = mixP([line - 8, 330 + 120 * (0.5 + 0.5 * Math.sin(ph))], [140, 120], hu), hr: P2 = mixP([line + 8, 330 + 120 * (0.5 - 0.5 * Math.sin(ph))], [460, 120], hu);      // (hand over hand on the halyard, then both hands up)
    g.save(); g.beginPath(); g.rect(0, 0, 1080, 1262); g.clip(); g.translate(cx, 1330); g.scale(k, k); g.translate(-300, -985); const pc = new Pen(g); bodyFront(pc, MERCHCAPT, stand({ facing: 1, expr: haul ? "pained" : "shock", seed: 149, reachL: hl, reachR: hr, reachFront: true })); if (haul) { fist(pc, hl); fist(pc, hr); } g.restore(); } };

// ---- s10 (11.15-11.9): "seized": grappling hooks fly over the merchant's rail alongside and the ropes go taut ----
const S10P: [number, number][] = [[1.5, 1.55], [2.35, 1.45]];
const S10T: P2[] = [[430, 845], [680, 850]];      // (the captured ship's gunwale in the plate, in the gap between the two)
const S10T0 = [0.1, 0.2], S10UP: P2[] = [[540, 160], [60, 160]], S10WIND: P2[] = [[470, 330], [130, 330]], S10REST: P2[] = [[470, 560], [130, 560]];
const s10Arm = (i: number, t: number): P2 => t < S10T0[i] ? mixP(S10WIND[i], S10UP[i], ease(t / S10T0[i])) : mixP(S10UP[i], S10REST[i], ease((t - S10T0[i] - 0.12) / 0.25));
const s10: Shot = { id: "s10", blur: 1.5, focus: 2, drift: [1.0, 1.05, 0, 0],
  actors: S10P.map((q, i): Actor => ({ o: hand(i + 1), h: 1.72, seed: 83 + 14 * i, sharp: true, at: still(q[0], q[1]), f: (t) => stand({ facing: i ? -1 : 1, expr: t < 0.4 ? "grin" : "laugh", reachR: i ? undefined : s10Arm(0, t), reachL: i ? s10Arm(1, t) : undefined }) })),
  under: (g, t) => S10P.forEach((q, i) => { const F = frameOf("s10", q[0], q[1], 1.72), t0 = S10T0[i], u = clamp((t - t0) / 0.3), tgt = S10T[i], hd = toPic(F, s10Arm(i, t)), st = toPic(F, S10UP[i]);
    if (t < t0) { grapnel(g, hd, 20, 1.3 * F.k); return; }      // (in his hand, behind it, before the throw)
    const pos: P2 = [lerp(st[0], tgt[0], u), lerp(st[1], tgt[1], u) - 300 * Math.sin(Math.PI * u)], taut = clamp((t - t0 - 0.3) / 0.12);
    rope(g, taut > 0 ? [hd, tgt] : [hd, [(hd[0] + pos[0]) / 2, Math.max(hd[1], pos[1]) + 60 * (1 - u)], pos], 5); grapnel(g, pos, 20 + 300 * u, 1.3 * F.k); }) };

// ---- s11 (11.9-13.0): "Another one, Captain!": the lad spins round from his slate, beaming, chalk up ----
const s11Mark = (t: number) => ease((t - 0.08) / 0.4);      // (the eighth mark, drawn during "Another one")
const s11Hand = (t: number): P2 => { const c = proj("s11", S7SL), w = pxm("s11", S7SL) * 0.5, h = w * 0.62; return [c[0] - w * 0.38 + 7 * w * 0.11, c[1] - h * 0.3 + h * 0.6 * s11Mark(t)]; };
const S11X = 0.92, S11Y = -0.24, S11LIFT = 0.45;      // (v13: he stands on a keg right of the slate, at its height, and chalks with his left hand: his arm keeps its length)
const s11: Shot = { id: "s11", blur: 2, focus: 1.3, drift: [1.0, 1.06, 0, 0],
  under: (g, t) => { const c = proj("s11", S7SL), w = pxm("s11", S7SL) * 0.5; slate(g, [c[0], c[1]], w, 8, s11Mark(t));      /* (the slate on the mast, as in s7; he adds the eighth mark) */
    const f0 = proj("s11", [S11X, S11Y, 0]), kc = proj("s11", [S11X, S11Y, S11LIFT / 2]), sk = pxm("s11", [S11X, S11Y, 0]) * S11LIFT / 92, rx = 0.3 * pxm("s11", [S11X, S11Y, 0]);
    g.save(); g.translate(f0[0], f0[1]); g.scale(1, 0.28); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, "rgba(5,4,10,0.5)"); gr.addColorStop(1, "rgba(5,4,10,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 2 * Math.PI); g.fill(); g.restore();
    keg(new Pen(g), [kc[0], kc[1]], sk); },      /* (the keg he stands on, its shadow on the deck) */
  actors: [LADA(still(S11X, S11Y), (t) => { const F = frameOf("s11", S11X, S11Y, LADH, S11LIFT), at = toDes(F, s11Hand(t));
      return stand({ facing: t < 0.55 ? -1 : 0, expr: t < 0.5 ? "grin" : "laugh", look: t < 0.55 ? -1 : 0, reachL: at, reachFront: false, armKeep: true, headTilt: 6 * Math.sin(t * 10) * ease((t - 0.63) / 0.15) }); },
    { lift: () => S11LIFT, floor: () => S11LIFT, talk: (t) => talkOf(["w4"], t + 11.9), hold: (p, h) => { p.poly([[h[0][0] - 6, h[0][1] - 30], [h[0][0] + 6, h[0][1] - 30], [h[0][0] + 6, h[0][1]], [h[0][0] - 6, h[0][1]]], "#f4f2ea", 3); fist(p, h[0]); } })] };      /* (the chalk in his fist in every frame; after the mark it stays on the slate's lower right while he laughs) */

// ---- s12 (13.0-14.2): "He took hostages and ...": the passenger and two sailors, hands up; Blackbeard leans in and looks them over ----
const s12: Shot = { id: "s12", blur: 1.5, focus: 2.6, drift: [1.0, 1.04, -30, 0],
  actors: [
    { o: SAILOR1, h: 1.72, seed: 53, sharp: true, at: still(-1.42, 1.62), f: (t) => stand({ facing: 1, expr: "nervous", reachL: [140, 10 + 10 * Math.sin(t * 8)], reachR: [460, 10 + 10 * Math.sin(t * 8 + 1)] }) },
    { o: SAILOR2, h: 1.7, seed: 67, sharp: true, at: still(-0.49, 0.92), f: (t) => stand({ facing: 1, expr: "shock", reachL: [215, 0 + 10 * Math.sin(t * 7)], reachR: [385, 0 + 10 * Math.sin(t * 7 + 2)] }) },
    PAS(still(-1.15, 1.1), (t) => stand({ facing: 1, expr: "nervous", look: t > 0.6 ? 1 : 0, reachL: [150, 40 + 10 * Math.sin(t * 9)], reachR: [450, 40 + 10 * Math.sin(t * 9 + 1)] })),
    BB(still(0.05, 0.55), (t) => stand({ facing: -1, expr: "stern", look: -1 + 0.4 * Math.sin(t * 5), headTilt: lerp(0, -3, ease(t / 0.6)) })),      /* (he looks them up and down: his eyes, no lean into the sailor's arm) */
  ] };

// ---- s13 (14.2-15.5): "... held them for ransom.": the passenger sits down hard on a coil of rope; his wig slips over one eye; he pushes it back ----
const S13C: V3 = [-0.86, 1.4, 0];      // (the coil just behind his feet, away from the lens: he sits on it, his legs in front of it)
/** the wig's left side where his hand meets it (from the head the toon draws in that pose) */
const s13Wig = (t: number): P2 => { const hd = headOf(PASSENGER, { mode: "sit", sitK: s13sit(t), light: L0, facing: 1 }); return [hd.x - 0.95 * hd.a, hd.y - 0.45 * hd.b]; };
const s13sit = (t: number) => lerp(0.55, 1, ease(t / 0.12));      // (the shot opens mid-drop: he lands on the coil at 0.12 s)
const s13: Shot = { id: "s13", blur: 1.5, focus: 2, drift: [1.0, 1.05, 0, 0],
  under: (g) => { const c = proj("s13", S13C), r = pxm("s13", S13C) * 0.34; ropeCoil(g, [c[0], c[1]], r, r * 0.3); },
  actors: [PAS(still(-1.0, 1.2), (t) => { const slip = clamp((t - 0.16) / 0.1) * (1 - ease((t - 0.8) / 0.25)), push = t > 0.7 && t < 1.1;
    return { mode: "sit", sitK: s13sit(t), light: L0, facing: 1, expr: t < 0.16 ? "shock" : t < 0.8 ? "dazed" : "nervous", hatOff: slip > 0.001 ? [30 * slip, 20 * slip, 16 * slip] : undefined,      /* (the wig over his right eye only) */
      reachL: mixP(handsOf(PASSENGER, { mode: "sit", sitK: s13sit(t), light: L0, facing: 1 })[0], s13Wig(t), ease((t - 0.66) / 0.18) * (1 - ease((t - 0.98) / 0.18))), reachFront: false }; },      /* (always the same arm: from where it hangs, up to the wig and back) */
    { hold: (p, h) => { const A = LAST_ARMS[0]; if (A) { const c = curve(A[0], A[1], A[2]); p.stroke(c, 17, INK); p.stroke(c, 10, PASSENGER.jacket); } fist(p, h[0]); },      /* (his left arm drawn over the wig's curls all through the shot) */      /* (his arm over the curls, shoulder to hand) */      /* (his hand drawn over the wig's curls while it pushes the wig back) */
      fx: (p, t) => { if (t > 0.12 && t < 0.85) { const f = 1 - clamp((t - 0.6) / 0.25); p.g.save(); p.g.globalAlpha = f; p.g.translate(0, LAST_HEAD.y - LAST_HEAD.b - 120 - 60 * (1 - f)); fxStars(p, Math.min(1, (t - 0.12) / 0.58)); p.g.restore(); } } })] };      /* (the stars float up and fade) */

// ---- s14 (15.5-16.35): "Then he sent his ...": hands: a quill writes the demand, a seal presses the wax, the note is rolled ----
const S14W = 820, S14L: [number, number, number][] = [[0, -0.6, -0.45], [1, -0.25, 0.0], [2, 0.12, 0.27]];      // (line, from, to: the pen's times per line; between them it travels. v13: the shot opens as he finishes "OF"; no hand step over 150 px a frame)
const soft = (u: number) => 0.5 * clamp(u) + 0.5 * ease(u);      // (v13: a gentler ease, its top speed 1.25 times the mean)
const s14Ink = (t: number) => { const n = NOTE_LINES.map((l) => l.length), tot = n[0] + n[1] + n[2]; let c = 0; S14L.forEach(([i, a, b]) => { c += n[i] * clamp((t - a) / (b - a)); }); return c / tot; };
const s14Nib = (g: CanvasRenderingContext2D, t: number): P2 => { const n = NOTE_LINES.map((l) => l.length); for (let j = 0; j < 3; j++) { const [i, a, b] = S14L[j];
    if (t <= b) { if (t < a) { const pe = noteNib(g, S14W, S14L[j - 1][0], n[S14L[j - 1][0]]), ps = noteNib(g, S14W, i, 0), pa = S14L[j - 1][2]; return mixP(pe, ps, soft((t - pa) / (a - pa))); }
      const q = n[i] * clamp((t - a) / (b - a)), q0 = Math.floor(q), q1 = Math.min(n[i], q0 + 1); return mixP(noteNib(g, S14W, i, q0), noteNib(g, S14W, i, q1), q - q0); } }      /* (the nib glides between the letters) */
  return noteNib(g, S14W, 2, n[2]); };
const S14Q: P2 = [90, -125];      // (his hand on the quill, a third of the way up from its nib)
const S14QREST: P2 = [540 + 0.08 * 820, 960 + 0.33 * 820], S14SEAL: P2 = [540 + 0.32 * 820, 960 + 0.22 * 820], S14STAMP: P2 = [540 + 0.47 * 820, 960 + 0.33 * 820];      // (the quill laid at the right margin; the seal's place; the stamp standing beside the note)
const s14Ends = (t: number): [P2, P2] => { const roll = 1 - ease((t - 0.72) / 0.13) * 0.94, hh = (820 * 0.7 / 2) * Math.max(0.06, roll); return [[540 - 0.3 * 820, 960 + hh], [540 + 0.3 * 820, 960 + hh]]; };
const s14: Shot = { id: "s14", blur: 1.5, focus: 1, drift: [1.02, 1.0, 0, 0], actors: [], extraZones: () => [[100, 520, 980, 1480]],
  over: (g, t) => { const roll = 1 - ease((t - 0.72) / 0.13) * 0.94; note(g, 540, 960, S14W, roll, s14Ink(t), t > 0.655);
    const p = new Pen(g), sleeve = (h: P2, ang = -28) => sleeveHand(g, h, 1990 - h[1], ang), nibAt = (tt: number): P2 => { const nb = s14Nib(g, Math.min(tt, 0.27)); return [540 + nb[0], 960 + nb[1] + 8]; };
    // (the quill: in his hand while he writes, carried to the margin and laid there)
    const lay = soft((t - 0.27) / 0.17), qa = lerp(25, -75, lay), qp: P2 = t < 0.27 ? nibAt(t) : mixP(nibAt(0.27), S14QREST, lay);      /* (the quill laid down over five frames, at rest by 0.44 s as in v12) */ quill(p, qp, qa, 3.2);      /* (laid flat on the note, pointing left) */
    // (the stamp: standing beside the note till he takes it; pressed on the seal; back beside the note)
    const stampAt: P2 = t < 0.6 ? S14STAMP : t < 0.65 ? mixP(S14STAMP, S14SEAL, ease((t - 0.6) / 0.05)) : mixP(S14SEAL, S14STAMP, ease((t - 0.67) / 0.05)), lift = t > 0.6 && t < 0.72 ? 60 * (1 - Math.sin(Math.PI * clamp((t - 0.6) / 0.12))) : 0;
    const st: P2 = [stampAt[0], stampAt[1] - lift]; stamp(p, st, 2.6);
    // (his right hand along one path: on the quill, to the stamp's handle, back to the note's right end; his left hand comes in for the roll)
    const qh = (pt: P2, a = 25): P2 => { const r = ((a - 25) * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r); return [pt[0] + S14Q[0] * c - S14Q[1] * sn, pt[1] + S14Q[0] * sn + S14Q[1] * c]; },      /* (his grip on the quill, turning with it) */ handle = (pt: P2): P2 => [pt[0], pt[1] - 234], ends = s14Ends(t);
    const rh: P2 = t < 0.44 ? qh(qp, qa) : t < 0.6 ? mixP(qh(S14QREST, -75), handle(S14STAMP), soft((t - 0.44) / 0.16)) : t < 0.72 ? handle(st) : mixP(handle(S14STAMP), ends[1], ease((t - 0.72) / 0.1));      /* (from the quill to the stamp over five frames) */
    sleeve(rh); if (t > 0.56) { const lh = mixP([330, 1700], ends[0], soft((t - 0.56) / 0.18)); sleeve(lh, 28); armlog("hands", [rh, lh]); } else armlog("hands", [rh]); } };      /* (the left hand comes in from the near edge over 4 frames) */

// ---- s15 (16.35-17.5): "... demand ashore.": from the water: Blackbeard hands the rolled note down to the passenger in the cargo net, who is
//      lowered to the longboat where a pirate rower waits ----
const S15RAIL = (id: string) => proj(id, [0.8, -2.25, 0.8])[1];
const railClip = (id: string) => (): P2[] => { const y = S15RAIL(id); return [[0, -200], [1080, -200], [1080, y], [0, y]]; };
const netY = (t: number) => lerp(0.5, -1.4, ease((t - 0.32) / 0.65));
/** the picture above the boat's near gunwale (a figure in the boat shows only above it) */
const boatClip = (id: string) => (): P2[] => { const a = proj(id, [-2.0, -4.13, -0.94]), b = proj(id, [2.4, -4.13, -0.94]); return [[-200, -200], [1280, -200], [1280, b[1] - 3], [-200, a[1] - 3]]; };      // (on the rim's top edge)
const ROWER = (id: string): Actor => ({ o: hand(5), h: 1.68, seed: 151, sharp: true, at: still(-0.75, -3.45), lift: () => -1.17, floor: () => -1.17, clip: boatClip(id), f: (t) => ({ mode: "sit", light: L0, facing: 1, expr: "grin", look: Math.sin(t * 3), reachL: [200, 760], reachR: [400, 760], reachFront: true }),
  hold: (p, h) => { fist(p, h[0]); fist(p, h[1]); } });
const netActor = (id: string, o: Outfit, seed: number, h: number, x: number, f: (t: number) => FrontOpts, lift: (t: number) => number, hold?: Actor["hold"]): Actor => ({ o, h, seed, sharp: true, at: still(x, -3.35), lift, floor: lift, f, hold, clip: () => boatClip(id)() });
const netOver = (id: string, xs: [number, number], lift: (t: number) => number) => (g: CanvasRenderingContext2D, t: number) => { const z = lift(t), cx = (xs[0] + xs[1]) / 2;
  const P = (x: number, zz: number): P2 => { const q = proj(id, [x, -3.35, zz]); return [q[0], q[1]]; };
  g.save(); g.beginPath(); boatClip(id)().forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip();
  netFront(g, P(cx, z + 2.4), P(xs[0] - 0.42, z + 0.75), P(xs[1] + 0.42, z + 0.75), P(xs[0] - 0.32, z - 0.05), P(xs[1] + 0.32, z - 0.05)); g.restore();
  if (z < -0.95) { const top = P(cx, z + 2.4), rl = P(xs[0] - 0.42, z + 0.75), rr = P(xs[1] + 0.42, z + 0.75); const up = top[1] + 0.25 * (rl[1] - top[1]); rope(g, [top, [top[0], top[1] - 2000]], 6); rope(g, [top, [rl[0], up], rl], 5); rope(g, [top, [rr[0], up], rr], 5); } };      // (its hook ropes above the gunwale)
const S15BB: [number, number] = [1.3, -1.95];
const s15PasF = (t: number) => frameOf("s15", 0.6, -3.35, PASH, netY(t));
const S15GIVE: P2 = [520, 430];      // (the passenger's raised right hand, his design space: where the note changes hands)
const s15BBReach = (t: number): P2 => { const F = frameOf("s15", S15BB[0], S15BB[1], BBH), m = toDes(F, toPic(s15PasF(t), S15GIVE)), rest: P2 = [100, 660];
  return t < 0.28 ? mixP(rest, m, ease(t / 0.2)) : mixP(m, rest, ease((t - 0.3) / 0.2)); };
const noteRoll = (p: Pen, h: P2) => { p.g.save(); p.g.translate(h[0], h[1] - 20); p.g.rotate(0.4); new Pen(p.g).poly([[-14, -60], [14, -60], [14, 60], [-14, 60]], "#f1e4c4", 5); p.g.restore(); };
const s15: Shot = { id: "s15", blur: 1.2, focus: 6, drift: [1.0, 1.04, 0, 0],
  actors: [BB(still(S15BB[0], S15BB[1]), (t) => stand({ facing: -1, expr: "grin", look: -1, reachL: s15BBReach(t), reachFront: false }),
      { clip: railClip("s15"), hold: (p, h, t) => { if (t < 0.28) { noteRoll(p, h[0]); fist(p, h[0]); } } }),
    netActor("s15", PASSENGER, 37, PASH, 0.6, (t) => stand({ facing: 1, expr: t < 0.3 ? "nervous" : "shock", reachR: t < 0.3 ? S15GIVE : mixP(S15GIVE, [480, 330], ease((t - 0.3) / 0.2)) }), netY,
      (p, h, t) => { if (t >= 0.28) noteRoll(p, h[1]); fist(p, h[1]); }),
    ROWER("s15")],
  over: netOver("s15", [0.6, 0.6], netY) };

// ---- s16 (17.5-19.1): "His price for the hostages:": the governor's office; he unrolls the note as the camera pushes in ----
const desk = (id: string, backY = 0.35) => (g: CanvasRenderingContext2D) => { const a = proj(id, [99.1, -0.15, 0]), b = proj(id, [100.9, -0.15, 0]), at = proj(id, [99.1, -0.15, 0.78]), bt = proj(id, [100.9, -0.15, 0.78]), back = proj(id, [99.2, backY, 0.78]), back2 = proj(id, [100.8, backY, 0.78]);
  const p = new Pen(g); p.poly([[at[0], at[1]], [bt[0], bt[1]], [back2[0], back2[1]], [back[0], back[1]]], "#8a5a32", 8); p.poly([[a[0], a[1]], [b[0], b[1]], [bt[0], bt[1]], [at[0], at[1]]], "#6a4024", 8);
  for (const u of [0.25, 0.75]) { const q = mixP([at[0], at[1]], [bt[0], bt[1]], u), r = mixP([a[0], a[1]], [b[0], b[1]], u); p.poly([[q[0] - 60, q[1] + 40], [q[0] + 60, q[1] + 40], [r[0] + 60, r[1] - 40], [r[0] - 60, r[1] - 40]], "#7a4a2a", 5); p.dot(q[0], (q[1] + r[1]) / 2, 9, GOLD); } };
const govNote = (p: Pen, h: P2[], u: number) => { const c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 + 60 * u]; note(p.g, c[0], c[1], Math.max(120, Math.abs(h[1][0] - h[0][0]) + 40), u, 1, true); fist(p, h[0]); fist(p, h[1]); };
const s16: Shot = { id: "s16", blur: 1.2, focus: 2, drift: [1.0, 1.14, 0, 40],
  actors: [GOV(still(100.0, 0.55), (t) => { const u = ease((t - 0.15) / 0.5); return stand({ facing: 0, expr: t < 0.7 ? "neutral" : "stern", look: 0, reachL: [lerp(270, 150, u), 560], reachR: [lerp(330, 450, u), 560], reachFront: true }); },
    { hold: (p, h, t) => govNote(p, h, 0.06 + 0.94 * ease((t - 0.15) / 0.5)) })],
  over: desk("s16") };
// ---- s16b (19.1-20.35): "... one chest of medicine.": the note itself, held in his hands ----
const s16b: Shot = { id: "s16b", blur: 10, focus: 2, drift: [1.0, 1.03, 0, 0], actors: [], tint: "rgba(20,14,8,0.25)", extraZones: () => [[60, 560, 1020, 1420]],
  over: (g, t) => { note(g, 540, 980, 900, 1, 1, true); const p = new Pen(g); for (const sx of [-1, 1]) { const x = 540 + sx * 470, y = 980 + 40 * Math.sin(t * 2); p.poly([[x - 40 * sx, y + 30], [x + 120 * sx, y + 80], [x + 140 * sx, y + 400], [x + 10 * sx, y + 400]], "#2f4f8f", 8); p.dot(x, y, 52, INK); p.dot(x, y, 45, "#ffdcbc"); }
    const r = clamp((t - 0.05) / 0.25); if (r > 0) { g.save(); g.globalAlpha = r; g.strokeStyle = "#3f7a5a"; g.lineWidth = 10; g.beginPath(); g.ellipse(540, 980 - 900 * 0.12 + 900 * 0.13 * 2 - 30, 330, 70, 0, 0, 7); g.stroke(); g.restore(); } } };
// ---- s17 (20.35-21.4): "...Medicine?": close: the governor's brows shoot up ----
const s17: Shot = { id: "s17", blur: 1.5, focus: 1.2, drift: [1.0, 1.08, 0, 30],
  actors: [GOV(still(100.0, 0.55), (t) => stand({ facing: 0, expr: t < 0.12 ? "stern" : "doubt", headTilt: 6 * ease((t - 0.1) / 0.15), look: 0.3, reachL: [180, 720], reachR: [420, 720], reachFront: true }),
    { talk: (t) => talkOf(["d8"], t + 20.35), hold: (p, h) => govNote(p, h, 1) })], over: desk("s17") };

/** the scabbard's mouth at his right hip (design space): the scabbard hangs from it down and back; the blade shows only between the hilt and the mouth */
const S18M: P2 = [415, 610], S18AX: P2 = [0.25, 0.968];      // (the scabbard's axis, down and a little out; the hilt is drawn back along it: the blade stays straight)      // (at his right hip, just under the sash)
const s18Draw = (p: Pen, hd: P2) => { const tip: P2 = [S18M[0] + S18AX[0] * 215, S18M[1] + S18AX[1] * 215]; p.stroke([[S18M[0] - 20, S18M[1] - 40], [S18M[0] + 4, S18M[1] + 30]], 14, "#2a1a10"); p.stroke([S18M, tip], 30, INK);      /* (a leather frog from the sash holds it) */ p.stroke([S18M, tip], 22, "#4a2e1a"); p.dot(tip[0], tip[1], 14, GOLD);
  const vx = S18M[0] - hd[0], vy = S18M[1] - hd[1], L = Math.hypot(vx, vy), ang = (Math.atan2(vx, -vy) * 180) / Math.PI; cutlass(p, hd, ang, Math.max(0.02, (L + 6) / 230)); p.ell(S18M[0], S18M[1], 18, 10, GOLD, 4); fist(p, hd); };      // (the scabbard, the drawn part of the blade, the brass mouth over its end, his fist on the hilt)
/** the cutlass sheathed in its scabbard at his hip (s19: as he left it at the end of s18) */
const s18Sheathed = (p: Pen) => { const tip: P2 = [S18M[0] + S18AX[0] * 215, S18M[1] + S18AX[1] * 215]; p.stroke([[S18M[0] - 20, S18M[1] - 40], [S18M[0] + 4, S18M[1] + 30]], 14, "#2a1a10"); p.stroke([S18M, tip], 30, INK); p.stroke([S18M, tip], 22, "#4a2e1a"); p.dot(tip[0], tip[1], 14, GOLD); cutlass(p, S18M, (Math.atan2(S18AX[0], -S18AX[1]) * 180) / Math.PI + 180, 0.02); p.ell(S18M[0], S18M[1], 18, 10, GOLD, 4); };
// ---- s18 (21.4-22.6): "If it didn't come, he ...": low: Blackbeard half-draws his cutlass and glares at the town; the passenger beside him gulps ----
const s18: Shot = { id: "s18", blur: 1.2, focus: 2.2, drift: [1.0, 1.05, 0, 0],
  actors: [BB(still(-1.55, 0.95), (t) => stand({ facing: 1, expr: "stern", look: 1, unlit: [0], reachR: mixP(S18M, [S18M[0] - S18AX[0] * 150, S18M[1] - S18AX[1] * 150], ease((t - 0.15) / 0.35) * (1 - ease((t - 0.85) / 0.25))), reachFront: true }),      /* (drawn half out, then slid home before the cut: s19 has it sheathed) */ { hold: (p, h) => { s18Draw(p, h[1]); } }),
    { o: SAILOR1, h: 1.72, seed: 53, sharp: true, at: still(-0.5, 1.4), f: (t) => stand({ facing: -1, expr: t > 0.5 && t < 0.75 ? "shock" : "nervous", look: -1, headTilt: -6 * Math.sin(Math.PI * clamp((t - 0.45) / 0.35)) }), lift: (t) => 0.03 * Math.sin(Math.PI * clamp((t - 0.5) / 0.25)) }] };      /* (the sailor in white: the passenger went ashore with the note in s15) */

// ---- s19 (22.6-23.85): "... threatened to kill them.": close: he lights a fresh slow match from a taper; it flares, the smoke rises over the hat ----
const S19POSE = stand({ facing: -1, expr: "stern", look: -0.6 }), S19TIP = (): P2 => { const hd = headOf(BLACKBEARD, S19POSE); return hd.tips[0] ?? [150, 130]; };
const S19LEN = 150, S19HAND = (): P2 => { const tp = S19TIP(), a = (20 * Math.PI) / 180, r = S19LEN + 14; return [tp[0] - r * Math.sin(a), tp[1] + r * Math.cos(a)]; };      // (the taper's flame on the tip; v13: a longer taper, so the hand is well within his reach)
/** v13: the taper hand swings up on an arc about his shoulder, from outside the picture's left edge to the match: the arm keeps its length */
const s19Reach = (t: number): P2 => { handsOf(BLACKBEARD, S19POSE); const S = LAST_ARMS[0][0], L = LAST_REST[0], T = S19HAND(), rF = Math.hypot(T[0] - S[0], T[1] - S[1]); let aF = Math.atan2(T[1] - S[1], T[0] - S[0]); if (aF < 0) aF += 2 * Math.PI;
  const a0 = (165 * Math.PI) / 180, u = ease((t - 0.03) / 0.37), a = lerp(a0, aF, u), r = lerp(0.95 * L, rF, u); return [S[0] + r * Math.cos(a), S[1] + r * Math.sin(a)]; };      // (the taper's flame, 104 along it at 20 degrees, on the tip)
const s19: Shot = { id: "s19", blur: 2, focus: 1.3, drift: [1.0, 1.06, 0, 10],
  actors: [BB(still(-1.0, 1.4), (t) => stand({ facing: -1, expr: t < 0.45 ? "stern" : "grin", look: -0.6, unlit: t < 0.42 ? [0] : [], reachL: s19Reach(t), reachFront: false, armKeep: true }),      /* (from outside the lower left edge: the taper comes into the picture with his hand) */
    { hold: (p, h, t) => { s18Sheathed(p); taper(p, h[0], 20, t, S19LEN); fist(p, h[0]); const tp = S19TIP(); if (t > 0.42 && t < 0.75) { p.g.save(); p.g.translate(tp[0], tp[1]); p.g.scale(0.45, 0.45); fxBurstC(p, (t - 0.42) / 0.33, "#ffb040"); p.g.restore(); }
      if (t > 0.42) { const f = 1 + 0.2 * Math.sin(t * 40); p.ell(tp[0], tp[1] - 18 * f, 10 * f, 20 * f, "#ffb040", 3); p.ell(tp[0], tp[1] - 14, 4, 9, "#fff2a0", 0); } } })] };

/** the desk top's back edge just to his right (the point his fist comes down on), in his design space */
// ---- s20 (23.85-25.0): "The town gave in and ...": the governor thumps the desk, slumps, then points at the door ----
// (v13: he stands 0.22 m further left, so his straight arm can point at the door inside the picture. His right arm keeps its length
//  (armKeep) and swings on arcs about the shoulder: out to the side, down onto the desk where it hangs, then straight out at the door)
const S20X = 99.78;
const s20Rest = (): P2 => handsOf(GOVERNOR, stand({ facing: 0 }))[1];
const S20DESK = (): P2 => s20Rest();      // (the fist comes down where his hand hangs: on the desk's top, the arm at its own length)
const s20Arm = (): { S: P2; L: number; aR: number; rR: number } => { const R0 = s20Rest(), S = LAST_ARMS[1][0], L = LAST_REST[1]; return { S, L, aR: Math.atan2(R0[1] - S[1], R0[0] - S[0]), rR: Math.hypot(R0[0] - S[0], R0[1] - S[1]) }; };
const s20Reach = (t: number): P2 => { const { S, L, aR, rR } = s20Arm(), d = (x: number) => (x * Math.PI) / 180, at = (a: number, r: number): P2 => [S[0] + r * Math.cos(a), S[1] + r * Math.sin(a)];
  if (t < 0.4) { const u = soft((t - 0.03) / 0.22); return at(lerp(d(22), aR, u), lerp(0.95 * L, rR, u)); }      /* (the fist out to his side, then down on the desk at 0.25 s) */
  const u = soft((t - 0.6) / 0.22); return at(lerp(aR, d(-6), u), lerp(rR, 0.92 * L, u)); };      /* (then the arm straight out at the door, over seven frames) */
/** the desk's back edge in s20: its depth chosen so the edge runs just under where his fist hangs */
let S20B = 0;
const S20BACK = (): number => { if (S20B) return S20B; const F = frameOf("s20", S20X, 0.55, GOVH), h = toPic(F, s20Rest()), ey = (b: number) => { const a = proj("s20", [99.2, b, 0.78]), c = proj("s20", [100.8, b, 0.78]); return a[1] + ((c[1] - a[1]) * (h[0] - a[0])) / (c[0] - a[0]); };
  const want = h[1] + 0.5 * 5.5 * ((2 * LAST_HEAD.a) / 100) * F.k; let lo = 0.3, hi = 1.4; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (ey(m) > want) lo = m; else hi = m; } S20B = (lo + hi) / 2; return S20B; };
const s20: Shot = { id: "s20", blur: 1.2, focus: 2, drift: [1.0, 1.05, 0, 0],
  actors: [GOV(still(S20X, 0.55), (t) => stand({ facing: 0, expr: t < 0.3 ? "stern" : t < 0.65 ? "pained" : "neutral", headTilt: 10 * Math.sin(Math.PI * clamp((t - 0.3) / 0.4)), look: t > 0.65 ? 1 : 0, reachR: s20Reach(t), reachFront: false, armKeep: true }),
    { fx: (p, t) => { if (t > 0.25 && t < 0.5) { const d = S20DESK(); p.g.save(); p.g.translate(d[0], d[1]); p.g.scale(0.6, 0.6); fxBurstC(p, 0.5 + 0.5 * ((t - 0.25) / 0.25)); p.g.restore(); } } })],      /* (the burst from its rays: no pale disc over the fist) */
  over: (g, t) => { desk("s20", S20BACK())(g); const on = ease((t - 0.08) / 0.17) * (1 - ease((t - 0.35) / 0.15)); if (on < 0.05) return;
    const F = frameOf("s20", S20X, 0.55, GOVH), pose = stand({ facing: 0, reachR: s20Reach(t), reachFront: false, armKeep: true }); handsOf(GOVERNOR, pose); const A = LAST_ARMS[1]; if (!A) return;
    const c = curve(A[0], A[1], A[2]).map((q) => toPic(F, q)), p = new Pen(g); g.save(); g.beginPath(); const e0 = proj("s20", [99.2, S20BACK(), 0.78]), e1 = proj("s20", [100.8, S20BACK(), 0.78]); g.moveTo(0, e0[1] + ((e1[1] - e0[1]) * (0 - e0[0])) / (e1[0] - e0[0]) - 3); g.lineTo(1080, e0[1] + ((e1[1] - e0[1]) * (1080 - e0[0])) / (e1[0] - e0[0]) - 3); g.lineTo(1080, 2000); g.lineTo(0, 2000); g.closePath(); g.clip();      /* (below the desk's sloping back edge) */      /* (only where the desk would cover the arm: no tone seam up the sleeve) */ const u = (2 * LAST_HEAD.a) / 100; p.stroke(c, 9 * u * F.k, "#e9e6f2"); p.stroke(c, 5.2 * u * F.k, GOVERNOR.jacket); g.restore(); const hp = toPic(F, A[2]); p.dot(hp[0], hp[1], 5.5 * u * F.k); } };      /* (the toon's own arm width and hand size: no change in size as the hand comes back off the desk) */      /* (his forearm and fist over the desk's top while they are on it) */

// ---- s21 (25.0-26.05): "... sent the medicine.": the chest is hoisted up over the rail on a rope and lands on the deck with a thud; two pirates haul ----
const s21Chest = (t: number): V3 => { const up = ease(t / 0.45), over = ease((t - 0.45) / 0.3); return [0.18, lerp(-2.6, -1.85, over), lerp(-0.3, 1.6, up) - lerp(0, 1.6, ease((t - 0.55) / 0.2))]; };
const S21P: [number, number][] = [[0.75, -1.4], [-0.05, -1.05]];
const s21: Shot = { id: "s21", blur: 1.5, focus: 2, drift: [1.0, 1.04, 0, 0],
  actors: S21P.map((q, i): Actor => ({ o: hand(6 + i), h: 1.7, seed: 157 + 6 * i, sharp: true, at: still(q[0], q[1]), f: (t) => { const ph = Math.sin(t * 12 + i * 3); return stand({ facing: i ? -1 : 1, expr: t < 0.75 ? "pained" : "grin", reachL: [lerp(220, 260, ph), lerp(140, 300, (ph + 1) / 2)], reachR: [lerp(340, 380, ph), lerp(300, 140, (ph + 1) / 2)] }); } })),
  under: (g, t) => { const blk = proj("s21", [0.18, -1.85, 3.4]); S21P.forEach((q2, i) => { const F = frameOf("s21", q2[0], q2[1], 1.7), ph = Math.sin(t * 12 + i * 3), h = handsOf(hand(6 + i), stand({ seed: 157 + 6 * i, facing: i ? -1 : 1, reachL: [lerp(220, 260, ph), lerp(140, 300, (ph + 1) / 2)], reachR: [lerp(340, 380, ph), lerp(300, 140, (ph + 1) / 2)] }));
      { const a = toPic(F, h[0]), b = toPic(F, h[1]); rope(g, [[blk[0], blk[1]], a, b, [b[0], b[1] + 120]], 6); } });      // (the fall of the rope through their hands, while they haul)
    const c = s21Chest(t), q = proj("s21", c), r = proj("s21", [c[0], c[1], c[2] + 5]); const w = pxm("s21", c) * 0.75, rail = proj("s21", [0.18, -2.25, 0.8]);
    if (t < 0.45) { g.save(); g.beginPath(); g.rect(0, -200, 1080, rail[1] + 200); g.clip(); } void r; rope(g, [[q[0], q[1] - w * 0.6], [blk[0], blk[1]]], 6); medChest(g, [q[0], q[1]], w, 0); if (t < 0.45) g.restore();
    if (t > 0.75 && t < 1.05) { const f = proj("s21", [0.18, -1.85, 0]); smoke(g, f[0] - w * 0.5, f[1], (t - 0.75) / 0.3, w * 0.4); smoke(g, f[0] + w * 0.5, f[1], (t - 0.75) / 0.3, w * 0.4); } } };

// ---- s22 (26.05-27.8): "Then he let the hostages go.": from the water: the two sailors are lowered in the net, waving; Blackbeard waves them off ----
const net22 = (t: number) => lerp(0.5, -1.4, ease((t - 0.25) / 0.95));
const s22: Shot = { id: "s22", blur: 1.2, focus: 6, drift: [1.0, 1.04, 0, 0],
  actors: [BB(still(1.42, -1.95), (t) => stand({ facing: -1, expr: "grin", wave: t * 2 }), { clip: railClip("s22") }),
    netActor("s22", SAILOR1, 53, 1.72, -0.05, (t) => stand({ facing: 1, expr: "relief", wave: t * 2.4 }), net22),
    netActor("s22", SAILOR2, 67, 1.7, 0.5, (t) => stand({ facing: -1, expr: "relief_open", cheer: 0.8 + 0.2 * Math.sin(t * 6) }), net22),
    ROWER("s22")],
  over: netOver("s22", [-0.05, 0.5], net22) };

// ---- s23 (27.8-29.5): "He had also plundered the ships for supplies": from the captured ship alongside, sacks and kegs passed hand to hand ----
const S23P: [number, number][] = [[2.2, 1.3], [2.75, 1.3], [3.25, 1.25]];
const S23F = S23P.map((q) => frameOf("s23", q[0], q[1], 1.72));
const s23Path = (): P2[] => [[-160, 1180], toPic(S23F[0], [110, 600]), ...S23F.map((F) => toPic(F, [300, 600])), [1260, 1250]];      // (in from the left at chest height, along the three, out at the right)      // (from over the captured ship's gunwale at the left, along the three, out at the right to the pile)
const s23Item = (k: number, t: number) => t * 3.0 - k * 2.3;      // (an item's place along the chain: 0 at the other ship's rail, i at the i-th man's hands)
const s23Pos = (s: number): P2 | null => { const P = s23Path(); if (s < 0 || s > P.length - 1) return null; const i = Math.min(P.length - 2, Math.floor(s)), u = s - i, a = P[i], b = P[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 50 * Math.sin(Math.PI * u)]; };
/** which picture point (if any) man i is holding at t */
/** man i's grip on the nearest item: how firmly (0 arms at rest, 1 holding) and where (picture); he holds along his stretch of the chain */
const s23Grip = (i: number, t: number): { w: number; at: P2 | null } => { const a = i === 0 ? 1.0 : i + 1.5, b = i + 2.5; let w = 0, at: P2 | null = null;
  for (let k = 0; k < 6; k++) { const s = s23Item(k, t), d = s < a ? a - s : s > b ? s - b : 0, ww = ease(1 - clamp(d / 0.4)); const ps = s23Pos(Math.min(Math.max(s, a), b)); if (ww > w && ps) { w = ww; at = ps; } }
  return { w, at }; };
const s23Hold = (i: number, t: number): P2 | null => { const gp = s23Grip(i, t); return gp.w > 0.85 ? gp.at : null; };
const s23Pose = (i: number, t: number): FrontOpts => { const gp = s23Grip(i, t), d = gp.at ? toDes(S23F[i], gp.at) : [300, 600];
  return stand({ facing: -1, expr: gp.w > 0.5 ? "grin" : "neutral", reachL: mixP([200, 640], [d[0] - 50, d[1] + 20], gp.w), reachR: mixP([400, 640], [d[0] + 50, d[1] + 20], gp.w), reachFront: true }); };
const s23: Shot = { id: "s23", blur: 1.5, focus: 2.5, drift: [1.0, 1.04, 0, 0],
  actors: S23P.map((q, i): Actor => ({ o: hand(10 + i), h: 1.72, seed: 167 + 7 * i, sharp: true, at: still(q[0], q[1]), f: (t) => s23Pose(i, t) })),
  over: (g, t) => { const F0 = S23F[0], p = new Pen(g); for (let k = 0; k < 6; k++) { const ps = s23Pos(s23Item(k, t)); if (!ps) continue; g.save(); g.translate(ps[0], ps[1]); g.scale(F0.k * 1.1, F0.k * 1.1); if (k % 2) keg(p, [0, 0]); else sack(p, [0, 0]); g.restore(); }
    S23P.forEach((_, i) => { if (!s23Hold(i, t)) return; const h = handsOf(hand(10 + i), { ...s23Pose(i, t), seed: 167 + 7 * i }), F = S23F[i]; for (const q of h) { const a = toPic(F, q); g.save(); g.translate(a[0], a[1]); g.scale(F.k, F.k); fist(p, [0, 0]); g.restore(); } }); } };      // (their hands on the goods)

// ---- s24 (29.5-31.1): "... and valuables.": a pirate opens a strongbox: coins and a pocket watch glint; he holds a coin up to the light ----
const S24B: V3 = [1.86, 0.8, 0], S24F = frameOf("s24", 1.55, 1.2, 1.7);
const s24Lid = (): P2 => { const lid = proj("s24", [S24B[0], S24B[1], 0.38]); return toDes(S24F, [lid[0], lid[1]]); };
const s24Pose = (t: number): FrontOpts => { const ld = s24Lid(), up = ease((t - 0.15) / 0.25) * 70;
  return { mode: "sit", sitK: 0.45, light: L0, facing: 0, expr: t < 0.55 ? "grin" : t < 0.9 ? "shock" : "laugh", look: t > 0.8 ? 0.8 : 0, reachL: t < 0.6 ? [ld[0] - 40, ld[1] - up] : mixP([ld[0] - 40, ld[1] - 70], [200, 700], ease((t - 0.6) / 0.2)), reachR: t < 0.6 ? [ld[0] + 40, ld[1] - up] : mixP([ld[0] + 40, ld[1] - 70], [465, 330], ease((t - 0.6) / 0.3)), reachFront: true }; };
const s24: Shot = { id: "s24", blur: 1.5, focus: 2, drift: [1.0, 1.06, 0, 0],
  actors: [{ o: hand(15), h: 1.7, seed: 191, sharp: true, at: still(1.55, 1.2), f: s24Pose, hold: (p, h, t) => { if (t > 0.6) { coin(p, h[1], t); fist(p, h[1]); } } }],
  over: (g, t) => { const c = proj("s24", S24B), w = pxm("s24", S24B) * 0.55; strongbox(g, [c[0], c[1]], w, ease((t - 0.15) / 0.25), t);
    if (t < 0.6) { const p = new Pen(g); for (const q of handsOf(hand(15), { ...s24Pose(t), seed: 191 })) { const a = toPic(S24F, q); g.save(); g.translate(a[0], a[1]); g.scale(S24F.k, S24F.k); fist(p, [0, 0]); g.restore(); } } } };      // (his hands on the lid, over it)

/** the plumed hat's brim middle at t: held just above his cap at the start, lowered on, slid over his eyes, pushed back up */
const s25Hat = (t: number): P2 => { const hd = headOf(LAD, stand({})), pre = hd.y - 1.25 * hd.b, on = hd.y - 0.55 * hd.b, eyes = hd.y - 0.12 * hd.b;
  return [300, t < 0.3 ? lerp(pre, on, ease((t - 0.05) / 0.22)) : t < 0.5 ? lerp(on, eyes, ease((t - 0.38) / 0.12)) : lerp(eyes, on, ease((t - 0.52) / 0.15))]; };
/** his two hands on the brim's ends, beside his head (an arm's natural reach) */
const s25Brims = (t: number): [P2, P2] => { const hd = headOf(LAD, stand({})), c = s25Hat(t); return [[c[0] - 1.45 * hd.a, c[1] + 6], [c[0] + 1.45 * hd.a, c[1] + 6]]; };
const S25REST: [P2, P2] = [[150, 640], [450, 640]];
const s25Hands = (t: number): [P2, P2] => { const b = s25Brims(Math.min(t, 0.67)), u = ease((t - 0.67) / 0.15); return [mixP(b[0], S25REST[0], u), mixP(b[1], S25REST[1], u)]; };
// ---- s25 (31.1-32.3): "Fits nicely.": the lad puts on a plumed hat (from the crate behind him), both hands on its brim; it slides over his eyes; he pushes it up and turns side to side ----
const s25: Shot = { id: "s25", blur: 1.5, focus: 1.6, drift: [1.0, 1.05, 0, 0],
  actors: [LADA(still(2.75, 1.05), (t) => stand({ facing: t < 0.68 ? 1 : Math.sin((t - 0.68) * 12) > 0 ? 1 : -1, expr: t < 0.35 ? "grin" : t < 0.5 ? "nervous" : "laugh",
      reachL: s25Hands(t)[0], reachR: s25Hands(t)[1], reachFront: false }),
    { talk: (t) => talkOf(["w13"], t + 31.1),
      fx: (p, t) => { const hd = headOf(LAD, stand({})); plumedHat(p.g, s25Hat(t), 3.6 * hd.a, 0);      /* (a hat too big for him: its crown covers the cap whenever it is on) */ if (t < 0.67) { const b = s25Brims(t); fist(p, b[0]); fist(p, b[1]); } } })] };      /* (his fists over the brim's ends while he holds it) */

// ---- s26 (32.3-33.4): "But the ransom,": Blackbeard kneels and opens the medicine chest: bottles and jars ----
const S26C: V3 = [-1.6, 0.75, 0], S26F = frameOf("s26", -1.3, 1.05, BBH);
const s26Pose = (t: number): FrontOpts => { const c = proj("s26", S26C), w = pxm("s26", S26C) * 0.7, lid = toDes(S26F, [c[0], c[1] + chestLidTop(w, ease((t - 0.35) / 0.3))]), up = 0;
  return { mode: "sit", sitK: lerp(0.55, 0.9, ease(t / 0.2)), light: L0, facing: -1, expr: t < 0.5 ? "grin" : "relief", look: -0.5, reachL: [lid[0] - 70, lid[1] - up], reachR: [lid[0] + 70, lid[1] - up], reachFront: true }; };
const s26: Shot = { id: "s26", blur: 1.5, focus: 1.8, drift: [1.0, 1.05, 0, 0],
  actors: [BB(still(-1.3, 1.05), s26Pose)],
  over: (g, t) => { const c = proj("s26", S26C), w = pxm("s26", S26C) * 0.7; medChest(g, [c[0], c[1]], w, ease((t - 0.35) / 0.3));
    const p = new Pen(g); for (const q of handsOf(BLACKBEARD, s26Pose(t))) { const a = toPic(S26F, q); g.save(); g.translate(a[0], a[1]); g.scale(S26F.k, S26F.k); fist(p, [0, 0]); g.restore(); } } };      // (his hands on the lid's edge, over it)

// ---- s27 (33.4-35.2): "One chest of medicine.": he holds up a bottle beside his head, uncorks it; the whiff; his eyes water; the matches puff; the grin ----
const S27POSE = (t: number) => stand({ facing: -1, expr: t < 0.35 ? "grin" : t < 1.1 ? "pained" : "grin", look: 0.8 * (1 - ease((t - 0.4) / 0.2)), reachR: mixP([490, 660], S3HAND, ease(t / 0.25)), reachFront: false });
const s27: Shot = { id: "s27", blur: 2, focus: 1.3, drift: [1.0, 1.05, 0, 0],
  actors: [BB(still(-1.37, 1.3), S27POSE,
    { hold: (p, h, t) => { medBottle(p, h[1], -6, 0.85, t > 0.3); fist(p, h[1]); if (t > 0.3) whiff(p.g, h[1][0] - 10, h[1][1] - 100, (t - 0.3) / 0.9, 0.9, 0); },
      fx: (p, t) => { if (t > 0.5 && t < 1.25) tears(p, t, Math.min(clamp((t - 0.5) / 0.1), 1 - clamp((t - 1.12) / 0.12))); } })],
  over: (g, t) => { const F = frameOf("s27", -1.37, 1.3, BBH); if (t > 0.3 && t < 0.7) corkFly(g, F, S3HAND, (t - 0.3) / 0.4);
    if (t > 0.75 && t < 1.4) for (const tp of headOf(BLACKBEARD, S27POSE(t)).tips) { const q = toPic(F, tp), u = (t - 0.75) / 0.65; smoke(g, q[0], q[1] - 6 * F.k - 60 * u * F.k, u, 22 * F.k, true); } } };      /* (up and away to nothing) */

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s16b, s17, s18, s19, s20, s21, s22, s23, s24, s25, s26, s27];
export const BLACKBEARD_S = 35.2;
export const BlackbeardFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/blackbeard-emu.wav")} />}</>; };
