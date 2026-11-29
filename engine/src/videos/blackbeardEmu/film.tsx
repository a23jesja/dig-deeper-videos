// Short 2, Blackbeard at Charleston (May 1718), in the Emu look: the shots of the approved script (ecf074d) with the reviewer's seven changes
// (granskning/blackbeard-charleston/manus-beslut.md): hostages plural, the passenger carries the demand down in the net, smoke never over a
// face, a green leaf (no red cross) on the bottle and the chest, the passenger beside Blackbeard, a weighted sit on the coil, one or two steps
// back on the quay. Something new every 1-2 s; nobody walks, nothing is seen from behind.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, fxPuff, fxStars, fxBurst, INK, GOLD, bodyFront, LAST_HANDS, LAST_HEAD, LAST_TIPS, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { BLACKBEARD, GOVERNOR, PASSENGER, LAD, SAILOR1, SAILOR2, GUNNER2, hand } from "./looks";
import { WORDS, talkOf, medBottle, whiff, cannon, chart, slate, whiteFlag, grapnel, ropeCoil, note, quill, stamp, medChest, strongbox, coin, sack, keg, plumedHat, cutlass, taper, sleeveHand } from "./cast";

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
const fxStarsC = (p: Pen, u: number) => { p.g.save(); p.g.translate(-250, -120); fxStars(p, u); p.g.restore(); };
const FIST = 19;
const fist = (p: Pen, h: P2) => p.dot(h[0], h[1], FIST);
let SCR: Pen | null = null;
/** where a pose puts its hands (design space), read by drawing it on a scratch canvas */
const handsOf = (o: Outfit, f: FrontOpts): P2[] => { if (!SCR) { const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(600, 1000) : document.createElement("canvas"); SCR = new Pen(cv.getContext("2d") as CanvasRenderingContext2D); }
  bodyFront(SCR, o, f); return LAST_HANDS.map((q) => [q[0], q[1]] as P2); };
/** where a pose puts the head (centre, half sizes) and the slow matches' tips, read the same way */
const headOf = (o: Outfit, f: FrontOpts) => { handsOf(o, f); return { ...LAST_HEAD, tips: LAST_TIPS.map((q) => [q[0], q[1]] as P2) }; };
const mixP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
/** a puff of grey smoke at (x, y), u its life 0-1, r its size */
const smoke = (g: CanvasRenderingContext2D, x: number, y: number, u: number, r: number) => { for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, d = r * u * (0.6 + 0.4 * Math.sin(i * 7)); g.fillStyle = `rgba(232,232,236,${(0.8 * (1 - u * 0.75)).toFixed(3)})`; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6 - 40 * u, r * (0.35 + 0.4 * u), 0, 7); g.fill(); } };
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
/** tears running from the eyes (design space of the figure, its eyes near y 300) */
const tears = (p: Pen, t: number) => { for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i * 0.5) % 1; p.ell(300 + sx * 52, 330 + 90 * u, 9, 13, "#9fd4ff", 3); } };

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
  actors: [BB(still(-1.5, 1.2), (t) => stand({ facing: 1, expr: "grin", reachR: mixP([520, 470], [640, 290], ease(t / 0.2)), headTilt: -3 + 2 * Math.sin(t * 3), look: 0.6 }))] };

// ---- s2 (1.3-2.0): the cannon beside him runs out with a thump and a puff, his hand on its breech ----
const S2C: V3 = [0.2, 1.6, 0];
const s2run = (t: number) => ease((t - 0.12) / 0.14);
const s2Breech = (t: number): P2 => { const c = proj("s2", S2C), s = (pxm("s2", S2C) * 1.6) / 340; return [c[0] + (-150 + 60 * s2run(t)) * s, c[1] - 103 * s]; };
const s2BBF = frameOf("s2", -0.6, 1.5, BBH);
const s2: Shot = { id: "s2", blur: 1.5, focus: 1.6, drift: [1.04, 1.0, 0, 0],
  under: (g, t) => { const c = proj("s2", S2C), s = (pxm("s2", S2C) * 1.6) / 340; cannon(g, [c[0], c[1]], s, s2run(t)); },
  over: (g, t) => { if (t < 0.26) return; const c = proj("s2", S2C), s = (pxm("s2", S2C) * 1.6) / 340, m: P2 = [c[0] + (190 + 60) * s + 40 * s, c[1] - 94 * s]; smoke(g, m[0], m[1], clamp((t - 0.26) / 0.44), 70 * s * 2.2); },
  actors: [BB(still(-0.6, 1.5), (t) => stand({ facing: 1, expr: t < 0.27 ? "stern" : "laugh", look: 0.8, reachR: toDes(s2BBF, s2Breech(t)), reachFront: false }),
    { hold: (p, h) => fist(p, h[1]) })] };

// ---- s3 (2.0-3.8): "His ransom? Medicine.": close, he holds up a small medicine bottle beside his head, pulls the cork, sniffs the whiff, grins ----
const S3HAND: P2 = [470, 400];
const s3: Shot = { id: "s3", blur: 2, focus: 1.3, drift: [1.0, 1.06, 0, 10],
  actors: [BB(still(-0.8, 1.6), (t) => stand({ facing: -1, expr: t < 0.55 ? "neutral" : t < 1.2 ? "sniff" : "grin", look: t < 1.2 ? 0.9 : 0, headTilt: t > 0.55 && t < 1.2 ? 5 : 0,
    reachR: mixP([440, 640], S3HAND, ease(t / 0.3)) }),
    { hold: (p, h, t) => { medBottle(p, h[1], -6, 0.85, t > 0.5); fist(p, h[1]); if (t > 0.5) whiff(p.g, h[1][0] - 10, h[1][1] - 100, (t - 0.5) / 1.1, 0.9, 0); } })],
  over: (g, t) => { if (t < 0.5 || t > 0.9) return; const F = frameOf("s3", -0.8, 1.6, BBH), u = (t - 0.5) / 0.4, b = toPic(F, [S3HAND[0] - 10, S3HAND[1] - 112]);      // (the cork pops up and out of the top: never back in)
    const y = b[1] - 2600 * u * F.k; if (y < -60) return; g.save(); g.translate(b[0] + 120 * u * F.k, y); g.rotate(u * 6); g.scale(F.k, F.k); new Pen(g).poly([[-10, 0], [10, 0], [8, -22], [-8, -22]], "#c9a06a", 5); g.restore(); } };

// ---- s4 (3.8-5.5): "In May 1718, his pirate ships ...": his hand slides four ship tokens across the mouth of the harbour on the chart ----
const TOK0: P2[] = [[-0.3, 0.38], [-0.08, 0.42], [0.14, 0.37], [0.34, 0.41]], TOK1: P2[] = [[-0.3, 0.2], [-0.1, 0.2], [0.1, 0.2], [0.3, 0.2]];
const s4tok = (k: number, t: number) => ease((t - 0.1 - 0.28 * k) / 0.24);
const s4: Shot = { id: "s4", blur: 1.5, focus: 1, drift: [1.0, 1.04, 0, 0], actors: [], extraZones: () => [[140, 480, 940, 1520]],
  over: (g, t) => { const toks = TOK0.map((a, k) => mixP(a, TOK1[k], s4tok(k, t))), k = Math.min(3, Math.max(0, Math.floor((t - 0.1) / 0.28))), done = t > 1.3;
    const hp: P2 = done ? mixP(TOK1[3], [0.45, 0.9], ease((t - 1.3) / 0.3)) : [toks[k][0], toks[k][1] + 0.01]; chart(g, 540, 1000, 780, toks, hp[1] < 0.75 ? hp : undefined); } };

// ---- s5 (5.5-7.0): from the town's wharf: the four ships in a line; townsfolk point at them and step back once ----
const s5step = (t: number) => ease((t - 0.45) / 0.5);
const s5: Shot = { id: "s5", blur: 1.5, focus: 3, drift: [1.0, 1.05, 0, 0],
  actors: [
    { o: TOWNMAN, h: 1.75, seed: 131, sharp: true, at: (t) => [5.79 + 0.14 * s5step(t), 92.38 + 0.26 * s5step(t)], f: (t) => stand({ facing: -1, expr: "shock", reachL: [60, 380], mode: t > 0.45 && t < 0.95 ? "march" : "stand", phase: (t - 0.45) * 2, lift: 30 }) },
    { o: TOWNWOMAN, h: 1.6, seed: 137, sharp: true, at: (t) => [6.42 + 0.12 * s5step(t - 0.1), 92.42 + 0.22 * s5step(t - 0.1)], f: (t) => stand({ facing: -1, expr: "shock", cheer: t > 0.5 ? 0.6 : 0.3, mode: t > 0.55 && t < 1.05 ? "march" : "stand", phase: (t - 0.55) * 2, lift: 30 }) },
    { o: TOWNBOY, h: 1.3, seed: 139, sharp: true, at: still(5.19, 92.06), f: (t) => stand({ facing: -1, expr: t < 0.6 ? "nervous" : "shock", point: 0.001, reachL: [80, 300 + 30 * Math.sin(t * 9)] }) },
  ] };

// ---- s6 (7.0-8.2): "... for about a week": the sun crosses the sky twice, fast; the sky darkens and brightens; the ships stay ----
const s6: Shot = { id: "s6", blur: 1.5, focus: 30, drift: [1.0, 1.02, 0, 0], actors: [],
  under: (g, t) => { const ph = (t / 1.2) * 2, u = ph % 1, x = lerp(-120, 1200, u), y = 560 - 420 * Math.sin(Math.PI * u), day = Math.sin(Math.PI * u);
    g.save(); g.fillStyle = `rgba(10,16,48,${(0.62 * (1 - day)).toFixed(3)})`; g.fillRect(0, 0, 1080, 1920);
    if (day < 0.5) { g.globalAlpha = 1 - day * 2; g.fillStyle = "#f4f2e6"; for (let i = 0; i < 30; i++) g.fillRect((i * 337) % 1080, (i * 191) % 700, 5, 5); g.globalAlpha = 1; }
    const p = new Pen(g); p.ell(x, y, 70, 70, "#ffd24a", 8); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28; p.stroke([[x + Math.cos(a) * 90, y + Math.sin(a) * 90], [x + Math.cos(a) * 120, y + Math.sin(a) * 120]], 8, "#ffd24a"); } g.restore(); } };

// ---- s7 (8.2-9.25): "... a week.": the lad yawns and chalks the seventh mark on a slate nailed to the mast ----
const S7SL: V3 = [0.48, 0.06, 1.3];
const s7Mark = (t: number) => ease((t - 0.45) / 0.4);
const s7Hand = (t: number): P2 => { const c = proj("s7", S7SL), w = pxm("s7", S7SL) * 0.5, x = c[0] - w * 0.38 + 6 * w * 0.11; return [x, c[1] - w * 0.62 * 0.3 + w * 0.62 * 0.6 * s7Mark(t)]; };
const s7: Shot = { id: "s7", blur: 1.5, focus: 1.6, drift: [1.0, 1.04, 0, 0],
  under: (g, t) => { const c = proj("s7", S7SL), w = pxm("s7", S7SL) * 0.5; slate(g, [c[0], c[1]], w, 7, s7Mark(t)); },
  actors: [LADA(still(0.25, -0.2), (t) => { const F = frameOf("s7", 0.25, -0.2, LADH); return stand({ facing: 1, expr: t < 0.4 ? "yawn" : "neutral", look: 1, cheer: t < 0.4 ? 0.5 * Math.sin(Math.PI * t / 0.4) + 0.001 : undefined, reachR: t >= 0.35 ? mixP([420, 600], toDes(F, s7Hand(t)), ease((t - 0.35) / 0.12)) : undefined }); },
    { hold: (p, h, t) => { if (t >= 0.35) { p.poly([[h[1][0] - 6, h[1][1] - 30], [h[1][0] + 6, h[1][1] - 30], [h[1][0] + 6, h[1][1]], [h[1][0] - 6, h[1][1]]], "#f4f2ea", 3); fist(p, h[1]); } } })] };

// ---- s8 (9.25-10.35): "Ships trying to come in or get out": the gunner touches his taper to the cannon's breech; it fires toward the merchant at
//      the left; a warning shot splashes up in front of its bow ----
const u8 = (t: number) => clamp((t - 0.3) / 0.7);
const S8C: V3 = [4.62, -0.98, 0];      // (the cannon beside the gunner, further off, its muzzle toward the merchant at the left)
const S8G: [number, number] = [3.62, -1.18], s8GF = frameOf("s8", S8G[0], S8G[1], 1.7);
const s8s = () => (pxm("s8", S8C) * 1.1) / 340;      // (a smaller gun, 1.1 m: the whole of it in the picture)
const s8Breech = (): P2 => { const c = proj("s8", S8C), s = s8s(); return [c[0] + 150 * s, c[1] - 103 * s]; };
const s8: Shot = { id: "s8", blur: 1.5, focus: 2.6, drift: [1.0, 1.05, 0, 0],
  under: (g, t) => { const c = proj("s8", S8C), s = s8s(); cannon(g, [c[0], c[1]], s, -0.5 * Math.sin(Math.PI * clamp((t - 0.3) / 0.3)), -1);      // (the recoil: back and in again)
    if (t > 0.45) { const w = proj("s8", [50, -24, -1.4]); splash(g, w[0], w[1], clamp((t - 0.45) / 0.6), 0.8); } },
  over: (g, t) => { const c = proj("s8", S8C), s = s8s(), m: P2 = [c[0] - 210 * s, c[1] - 94 * s];
    if (t > 0.3 && t < 0.42) { g.save(); g.translate(m[0], m[1]); const p = new Pen(g); g.scale(s * 0.9, s * 0.9); fxBurstC(p, (t - 0.3) / 0.12, "#ffcf5a"); g.restore(); }
    if (t > 0.3) smoke(g, m[0] + 30 * s * u8(t), m[1], u8(t), 40 * s); },      /* (the smoke from the muzzle drifts back over the barrel, inside the picture) */
  actors: [{ o: GUNNER2, h: 1.7, seed: 71, sharp: true, at: still(S8G[0], S8G[1]), f: (t) => stand({ facing: -1, expr: t < 0.3 ? "stern" : "laugh", look: -1, reachL: t < 0.3 ? mixP([150, 640], toDes(s8GF, s8Breech()), ease(t / 0.2)) : mixP(toDes(s8GF, s8Breech()), [120, 560], ease((t - 0.3) / 0.15)) }),
    hold: (p, h, t) => { taper(p, h[0], -40, t); fist(p, h[0]); } }] };

// ---- s9 (10.35-11.15): "... get out were ...": a white flag runs up the merchant's mast; its little captain throws up his hands ----
const s9: Shot = { id: "s9", blur: 0.8, focus: 60, drift: [1.0, 1.03, 0, 0], actors: [],
  over: (g, t) => { const up = ease(t / 0.5), q: P2 = [430, lerp(1180, 560, up)]; whiteFlag(g, q, 150, t);
    const F = { ft: [600, 1300], k: 0.25 }; g.save(); g.translate(F.ft[0], F.ft[1]); g.scale(F.k, F.k); g.translate(-300, -985); bodyFront(new Pen(g), MERCHCAPT, stand({ facing: -1, expr: "shock", cheer: lerp(0.2, 1, ease((t - 0.2) / 0.2)), seed: 149 })); g.restore(); } };

// ---- s10 (11.15-11.9): "seized": grappling hooks fly over the merchant's rail alongside and the ropes go taut ----
const S10P: [number, number][] = [[1.5, 1.55], [2.35, 1.45]];
const S10T: P2[] = [[330, 975], [800, 990]];      // (the captured ship's gunwale in the plate)
const s10: Shot = { id: "s10", blur: 1.5, focus: 2, drift: [1.0, 1.05, 0, 0],
  actors: S10P.map((q, i): Actor => ({ o: hand(i + 1), h: 1.72, seed: 83 + 14 * i, sharp: true, at: still(q[0], q[1]), f: (t) => stand({ facing: i ? -1 : 1, expr: t < 0.4 ? "grin" : "laugh", reachR: i ? undefined : (t < 0.12 ? [460, 220] : t < 0.4 ? [540, 160] : [470, 520]), reachL: i ? (t < 0.2 ? [140, 220] : t < 0.48 ? [60, 160] : [130, 520]) : undefined }) })),
  under: (g, t) => S10P.forEach((q, i) => { const F = frameOf("s10", q[0], q[1], 1.72), t0 = 0.12 + 0.08 * i, tgt = S10T[i], u = clamp((t - t0) / 0.3);
    const hl = t < t0 ? null : toPic(F, handsOf(hand(i + 1), stand({ facing: i ? -1 : 1, reachR: i ? undefined : (t < 0.4 ? [540, 160] : [470, 520]), reachL: i ? (t < 0.48 ? [60, 160] : [130, 520]) : undefined }))[i ? 0 : 1]); if (!hl || u <= 0) return;      // (drawn behind the men: the rope goes back over their heads to the ship)
    const pos: P2 = [lerp(hl[0], tgt[0], u), lerp(hl[1], tgt[1], u) - 300 * Math.sin(Math.PI * u)];
    const taut = clamp((t - t0 - 0.3) / 0.12); const tg: P2 = [tgt[0], tgt[1]]; rope(g, taut > 0 ? [hl, tg] : [hl, [(hl[0] + pos[0]) / 2, Math.max(hl[1], pos[1]) + 60 * (1 - u)], pos], 5); grapnel(g, pos, 20 + 300 * u, 1.3 * F.k); }) };

// ---- s11 (11.9-13.0): "Another one, Captain!": the lad spins round from his slate, beaming, chalk up ----
const s11: Shot = { id: "s11", blur: 2, focus: 1.3, drift: [1.0, 1.06, 0, 0],
  actors: [LADA(still(0.2, -0.15), (t) => stand({ facing: t < 0.1 ? 1 : t < 0.2 ? 0 : -1, expr: t < 0.15 ? "neutral" : "laugh", cheer: t < 0.15 ? 0.001 : undefined, reachR: t < 0.15 ? [430, 560] : [470, 170], headTilt: t > 0.2 ? 6 * Math.sin(t * 10) : 0 }),
    { talk: (t) => talkOf(["w4"], t + 11.9), hold: (p, h, t) => { if (t >= 0.15) { p.poly([[h[1][0] - 6, h[1][1] - 30], [h[1][0] + 6, h[1][1] - 30], [h[1][0] + 6, h[1][1]], [h[1][0] - 6, h[1][1]]], "#f4f2ea", 3); } fist(p, h[1]); },
      rot: (t) => (t < 0.2 ? 14 * Math.sin((t / 0.2) * Math.PI) : 0) })] };

// ---- s12 (13.0-14.2): "He took hostages and ...": the passenger and two sailors, hands up; Blackbeard leans in and looks them over ----
const s12: Shot = { id: "s12", blur: 1.5, focus: 2.6, drift: [1.0, 1.05, 0, 0],
  actors: [
    { o: SAILOR1, h: 1.72, seed: 53, sharp: true, at: still(-1.42, 1.62), f: (t) => stand({ facing: 1, expr: "nervous", cheer: 0.95 + 0.05 * Math.sin(t * 8) }) },
    { o: SAILOR2, h: 1.7, seed: 67, sharp: true, at: still(-0.49, 0.92), f: (t) => stand({ facing: 1, expr: "shock", cheer: 0.9 + 0.08 * Math.sin(t * 7 + 1) }) },
    PAS(still(-1.15, 1.1), (t) => stand({ facing: 1, expr: "nervous", cheer: 1, look: t > 0.6 ? 1 : 0 })),
    BB((t) => [lerp(0.05, -0.15, ease(t / 0.6)), 0.55], (t) => stand({ facing: -1, expr: "stern", look: -1, headTilt: lerp(0, -8, ease(t / 0.6)), reachL: [180, 700], reachR: [420, 700], reachFront: true })),
  ] };

// ---- s13 (14.2-15.5): "... held them for ransom.": the passenger sits down hard on a coil of rope; his wig slips over one eye; he pushes it back ----
const S13C: V3 = [-1.0, 1.15, 0];
const s13sit = (t: number) => ease((t - 0.15) / 0.18);
const s13: Shot = { id: "s13", blur: 1.5, focus: 2, drift: [1.0, 1.05, 0, 0],
  under: (g) => { const c = proj("s13", S13C), r = pxm("s13", S13C) * 0.34; ropeCoil(g, [c[0], c[1]], r, r * 0.3); },
  actors: [PAS(still(-1.0, 1.2), (t) => { const slip = clamp((t - 0.33) / 0.1) * (1 - ease((t - 0.85) / 0.25)), push = t > 0.75 && t < 1.15;
    return { mode: "sit", sitK: s13sit(t), light: L0, facing: 1, expr: t < 0.33 ? "nervous" : t < 0.85 ? "shock" : "nervous", hatOff: slip > 0.001 ? [14 * slip, 34 * slip, 12 * slip] : undefined,
      reachL: push ? mixP([150, 700], [215, 210], Math.sin(Math.PI * clamp((t - 0.75) / 0.4))) : undefined }; },
    { fx: (p, t) => { if (t > 0.33 && t < 0.6) fxStarsC(p, (t - 0.33) / 0.27); } })] };

// ---- s14 (15.5-16.35): "Then he sent his ...": hands: a quill writes the demand, a seal presses the wax, the note is rolled ----
const s14: Shot = { id: "s14", blur: 1.5, focus: 1, drift: [1.02, 1.0, 0, 0], actors: [], extraZones: () => [[100, 520, 980, 1480]],
  over: (g, t) => { const roll = 1 - ease((t - 0.62) / 0.2) * 0.94, ink = clamp(t / 0.42); note(g, 540, 960, 820, roll, ink, t > 0.52);
    const p = new Pen(g), sleeve = (h: P2) => sleeveHand(g, h, 1990 - h[1]);
    if (t < 0.45) { const w = 820, x = 540 - w * 0.33 + w * 0.66 * ((ink * 3) % 1), y = 960 - w * 0.12 + w * 0.13 * Math.min(2, Math.floor(ink * 3)) + 8 * Math.sin(t * 60); sleeve([x + 10, y + 30]); quill(p, [x, y], 25, 3.2); }
    else if (t < 0.62) { const d = Math.sin(Math.PI * clamp((t - 0.45) / 0.15)); const x = 540 + 820 * 0.32, y = 960 + 820 * 0.22 - 160 * (1 - d); sleeve([x, y + 120]); stamp(p, [x, y], 2.6); } } };

// ---- s15 (16.35-17.5): "... demand ashore.": from the water: Blackbeard hands the rolled note down to the passenger in the cargo net, who is
//      lowered to the longboat where a pirate rower waits ----
const S15RAIL = (id: string) => proj(id, [0.8, -2.25, 0.8])[1];
const railClip = (id: string) => (): P2[] => { const y = S15RAIL(id); return [[0, -200], [1080, -200], [1080, y], [0, y]]; };
const netY = (t: number) => lerp(0.5, -1.4, ease((t - 0.32) / 0.65));
/** the picture above the boat's near gunwale (a figure in the boat shows only above it) */
const boatClip = (id: string) => (): P2[] => { const a = proj(id, [-2.0, -4.13, -0.98]), b = proj(id, [2.4, -4.13, -0.98]); return [[-200, -200], [1280, -200], [1280, b[1] + 10], [-200, a[1] + 10]]; };
const ROWER = (id: string): Actor => ({ o: hand(5), h: 1.68, seed: 151, sharp: true, at: still(-0.75, -3.45), lift: () => -1.17, floor: () => -1.17, clip: boatClip(id), f: (t) => ({ mode: "sit", light: L0, facing: 1, expr: "grin", reachL: [150 + 25 * Math.sin(t * 5), 700], reachR: [450 + 25 * Math.sin(t * 5), 700], reachFront: true }),
  hold: (p, h) => { for (const [k, sx] of [[0, -1], [1, 1]] as [number, number][]) { p.stroke([[h[k][0], h[k][1]], [h[k][0] + sx * 330, h[k][1] + 420]], 16, INK); p.stroke([[h[k][0], h[k][1]], [h[k][0] + sx * 330, h[k][1] + 420]], 9, "#a07040"); fist(p, h[k]); } } });
const netActor = (id: string, o: Outfit, seed: number, h: number, x: number, f: (t: number) => FrontOpts, lift: (t: number) => number, hold?: Actor["hold"]): Actor => ({ o, h, seed, sharp: true, at: still(x, -3.35), lift, floor: lift, f, hold, clip: (t) => (lift(t) < -0.95 ? boatClip(id)() : null) });
const netOver = (id: string, xs: [number, number], lift: (t: number) => number) => (g: CanvasRenderingContext2D, t: number) => { const z = lift(t); if (z < -1.3) { const top = proj(id, [(xs[0] + xs[1]) / 2, -3.35, z + 2.3]); rope(g, [[top[0], top[1]], [top[0], -100]], 6); return; }      // (in the boat: the net let go, only its rope)
  const top = proj(id, [(xs[0] + xs[1]) / 2, -3.35, z + 2.3]), bl = proj(id, [xs[0] - 0.35, -3.35, z + 0.45]), br = proj(id, [xs[1] + 0.35, -3.35, z + 0.45]);
  g.save(); if (z < -0.95) { g.beginPath(); boatClip(id)().forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); } netBag(g, [top[0], top[1]], [bl[0], bl[1] + 40], [br[0], br[1] + 40]); g.restore(); };
const s15: Shot = { id: "s15", blur: 1.2, focus: 6, drift: [1.0, 1.04, 0, 0],
  actors: [BB(still(0.95, -1.95), (t) => stand({ facing: -1, expr: "grin", look: -1, reachL: t < 0.3 ? mixP([200, 640], [60, 760], ease(t / 0.2)) : mixP([60, 760], [200, 700], ease((t - 0.3) / 0.2)) }),
      { clip: railClip("s15"), hold: (p, h, t) => { if (t < 0.28) { p.g.save(); p.g.translate(h[0][0], h[0][1] - 20); p.g.rotate(0.4); new Pen(p.g).poly([[-14, -60], [14, -60], [14, 60], [-14, 60]], "#f1e4c4", 5); p.g.restore(); fist(p, h[0]); } } }),
    netActor("s15", PASSENGER, 37, PASH, 0.6, (t) => stand({ facing: 1, expr: t < 0.3 ? "nervous" : "shock", reachR: t < 0.28 ? [520, 520] : [500, 220] }), netY,
      (p, h, t) => { if (t >= 0.28) { p.g.save(); p.g.translate(h[1][0], h[1][1] - 20); p.g.rotate(0.3); new Pen(p.g).poly([[-14, -60], [14, -60], [14, 60], [-14, 60]], "#f1e4c4", 5); p.g.restore(); } fist(p, h[1]); }),
    ROWER("s15")],
  over: netOver("s15", [0.6, 0.6], netY) };

// ---- s16 (17.5-19.1): "His price for the hostages:": the governor's office; he unrolls the note as the camera pushes in ----
const desk = (id: string) => (g: CanvasRenderingContext2D) => { const a = proj(id, [99.1, -0.15, 0]), b = proj(id, [100.9, -0.15, 0]), at = proj(id, [99.1, -0.15, 0.78]), bt = proj(id, [100.9, -0.15, 0.78]), back = proj(id, [99.2, 0.35, 0.78]), back2 = proj(id, [100.8, 0.35, 0.78]);
  const p = new Pen(g); p.poly([[at[0], at[1]], [bt[0], bt[1]], [back2[0], back2[1]], [back[0], back[1]]], "#8a5a32", 8); p.poly([[a[0], a[1]], [b[0], b[1]], [bt[0], bt[1]], [at[0], at[1]]], "#6a4024", 8);
  for (const u of [0.25, 0.75]) { const q = mixP([at[0], at[1]], [bt[0], bt[1]], u), r = mixP([a[0], a[1]], [b[0], b[1]], u); p.poly([[q[0] - 60, q[1] + 40], [q[0] + 60, q[1] + 40], [r[0] + 60, r[1] - 40], [r[0] - 60, r[1] - 40]], "#7a4a2a", 5); p.dot(q[0], (q[1] + r[1]) / 2, 9, GOLD); } };
const govNote = (p: Pen, h: P2[], u: number) => { const c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 + 60]; note(p.g, c[0], c[1], Math.max(120, Math.abs(h[1][0] - h[0][0]) + 40), u, 1, true); fist(p, h[0]); fist(p, h[1]); };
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
  actors: [GOV(still(100.0, 0.55), (t) => stand({ facing: 0, expr: t < 0.12 ? "stern" : "doubt", headTilt: t > 0.12 ? 6 : 0, look: 0.3, reachL: [180, 720], reachR: [420, 720], reachFront: true }),
    { talk: (t) => talkOf(["d8"], t + 20.35), hold: (p, h) => govNote(p, h, 1) })], over: desk("s17") };

// ---- s18 (21.4-22.6): "If it didn't come, he ...": low: Blackbeard half-draws his cutlass and glares at the town; the passenger beside him gulps ----
const s18: Shot = { id: "s18", blur: 1.2, focus: 2.2, drift: [1.0, 1.05, 0, 0],
  actors: [BB(still(-1.55, 0.95), (t) => stand({ facing: 1, expr: "stern", look: 1, reachR: mixP([400, 640], [470, 400], ease((t - 0.15) / 0.35)) }), { hold: (p, h, t) => { cutlass(p, h[1], 30, lerp(0.15, 0.6, ease((t - 0.15) / 0.35))); fist(p, h[1]); } }),
    PAS(still(-0.55, 1.35), (t) => stand({ facing: -1, expr: t > 0.5 && t < 0.75 ? "shock" : "nervous", look: -1, headTilt: t > 0.5 && t < 0.75 ? -6 : 0 }), { lift: (t) => (t > 0.5 && t < 0.75 ? 0.03 * Math.sin(Math.PI * (t - 0.5) / 0.25) : 0) })] };

// ---- s19 (22.6-23.85): "... threatened to kill them.": close: he lights a fresh slow match from a taper; it flares, the smoke rises over the hat ----
const S19POSE = stand({ facing: -1, expr: "stern", look: -0.6 }), S19TIP = (): P2 => { const hd = headOf(BLACKBEARD, S19POSE); return hd.tips[0] ?? [150, 130]; };
const S19HAND = (): P2 => { const tp = S19TIP(), a = (20 * Math.PI) / 180; return [tp[0] - 104 * Math.sin(a), tp[1] + 104 * Math.cos(a)]; };      // (the taper's flame, 104 along it at 20 degrees, on the tip)
const s19: Shot = { id: "s19", blur: 2, focus: 1.3, drift: [1.0, 1.06, 0, 10],
  actors: [BB(still(-1.0, 1.4), (t) => stand({ facing: -1, expr: t < 0.45 ? "stern" : "grin", look: -0.6, reachL: mixP([150, 640], S19HAND(), ease((t - 0.05) / 0.35)) }),
    { hold: (p, h, t) => { taper(p, h[0], 20, t); fist(p, h[0]); if (t > 0.42 && t < 0.75) { const tp = S19TIP(); p.g.save(); p.g.translate(tp[0], tp[1]); p.g.scale(0.45, 0.45); fxBurstC(p, (t - 0.42) / 0.33, "#ffb040"); p.g.restore(); } } })] };

// ---- s20 (23.85-25.0): "The town gave in and ...": the governor thumps the desk, slumps, then points at the door ----
const s20: Shot = { id: "s20", blur: 1.2, focus: 2, drift: [1.0, 1.05, 0, 0],
  actors: [GOV(still(100.0, 0.55), (t) => { const thump = t < 0.35, slump = t >= 0.35 && t < 0.7;
    return stand({ facing: 0, expr: thump ? "stern" : slump ? "pained" : "neutral", headTilt: slump ? 10 : 0, reachR: thump ? mixP([440, 420], [470, 800], ease((t - 0.1) / 0.15)) : undefined, point: t >= 0.7 ? ease((t - 0.7) / 0.15) + 0.001 : undefined }); },
    { fx: (p, t) => { if (t > 0.25 && t < 0.5) { p.g.save(); p.g.translate(480, 820); p.g.scale(0.6, 0.6); fxBurstC(p, (t - 0.25) / 0.25); p.g.restore(); } } })],
  over: desk("s20") };

// ---- s21 (25.0-26.05): "... sent the medicine.": the chest is hoisted up over the rail on a rope and lands on the deck with a thud; two pirates haul ----
const s21Chest = (t: number): V3 => { const up = ease(t / 0.45), over = ease((t - 0.45) / 0.3); return [0.3, lerp(-2.6, -1.85, over), lerp(-0.3, 1.6, up) - lerp(0, 1.6, ease((t - 0.55) / 0.2))]; };
const S21P: [number, number][] = [[0.75, -1.4], [-0.05, -1.05]];
const s21: Shot = { id: "s21", blur: 1.5, focus: 2, drift: [1.0, 1.04, 0, 0],
  actors: S21P.map((q, i): Actor => ({ o: hand(6 + i), h: 1.7, seed: 157 + 6 * i, sharp: true, at: still(q[0], q[1]), f: (t) => { const ph = Math.sin(t * 12 + i * 3); return stand({ facing: i ? -1 : 1, expr: t < 0.75 ? "pained" : "grin", reachL: [lerp(220, 260, ph), lerp(140, 300, (ph + 1) / 2)], reachR: [lerp(340, 380, ph), lerp(300, 140, (ph + 1) / 2)] }); } })),
  under: (g, t) => { const c = s21Chest(t), q = proj("s21", c), r = proj("s21", [c[0], c[1], c[2] + 5]); const w = pxm("s21", c) * 0.75, rail = proj("s21", [0.3, -2.25, 0.8]);
    if (t < 0.45) { g.save(); g.beginPath(); g.rect(0, -200, 1080, rail[1] + 200); g.clip(); } rope(g, [[q[0], q[1] - w * 0.6], [r[0], r[1]]], 6); medChest(g, [q[0], q[1]], w, 0); if (t < 0.45) g.restore();
    if (t > 0.75 && t < 1.05) { const f = proj("s21", [0.3, -1.85, 0]); smoke(g, f[0] - w * 0.5, f[1], (t - 0.75) / 0.3, w * 0.4); smoke(g, f[0] + w * 0.5, f[1], (t - 0.75) / 0.3, w * 0.4); } } };

// ---- s22 (26.05-27.8): "Then he let the hostages go.": from the water: the two sailors are lowered in the net, waving; Blackbeard waves them off ----
const net22 = (t: number) => lerp(0.5, -1.4, ease((t - 0.25) / 0.95));
const s22: Shot = { id: "s22", blur: 1.2, focus: 6, drift: [1.0, 1.04, 0, 0],
  actors: [BB(still(0.95, -1.95), (t) => stand({ facing: -1, expr: "grin", wave: t * 2 }), { clip: railClip("s22") }),
    netActor("s22", SAILOR1, 53, 1.72, 0.35, (t) => stand({ facing: 1, expr: "relief", wave: t * 2.4 }), net22),
    netActor("s22", SAILOR2, 67, 1.7, 0.9, (t) => stand({ facing: -1, expr: "relief_open", cheer: 0.8 + 0.2 * Math.sin(t * 6) }), net22),
    ROWER("s22")],
  over: netOver("s22", [0.35, 0.9], net22) };

// ---- s23 (27.8-29.5): "He had also plundered the ships for supplies": from the captured ship alongside, sacks and kegs passed hand to hand ----
const S23P: [number, number][] = [[2.0, 1.45], [2.55, 1.4], [3.1, 1.35]];
const S23F = S23P.map((q) => frameOf("s23", q[0], q[1], 1.72));
const s23Path = (): P2[] => [[60, 930], ...S23F.map((F) => toPic(F, [300, 560])), [1200, 1500]];      // (from over the captured ship's gunwale at the left, along the three, out at the right to the pile)
const s23Item = (k: number, t: number) => t * 2.6 - k * 0.9;      // (an item's place along the chain: 0 at the other ship's rail, i at the i-th man's hands)
const s23Pos = (s: number): P2 | null => { const P = s23Path(); if (s < 0 || s > P.length - 1) return null; const i = Math.min(P.length - 2, Math.floor(s)), u = s - i, a = P[i], b = P[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 50 * Math.sin(Math.PI * u)]; };
const s23: Shot = { id: "s23", blur: 1.5, focus: 2.5, drift: [1.0, 1.04, 0, 0],
  actors: S23P.map((q, i): Actor => ({ o: hand(10 + i), h: 1.72, seed: 167 + 7 * i, sharp: true, at: still(q[0], q[1]), f: (t) => { const F = S23F[i]; let best: P2 | null = null;
    for (let k = 0; k < 6; k++) { const s = s23Item(k, t); if (Math.abs(s - (i + 1)) < 0.6) { const ps = s23Pos(s); if (ps) best = toDes(F, ps); } }
    return stand({ facing: -1, expr: best ? "grin" : "neutral", reachL: best ? [best[0] - 50, best[1] + 20] : [200, 640], reachR: best ? [best[0] + 50, best[1] + 20] : [400, 640], reachFront: true }); } })),
  over: (g, t) => { for (let k = 0; k < 6; k++) { const ps = s23Pos(s23Item(k, t)); if (!ps) continue; const F = S23F[0], p = new Pen(g); g.save(); g.translate(ps[0], ps[1]); g.scale(F.k * 1.1, F.k * 1.1); if (k % 2) keg(p, [0, 0]); else sack(p, [0, 0]); g.restore(); } } };

// ---- s24 (29.5-31.1): "... and valuables.": a pirate opens a strongbox: coins and a pocket watch glint; he holds a coin up to the light ----
const S24B: V3 = [1.86, 0.8, 0];
const s24: Shot = { id: "s24", blur: 1.5, focus: 2, drift: [1.0, 1.06, 0, 0],
  actors: [{ o: hand(15), h: 1.7, seed: 191, sharp: true, at: still(1.55, 1.2), f: (t) => { const F = frameOf("s24", 1.55, 1.2, 1.7), lid = proj("s24", [S24B[0], S24B[1], 0.3]), ld = toDes(F, [lid[0], lid[1]]);
      return { mode: "sit", sitK: 0.45, light: L0, facing: 0, expr: t < 0.55 ? "grin" : t < 0.9 ? "shock" : "laugh", look: t > 0.8 ? 0.8 : 0, reachL: t < 0.6 ? [ld[0] - 40, ld[1]] : [200, 700], reachR: t < 0.6 ? [ld[0] + 40, ld[1]] : mixP([ld[0] + 40, ld[1]], [500, 260], ease((t - 0.6) / 0.3)) }; },
    hold: (p, h, t) => { if (t > 0.6) { coin(p, h[1], t); fist(p, h[1]); } } }],
  over: (g, t) => { const c = proj("s24", S24B), w = pxm("s24", S24B) * 0.55; strongbox(g, [c[0], c[1]], w, ease((t - 0.15) / 0.25), t); } };

// ---- s25 (31.1-32.3): "Fits nicely.": the lad puts on a plumed hat from the crate; it slides over his eyes; he pushes it up and turns side to side ----
const s25: Shot = { id: "s25", blur: 1.5, focus: 1.6, drift: [1.0, 1.05, 0, 0],
  actors: [LADA(still(2.75, 1.05), (t) => stand({ facing: t < 0.6 ? 1 : Math.sin((t - 0.6) * 12) > 0 ? 1 : -1, expr: t < 0.3 ? "grin" : t < 0.45 ? "nervous" : "laugh",
      reachL: t < 0.12 ? [470, 640] : t < 0.3 ? mixP([470, 640], [190, 150], ease((t - 0.12) / 0.18)) : t < 0.6 ? [200, 230 - 60 * ease((t - 0.42) / 0.15)] : undefined, reachR: t < 0.3 ? [520, 640] : undefined }),
    { talk: (t) => talkOf(["w13"], t + 31.1), fx: (p, t) => { const hd = headOf(LAD, stand({})), on = hd.y - 0.55 * hd.b, eyes = hd.y + 0.05 * hd.b;
      const hat: P2 = t < 0.12 ? [470, 600] : t < 0.3 ? mixP([470, 600], [300, on], ease((t - 0.12) / 0.18)) : t < 0.42 ? [300, lerp(on, eyes, ease((t - 0.3) / 0.1))] : [300, lerp(eyes, on, ease((t - 0.42) / 0.15))];
      plumedHat(p.g, hat, 2.5 * hd.a, t < 0.3 ? -20 : 0); } })] };

// ---- s26 (32.3-33.4): "But the ransom,": Blackbeard kneels and opens the medicine chest: bottles and jars ----
const S26C: V3 = [-1.6, 0.75, 0];
const s26: Shot = { id: "s26", blur: 1.5, focus: 1.8, drift: [1.0, 1.05, 0, 0],
  actors: [BB(still(-1.3, 1.05), (t) => { const F = frameOf("s26", -1.3, 1.05, BBH), c = proj("s26", S26C), w = pxm("s26", S26C) * 0.7, lid = toDes(F, [c[0], c[1] - w * 0.55]);
    return { mode: "sit", sitK: 0.55 * ease(t / 0.25), light: L0, facing: -1, expr: t < 0.5 ? "grin" : "relief", look: -0.5, reachL: [lid[0] - 70, lid[1] - 120 * ease((t - 0.35) / 0.3)], reachR: [lid[0] + 70, lid[1] - 120 * ease((t - 0.35) / 0.3)], reachFront: true }; })],
  over: (g, t) => { const c = proj("s26", S26C), w = pxm("s26", S26C) * 0.7; medChest(g, [c[0], c[1]], w, ease((t - 0.35) / 0.3)); } };

// ---- s27 (33.4-35.2): "One chest of medicine.": he holds up a bottle beside his head, uncorks it; the whiff; his eyes water; the matches puff; the grin ----
const s27: Shot = { id: "s27", blur: 2, focus: 1.3, drift: [1.0, 1.05, 0, 0],
  actors: [BB(still(-1.3, 1.3), (t) => stand({ facing: -1, expr: t < 0.35 ? "grin" : t < 1.1 ? "pained" : "grin", look: t < 0.5 ? 0.8 : 0, reachR: mixP([440, 640], S3HAND, ease(t / 0.25)) }),
    { hold: (p, h, t) => { medBottle(p, h[1], -6, 0.85, t > 0.3); fist(p, h[1]); if (t > 0.3) whiff(p.g, h[1][0] - 10, h[1][1] - 100, (t - 0.3) / 0.9, 0.9, 0); },
      fx: (p, t) => { if (t > 0.5 && t < 1.2) tears(p, t); } })],
  over: (g, t) => { if (t < 0.75 || t > 1.25) return; const F = frameOf("s27", -1.3, 1.3, BBH); for (const sx of [-1, 1]) { const q = toPic(F, [300 + sx * 150, 60]); smoke(g, q[0], q[1], (t - 0.75) / 0.5, 70 * F.k * 2); } } };

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s16b, s17, s18, s19, s20, s21, s22, s23, s24, s25, s26, s27];
export const BLACKBEARD_S = 35.2;
export const BlackbeardFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/blackbeard-emu.wav")} />}</>; };
