// Alcatraz 1962 in the Emu look: the film. Our own Blender plates (public/alcatrazEmu; blender/deck/alcatraz_set.py): cell block B at night
// and at sunrise, the hero bed from its side, the cell's back wall, the utility corridor, the workshop on top of the cell block, the roof, the
// pipe, the shore, the bay, the office; the Emu toon cast over them. Shot list granskning/alcatraz-emu/manus-stopp.md with the decision
// manus-beslut.md (s19: the guards stand at the water and point, empty-handed; s11: two hands press a raincoat seam on the bench and the raft
// grows panel by panel; s21: plain MISSING notes) and the sheet (ark-stopp). The voice: the twelve 22 Nov George takes on the approved line
// starts (cast.ts). The dummy heads are objects: they never move. Nothing shows whether the three lived or died. No paddle makes a stroke.
// Nothing is held at a mouth; no torch light falls on a living face.
import React from "react";
import { Audio, staticFile, getInputProps } from "remotion";
import { Pen, LAST_HEAD, LAST_SIDE, LAST_ARMS, LAST_ELBOWS, armPath, mix, bodySide, type FrontOpts, type Outfit, type SideOpts } from "../emu/toon";
import { UNITS_PER_M, walkPhase } from "../../craft/locomotion/walk";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, END, MORRIS, JOHN, CLARENCE, GUARD, GUARD2, MH, JH, CLH, GH, G2H, HAIR } from "./cast";
import { torch, beam, RAFT, paddle, waterline, blanketSide } from "./props";
import { edgeHand } from "../eiffelEmu/props";
import { bed, bedSide, raft, MEN, ppm, BARCOL } from "./AlcatrazSheet";

const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
const L0 = 2.3, A0 = 120000, X0 = A0 + 2 * 1.62, RX = A0 + 400, VX = RX - 4.0, VY = -1.2, LX = RX + 30, LY = 18.0, WZ = -40.0;
const UX = A0 + 100, WX = A0 + 150, PX6 = A0 + 200, SX6 = A0 + 700, OX6 = A0 + 250;
const INK = "#1b1420", BLUE = "#7f9cc0", SKIN = "#f0c8a8";
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o } as FrontOpts);
const still = (x: number, y: number) => () => [x, y] as [number, number];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
const person = (o: Outfit, h: number, seed: number, z: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at, f, lift: () => z, floor: () => z, ...x });
/** a picture point in a still figure's own design units (the engine's placing: feet at the floor point, 835 units to its height) */
const toDes = (id: string, x: number, y: number, fl: number, h: number, q: P2): P2 => { const ft = P(id, [x, y, fl]), k = (ft[1] - P(id, [x, y, fl + h])[1]) / 835; return [(q[0] - ft[0]) / k + 300, (q[1] - ft[1]) / k + 985]; };
const HANG_R: P2 = [372, 690], HANG_L: P2 = [228, 690];      // (where the rig's hands hang: every reach starts and ends there, so no hand jumps)
const lerp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
type G = CanvasRenderingContext2D;
const poly = (g: G, pts: P2[], fill: string | null, w = 0, stroke = INK) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = stroke; g.lineJoin = "round"; g.stroke(); } };
const glow = (g: G, c: P2, rx: number, ry: number, k: number, col = "255,236,190") => { if (k <= 0) return; g.save(); g.globalCompositeOperation = "lighter"; g.translate(c[0], c[1]); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${col},${0.5 * k})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); };
/** every hand and held end against a front figure's mouth, in head radii (the reviewer's rule: at least 1.0, every frame) */
let CUR_ID = "";
const ends = (tag: string, t: number, pts: P2[]) => { if (!LOG) return; const hd = LAST_HEAD, m: P2 = [hd.x, hd.y + 0.45 * hd.b], r = Math.max(hd.a, hd.b), d = Math.min(...pts.map((q) => Math.hypot(q[0] - m[0], q[1] - m[1]))) / r;
  console.log("ARMLOG " + JSON.stringify({ id: CUR_ID, t: Math.round(t * 1000) / 1000, tag: "held-" + tag, handMouth: Math.round(d * 100) / 100 })); };
const start = (id: string, fn?: (g: G, t: number) => void) => (g: G, t: number) => { CUR_ID = id; REP = []; fn?.(g, t); };
/** a cell's bars drawn again over what lies behind them, in the plate's own colour and softness */
const barsOver = (g: G, id: string, x0: number) => { const s = ppm(id, [x0 + 0.42, 0, 0.5]); g.save(); g.filter = "blur(2px)"; g.strokeStyle = BARCOL; g.lineCap = "butt"; g.lineWidth = Math.max(2, 0.026 * s);
  for (let j = 0; j < 13; j++) { const bx = x0 + 0.04 + j * 0.12, a = proj(id, [bx, 0, 0.15]), b = proj(id, [bx, 0, 2.06]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  for (const bz of [0.145, 1.075, 2.075]) { const a = proj(id, [x0, -0.02, bz]), b = proj(id, [x0 + 1.52, -0.02, bz]); g.lineWidth = Math.max(3, 0.055 * s); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } g.restore(); };
const CELLS: [number, string][] = [[1, HAIR.john], [2, HAIR.morris], [3, HAIR.clarence]];      // (three cells, three heads)
const beds = (g: G, id: string, lit: (k: number) => number) => { for (const [k, hair] of CELLS) { const x0 = A0 + k * 1.62; bed(g, id, x0, hair, lit(k)); barsOver(g, id, x0); } };
const pillowAt = (id: string, k: number): P2 => P(id, [A0 + k * 1.62 + 0.42, 0.38, 0.66]);
// ---- the replay layer (Eiffel's table layer): a figure behind a bench or a rim is drawn whole by the engine; the shot's "over" draws the thing
//      in front of it again, then the figure's arms, hands and held things replayed from its own drawing pass ----
type Rep = { m: [number, number, number, number, number, number]; draw: (p: Pen) => void };
let REP: Rep[] = [];
const fromD = (toD: (q: P2) => P2): Rep["m"] => { const o = toD([0, 0]), a = toD([1, 0]), b = toD([0, 1]), M00 = a[0] - o[0], M01 = b[0] - o[0], M10 = a[1] - o[1], M11 = b[1] - o[1], det = M00 * M11 - M01 * M10;
  const i00 = M11 / det, i01 = -M01 / det, i10 = -M10 / det, i11 = M00 / det; return [i00, i10, i01, i11, -(i00 * o[0] + i01 * o[1]), -(i10 * o[0] + i11 * o[1])]; };
const replay = (g: G) => { for (const r of REP) { g.save(); g.transform(...r.m); r.draw(new Pen(g)); g.restore(); } REP = []; };

// ==== s1 (0-2.01) and s24 (31.40-32.00, the loop): night, the gallery: the guard at the bars of the cell, his torch in his hand; its beam lands
//      on the pillow at 0.15 s; he leans in, his eyes narrow, he nods ====
const guardShot = (id: string, u0: number, drift: Shot["drift"]): Shot => ({ id, drift, capForce: 1560,
  under: start(id, (g, t) => { const u = t + u0, hit = ease((u + 0.6) / 0.75); beds(g, id, (k) => (k === 2 ? 0.3 * hit : 0)); }),
  actors: [{ o: GUARD, h: GH, seed: 61, sharp: true, at: () => [X0 - 0.12, -0.42], rot: (t) => 6 * ease((t + u0 - 0.2) / 0.5),
    f: (t) => { const u = t + u0; return { mode: "stand", light: L0, facing: 1, look: 1, headTilt: 9 + 2 * Math.sin(u * 2) + 7 * pulse(u, 1.45, 0.4), expr: u > 0.75 ? "stern" : "neutral", reachR: [380, 652], armKeep: true } as FrontOpts; },      /* (turned to the cell, his eyes on the pillow he lights; he nods at 1.45 s) */
    hold: (p, hands, t, toD) => { const u = t + u0, g = p.g, H = hands.reduce((b, h) => (Math.hypot(h[0] - 380, h[1] - 652) < Math.hypot(b[0] - 380, b[1] - 652) ? h : b)), hp = pillowAt(id, 2), sP = ppm(id, [X0 + 0.42, 0.4, 0.6]), off = 0.6 * (1 - ease((u + 0.6) / 0.75));
      const tg = toD([hp[0] - off * sP, hp[1] + 0.25 * off * sP]), d = Math.hypot(tg[0] - H[0], tg[1] - H[1]) || 1, dir: P2 = [(tg[0] - H[0]) / d, (tg[1] - H[1]) / d];      // (the beam sweeps in along the bed and settles on the pillow at 0.15 s)
      const tip = torch(g, H, dir, 92), kd = Math.hypot(toD([1, 0])[0] - toD([0, 0])[0], toD([1, 0])[1] - toD([0, 0])[1]); beam(g, tip, tg, 10, 0.42 * sP * kd, 0.6 + 0.04 * Math.sin(u * 9)); p.dot(H[0], H[1], 17);
      ends("torch", t, [tip, [H[0] - dir[0] * 23, H[1] - dir[1] * 23], ...hands]); } }] });
const s1 = guardShot("s1", 0, [1.3, 1.36, 0, 0, 100, 150]), s24 = guardShot("s24", -0.6, [1.3, 1.3, 0, 0, 100, 150]);

// ==== s2 (2.01-3.57): close on the pillow in the beam: the painted plaster face, the glued hair, the crack; the beam wobbles; at 3.1 s the
//      light swings away as the guard walks on ====
const s2: Shot = { id: "s2", drift: [1.0, 1.05, 0, 0], actors: [], capForce: 1560,
  under: start("s2", (g, t) => { const away = ease((t - 1.05) / 0.4), { hc, s } = bedSide(g, 0.3 * (1 - 0.7 * away), "s2");
    const b: P2 = [hc[0] + 6 * Math.sin(t * 7) + away * 1.3 * s, hc[1] + 4 * Math.sin(t * 5.3) - away * 0.2 * s]; beam(g, [-260, hc[1] - 0.55 * s], b, 26, 0.34 * s, 0.42 * (1 - 0.6 * away)); }) };

// ==== s3 (3.57-4.70): the gallery, wide: the guard walks on past the next cells, his torch flicking into each; a dummy head on each pillow ====
/** a side-view figure (rig: march = the walk of rig step 1) with its feet at picture point c, k px per metre, facing +1 right / -1 left */
const side = (g: G, c: P2, k: number, face: number, o: Outfit, opts: SideOpts) => { const K = k / UNITS_PER_M; g.save(); g.translate(c[0], c[1]); g.scale(face * K, K); g.translate(-300, -975); bodySide(new Pen(g), o, { light: L0, ...opts }); g.restore();
  const pic = (q: P2): P2 => [c[0] + face * K * (q[0] - 300), c[1] + K * (q[1] - 975)]; return { hands: LAST_SIDE.hands.map(pic), elbows: LAST_SIDE.elbows.map(pic), shoulder: pic(LAST_SIDE.shoulder), crown: c[1] + K * (LAST_SIDE.crown - 975), K }; };
const sideLog = (tag: string, t: number, d: ReturnType<typeof side>, extra: P2[] = []) => { if (!LOG) return; const r = 0.5 * (d.shoulder[1] - d.crown), m: P2 = [d.shoulder[0] + 0.7 * r * Math.sign(d.hands[0][0] - d.shoulder[0] || 1), d.crown + r * 1.45];
  console.log("ARMLOG " + JSON.stringify({ id: CUR_ID, t: Math.round(t * 1000) / 1000, tag: "side-" + tag, handMouth: Math.round((Math.min(...[...d.hands, ...extra].map((q) => Math.hypot(q[0] - m[0], q[1] - m[1]))) / r) * 100) / 100 })); };
const s3: Shot = { id: "s3", drift: [1.5, 1.5, -60, 0, 0, -250], actors: [], capForce: 1560,
  under: start("s3", (g, t) => { const x = X0 + 0.3 + 1.6 * t, win = (k: number) => { const d = A0 + k * 1.62 + 0.42 - (x + 0.3); return d < 0.05 || d > 1.9 ? 0 : Math.sin(Math.PI * (d - 0.05) / 1.85) ** 1.5; }, on = Math.max(win(2), win(3));
    beds(g, "s3", (k) => 0.3 * win(k));
    const c = P("s3", [x, -0.6, 0]), k0 = pxm("s3", [x, -0.6, 0]), d = side(g, c, k0, 1, GUARD, { mode: "march", phase: walkPhase(1.6 * t + 0.2, 0.7), stride: 0.7, seed: 61, expr: "neutral", smoothHip: true } as SideOpts);
    const H = d.hands.reduce((a, b) => (b[0] > a[0] ? b : a)), len = 0.24 * k0; let vx = 0.9 * 0.12, vy = 0.44 * 0.12, tx = 0, ty = 0, tw = 0;      // (a little of "ahead and down" always, so the aim never snaps)
    for (const k of [2, 3]) { const w = win(k), hp = pillowAt("s3", k), dd = Math.hypot(hp[0] - H[0], hp[1] - H[1]) || 1; vx += w * (hp[0] - H[0]) / dd; vy += w * (hp[1] - H[1]) / dd; tx += w * hp[0]; ty += w * hp[1]; tw += w; }
    const vl = Math.hypot(vx, vy) || 1, dir: P2 = [vx / vl, vy / vl], tip = torch(g, H, dir, len); g.fillStyle = INK; g.beginPath(); g.arc(H[0], H[1], len * 0.2, 0, 7); g.fill();      // (his fist on it)
    if (tw > 0.02) beam(g, tip, [tx / tw, ty / tw], len * 0.1, 0.4 * ppm("s3", [X0 + 0.42, 0.4, 0.6]), 0.6 * on); sideLog("guard", t, d, [tip]); }) };

/** small wave crests on a plate's water between y0 and y1 (picture px): short pale strokes drifting and winking, larger toward us */
const crests = (g: G, t: number, y0: number, y1: number, n: number, seed: number, col = "190,205,235") => { g.save(); g.lineCap = "round";
  for (let i = 0; i < n; i++) { const a = Math.sin(i * 127.1 + seed) * 43758.5453, r1 = a - Math.floor(a), b = Math.sin(i * 311.7 + seed * 1.7) * 24634.6345, r2 = b - Math.floor(b), u = r2 * r2, y = y0 + (y1 - y0) * u, sz = 14 + 60 * u;
    const x = ((r1 * 1300 + t * (8 + 26 * u)) % 1300) - 110, k = 0.5 + 0.5 * Math.sin(t * (1.6 + 2 * r1) + i); g.strokeStyle = `rgba(${col},${0.34 * k})`; g.lineWidth = 2 + 3 * u; g.beginPath(); g.moveTo(x - sz, y); g.quadraticCurveTo(x, y - 2 - 5 * u, x + sz, y); g.stroke(); } g.restore(); };
// ==== s4 (4.70-5.99): the island at night from the bay: the cellhouse on its rock, the lighthouse's beam turning; a slow push-in ====
const lightBeams = (g: G, id: string, t: number, reach: number, w: number) => { const L = P(id, [LX, LY, 19.1]); for (const off of [0, Math.PI]) { const th = t * 1.3 + off, c = Math.cos(th), sn = Math.sin(th), k = 0.25 + 0.5 * (0.5 + 0.5 * sn);
    beam(g, L, [L[0] + c * reach, L[1] + reach * 0.035 * sn], w * 0.08, w * (0.6 + 0.4 * (1 - Math.abs(c))), k * Math.min(1, Math.abs(c) * 3), "255,240,200", false); }
  glow(g, L, w * 0.9, w * 0.9, 1.4, "255,240,200"); };
const s4: Shot = { id: "s4", drift: [1.0, 1.14, 0, 0], actors: [], capForce: 1560, over: start("s4", (g, t) => { lightBeams(g, "s4", t * 1.6 + 0.9, 1100, 70); crests(g, t, 1090, 1900, 34, 4); }) };

// ==== s5 (5.99-7.20): earlier: hands only: a hand presses a painted cardboard grille into the hole in the wall as the torchlight slides along
//      the wall toward it ====
const GR = (id: string) => ({ a: P(id, [X0 + 1.03, 2.74, 0.47]), b: P(id, [X0 + 1.32, 2.74, 0.47]), c: P(id, [X0 + 1.32, 2.74, 0.18]), d: P(id, [X0 + 1.03, 2.74, 0.18]) });
const fakeGrille = (g: G, c: P2, w: number, h: number, ang: number) => { g.save(); g.translate(c[0], c[1]); g.rotate(ang); poly(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#8e9088", Math.max(3, w * 0.012));
  g.fillStyle = "#3a3c40"; for (let i = 0; i < 4; i++) g.fillRect(-w * 0.38, -h * 0.34 + i * h * 0.2, w * 0.76, h * 0.09);      // (its painted slots)
  g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-w / 2 + 6, -h / 2 + 6); g.lineTo(w / 2 - 6, -h / 2 + 6); g.stroke(); g.restore(); };      // (the cardboard's pale edge)
const s5: Shot = { id: "s5", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 1640,
  over: start("s5", (g, t) => { const q = GR("s5"), cx = (q.a[0] + q.b[0]) / 2, cy = (q.a[1] + q.d[1]) / 2, w = q.b[0] - q.a[0], h = q.d[1] - q.a[1], inn = ease((t - 0.1) / 0.35), p = new Pen(g);
    poly(g, [[q.a[0] - 14, q.a[1] - 14], [q.b[0] + 14, q.b[1] - 14], [q.c[0] + 14, q.c[1] + 14], [q.d[0] - 14, q.d[1] + 14]], "#0c0c10", 6);      // (the hole dug round the vent, dark)
    const c: P2 = [cx + (1 - inn) * 150, cy + (1 - inn) * 110]; fakeGrille(g, c, w * 1.08, h * 1.1, (1 - inn) * 0.3);
    const out = ease((t - 0.75) / 0.3), hc: P2 = [c[0] + w * 0.34 + out * 500, c[1] + h * 0.3 + out * 260]; edgeHand(p, hc, -1, BLUE, SKIN, "right");      // (his hand on its corner, pressing it home, then drawn away)
    const lx = lerp(-200, cx - w * 0.2, ease((t - 0.2) / 0.95)); glow(g, [lx, cy - h * 0.2], w * 0.9, h * 1.1, 0.7); }) };      // (the torch's light sliding along the wall toward it)

// ==== s6 (7.20-8.50): Morris in his cell, his back to the wall by the sink; the beam passes over the bed beside him, never over his face; his
//      eyes follow it, wide; when it has gone he lets out a sigh ====
const s6: Shot = { id: "s6", drift: [1.5, 1.55, 0, 0, -10, 210], capForce: 1640,
  under: start("s6", (g, t) => { const u = ease(t / 0.8), a = P("s6", [X0 + 0.42, 0.5, 0.47]), b = P("s6", [X0 + 0.42, 1.9, 0.47]), c = lerp2(a, b, u), k = clamp(1 - (t - 0.75) / 0.2), s = ppm("s6", [X0 + 0.42, 1.2, 0.47]);
    beam(g, [a[0] - 0.2 * s, 2100], c, 40, 0.34 * s, 0.95 * k); }),      // (the light's pool runs along the bed from the bars and goes out)
  actors: [person(MORRIS, MH, 71, 0, still(X0 + 1.22, 2.3), (t) => stand({ facing: 0, look: lerp(-1, -0.2, ease(t / 0.8)), expr: t < 0.85 ? "nervous" : "relief", headTilt: 7 * pulse(t, 0.9, 0.4), blink: t > 0.95 && t < 1.2 ? 0.9 : undefined }))] };

// ==== s7 (8.50-10.00): hands only: a hand holds a sharpened spoon, clearly in its grip, and scrapes round the grille's edge; dust falls ====
const metalGrille = (g: G, q: ReturnType<typeof GR>) => { const w = q.b[0] - q.a[0], h = q.d[1] - q.a[1], cx = (q.a[0] + q.b[0]) / 2, cy = (q.a[1] + q.d[1]) / 2; g.save(); g.translate(cx, cy);
  poly(g, [[-w * 0.54, -h * 0.55], [w * 0.54, -h * 0.55], [w * 0.54, h * 0.55], [-w * 0.54, h * 0.55]], "#6c7178", Math.max(3, w * 0.012)); g.fillStyle = "#16181c"; for (let i = 0; i < 4; i++) g.fillRect(-w * 0.41, -h * 0.374 + i * h * 0.22, w * 0.82, h * 0.1);      // (the vent's own grille: grey painted steel, four slots)
  g.fillStyle = "#3a3d42"; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.arc(sx * w * 0.48, sy * h * 0.49, w * 0.014, 0, 7); g.fill(); } g.restore(); };      // (its four screws)
const realGrille = (g: G, q: ReturnType<typeof GR>, holes: number, scratch: number) => { const w = q.b[0] - q.a[0], n = 14; metalGrille(g, q);
  g.save(); g.strokeStyle = "#2a2622"; g.lineCap = "round"; g.lineWidth = Math.max(4, w * 0.014);
  const edge = (i: number): P2 => { const u = i / n; return u < 0.5 ? lerp2([q.c[0] + 10, q.c[1] + 10], [q.d[0] - 10, q.d[1] + 10], u * 2) : lerp2([q.d[0] - 10, q.d[1] + 10], [q.a[0] - 10, q.a[1] - 10], (u - 0.5) * 2); };      // (along the bottom edge from the right, then up the left edge)
  if (scratch > 0) { g.beginPath(); for (let i = 0; i <= Math.floor(scratch * n); i++) { const e = edge(i); if (i) g.lineTo(e[0], e[1]); else g.moveTo(e[0], e[1]); } g.stroke(); }      // (the groove scraped so far)
  g.fillStyle = "#0c0c10"; for (let i = 0; i < holes; i++) { const e = edge(i); g.beginPath(); g.arc(e[0], e[1], Math.max(6, w * 0.022), 0, 7); g.fill(); } g.restore(); return edge; };
const spoon = (g: G, hand: P2, tip: P2) => { const d = Math.hypot(tip[0] - hand[0], tip[1] - hand[1]) || 1, u: P2 = [(tip[0] - hand[0]) / d, (tip[1] - hand[1]) / d], n: P2 = [-u[1], u[0]], back: P2 = [hand[0] - u[0] * 110, hand[1] - u[1] * 110];
  poly(g, [[back[0] + n[0] * 11, back[1] + n[1] * 11], [tip[0] - u[0] * 100 + n[0] * 11, tip[1] - u[1] * 100 + n[1] * 11], [tip[0] - u[0] * 100 - n[0] * 11, tip[1] - u[1] * 100 - n[1] * 11], [back[0] - n[0] * 11, back[1] - n[1] * 11]], "#b8bcc4", 6);      // (the handle, out both sides of his fist)
  const bc: P2 = [tip[0] - u[0] * 62, tip[1] - u[1] * 62]; g.save(); g.translate(bc[0], bc[1]); g.rotate(Math.atan2(u[1], u[0])); g.fillStyle = "#c8ccd4"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 62, 40, 0, 0.5, Math.PI * 2 - 0.5); g.lineTo(62, 0); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "rgba(60,64,72,0.7)"; g.lineWidth = 4; g.beginPath(); g.ellipse(-6, 0, 38, 23, 0, 0, 7); g.stroke(); g.restore(); };      // (the bowl: a spoon's oval, its far edge ground to a point)
const s7: Shot = { id: "s7", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 330,
  over: start("s7", (g, t) => { const q = GR("s7"), prog = clamp(0.15 + 0.55 * (t / 1.5)), edge = realGrille(g, q, 0, prog), p = new Pen(g), e = edge(prog * 14), jig = 18 * Math.sin(t * 22), tip: P2 = [e[0] + jig, e[1] + 2 * Math.sin(t * 31)];
    for (let i = 0; i < 9; i++) { const u = ((t * 1.7 + i / 9) % 1); g.fillStyle = `rgba(200,196,186,${0.8 * (1 - u)})`; g.beginPath(); g.arc(e[0] - 20 + ((i * 53) % 60), e[1] + 10 + u * 230, 5 + (i % 3) * 2, 0, 7); g.fill(); }      // (concrete dust falling from where he scrapes)
    const hc: P2 = [tip[0] + 290, tip[1] + 175]; spoon(g, hc, tip); edgeHand(p, hc, -1, BLUE, SKIN, "right"); }) };

// ==== s8 (10.00-11.00): hands only: two hands hold a small homemade drill; the bit turns, and small holes appear round the grille one by one,
//      each after the bit touches ====
const drill = (g: G, tip: P2, t: number) => { const u: P2 = [-0.78, -0.62], n: P2 = [-u[1], u[0]], b0: P2 = [tip[0] - u[0] * 130, tip[1] - u[1] * 130], b1: P2 = [tip[0] - u[0] * 470, tip[1] - u[1] * 470];
  g.save(); g.strokeStyle = "#8a8e96"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(tip[0], tip[1]); g.lineTo(b0[0], b0[1]); g.stroke();      // (the bit)
  g.strokeStyle = INK; g.lineWidth = 3; for (let i = 0; i < 5; i++) { const s = ((t * 9 + i / 5) % 1), c: P2 = [lerp(tip[0], b0[0], s), lerp(tip[1], b0[1], s)]; g.beginPath(); g.moveTo(c[0] + n[0] * 5, c[1] + n[1] * 5); g.lineTo(c[0] - n[0] * 5, c[1] - n[1] * 5); g.stroke(); }      // (its flutes running: it turns)
  poly(g, [[b0[0] + n[0] * 78, b0[1] + n[1] * 78], [b1[0] + n[0] * 78, b1[1] + n[1] * 78], [b1[0] - n[0] * 78, b1[1] - n[1] * 78], [b0[0] - n[0] * 78, b0[1] - n[1] * 78]], "#6a727c", 7);
  g.strokeStyle = "rgba(20,24,30,0.5)"; g.lineWidth = 5; for (let i = 1; i < 5; i++) { const c: P2 = [lerp(b0[0], b1[0], i / 5), lerp(b0[1], b1[1], i / 5)]; g.beginPath(); g.moveTo(c[0] + n[0] * 70, c[1] + n[1] * 70); g.lineTo(c[0] - n[0] * 70, c[1] - n[1] * 70); g.stroke(); }      // (its cooling slots)      // (the motor: a vacuum cleaner's, a plain grey drum)
  poly(g, [[b0[0] + n[0] * 30, b0[1] + n[1] * 30], [b0[0] + u[0] * 26 + n[0] * 18, b0[1] + u[1] * 26 + n[1] * 18], [b0[0] + u[0] * 26 - n[0] * 18, b0[1] + u[1] * 26 - n[1] * 18], [b0[0] - n[0] * 30, b0[1] - n[1] * 30]], "#3e4248", 6);      // (its chuck)
  g.strokeStyle = "#2a2a30"; g.lineWidth = 8; g.beginPath(); g.moveTo(b1[0], b1[1]); g.quadraticCurveTo(b1[0] + 120, b1[1] + 40, b1[0] + 200, b1[1] + 300); g.stroke(); g.restore(); return { u, n, b0, b1 }; };      // (its flex, off the frame)
const s8: Shot = { id: "s8", drift: [1.3, 1.34, 0, 0, 90, -230], actors: [], capForce: 330,
  over: start("s8", (g, t) => { const q = GR("s8"), step = 0.22, k = Math.min(3, Math.floor(t / step)), u = (t - k * step) / step, p = new Pen(g), edge = realGrille(g, q, 5 + k + (u > 0.55 ? 1 : 0), 0), a = edge(4 + k), b = edge(5 + k), at = lerp2(a, b, ease(u / 0.4));
    const push = u > 0.4 && u < 0.6 ? 10 : 0, tip: P2 = [at[0] + 26 - push * 0.78, at[1] + 20 - push * 0.62], d = drill(g, tip, t);      // (the bit moves to the next place, touches, and the hole is there when it draws back)
    const h1: P2 = [d.b0[0] - d.u[0] * 120 - d.n[0] * 78, d.b0[1] - d.u[1] * 120 - d.n[1] * 78], h2: P2 = [d.b1[0] + d.u[0] * 10 + d.n[0] * 30, d.b1[1] + d.u[1] * 10 + d.n[1] * 30];      // (one hand under the motor, the other at its rear end)
    edgeHand(p, h1, 1, BLUE, SKIN, "bottom"); edgeHand(p, h2, -1, BLUE, SKIN, "right"); }) };

// ==== s9 (11.00-12.06): the utility corridor: the loosened panel tips outward from the wall, and John's head and shoulders come through the
//      hole; he looks left, then right, and grins ====
const HOLE = (id: string): P2[] => [P(id, [UX - 0.42, 0.0, 0.8]), P(id, [UX + 0.42, 0.0, 0.8]), P(id, [UX + 0.42, 0.0, 0.06]), P(id, [UX - 0.42, 0.0, 0.06])];
const s9: Shot = { id: "s9", drift: [1.0, 1.04, 0, 0], capForce: 420,
  over: start("s9", (g, t) => { const dark = 1 - ease((t - 0.3) / 0.28); if (dark > 0) { g.save(); g.globalAlpha = dark; poly(g, HOLE("s9"), "#0c0c10"); g.restore(); }      /* (he comes forward out of the cell's dark into the corridor's light) */ const tip = ease(t / 0.3), z = (u: number) => 0.06 + 0.74 * u, y = (u: number) => -0.02 - 0.74 * u, a = Math.PI / 2 * tip;      // (the panel hinges on its foot and falls flat on the corridor's floor)
    const top: P2[] = [P("s9", [UX - 0.42, y(Math.sin(a)), z(Math.cos(a))]), P("s9", [UX + 0.42, y(Math.sin(a)), z(Math.cos(a))])], foot = [P("s9", [UX + 0.42, -0.02, 0.06]), P("s9", [UX - 0.42, -0.02, 0.06])];
    poly(g, [...top, ...foot], "#9a968c", 6); g.save(); g.beginPath(); [...top, ...foot].forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.clip(); g.fillStyle = "#3a3c40";
    for (let i = 0; i < 4; i++) { const u0 = 0.3 + i * 0.12, l = lerp2(foot[1], top[0], u0), r = lerp2(foot[0], top[1], u0); g.beginPath(); g.moveTo(lerp(l[0], r[0], 0.3), lerp(l[1], r[1], 0.3)); g.lineTo(lerp(l[0], r[0], 0.7), lerp(l[1], r[1], 0.7)); g.lineWidth = Math.max(3, Math.abs(top[0][1] - foot[1][1]) * 0.07); g.strokeStyle = "#3a3c40"; g.stroke(); } g.restore(); }),      // (its grille's slots)
  actors: [person(JOHN, JH, 72, 0, still(UX, 0.12), (t) => stand({ facing: 0, look: t < 0.62 ? 0 : t < 0.8 ? -1 : t < 0.95 ? 1 : 0, expr: t > 0.92 ? "grin" : "nervous", headTilt: 3 * Math.sin(t * 5) }),
    { lift: (t) => lerp(-1.16, -1.0, ease((t - 0.3) / 0.3)), floor: () => -3, clip: () => HOLE("s9") })] };      // (he comes up into the hole from the dark cell: only his head and shoulders, cut by the hole's edge)

// ==== s10 (12.06-13.40) and s11 (13.40-15.13): the workshop on top of the cell block, one bulb: Morris pushes a folded raincoat across the
//      bench; Clarence snaps it open in both hands at his chest. Then Clarence presses a raincoat seam down on the bench with both hands, and
//      the raft grows panel by panel beside it; Morris watches it grow and nods ====
const BW0 = WX - 1.0, BW1 = WX + 1.0, BY0 = 0.55, BY1 = 1.15, BH = 0.8, MAT: [number, number] = [WX - 0.45, 1.5], CLAT: [number, number] = [WX + 0.45, 1.5];
const drawBench = (g: G, id: string) => { const T = [P(id, [BW0, BY1, BH]), P(id, [BW1, BY1, BH]), P(id, [BW1, BY0, BH]), P(id, [BW0, BY0, BH])], F = [P(id, [BW0, BY0, BH]), P(id, [BW1, BY0, BH]), P(id, [BW1, BY0, BH - 0.06]), P(id, [BW0, BY0, BH - 0.06])];
  for (const lx of [BW0 + 0.06, BW1 - 0.06]) poly(g, [P(id, [lx - 0.04, BY0, BH - 0.06]), P(id, [lx + 0.04, BY0, BH - 0.06]), P(id, [lx + 0.04, BY0, 0]), P(id, [lx - 0.04, BY0, 0])], "#4e3c28", 4);
  poly(g, T, "#7a6042", 5); poly(g, F, "#5a452e", 5); };
const coat = (g: G, c: P2, w: number, open: number) => { const h = w * lerp(0.36, 0.95, open), ww = w * lerp(1, 1.5, open); g.save(); g.translate(c[0], c[1]);
  poly(g, [[-ww / 2, -h / 2], [ww / 2, -h / 2], [ww / 2 * lerp(1, 0.8, open), h / 2], [-ww / 2 * lerp(1, 0.8, open), h / 2]], "#4a5040", Math.max(3, w * 0.03));
  if (open > 0.5) { g.strokeStyle = "rgba(20,24,16,0.6)"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -h / 2); g.lineTo(0, h / 2); g.stroke(); for (let i = 0; i < 3; i++) { g.fillStyle = "#1e2018"; g.beginPath(); g.arc(-w * 0.07, -h * 0.25 + i * h * 0.22, 5, 0, 7); g.fill(); } }      // (its front and buttons)
  else { g.strokeStyle = "rgba(20,24,16,0.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-ww / 2 + 8, 0); g.lineTo(ww / 2 - 8, 0); g.stroke(); } g.restore(); };      // (folded: one crease)
const benchTop = (id: string, x: number, y: number): P2 => P(id, [x, y, BH]);
/** the arms that work on the bench (which: [left, right]) drawn again over it: shoulder to hand along the rig's own arm path, with the hand;
 *  an arm that only hangs is left where the engine drew it, behind the bench and what lies on it */
const armsOver = (o: Outfit, which: [boolean, boolean] = [true, true]) => { const arms = LAST_ARMS.map((a) => a.map((q) => [q[0], q[1]] as P2)), el = LAST_ELBOWS.slice(), u = LAST_HEAD.a / 50, col = mix(o.jacket, "#1b1420", 0.5);
  return (pp: Pen) => arms.forEach((a, i) => { if (which[i]) { pp.stroke(armPath(a, el[i]), 9 * u, "#e9e6f2"); pp.stroke(armPath(a, el[i]), 5.2 * u, col); pp.dot(a[2][0], a[2][1], 15); } }); };
const benchHold = (o: Outfit, held?: (p: Pen, hs: P2[], t: number) => void, which: [boolean, boolean] = [true, true]) => (_p: Pen, hands: P2[], t: number, toD: (q: P2) => P2) => { const m = fromD(toD), hs = hands.map((q) => [q[0], q[1]] as P2), arms = armsOver(o, which); ends("hands", t, hs);
  REP.push({ m, draw: (pp) => { held?.(pp, hs, t); arms(pp); } }); };
const coatW = (id: string) => 0.34 * ppm(id, [WX, 0.9, BH]);
const s10: Shot = { id: "s10", drift: [1.18, 1.22, 0, 0, 0, 40], capForce: 1640, under: start("s10"),
  over: (g, t) => { drawBench(g, "s10"); const sl = ease((t - 0.15) / 0.35), up = ease((t - 0.62) / 0.2); if (up <= 0) { const c = lerp2(benchTop("s10", WX - 0.42, 0.9), benchTop("s10", WX + 0.38, 0.9), sl); g.save(); g.translate(c[0], c[1] - 12); g.scale(1, 0.55); coat(g, [0, 0], coatW("s10"), 0); g.restore(); } replay(g); },      // (the folded coat pushed across the bench under Morris's hand; from the moment Clarence lifts it, it is drawn in his hands)
  actors: [person(MORRIS, MH, 71, 0, still(...MAT), (t) => { const sl = ease((t - 0.15) / 0.35), back = ease((t - 0.55) / 0.25), c = lerp2(benchTop("s10", WX - 0.42, 0.9), benchTop("s10", WX + 0.05, 0.9), sl), d = toDes("s10", MAT[0], MAT[1], 0, MH, [c[0], c[1] - 20]);
      return stand({ facing: 0, look: 0.6, expr: "neutral", headTilt: 3 * Math.sin(t * 3), reachR: lerp2(lerp2(HANG_R, d, ease(t / 0.15)), HANG_R, back) }); }, { rot: (t) => 5 * ease((t - 0.1) / 0.3) * (1 - ease((t - 0.55) / 0.3)), hold: benchHold(MORRIS, undefined, [false, true]) }),
    person(CLARENCE, CLH, 73, 0, still(...CLAT), (t) => { const dn = ease((t - 0.45) / 0.17), up = ease((t - 0.62) / 0.2), c = benchTop("s10", WX + 0.38, 0.9), d = toDes("s10", CLAT[0], CLAT[1], 0, CLH, [c[0], c[1] - 20]), chL: P2 = [246, 524], chR: P2 = [354, 524];
      return stand({ facing: 0, look: up > 0.5 ? 0 : -0.6, expr: up > 0.8 ? "grin" : "neutral", headTilt: 4 * pulse(t, 0.9, 0.3), reachL: lerp2(lerp2(HANG_L, [d[0] - 30, d[1]], dn), chL, up), reachR: lerp2(lerp2(HANG_R, [d[0] + 30, d[1]], dn), chR, up) }); },
      { hold: (_p, hands, t, toD) => { const m = fromD(toD), hs = hands.map((q) => [q[0], q[1]] as P2), up = ease((t - 0.62) / 0.2), open = 0.75 * ease((t - 0.85) / 0.12), kd = Math.hypot(toD([1, 0])[0] - toD([0, 0])[0], toD([1, 0])[1] - toD([0, 0])[1]), wD = coatW("s10") * kd, top = toD(benchTop("s10", WX + 0.38, 0.9))[1], arms = armsOver(CLARENCE); ends("hands", t, hs);
          REP.push({ m, draw: (pp) => { if (up > 0) { const hh = 0.5 * wD * lerp(0.36, 0.95, open) * lerp(0.55, 1, up), c: P2 = [(hs[0][0] + hs[1][0]) / 2, Math.min((hs[0][1] + hs[1][1]) / 2 + 12 + 0.4 * wD * open, top - 6 - hh)], g = pp.g;      /* (held over the bench: its hem stays above the bench top, and it is never hidden) */
              g.save(); g.translate(c[0], c[1]); g.scale(1, lerp(0.55, 1, up)); coat(g, [0, 0], wD, open); g.restore(); ends("coat", t, [[c[0] - wD * 0.75, c[1] - hh], [c[0] + wD * 0.75, c[1] - hh]]); }
            arms(pp); } }); } })] };      // (taken up in both hands, at the size it lay, and opened at his chest)
const PRESS = [0.22, 0.75, 1.25], XR = WX + 0.3, PW = 0.34, RYB = 0.86;      // (XR: where the pontoon ends and the flat sheet begins before a press; the seam he presses is a panel further on, right before him)
const swell = (t: number, k: number) => ease((t - PRESS[k] - 0.04) / 0.14), pulled = (t: number, k: number) => ease((t - PRESS[k] - 0.2) / 0.24), shiftX = (t: number) => -PW * (pulled(t, 0) + pulled(t, 1) + pulled(t, 2));
/** the raft on the bench at time t: the flat stitched sheet of raincoats along the bench, and the pontoon it becomes, panel by panel: each
 *  panel swells up right at the seam Clarence presses (cause, then effect, at his hands), then the whole is drawn a panel to the left */
const benchRaft = (g: G, id: string, t: number) => { const sP = ppm(id, [WX + 0.3, RYB, BH]), T = 0.2 * sP, X = shiftX(t), at = (m: number): P2 => benchTop(id, XR + m + X, RYB), w = Math.max(3, sP * 0.012);
  const s0 = at(-2 * PW), s1 = benchTop(id, WX + 1.4, RYB); poly(g, [[s0[0], s0[1] - 0.03 * sP], [s1[0], s1[1] - 0.03 * sP], [s1[0], s1[1] + 0.02 * sP], [s0[0], s0[1] + 0.02 * sP]], "#565c48", w);      // (the flat sheet: coats stitched edge to edge, not yet sealed)
  g.save(); g.setLineDash([sP * 0.03, sP * 0.022]); g.strokeStyle = "rgba(236,228,190,0.8)"; g.lineWidth = Math.max(2, sP * 0.008); for (let j = 3; j < 7; j++) { const q = at(j * PW); if (q[0] < s1[0]) { g.beginPath(); g.moveTo(q[0], q[1] - 0.03 * sP); g.lineTo(q[0], q[1] + 0.02 * sP); g.stroke(); } } g.restore();
  for (let j = -2; j < 3; j++) { const k = j < 0 ? 1 : swell(t, j); if (k <= 0) continue; const a = at(j * PW), b = at((j + 1) * PW), h = T * (0.15 + 0.85 * k), r = Math.min(h * 0.5, (b[0] - a[0]) * 0.3);
    g.beginPath(); if (j === -2) { g.moveTo(a[0] + r, a[1]); g.quadraticCurveTo(a[0] - r * 0.6, a[1] - h / 2, a[0] + r, a[1] - h); } else { g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - h); } g.quadraticCurveTo((a[0] + b[0]) / 2, a[1] - h * 1.12, b[0], b[1] - h); g.lineTo(b[0], b[1]); g.closePath();
    g.fillStyle = (j & 1) ? "#7c866e" : "#727c64"; g.fill(); g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();      // (a swollen panel of the pontoon)
    g.save(); g.setLineDash([sP * 0.03, sP * 0.022]); g.strokeStyle = "rgba(236,228,190,0.85)"; g.lineWidth = Math.max(2, sP * 0.009); g.beginPath(); g.moveTo(b[0], b[1] - h); g.lineTo(b[0], b[1]); g.stroke(); g.restore(); } };      // (its stitched seam)
const s11: Shot = { id: "s11", drift: [1.0, 1.03, 0, 0], capForce: 1640, under: start("s11"),
  over: (g, t) => { drawBench(g, "s11"); benchRaft(g, "s11", t); replay(g); },
  actors: [person(MORRIS, MH, 71, 0, still(WX - 0.02, 1.5), (t) => { const sP = ppm("s11", [WX + 0.3, RYB, BH]); let hx = WX + 0.26, up = 0;
      for (let k = 0; k < 3; k++) { const pu = pulled(t, k); if (pu > 0) { hx = WX + 0.26 - PW * pu; if (k < 2) { const r = ease((t - PRESS[k] - 0.45) / 0.22); hx += PW * r; up = Math.sin(Math.PI * r); } } }      // (with the pontoon to the left; then back over it, lifted a little, to where it took hold)
      const c = benchTop("s11", hx, RYB), d = toDes("s11", WX - 0.02, 1.5, 0, MH, [c[0], c[1] - 0.2 * sP - 26 * up]), on = 1;      // (from the cut his hand is on the pontoon)
      return stand({ facing: 0, look: 0.5, expr: t > 1.5 ? "grin" : "neutral", headTilt: 5 * Math.max(...PRESS.map((q) => pulse(t, q + 0.1, 0.3))), reachR: lerp2(HANG_R, d, on) }); },      /* (his hand on the pontoon: after each new panel he draws it a panel's length to the left, then takes a new hold) */
      { hold: benchHold(MORRIS, undefined, [false, true]) }),
    person(CLARENCE, CLH, 73, 0, still(WX + 0.7, 1.5), (t) => { const sP = ppm("s11", [WX + 0.3, RYB, BH]), pr = Math.max(...PRESS.map((q) => pulse(t, q - 0.08, 0.2))), on = 1;      /* (from the cut his hands are over the sheet) */
      const c = benchTop("s11", XR + PW + 0.05, RYB), d = toDes("s11", WX + 0.7, 1.5, 0, CLH, [c[0], c[1] - 0.03 * sP]);      // (his hands stay on the flat sheet at the seam right before him; the panel swells beside them, on the pontoon's side of the seam)
      return stand({ facing: 0, look: -0.3, expr: pr > 0.3 ? "stern" : "neutral", headTilt: 4 * pr, reachL: lerp2(HANG_L, [d[0] - 30, d[1] - 6 - 22 * (1 - pr)], on), reachR: lerp2(HANG_R, [d[0] + 30, d[1] - 6 - 22 * (1 - pr)], on) }); },
      { rot: (t) => -3 * Math.max(...PRESS.map((q) => pulse(t, q - 0.08, 0.2))), hold: benchHold(CLARENCE) })] };      // (both hands come down on the seam, three times; the sheet beside them swells into a new panel each time)

// ==== s12 (15.13-16.60): the roof at night: the ventilator's cover lifts, pushed up by hands from below, and is set aside; Morris's head and
//      shoulders rise through the opening, his hands on its rim; he looks round ====
const rimPt = (id: string, a: number, r = 0.44, z = 0.6): P2 => P(id, [VX + r * Math.cos(a), VY + r * Math.sin(a), z]);
const cover = (g: G, c: P2, s: number, tilt: number) => { g.save(); g.translate(c[0], c[1]); g.rotate(tilt); g.fillStyle = "#5e6064"; g.strokeStyle = INK; g.lineWidth = Math.max(3, s * 0.02);
  g.beginPath(); g.ellipse(0, 0, 0.5 * s, 0.15 * s, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -0.04 * s, 0.42 * s, 0.24 * s, 0, Math.PI, 2 * Math.PI); g.fill(); g.stroke(); g.restore(); };
const rimHand = (g: G, c: P2, s: number) => { g.save(); g.fillStyle = MORRIS.skin ?? SKIN; g.strokeStyle = INK; g.lineWidth = Math.max(3, s * 0.018); g.beginPath(); g.ellipse(c[0], c[1], 0.075 * s, 0.06 * s, 0, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(c[0] - 0.05 * s + i * 0.033 * s, c[1] + 0.045 * s, 0.017 * s, 0.035 * s, 0, 0, 7); g.fill(); g.stroke(); } g.restore(); };      // (fingers over the rim's edge)
const s12: Shot = { id: "s12", drift: [1.0, 1.04, 0, 0], capForce: 1640,
  over: start("s12", (g, t) => { const s = ppm("s12", [VX, VY, 0.6]), c0 = P("s12", [VX, VY, 0.62]), up = ease(t / 0.35), away = ease((t - 0.35) / 0.42), rest = P("s12", [VX + 1.75, VY - 0.45, 0.06]);      /* (onto the roof beside the ventilator, out of the frame) */
    const front: P2[] = []; for (let i = 0; i <= 24; i++) front.push(rimPt("s12", Math.PI + (i / 24) * Math.PI)); const low: P2[] = front.map((q) => [q[0], q[1] + 0.56 * s] as P2).reverse();
    poly(g, [...front, ...low], "#63666a", 0); g.save(); g.strokeStyle = INK; g.lineWidth = Math.max(3, s * 0.02); g.beginPath(); front.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); g.restore();      // (the housing's near wall and rim, drawn over him: he is inside it)
    const hl = rimPt("s12", Math.PI * 1.36), hr = rimPt("s12", Math.PI * 1.64), lift = 0.3 * s * up, cc = lerp2([c0[0], c0[1] - lift], [rest[0], rest[1]], away);
    // (two hands, never more: both lift the cover; the left comes back down to the rim as the right pushes the cover off to the side, stays on its edge
    //  till it tips away at 0.75, then comes back to the rim)
    const go = ease(away / 0.4), back = ease((away - 0.4) / 0.4), onCover: P2 = [cc[0] - 0.34 * s, cc[1] + 0.05 * s], R0: P2 = [hr[0], hr[1] - lift];
    rimHand(g, [hl[0], hl[1] - lift * (1 - ease(away / 0.5))], s); cover(g, cc, s, 0.9 * away * (1 - away) + (away >= 1 ? 0.12 : 0));
    const c55 = lerp2([c0[0], c0[1] - 0.3 * s], [rest[0], rest[1]], 0.4), let55: P2 = [c55[0] - 0.34 * s, c55[1] + 0.05 * s];      // (where it lets the cover go, at 0.4 of the way: worked out, not remembered, so every frame draws alike)
    rimHand(g, away <= 0 ? R0 : back > 0 ? lerp2(let55, hr, back) : lerp2(R0, onCover, go), s); }),
  actors: [person(MORRIS, MH, 71, 0, still(VX, VY + 0.05), (t) => stand({ facing: 0, look: t < 1.05 ? 0 : t < 1.25 ? -1 : 1, expr: "nervous", headTilt: 3 * Math.sin(t * 4) }),
    { lift: (t) => lerp(-1.9, -0.52, ease((t - 0.65) / 0.35)), floor: () => -3,
      clip: () => { const pts: P2[] = [[-50, -50], [1130, -50]]; for (let i = 24; i >= 0; i--) pts.push(rimPt("s12", Math.PI + (i / 24) * Math.PI)); return pts; } })] };      // (cut by the rim's near edge: only what is above it shows)

// ==== s13 (16.60-18.13): the roof, wide: the three walk in a line; the lighthouse's beam swings over; they freeze in their steps till it has
//      passed, then walk on ====
const walkD = (t: number) => 0.11 + 0.9 * (Math.min(t, 0.5) + Math.max(0, t - 1.05));      // (metres walked: stopped from 0.5 s to 1.05 s at 0.56 m, a step with both feet down (half a walk cycle of 1.12 m))
const s13: Shot = { id: "s13", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 620,
  under: start("s13", (g, t) => { lightBeams(g, "s13", t * 1.9 + 1.1, 1150, 60); { const c = P("s13", [VX - 0.89 + 0.618 * 0.2, VY - 1.98 - 0.786 * 0.2, 0]); glow(g, c, 620, 150, 0.55, "150,172,225"); }      /* (moonlight on the roof where they cross: their dark legs read against it) */
    // (they cross the roof side on to us, 6.5 m off, a metre apart, in step; the leader first)
    [[MORRIS, 71, 0.5], [JOHN, 72, -0.45], [CLARENCE, 73, -1.4]].forEach(([o, seed, lat]) => { const l = (lat as number) + walkD(t) - 0.11, q: V3 = [VX - 0.89 + 0.618 * l, VY - 1.98 - 0.786 * l, 0];
      const d = side(g, P("s13", q), pxm("s13", q), 1, o as Outfit, { mode: "march", phase: walkPhase(walkD(t), 0.7), stride: 0.7, seed: seed as number, expr: t > 0.45 && t < 1.1 ? "nervous" : "neutral", smoothHip: true } as SideOpts); sideLog("w" + seed, t, d); }); }) };

// ==== s14 (18.13-19.50): hands only: two hands grip the pipe and go down it hand under hand, out of the bottom of the frame ====
const s14: Shot = { id: "s14", drift: [1.0, 1.0, 0, 0], actors: [], capForce: 330, bright: 0.5, tint: "rgba(10,18,54,0.35)",
  over: start("s14", (g, t) => { const p = new Pen(g), x = P("s14", [PX6, -0.22, 6.0])[0], step = (k: number) => 700 + 330 * (Math.floor((t + k * 0.17) / 0.34) + ease((((t + k * 0.17) % 0.34) / 0.34 - 0.5) / 0.5));      // (each hand slides down a hand's length in turn)
    const yl = step(0), yr = step(1) - 130; edgeHand(p, [x - 34, yl], 1, BLUE, SKIN, "left"); edgeHand(p, [x + 34, yr], -1, BLUE, SKIN, "right"); }) };

// ==== s15 (19.50-20.76): the north-east shore: John and Clarence sit in the raft, their paddles lying still across their laps; Morris, in the
//      water to his waist, pushes the raft's end with his hand at waist height; the raft slides off ====
const CREW = [{ ...MEN[2], x: -1.35 }, { ...MEN[1], x: 0 }, { ...MEN[0], x: 1.35 }];      // (the film's raft: Morris at the stern (he pushes off and gets in last), John amidships, Clarence in the bow)
const RY = -2.5, raftX = (t: number) => SX6 + 0.6 + 0.4 * ease((t - 0.35) / 0.8);
const s15: Shot = { id: "s15", drift: [1.08, 1.08, 0, 0, 0, 60], capForce: 420,
  under: start("s15", (g, t) => { const c = P("s15", [raftX(t), RY, WZ]); crests(g, t, c[1] + 40, 1900, 26, 15); raft(g, c, pxm("s15", [raftX(t), RY, WZ]), t, "s15", CREW.slice(1)); }),      // (the two already in it; the stern seat is Morris's)
  over: (g, t) => { const x = raftX(t) - RAFT.len / 2 - 0.34, c = P("s15", [x, RY, WZ]), s = pxm("s15", [x, RY, WZ]); waterline(g, c[0] - 0.45 * s, c[0] + 0.45 * s, c[1], t, s); },      // (the water round his waist)
  actors: [person(MORRIS, MH, 71, WZ - 0.62, (t) => [raftX(t) - RAFT.len / 2 - 0.34, RY], (t) => { const on = ease(t / 0.2); return stand({ facing: 0, look: 0.8, expr: "stern", headTilt: 4, reachR: lerp2(HANG_R, [452, 640], on) }); },
    { rot: () => 7, clip: (t) => { const y = P("s15", [raftX(t), RY, WZ])[1]; return [[-50, -50], [1130, -50], [1130, y], [-50, y]]; }, hold: (p, h, t) => { p.dot(h[1][0], h[1][1], 15); ends("hands", t, h); } })] };      // (cut at the water: his legs are under it; his hand on the raft's end)

// ==== s16 (20.76-22.65): the bay at night, wide: the small raft with three seated silhouettes, paddles still, rides the waves toward the far
//      city lights; the lighthouse's beam sweeps the water behind them; they fade into the dark ====
const s16: Shot = { id: "s16", drift: [1.0, 1.1, 0, 0], actors: [], capForce: 420,
  over: start("s16", (g, t) => { crests(g, t, 1100, 1900, 70, 16, "215,225,250"); const x = 430 + 34 * t, sweep = ease((t - 0.3) / 1.2), fade = 1 - 0.8 * ease((t - 1.2) / 0.69), sc = lerp(84, 60, ease(t / 1.89));
    beam(g, [-300, 950], [lerp(-200, 1350, ease((t - 0.2) / 1.6)), 1010], 12, 80, 0.8, "255,240,200"); void sweep;      /* (the beam sweeps the water beyond the raft, between it and the city: its pool ends above the men's heads, never on them) */ g.save(); g.globalAlpha = fade; g.filter = "brightness(0.55)"; raft(g, [x, 1215 - 40 * ease(t / 1.89)], sc, t, "s16", CREW); g.restore(); }) };

const blanketSideF = (g: G, jaw: P2, s: number, baseY: number) => blanketSide(g, jaw, s, 1.5 * s, baseY + 0.1 * s, 0);
// ==== s17 (22.65-24.00): sunrise: the morning guard's hand comes in from the bars and drags the blanket off the bed; under it lies a roll of
//      clothes, and the head on the pillow does not move ====
const clothesRoll = (g: G, jaw: P2, s: number, baseY: number) => { const x0 = jaw[0] - 0.02 * s, w = Math.max(3, 0.008 * s); for (let i = 0; i < 3; i++) { const xa = x0 + i * 0.42 * s, xb = xa + 0.46 * s, top = baseY - (0.3 - i * 0.03) * s;
    g.fillStyle = ["#6f86a8", "#8a8478", "#5f7494"][i]; g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(xa, baseY); g.lineTo(xa, top + 0.05 * s); g.quadraticCurveTo(xa, top, xa + 0.06 * s, top); g.lineTo(xb - 0.06 * s, top); g.quadraticCurveTo(xb, top, xb, top + 0.05 * s); g.lineTo(xb, baseY); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "rgba(20,24,40,0.45)"; g.lineWidth = w * 0.8; for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(xa + j * 0.11 * s, top + 0.02 * s); g.lineTo(xa + j * 0.11 * s + 0.03 * s, baseY - 0.01 * s); g.stroke(); }      // (rolled cloth: its turns)
    g.strokeStyle = "#d8cfae"; g.lineWidth = w * 1.4; g.beginPath(); g.moveTo(xa + 0.23 * s, top); g.lineTo(xa + 0.23 * s, baseY); g.stroke(); } };      // (each roll tied with a string)
/** an arm from a fixed place off the frame's edge to a hand at c: a sleeve and a round hand with its fingers (the edge hand's look) */
const armTo = (g: G, base: P2, c: P2, sleeve: string, sk: string) => { const p = new Pen(g), d = [c[0] - base[0], c[1] - base[1]], L = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / L * 70, d[0] / L * 70];
  p.poly([[base[0] + n[0], base[1] + n[1]], [base[0] - n[0], base[1] - n[1]], [c[0] - n[0] * 0.75, c[1] - n[1] * 0.75], [c[0] + n[0] * 0.75, c[1] + n[1] * 0.75]], sleeve, 8); p.ell(c[0], c[1], 62, 54, sk, 8); for (let i = 0; i < 4; i++) p.ell(c[0] - 36 + i * 24, c[1] - 34, 13, 24, sk, 5); };
const s17: Shot = { id: "s17", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 330,
  under: start("s17", (g, t) => { const { s, jaw, baseY } = bedSide(g, 0, "s17", { blanket: false }), reach = ease((t - 0.08) / 0.3), pull = ease((t - 0.45) / 0.6);
    clothesRoll(g, jaw, s, baseY + 0.02 * s);
    const grab: P2 = [jaw[0] + 0.12 * s, baseY + 0.02 * s], off: P2 = [-0.32 * s * pull, 0.95 * s * pull];      /* (he takes the blanket by its hanging edge on the bed's near side: his arm comes along the bed's side, below the pillow, never over the head) */
    g.save(); g.translate(off[0], off[1]); g.translate(grab[0], grab[1]); g.rotate(-0.55 * pull); g.translate(-grab[0], -grab[1]); blanketSideF(g, jaw, s, baseY); g.restore();      // (the blanket dragged off the bed's near side by its edge, turning as it slides down toward him)
    const hand: P2 = t < 0.45 ? lerp2([-140, grab[1] + 90], grab, reach) : [grab[0] + off[0], grab[1] + off[1]]; armTo(g, [-160, grab[1] + 260], hand, GUARD2.jacket, GUARD2.skin ?? SKIN); }) };

// ==== s18 (24.00-25.00): close: the morning guard's face: his eyes wide, a jerk back; a red alarm light flashes behind him ====
const s18: Shot = { id: "s18", drift: [1.0, 1.04, 0, 0], capForce: 1640,
  under: start("s18", (g, t) => { const k = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 3 - 1.2); glow(g, [860, 420], 520, 420, 1.2 * k * ease(t / 0.15), "255,60,50"); }),      // (the alarm lamp's red, three flashes a second, from 0.15 s)
  actors: [person(GUARD2, G2H, 64, 0, still(X0 - 0.12, -0.42), (t) => stand({ facing: 0, look: 0.3, expr: "shock", headTilt: -6 * ease(t / 0.15) }), { rot: (t) => -4.5 * ease(t / 0.15) + 1.5 * pulse(t, 0.2, 0.3), hold: (_p, h, t) => ends("hands", t, h) })] };      // (a jerk back of 4.5 degrees: his head stays inside the frame at both ends of it)

// ==== s19 (25.00-25.90): dawn on the shore: two guards at the water's edge; one points out over the water and jabs his arm at it, the other turns
//      from him to look where he points; small waves run in at their feet ====
const s19: Shot = { id: "s19", drift: [1.25, 1.29, 0, 0, -30, 260], capForce: 1600,
  under: start("s19", (g, t) => { const e0 = P("s19", [SX6 + 6, 0.0, WZ]), e1 = P("s19", [SX6 + 18, 0.0, WZ]); crests(g, t, e0[1] + 30, 1900, 34, 19, "245,248,255");
    g.save(); g.strokeStyle = "rgba(245,248,255,0.75)"; g.lineCap = "round"; g.lineWidth = 7; for (let i = 0; i < 16; i++) { const u = (i + 0.5) / 16, x = lerp(e0[0], e1[0], u), y = lerp(e0[1], e1[1], u) + 10 + 8 * Math.sin(t * 5 + i * 1.9); g.globalAlpha = 0.5 + 0.4 * Math.sin(t * 5 + i * 1.9); g.beginPath(); g.moveTo(x - 26, y); g.quadraticCurveTo(x, y - 8, x + 26, y); g.stroke(); } g.restore(); }),      // (foam running in along the rock's edge)
  actors: [person(GUARD2, G2H, 64, WZ + 0.05, still(SX6 + 11.95, 0.75), (t) => stand({ facing: 0, look: t > 0.55 && t < 0.75 ? 0.8 : -1, expr: "stern", reachL: [-20 - 10 * pulse(t, 0.12, 0.2) - 10 * pulse(t, 0.42, 0.2), 468], headTilt: -3 + 2 * Math.sin(t * 4) }),
      { rot: (t) => -3 - 2 * pulse(t, 0.12, 0.2) - 2 * pulse(t, 0.42, 0.2), hold: (p, h, t) => { p.dot(h[0][0], h[0][1], 15); ends("hands", t, h); } }),      /* (from the cut his arm is out straight at shoulder height, pointing out over the water, away from the other man; he jabs it twice; no long swing, so its elbow never changes side) */
    person(GUARD, GH, 61, WZ + 0.05, still(SX6 + 12.75, 0.95), (t) => stand({ facing: t < 0.4 ? 0 : -1, look: t < 0.4 ? -0.8 : -1, expr: "nervous", headTilt: 5 * pulse(t, 0.4, 0.35) }), { rot: (t) => -4 * ease((t - 0.35) / 0.25), hold: (_p, h, t) => ends("hands", t, h) })] };      // (he turns his head to the water and leans to look)

// ==== s20 (25.90-27.21): the bay in the morning: a patrol boat slides across with its wake; in the foreground one wooden paddle bobs alone ====
const boat = (g: G, c: P2, s: number, t: number) => { g.save(); g.translate(c[0], c[1] + 2 * Math.sin(t * 3));
  poly(g, [[-2.6 * s, -0.5 * s], [2.9 * s, -0.5 * s], [2.3 * s, 0.1 * s], [-2.4 * s, 0.1 * s]], "#7c8690", Math.max(2, s * 0.06)); poly(g, [[-1.0 * s, -1.3 * s], [0.9 * s, -1.3 * s], [1.1 * s, -0.5 * s], [-1.2 * s, -0.5 * s]], "#d8dcd6", Math.max(2, s * 0.06));
  g.fillStyle = "#2c3a48"; g.fillRect(-0.7 * s, -1.1 * s, 0.5 * s, 0.35 * s); g.fillRect(0.1 * s, -1.1 * s, 0.5 * s, 0.35 * s); poly(g, [[-0.1 * s, -1.3 * s], [0.0, -1.3 * s], [0.0, -2.0 * s], [-0.1 * s, -2.0 * s]], "#4a5058", 0);
  g.strokeStyle = "rgba(240,244,250,0.7)"; g.lineWidth = Math.max(2, s * 0.08); g.lineCap = "round"; for (let i = 0; i < 4; i++) { const u = ((t * 0.9 + i / 4) % 1); g.globalAlpha = 0.8 * (1 - u); g.beginPath(); g.moveTo(-2.5 * s - u * 3 * s, 0.12 * s + i * 0.08 * s); g.lineTo(-3.2 * s - u * 4 * s, 0.14 * s + i * 0.1 * s); g.stroke(); } g.restore(); };      // (its wake)
const s20: Shot = { id: "s20", drift: [1.0, 1.05, 0, 0], actors: [], capForce: 330,
  over: start("s20", (g, t) => { crests(g, t, 1110, 1900, 30, 20, "250,250,255"); boat(g, [300 + 230 * t, 1085], 34, t); const bob = 10 * Math.sin(t * 2.6), c: P2 = [520, 1520 + bob], a = -0.22 + 0.06 * Math.sin(t * 1.9), L = 300;
    const A: P2 = [c[0] - Math.cos(a) * L, c[1] - Math.sin(a) * L], B: P2 = [c[0] + Math.cos(a) * L, c[1] + Math.sin(a) * L];
    for (const [half, al] of [[-1, 1], [1, 0.42]] as [number, number][]) { g.save(); g.translate(c[0], c[1]); g.rotate(a); g.beginPath(); g.rect(-L - 80, half < 0 ? -200 : 4, 2 * L + 160, 196); g.clip(); g.rotate(-a); g.translate(-c[0], -c[1]); g.globalAlpha = al; paddle(g, A, B, 620, true); g.restore(); }      // (it lies half awash: its upper side dry, its lower side seen dimly through the water)
    g.save(); g.translate(c[0], c[1]); g.rotate(a); g.strokeStyle = "rgba(245,248,255,0.85)"; g.lineWidth = 5; g.lineCap = "round"; for (let i = 0; i < 6; i++) { const x = -L + i * (2 * L / 5) + 14 * Math.sin(t * 3 + i); g.beginPath(); g.moveTo(x - 30, 8 + 4 * Math.sin(t * 4 + i)); g.quadraticCurveTo(x, 0, x + 30, 8 + 4 * Math.sin(t * 4 + i)); g.stroke(); } g.restore(); }) };      // (small crests along its waterline)

// ==== s21 (27.21-28.30): hands only: a hand pins the third MISSING note on the board beside the other two; a draught lifts one corner ====
const note = (g: G, c: P2, w: number, hair: string, ang = 0, lift = 0) => { const h = w * 1.3; g.save(); g.translate(c[0], c[1]); g.rotate(ang); poly(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2 - lift * 26], [w / 2 - lift * 30, h / 2], [-w / 2, h / 2]], "#f2ecd8", Math.max(3, w * 0.02));
  g.fillStyle = "#1e1a16"; g.font = `900 ${Math.round(w * 0.2)}px Arial`; g.textAlign = "center"; g.fillText("MISSING", 0, -h * 0.3);
  g.fillStyle = SKIN; g.strokeStyle = INK; g.lineWidth = Math.max(2, w * 0.015); g.beginPath(); g.ellipse(0, h * 0.0, w * 0.2, w * 0.2, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = hair; g.beginPath(); g.ellipse(0, -w * 0.1, w * 0.2, w * 0.13, 0, Math.PI, 2 * Math.PI); g.fill(); g.stroke();      // (a drawn face)
  g.fillStyle = INK; g.fillRect(-w * 0.09, h * 0.0, w * 0.05, w * 0.02); g.fillRect(w * 0.04, h * 0.0, w * 0.05, w * 0.02); g.fillRect(-w * 0.04, w * 0.09, w * 0.08, w * 0.015);
  g.strokeStyle = "#5a5560"; g.lineWidth = Math.max(2, w * 0.012); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-w * 0.34, h * 0.26 + i * h * 0.07); g.lineTo(w * (0.34 - 0.1 * (i % 2)), h * 0.26 + i * h * 0.07); g.stroke(); }      // (squiggles: no print)
  g.fillStyle = "#b8322a"; g.beginPath(); g.arc(0, -h * 0.44, w * 0.035, 0, 7); g.fill(); g.restore(); };      // (its pin)
const NOTES: [number, string][] = [[-0.57, HAIR.morris], [-0.3, HAIR.john], [-0.03, HAIR.clarence]], NW = 0.22;
const notePos = (id: string, k: number): P2 => P(id, [OX6 + NOTES[k][0], 1.94, 1.72]);
const s21: Shot = { id: "s21", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 330,
  over: start("s21", (g, t) => { const w = NW * ppm("s21", [OX6 - 0.3, 1.94, 1.7]), p = new Pen(g), inn = ease((t - 0.05) / 0.35), out = ease((t - 0.6) / 0.3), c2 = notePos("s21", 2);
    note(g, notePos("s21", 0), w, NOTES[0][1], -0.03, 0.6 + 0.4 * Math.sin(t * 5)); note(g, notePos("s21", 1), w, NOTES[1][1], 0.02);
    const c: P2 = [c2[0] + (1 - inn) * 420, c2[1] + (1 - inn) * 160]; note(g, c, w, NOTES[2][1], (1 - inn) * 0.25);
    edgeHand(p, [c[0] + 20 + out * 520, c[1] - w * 0.5 + out * 240], -1, GUARD2.jacket, GUARD2.skin ?? SKIN, "right"); }) };      // (his thumb on its pin, pressing it into the cork, then drawn away)

// ==== s22 (28.30-29.22): the morning guard before the board: he turns his head from the notes to the window and the bay, his brows down ====
const s22: Shot = { id: "s22", drift: [1.22, 1.22, 0, 0, 14, 110], capForce: 1640,
  under: start("s22", (g) => { const w = NW * ppm("s22", [OX6 - 0.3, 1.94, 1.7]); NOTES.forEach(([, hair], k) => note(g, notePos("s22", k), w, hair, [-0.03, 0.02, 0.0][k])); }),
  actors: [person(GUARD2, G2H, 64, 0, still(OX6 + 0.58, 1.0), (t) => stand({ facing: t < 0.38 ? -1 : t < 0.46 ? 0 : 1, look: t < 0.38 ? -1 : t < 0.46 ? 0 : 1, expr: "stern", headTilt: t < 0.42 ? -5 + 3 * Math.sin(t * 9) : 5 * (1 - pulse(t, 0.6, 0.3)) }),      /* (through the front, in two steps, not one snap) */
    { rot: (t) => lerp(-1.5, 1.5, ease((t - 0.36) / 0.16)), hold: (_p, h, t) => ends("hands", t, h) })] };      // (his head turns from the board to the window at 0.42 s, and he leans with it)

// ==== s23 (29.22-31.40): night again, the gallery: the camera tracks slowly past the cells; on each pillow lies a dummy head, still ====
const s23: Shot = { id: "s23", drift: [1.45, 1.45, -440, 0, 220, 60], actors: [], capForce: 1560, under: start("s23", (g) => beds(g, "s23", () => 0)) };

/** a caption ends at the cut: a word begun before a cut does not run on into the next shot (it would jump to that shot's caption place) */
const CUTS = SPECS.filter((q) => q.t0 < 50 && q.t0 > 0).map((q) => q.t0);
const WORDS_CUT = WORDS.map((w) => { const c = CUTS.find((q) => q > w.a + 0.001 && q < w.b); return c === undefined ? w : c - w.a >= 0.14 ? { ...w, b: c } : { ...w, a: c }; });
const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23, s24];
export const ALCATRAZ_EMU_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
void [JH, CLH, LAST_HEAD];

export const AlcatrazEmuFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = SPECS.find((q) => T >= q.t0 && T < q.t1) ?? SPECS.filter((q) => q.t0 < 50)[23];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS_CUT} T={T} />
    {muted ? null : <Audio src={staticFile("craft/alcatraz-emu.wav")} />}
  </>; };
