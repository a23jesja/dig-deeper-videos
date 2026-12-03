// The Defenestration of Prague 1618 (Emu look): the film, 25 shots on the voice (voice/prague-1618/timeline.json; mkshots.py puts each cut on
// a line's or a word's start). The script: granskning/manus-batch-3/01-prague.md, with the reviewer's decision beside it (line 4 "They stormed
// in on two of his top officials.", line 9 "Catholics said heaven had saved them."), and the sheet decision granskning/prague-1618/ark-beslut.md
// (the falling figures approved: no speed lines, a pale wall, the shutters never over a falling man, frame 1 the window from below with the
// first man already falling). Nobody touches anybody; nobody is shown in the air over ground; no landing; what lies in the ditch is never seen;
// the two landing stories are only two rival printed pamphlets. The people stand on our own Blender plates (blender/deck/prague_set.py).
// Suspense: shots 11-12 (the young noble peers down from the sill; three heads rise behind the ditch's bank). Comedy: shot 19 (the older
// noble's "...So. Now what?") and the two rival printers (shots 13-17).
import React from "react";
import { Audio, staticFile, getInputProps } from "remotion";
import { Pen, LAST_HEAD, LAST_ARMS, LAST_ELBOWS, LAST_HIP, armPath, mix, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, END, talkOf, TALL, ROUND, SECR, YOUNG, OLDER, READER, NOBLES, PRINTER_A, PRINTER_B, TLH, RDH, SCH, YGH, ODH, RRH, PAH, PBH } from "./cast";
import { PR0, WZ0, WZ1, WW, TRZ, pxmX, outOfWindow, papers, shutters, bang } from "./PragueSheet";
import { TALL_MAN, ROUND_MAN, SECRETARY, faller, type Faller, sheet, hat as plumedHat, ruff, chain, breastplate, plume, decree, pamphlet, ledger, banner, bell, carvedStone, pigeon, token, mapSheet, cannon, milestone, boots, helmet } from "./props";
import { quill, sheetOnQuad, inkBottle, puff } from "../moonHoax/props";

const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
const CH0 = PR0 + 300, CY0 = PR0 + 900, PS0 = PR0 + 1200, MT0 = PR0 + 1500, PV0 = PR0 + 8000, FD0 = PR0 + 4200, VL0 = PR0 + 5400;
const INK = "#1b1420", SKIN = "#f0c8a8", L0 = 2.3;
type G = CanvasRenderingContext2D;
type Hd = { x: number; y: number; a: number; b: number };
const T0 = (id: string) => SPECS.find((q) => q.id === id)!.t0;
const DUR = (id: string) => { const q = SPECS.find((s) => s.id === id)!; return q.t1 - q.t0; };
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, ...o } as FrontOpts);
const standF = (o: Partial<FrontOpts> = {}): FrontOpts => stand({ reachFront: true, ...o });
/** a small shrug the rig can move through smoothly: both hands from hanging out to the sides and up to the waist (k 0..1) */
const palms = (k: number, wide = false): Partial<FrontOpts> => { const x0 = wide ? 100 : 72, x1 = wide ? 152 : 142; return { reachL: [lerp(300 - x0, 300 - x1, k), lerp(690, 578, k)], reachR: [lerp(300 + x0, 300 + x1, k), lerp(690, 578, k)], reachFront: false }; };
const person = (o: Outfit, h: number, seed: number, z: number, at: [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at: () => at, f, lift: () => z, floor: () => z, ...x });
/** a picture point in a still figure's own design units (the engine's placing: feet at the floor point, 835 units to its height) */
const toDes = (id: string, at: [number, number], fl: number, h: number, q: P2): P2 => { const ft = P(id, [at[0], at[1], fl]), k = (ft[1] - P(id, [at[0], at[1], fl + h])[1]) / 835; return [(q[0] - ft[0]) / k + 300, (q[1] - ft[1]) / k + 985]; };
/** a world point (on a table) in a figure's design units: where its hand goes */
const reach = (id: string, at: [number, number], h: number, w: V3): P2 => toDes(id, at, 0, h, P(id, w));
const poly = (g: G, pts: P2[], fill: string | null, w = 0, stroke = INK) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = stroke; g.lineJoin = "round"; g.stroke(); } };
/** every hand and held end against a front figure's mouth, in head radii (the reviewer's rule: at least 1.0, every frame) */
let CUR_ID = "";
const ends = (tag: string, t: number, pts: P2[]) => { if (!LOG) return; const hd = LAST_HEAD, m: P2 = [hd.x, hd.y + 0.45 * hd.b], r = Math.max(hd.a, hd.b), d = Math.min(...pts.map((q) => Math.hypot(q[0] - m[0], q[1] - m[1]))) / r;
  console.log("ARMLOG " + JSON.stringify({ id: CUR_ID, t: Math.round(t * 1000) / 1000, tag: "held-" + tag, handMouth: Math.round(d * 100) / 100 })); };
// ---- the replay layer: what a figure's hold wants drawn over the table's things (its arms again, the thing in its hand), kept per frame ----
type Rep = { m: [number, number, number, number, number, number]; draw: (p: Pen) => void };
let REP: Rep[] = [];
const start = (id: string, fn?: (g: G, t: number) => void) => (g: G, t: number) => { CUR_ID = id; REP = []; fn?.(g, t); };
const fromD = (toD: (q: P2) => P2): Rep["m"] => { const o = toD([0, 0]), a = toD([1, 0]), b = toD([0, 1]), M00 = a[0] - o[0], M01 = b[0] - o[0], M10 = a[1] - o[1], M11 = b[1] - o[1], det = M00 * M11 - M01 * M10;
  const i00 = M11 / det, i01 = -M01 / det, i10 = -M10 / det, i11 = M00 / det; return [i00, i10, i01, i11, -(i00 * o[0] + i01 * o[1]), -(i10 * o[0] + i11 * o[1])]; };
const replay = (g: G) => { for (const r of REP) { g.save(); g.transform(...r.m); r.draw(new Pen(g)); g.restore(); } REP = []; };
/** the arms just drawn, to draw again whole (which: [left, right]) */
const armsOver = (o: Outfit, which: [boolean, boolean] = [true, true]) => { const arms = LAST_ARMS.map((a) => a.map((q) => [q[0], q[1]] as P2)), el = LAST_ELBOWS.slice(), u = LAST_HEAD.a / 50, col = mix(o.jacket, "#1b1420", 0.5);
  return (pp: Pen) => arms.forEach((a, i) => { if (which[i]) { pp.stroke(armPath(a, el[i]), 9 * u, "#e9e6f2"); pp.stroke(armPath(a, el[i]), 5.2 * u, col); pp.dot(a[2][0], a[2][1], 15); } }); };
/** hands working on a table: the arms (and what a hand holds) again over the table's things */
const tableHold = (o: Outfit, held?: (p: Pen, hs: P2[], t: number) => void, which: [boolean, boolean] = [true, true], endsOf?: (hs: P2[]) => P2[]) => (_p: Pen, hands: P2[], t: number, toD: (q: P2) => P2) => { const m = fromD(toD), hs = hands.map((q) => [q[0], q[1]] as P2), arms = armsOver(o, which); ends("hands", t, hs); if (endsOf) ends("quill", t, endsOf(hs));
  REP.push({ m, draw: (pp) => { held?.(pp, hs, t); arms(pp); } }); };
/** a sheet held in both hands before the body: drawn between the hands, its top edge never nearer the mouth than 1.08 head radii, then the arms
 *  and hands again over it */
const sheetHold = (o: Outfit, draw: (g: G, w: number, t: number) => void, up = 60, extra?: (p: Pen) => void) => (p: Pen, hands: P2[], t: number) => { const [L, R] = hands, hd = LAST_HEAD, top = Math.max(Math.min(L[1], R[1]) - up, hd.y + 0.45 * hd.b + 1.08 * Math.max(hd.a, hd.b)), x0 = L[0] - 8, w = R[0] - L[0] + 16;
  extra?.(p); p.g.save(); p.g.translate(x0, top); draw(p.g, w, t); p.g.restore(); armsOver(o)(p); ends("sheet", t, [[x0, top], [x0 + w / 2, top], [x0 + w, top], L, R]); };
/** the plate's own table in front of a figure standing behind it: the figure shows everywhere but in the table's top, its front edge and its legs */
type Tab = { x0: number; x1: number; y0: number; y1: number; h: number; legs: [number, number][] };
const NAN: P2 = [NaN, NaN];
const behindTable = (id: string, T: Tab) => (): P2[] => { const out: P2[] = [[-60, -60], [1140, -60], [1140, 1980], [-60, 1980], NAN, P(id, [T.x0, T.y1, T.h]), P(id, [T.x1, T.y1, T.h]), P(id, [T.x1, T.y0, T.h]), P(id, [T.x1, T.y0, T.h - 0.05]), P(id, [T.x0, T.y0, T.h - 0.05]), P(id, [T.x0, T.y0, T.h])];
  const band = Math.max(P(id, [T.x0, T.y0, T.h - 0.05])[1], P(id, [T.x1, T.y0, T.h - 0.05])[1]) + 1, done: number[][] = [];
  for (const [lx, ly] of [...T.legs].sort((a, b) => a[1] - b[1])) { const c: P2[] = []; for (const dx of [-0.05, 0.05]) for (const dy of [-0.05, 0.05]) for (const z of [0, T.h - 0.04]) c.push(P(id, [lx + dx, ly + dy, z])); let x0 = Math.min(...c.map((q) => q[0])) - 2, x1 = Math.max(...c.map((q) => q[0])) + 2; const y0 = Math.max(band, Math.min(...c.map((q) => q[1]))), y1 = Math.max(...c.map((q) => q[1])) + 2;
    for (const r of done) { if (x1 <= r[0] || x0 >= r[1]) continue; if (x0 >= r[0] && x1 <= r[1]) { x1 = x0; break; } if (x0 < r[0]) x1 = r[0]; else x0 = r[1]; }      /* (a nearer leg already hides this strip) */
    if (x1 > x0 && y1 > y0) { done.push([x0, x1]); out.push(NAN, [x0, y0], [x1, y0], [x1, y1], [x0, y1]); } } return out; };
/** a quill in the right hand over a table: the hand grips the shaft 28 units above the nib, its feather up and out at angle a */
const quillHold = (o: Outfit, a: number) => { const nib = (hs: P2[]): P2 => [hs[1][0] - 28 * Math.cos(a), hs[1][1] - 28 * Math.sin(a)];
  return tableHold(o, (pp, hs) => quill(pp.g, nib(hs), a, 150), [true, true], (hs) => [nib(hs), [nib(hs)[0] + 150 * Math.cos(a), nib(hs)[1] + 150 * Math.sin(a)]]); };
const quad = (id: string, x0: number, x1: number, y0: number, y1: number, z: number): [P2, P2, P2, P2] => [P(id, [x0, y1, z]), P(id, [x1, y1, z]), P(id, [x1, y0, z]), P(id, [x0, y0, z])];
/** a word or two over the picture (a place, a year) */
const tag = (g: G, text: string, y: number, size = 56, x = 540) => { g.save(); g.font = `900 ${size}px 'Arial Black', Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = size * 0.22; g.strokeStyle = INK; g.strokeText(text, x, y); g.fillStyle = "#ffffff"; g.fillText(text, x, y); g.restore(); };
void [tag, ruff];

// ---- the cast's own parts, drawn by the film on the same skeleton ----
/** an official's white ruff under his chin (before the body: his head and his shoulders lie over it) */
const ruffed = (x: Partial<Actor> = {}): Partial<Actor> => x;      // (no ruff drawn: the rig's big head hides all of it but a pale lobe at one shoulder, which read as a fault)
/** a noble's plume on his hat (before the body: the hat hides its root); off: the hat's own push at t */
const plumed = (col: string, big: number, off?: (t: number) => [number, number, number], x: Partial<Actor> = {}): Partial<Actor> => ({ ...x, behind: (p, t, hd, hs) => { plume(p.g, hd as Hd, col, off?.(t) ?? [0, 0, 0], big, 0.05 * Math.sin(t * 5)); x.behind?.(p, t, hd, hs); } });
const shoulders = (): [P2, P2] => [[LAST_ARMS[0][0][0], LAST_ARMS[0][0][1]], [LAST_ARMS[1][0][0], LAST_ARMS[1][0][1]]];
/** the round official's gold chain over his chest */
const chained = (p: Pen) => { const [sL, sR] = shoulders(); chain(p.g, sL, sR); };
/** the older noble's breastplate over his doublet, his arms again over it */
const plated = (p: Pen) => { const [sL, sR] = shoulders(); const arms = armsOver(OLDER); breastplate(p.g, sL, sR, LAST_HIP); arms(p); };
/** a sleeve and a pointing hand reaching into the picture: the fist at c, the finger along ang (radians); the sleeve runs back out of the frame */
const pointHand = (g: G, c: P2, ang: number, sleeve: string, skin: string, k = 1) => { g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.scale(k, k);
  poly(g, [[-1700, -74], [-52, -58], [-52, 58], [-1700, 74]], sleeve, 8); poly(g, [[-78, -64], [-44, -64], [-44, 64], [-78, 64]], mix(sleeve, "#ffffff", 0.4), 6);
  g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 46; g.beginPath(); g.moveTo(24, -24); g.lineTo(150, -24); g.stroke(); g.strokeStyle = skin; g.lineWidth = 30; g.beginPath(); g.moveTo(24, -24); g.lineTo(150, -24); g.stroke();      // (the finger)
  g.beginPath(); g.ellipse(0, 0, 60, 52, 0, 0, 7); g.fillStyle = skin; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(34, -2 + i * 22, 22, 12, 0, 0, 7); g.fillStyle = skin; g.fill(); g.lineWidth = 5; g.stroke(); }      // (the three curled fingers)
  g.beginPath(); g.ellipse(-4, -44, 26, 13, 0.25, 0, 7); g.fillStyle = skin; g.fill(); g.lineWidth = 5; g.stroke(); g.restore(); };      // (the thumb)

// ==== the castle's wall from below, nearer than on the sheet (plate wallN: the fresh viewer could not read the man at the sheet's size). The fall
//      is the approved one: feet first from under the transom, no face, the cloak moving, no ground, no landing. He is at most about a fifth of
//      the frame's height and out of the frame's bottom within eleven frames (under 0.4 s). The shutters first, then the papers, the man last ====
/** a man's fall: his middle's height u seconds after t0 is z0 - v0 u - a u^2 / 2; while u < clipFor he is still coming out of the window (shown
 *  only in the lower opening and below the sill) */
const fall = (g: G, id: string, t: number, t0: number, dx: number, F: Faller, who: string, z0 = TRZ + 0.72, v0 = 9, a = 126, clipFor = 0.16) => { const u = t - t0; if (u < 0) return; const z = z0 - v0 * u - 0.5 * a * u * u; if (z < 8) return;
  const c = P(id, [PR0 + dx, -0.6, z]), sc = 0.85 * pxmX(id, z); if (sc <= 0 || c[1] > 1920 + 1.6 * sc) return; g.save(); if (u < clipFor) outOfWindow(g, id); faller(g, c, sc, u, clamp(u / 0.2), F); g.restore();
  if (LOG) console.log("FALL " + JSON.stringify({ id, who, t: +u.toFixed(3), y: Math.round(c[1]), tall: Math.round(1.9 * sc), share: +((1.9 * sc) / 1920).toFixed(3), inFrame: c[1] - 1.0 * sc < 1920 })); };
// ==== s1 (0-0.92): FRAME 1. The window from below, the tall official already falling under it, whole against the pale wall; his papers come out after him; the shutters swing ====
const s1: Shot = { id: "s1", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 190,
  over: (g, t) => { shutters(g, "s1", 0.25 + bang(t, -0.08), 0.2 + bang(t, -0.04)); papers(g, "s1", t, 0.02, 7, 3); fall(g, "s1", t, 0, 0.0, TALL_MAN, "s1 tall", 18.5, 10, 70, 0);      /* (on frame 1 his hat is just under the sill: the whole man against the pale wall; out of the frame in eleven frames) */ } };
// ==== s8 (10.30-11.45): the tall official falls, the round one 0.54 s after him; the shutters bang ====
const s8: Shot = { id: "s8", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 190,
  over: (g, t) => { shutters(g, "s8", 0.25 + bang(t, 0.14) + bang(t, 0.68), 0.2 + bang(t, 0.18) + bang(t, 0.72)); fall(g, "s8", t, 0.08, 0.0, TALL_MAN, "s8 tall"); fall(g, "s8", t, 0.62, 0.05, ROUND_MAN, "s8 round"); } };
// ==== s10 (12.55-13.55): the secretary falls; his papers swirl down after him ====
const s10: Shot = { id: "s10", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 190,
  over: (g, t) => { shutters(g, "s10", 0.25 + bang(t, 0.18), 0.2 + bang(t, 0.22)); papers(g, "s10", t, 0.16, 12, 9); fall(g, "s10", t, 0.12, 0.05, SECRETARY, "s10 secretary"); } };

// ==== the chamber toward its tall open window (plate chWin) ====
const WIN = (id: string): P2[] => [P(id, [CH0 + 0.9, 3.0, 0.9]), P(id, [CH0 + 2.3, 3.0, 0.9]), P(id, [CH0 + 2.3, 3.0, 3.3]), P(id, [CH0 + 0.9, 3.0, 3.3])];
/** the chamber window's lower opening (under its stone transom) */
const WINL = (id: string): P2[] => [P(id, [CH0 + 0.9, 3.0, 0.9]), P(id, [CH0 + 2.3, 3.0, 0.9]), P(id, [CH0 + 2.3, 3.0, 2.5]), P(id, [CH0 + 0.9, 3.0, 2.5])];
const clipTo = (g: G, pts: P2[]) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); };
/** a point of a standing figure's design space in the picture, and the picture's px per design unit there */
const fromDes = (id: string, at: [number, number], h: number, q: P2): P2 => { const ft = P(id, [at[0], at[1], 0]), k = (ft[1] - P(id, [at[0], at[1], h])[1]) / 835; return [ft[0] + (q[0] - 300) * k, ft[1] + (q[1] - 985) * k]; };
const desK = (id: string, at: [number, number], h: number) => (P(id, [at[0], at[1], 0])[1] - P(id, [at[0], at[1], h])[1]) / 835;
const NB2: [number, number] = [CH0 + 1.02, -0.2], OF2: [number, number] = [CH0 + 1.75, -0.2], REL2 = 0.07;      // (REL2: when he lets go)
const B2: V3 = [CH0 + 1.98, 3.0, 2.3], C2: V3 = [CH0 + 2.7, 18.0, 2.4];      // (through the window's open right half, clear of his hat and above the official's head; then far away)
const hand2 = (t: number): P2 => [470, lerp(526, 440, ease(t / 0.1))];      // (his right hand's flick)
/** the ledger (0) and its five loose sheets as they lie in his hand: each one's place from the hand (design units) and its turn */
const SH2: [number, number, number][] = [[-36, -38, -0.25], [-58, -64, -0.5], [-26, -74, 0.2], [-8, -52, 0.45], [-46, -88, -0.1], [-16, -92, 0.3]];      // (up and to his own side of his hand: clear of the official beside him)
const item2 = (g: G, k: number, sc: number, a: number) => { g.save(); g.rotate(a); g.scale(sc, sc); if (k === 0) ledger(g, [0, 0], 112, 0); else { g.translate(-34, -41); decree(g, 68, false); } g.restore(); };
/** one of them after he lets go: from where it lay in his hand, up and through the window, smaller and smaller, to nothing */
const thrown2 = (g: G, id: string, k: number, t: number) => { const u = (t - REL2) / (0.44 + 0.05 * k); if (u < 0 || u >= 1) return; const h0 = hand2(REL2), s0 = fromDes(id, NB2, ODH, [h0[0] + SH2[k][0], h0[1] + SH2[k][1]]), b = P(id, B2), c = P(id, C2), v = clamp(u / 0.6), w = clamp((u - 0.6) / 0.4);
  const q: P2 = u < 0.6 ? [lerp(s0[0], b[0], v) + (40 + (k - 2.5) * 12) * Math.sin(Math.PI * v), lerp(s0[1], b[1], v) - 110 * Math.sin(Math.PI * v)] : [lerp(b[0], c[0], w), lerp(b[1], c[1], w)], sc = desK(id, NB2, ODH) * lerp(1, 0.5, v) * (1 - ease(w)) ** 1.6;
  if (sc < 0.02) return; g.save(); if (u >= 0.6) clipTo(g, WINL(id)); g.translate(q[0], q[1]); item2(g, k, sc, SH2[k][2] + (k % 2 ? 1 : -1) * (3 + k) * u); g.restore(); };
// ==== s2 (0.92-2.28): inside. The older noble flicks his arm at the window: the ledger and the papers in his hand fly out through it, past the round official; the noble then points at him ====
const s2: Shot = { id: "s2", drift: [1.0, 1.03, 0, 0], capForce: 1540,
  under: start("s2", (g, t) => { for (let k = 5; k >= 0; k--) thrown2(g, "s2", k, t); }),
  actors: [
    person(OLDER, ODH, 61, 0, NB2, (t) => { const lo = ease((t - 0.3) / 0.28), pt = ease((t - 0.8) / 0.18); return standF({ facing: 1, look: 0.9, expr: t < 0.45 ? "shout" : t < 0.8 ? "stern" : "grin", headTilt: -4 + 3 * lo - 3 * pt, reachR: [lerp(lerp(470, 478, lo), 474, pt) + 5 * pulse(t, 1.0, 0.2), lerp(lerp(hand2(t)[1], 526, lo), 505, pt)] }); },      /* (the hand stays up and out: its arm keeps one elbow side, and it stops well short of the official) */
      plumed("#f1ecdc", 1, undefined, { hold: (p, h, t) => { plated(p); if (t < REL2) for (let k = 5; k >= 0; k--) { p.g.save(); p.g.translate(h[1][0] + SH2[k][0], h[1][1] + SH2[k][1]); item2(p.g, k, 1, SH2[k][2]); p.g.restore(); } if (t < REL2) p.dot(h[1][0], h[1][1], 15); ends("hands", t, h); } })),      /* (his hand over the ledger's corner: he grips it) */
    person(ROUND, RDH, 62, 0, OF2, (t) => { const me = ease((t - 0.95) / 0.2); return stand({ facing: -1, look: -0.9, expr: t < 0.1 ? "startled" : t < 0.85 ? "shock" : "nervous", headTilt: 5 * pulse(t, 0.12, 0.3) + 4 * me }); },
      { rot: (t) => 2 * pulse(t, 0.1, 0.35) + 1.5 * ease((t - 0.9) / 0.2), hold: (p, h, t) => { chained(p); ends("hands", t, h); } })] };
// ==== s9 (11.45-12.55): the secretary before the window, his papers clutched to his chest; a noble's arm points at him from the frame's edge; his papers burst out of his arms and out of the window ====
const SC9: [number, number] = [CH0 + 1.0, -0.2], BURST = 0.86;
const BUN: [number, number][] = [[-16, -0.2], [14, 0.16], [-4, -0.05]];      // (the clutched bundle's three sheets: each one's shift and turn; its foot's middle at the hands' height)
const s9: Shot = { id: "s9", drift: [1.0, 1.03, 0, 0], capForce: 1740, under: start("s9"),
  over: (g, t) => { const win = WINL("s9"), c = P("s9", [CH0 + 1.62, 3.0, 1.9]), far = P("s9", [CH0 + 1.72, 9.0, 1.3]), k = desK("s9", SC9, SCH);
    for (let i = 8; i >= 0; i--) { const [dx, a0] = BUN[i % 3], u = (t - BURST - (i < 3 ? 0 : 0.03 * (i - 2))) / 0.5; if (u < 0 || u >= 1 || t < BURST) continue; const a = fromDes("s9", SC9, SCH, [300 + dx, 648 - 76]), b: P2 = [a[0] + 350, a[1] + 10], v = clamp(u / 0.62), w = clamp((u - 0.62) / 0.38), q: P2 = u < 0.62 ? [(1 - v) ** 2 * a[0] + 2 * v * (1 - v) * b[0] + v * v * c[0], (1 - v) ** 2 * a[1] + 2 * v * (1 - v) * b[1] + v * v * c[1]] : [lerp(c[0], far[0], w), lerp(c[1], far[1], w * w)], sc = k * lerp(1, 0.5, v) * lerp(1, 0.3, w);
      g.save(); if (u >= 0.62) clipTo(g, win); g.translate(q[0] + 24 * Math.sin(i * 2.3) * v, q[1] + 30 * Math.cos(i * 1.9) * v); g.rotate(a0 + (i % 2 ? 1 : -1) * 2.4 * v); g.scale(sc, sc * lerp(1, 0.55 + 0.45 * Math.abs(Math.cos(t * 9 + i)), v)); g.translate(-62, -76); decree(g, 124, false); g.restore(); }      // (each sheet leaves from where it lay in the bundle, at its own size and turn)
    const jab = pulse(t, 0.28, 0.3) + pulse(t, 0.62, 0.24); pointHand(g, [lerp(1260, 900, ease(t / 0.2)) - 26 * jab, 1500], Math.PI, OLDER.jacket, OLDER.skin ?? SKIN, 0.95); },
  actors: [person(SECR, SCH, 63, 0, SC9, (t) => { const o = ease((t - BURST) / 0.1), sh = 4 * Math.sin(t * 34) * (1 - o) * ease((t - 0.25) / 0.2) * (1 - ease((t - BURST + 0.1) / 0.08)); return standF({ facing: 0, look: t < 0.2 ? 0 : t > BURST + 0.12 ? 0.5 : 0.9, expr: t < 0.2 ? "nervous" : t < BURST ? "startled" : "shock", reachL: [lerp(232, 150, o) + sh, lerp(640, 612, o)], reachR: [lerp(368, 440, o) + sh, lerp(640, 612, o)] }); },
    { rot: (t) => -1.5 * pulse(t, 0.25, 0.3), hold: (p, h, t) => { const g = p.g, hd = LAST_HEAD; quill(g, [hd.x + 1.0 * hd.a, hd.y - 4], -1.05, 120);      /* (the quill behind his ear: his head never tips, so it stays there) */
      if (t < BURST) { const cx = (h[0][0] + h[1][0]) / 2, y1 = Math.max(h[0][1], h[1][1]) + 8; for (const [dx, a] of BUN) { g.save(); g.translate(cx + dx, y1 - 76); g.rotate(a); g.translate(-62, -76); decree(g, 124, false); g.restore(); } }
      armsOver(SECR)(p); ends("papers", t, [...h, [h[0][0] - 12, Math.max(h[0][1], h[1][1]) - 138 - 21], [h[1][0] + 12, Math.max(h[0][1], h[1][1]) - 138 - 21]]); } })] };
// ==== s25 (37.60-39.85): the chamber, quiet. A shutter swings shut with a bang and open again; the plumed hat on the sill wobbles, tips and drops out; the young noble watches it go, then whistles at us. Cut to frame 1 ====
const YG25: [number, number] = [CH0 + 0.97, -0.2];
/** the shutter leaf outside the window's right jamb, seen through the lower opening: phi 0 shut across its half, about 1.4 swung wide open */
const leaf25 = (g: G, id: string, phi: number) => { const hx = CH0 + 2.3, fx = hx - 0.7 * Math.cos(phi), fy = 3.5 + 0.7 * Math.sin(phi); g.save(); clipTo(g, WINL(id)); poly(g, [P(id, [hx, 3.5, 0.9]), P(id, [fx, fy, 0.9]), P(id, [fx, fy, 2.5]), P(id, [hx, 3.5, 2.5])], "#5a3a26", 6);
  for (const u of [0.3, 0.6]) { const a = P(id, [lerp(hx, fx, u), lerp(3.5, fy, u), 0.9]), b = P(id, [lerp(hx, fx, u), lerp(3.5, fy, u), 2.5]); g.strokeStyle = "rgba(27,20,32,0.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } g.restore(); };
const phi25 = (t: number) => (t < 0.55 ? lerp(1.3, 0.05, clamp((t - 0.25) / 0.3) ** 2) : lerp(0.05, 1.36, ease((t - 0.58) / 0.36)) + 0.06 * Math.sin((t - 0.94) * 7) * Math.exp(-Math.max(0, t - 0.94) * 2) * (t > 0.94 ? 1 : 0));      // (shut with a bang at 0.55, wide open again by 0.94: the hat then goes out through the open half)
const jump25 = (t: number) => 14 * pulse(t, 0.56, 0.3) + 10 * ease((t - 1.14) / 0.1) * (1 - ease((t - 1.74) / 0.12));      // (his hat hops as he starts, and sits high while he stares)
const s25: Shot = { id: "s25", drift: [1.0, 1.03, 0, 0], capForce: 1740,
  under: start("s25", (g, t) => { leaf25(g, "s25", phi25(t)); const tip = Math.max(0, t - 1.12), wob = 0.16 * Math.sin((t - 0.56) * 22) * Math.exp(-(t - 0.56) * 5) * (t > 0.56 ? 1 : 0), w: V3 = [CH0 + 1.76 + 0.08 * tip, 2.86 + 1.9 * tip * tip + 0.5 * tip, 0.93 + 0.05 - 4.9 * Math.max(0, tip - 0.2) ** 2];
    if (tip < 0.75) { g.save(); if (w[1] > 3.0) clipTo(g, WINL("s25")); plumedHat(g, P("s25", w), 0.75 * pxm("s25", w), wob + 2.6 * tip * tip + 0.5 * tip); g.restore(); } }),
  actors: [person(YOUNG, YGH, 71, 0, YG25, (t) => { const us = t > 1.78; return stand({ facing: 0, look: 0.95 * (1 - ease((t - 1.7) / 0.14)), expr: t < 0.56 ? "neutral" : t < 1.12 ? "startled" : us ? "whistle" : "shock", blink: t > 1.84 && t < 1.96 ? 1 : undefined, headTilt: -4 * pulse(t, 0.56, 0.3), hatOff: [0, -jump25(t), 0],      /* (his head never tips by more than this: a tip that changed in one frame threw head and hat sideways and left the plume behind) */ ...palms(ease((t - 1.9) / 0.2) * 0.7) }); },
    plumed("#f1ecdc", 1.25, (t) => [0, -jump25(t), 0], { hold: (_p, h, t) => ends("hands", t, h) }))] };

// ==== s3 (2.28-4.73): Prague from across the river, the castle on its ridge; a carved stone in the foreground: PRAGUE 1618; pigeons burst off the roofs ====
const BIRDS: [number, number, number, number, number][] = [[-1.0, -1.5, 62, 0.0, 0], [-0.3, -1.9, 54, 0.05, 1], [0.5, -1.7, 66, 0.02, 2], [1.2, -1.3, 50, 0.1, 3], [-1.6, -1.0, 46, 0.12, 4], [0.1, -1.4, 58, 0.16, 5], [0.9, -2.0, 48, 0.2, 6]];      // (each bird's way in px per second times 400, its size, its start, its beat's phase)
const s3: Shot = { id: "s3", drift: [1.0, 1.1, 0, 0], actors: [], capForce: 950,
  over: (g, t) => { const o = P("s3", [PV0 + 30, 300, 14]); for (const [vx, vy, s, t0, ph] of BIRDS) { for (const [at0, ox] of [[0.06, 0], [1.2, -260]] as [number, number][]) { const u = t - at0 - t0; if (u <= 0) continue; pigeon(g, [o[0] + ox + vx * 330 * u + 30 * Math.sin(ph * 2), o[1] + vy * 330 * u + 60 * u * u], s * (1 + 0.25 * u) * ease(u / 0.13), Math.sin(u * 30 + ph)); } }
    const sc = lerp(1.0, 1.1, clamp(t / DUR("s3"))); g.save(); g.translate(540, 1152); g.scale(1 / sc, 1 / sc); g.translate(-540, -1152); carvedStone(g, 1490, ["PRAGUE", "1618"], 132); g.restore(); } };      // (the stone is near: it keeps its size while the city comes closer)

// ==== s4 (4.73-6.45): a noble in the courtyard holds up the king's decree with its big red seal; he reads, reddens, and steam puffs from his ears ====
const RD4: [number, number] = [CY0 + 0.6, 0.5];
const red4 = (t: number) => ease((t - 0.62) / 0.5);
const s4: Shot = { id: "s4", drift: [1.3, 1.37, 0, 0, 0, -215], capForce: 1700, under: start("s4"),
  actors: [person(READER, RRH, 64, 0, RD4, (t) => { const sh = 5 * Math.sin(t * 38) * ease((t - 0.95) / 0.2), up = t > 1.36; const lift = 60 * (1 - ease(t / 0.2)); return standF({ facing: 0, look: t < 0.62 ? 0.45 * Math.sin(t * 13) : 0, expr: t < 0.5 ? "neutral" : t < 1.0 ? "stern" : up ? "shout" : "stern", blink: t > 0.5 && t < 0.6 ? 1 : undefined, headTilt: (up ? 1 : 4) + 0.4 * sh, reachL: [206 + sh, 648 + lift], reachR: [394 + sh, 648 + lift] }); },
    { rot: (t) => 0.5 * Math.sin(t * 38) * ease((t - 0.95) / 0.2), hold: sheetHold(READER, (g, w) => decree(g, w), 210),
      fx: (p, t) => { const r = red4(t), hd = LAST_HEAD, g = p.g; if (r > 0) { g.save(); g.beginPath(); g.ellipse(hd.x, hd.y + hd.b * 0.2, hd.a * 0.8, hd.b * 0.5, 0, 0, 7); g.clip(); g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(255,96,80,${(0.55 * r).toFixed(3)})`; g.fillRect(hd.x - hd.a, hd.y - hd.b, 2 * hd.a, 2 * hd.b); g.restore(); }
        for (const [at0, sd] of [[1.12, -1], [1.2, 1], [1.42, -1], [1.5, 1]] as [number, number][]) { const u = (t - at0) / 0.45; if (u > 0 && u < 1) puff(g, [hd.x + sd * (hd.a * 1.36 + 70 * u), hd.y - 20 - 70 * u], 30 + 44 * u, 1.3 * (1 - u)); } } })] };      // (steam from his ears, out to the sides: never over the face)

// ==== the castle's courtyard (plate yard): the crowd of nobles, the poles, the bell tower ====
const CROWD: [number, number, number, Outfit, number][] = [[-1.8, -5.0, 1.74, NOBLES[0], 0], [-0.4, -5.0, 1.62, NOBLES[1], 1], [1.0, -5.0, 1.8, NOBLES[2], 2], [-3.02, -2.5, 1.72, READER, 6], [-1.23, -2.5, 1.7, NOBLES[3], 3], [0.49, -2.5, 1.78, NOBLES[5], 5]];      // (six: no head and no hat brim lies over a neighbour)
/** shaken fists: out at the sides, between shoulder and chest height (never over the head, never at the mouth); each arm keeps its elbow side */
const fist = (t: number, i: number, rate = 9) => { const a = 0.5 + 0.5 * Math.sin(t * rate + i * 1.9), b = 0.5 + 0.5 * Math.sin(t * rate + i * 1.9 + Math.PI), one = i % 3 === 1 || i === 6; return { reachR: [452, 512 - 50 * a] as P2, ...(one ? {} : { reachL: [148, 512 - 50 * b] as P2 }) }; };      /* (far enough out that the arm's bend never changes side, whatever the build) */
const crowd = (id: string, n: number, rate = 9): Actor[] => CROWD.slice(0, n).map(([x, y, h, o, i]) => person(o, h, 80 + i, 0, [CY0 + x, y], (t) => standF({ facing: 0, expr: Math.floor(t * 3 + i * 0.7) % 2 ? "shout" : "stern", headTilt: 3 * Math.sin(t * rate + i), ...fist(t, i, rate) }),
  { talk: (t) => 0.4 + 0.6 * Math.abs(Math.sin(t * 8 + i)), rot: (t) => 1.2 * Math.sin(t * rate + i * 1.9), hold: (_p, h2, t) => ends("fists" + i, t, h2), ...(o.hat === "slouch" ? plumed("#f1ecdc", 0.9) : {}) }));
/** the bell in the tower's opening, hung from its top; clipped to the opening */
const bellIn = (g: G, id: string, ang: number) => { const q = [P(id, [CY0 - 5.2, 13.9, 13.6]), P(id, [CY0 - 3.2, 13.9, 13.6]), P(id, [CY0 - 3.2, 13.9, 17.2]), P(id, [CY0 - 5.2, 13.9, 17.2])], top = P(id, [CY0 - 4.2, 13.9, 17.2]), s = pxm(id, [CY0 - 4.2, 13.9, 16]); g.save(); clipTo(g, q);
  g.strokeStyle = INK; g.lineWidth = Math.max(3, 0.08 * s); g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(top[0], top[1] + 0.5 * s); g.stroke(); bell(g, [top[0], top[1] + 0.45 * s], 1.45 * s, ang); g.restore(); };
/** a banner run up a pole: its top corner k of the way up (0 at 2 m, 1 at the pole's top) */
const flagUp = (g: G, id: string, px: number, py: number, k: number, t: number, dir = 1) => { const z = lerp(4.2, 9.6, k), a = P(id, [px, py, z]), s = pxm(id, [px, py, z]); banner(g, a, 1.9 * s, 1.25 * s, t, "#b83a30", "#9a2f28", dir); };      // (a plain red banner: no country's flag)
// ==== s5 (6.45-7.75): the courtyard, wide: the nobles shake their fists at chest height; a banner runs up a pole ====
const s5: Shot = { id: "s5", drift: [1.05, 1.07, 0, 0, 0, -36], capForce: 1740, under: start("s5", (g, t) => { bellIn(g, "s5", 0); flagUp(g, "s5", CY0 + 3.0, 6.0, ease((t - 0.15) / 0.85), t, -1); }), actors: crowd("s5", 6) };
// ==== s18 (22.80-25.50): the courtyard again, in open revolt: a second banner goes up, the bell swings in its tower, smoke rises over the roofs ====
const s18: Shot = { id: "s18", drift: [1.04, 1.07, 0, 0, 0, -30], capForce: 1740,
  under: start("s18", (g, t) => {
    flagUp(g, "s18", CY0 + 3.0, 6.0, 1, t, -1); for (const [wx, at0] of [[CY0 - 4.4, 0.3], [CY0, 0.75]] as [number, number][]) { const k = ease((t - at0) / 0.5); if (k <= 0) continue; const z1 = 4.42 - 3.1 * k, sw = 0.05 * Math.sin(t * 6 + wx) * k, col = (x0: number, x1: number, c: string) => poly(g, [P("s18", [wx + x0, 11.86, 4.42]), P("s18", [wx + x1, 11.86, 4.42]), P("s18", [wx + x1 + sw, 11.86, z1]), P("s18", [wx + x0 + sw, 11.86, z1])], c, 4); col(-0.62, 0, "#b83a30"); col(0, 0.62, "#9a2f28"); }      // (two long red banners unrolled from the wall's windows, one after the other; the third window stands behind the flagpole)
    bellIn(g, "s18", 0.28 * Math.sin(t * 5.2) * ease(t / 0.4));
    const o = P("s18", [CY0 - 4.2, 13.8, 17.6]); for (const [vx, vy, sz, t0, ph] of BIRDS) { const u = t - 1.3 - t0; if (u > 0) pigeon(g, [o[0] + vx * 190 * u + 60 * u, o[1] + vy * 70 * u + 30 * u * u], 0.7 * sz * (1 + 0.2 * u) * ease(u / 0.13), Math.sin(u * 30 + ph)); } }),      // (the bell sends the tower's pigeons up)
  actors: crowd("s18", 6, 11) };

// ==== the chamber wide (plate chWide): the door on the left, the two officials behind their table ====
const TBC: Tab = { x0: CH0 - 2.1, x1: CH0 - 0.5, y0: 0.9, y1: 1.6, h: 0.8, legs: [[CH0 - 2.02, 0.97], [CH0 - 0.58, 0.97], [CH0 - 2.02, 1.53], [CH0 - 0.58, 1.53]] };
const TL6: [number, number] = [CH0 - 1.84, 1.95], RD6: [number, number] = [CH0 - 1.24, 1.95], HIT = 0.14;
const DX0 = CH0 - 3.5, DX1 = CH0 - 2.3, DY = 3.38, HALF = 0.575;      // (the door stands in the doorway's own depth, where the plate is dark; each of its five planks breaks in two)
/** where the door's ten pieces come to rest on the floor (x, y, its turn there): the upper halves thrown further, the lower ones just inside; all before the door, clear of the table and of the two men */
const LANDU: [number, number, number][] = [[CH0 - 3.75, 2.2, 0.5], [CH0 - 3.3, 1.75, -0.9], [CH0 - 2.98, 1.3, 1.3], [CH0 - 3.55, 0.95, 0.15], [CH0 - 2.95, 0.45, -0.5]];
const LANDL: [number, number, number][] = [[CH0 - 3.65, 2.75, 0.1], [CH0 - 3.4, 2.5, 0.9], [CH0 - 3.12, 2.7, -0.3], [CH0 - 2.98, 2.35, 0.8], [CH0 - 2.9, 2.45, -1.0]];
/** one piece of the door: its middle c, its length's direction turned yaw on the floor and tipped up by pitch (a quarter turn: upright) */
const piece = (g: G, id: string, c: V3, yaw: number, pitch: number, col: string) => { const ux = Math.cos(pitch) * Math.cos(yaw), uy = Math.cos(pitch) * Math.sin(yaw), uz = Math.sin(pitch), wx = -Math.sin(yaw) * 0.12, wy = Math.cos(yaw) * 0.12, q = (a: number, b: number): P2 => P(id, [c[0] + a * HALF * ux + b * wx, c[1] + a * HALF * uy + b * wy, c[2] + a * HALF * uz]); poly(g, [q(-1, 1), q(1, 1), q(1, -1), q(-1, -1)], col, 5); };
/** the door's pieces u seconds after the blow (whole and shut before it; at rest on the floor long after) */
const doorPieces = (g: G, id: string, u: number) => { for (const upper of [false, true]) for (let i = 0; i < 5; i++) { const fl = (upper ? 0.44 : 0.3) + 0.04 * i, k = clamp(u / fl), [lx, ly, la] = (upper ? LANDU : LANDL)[i], x0 = lerp(DX0, DX1, (i + 0.5) / 5), z0 = upper ? 3 * HALF : HALF;
    piece(g, id, [lerp(x0, lx, k), lerp(DY, ly, k), lerp(z0, 0.03, k * k) + (upper ? 0.5 : 0.22) * Math.sin(Math.PI * k)], lerp(Math.PI / 2, la, k), (Math.PI / 2) * (1 - ease(k)), i % 2 ? "#6a4630" : "#5a3a26"); } };
/** the chamber's door bursting: its pieces, splinters and dust */
const doorBurst = (g: G, id: string, t: number) => { const u = t - HIT; doorPieces(g, id, u); if (u < 0) return;
  const o = P(id, [(DX0 + DX1) / 2, DY, 1.2]), s0 = pxm(id, [DX0, DY, 1.2]); g.save(); g.strokeStyle = "#8a6a48"; g.lineCap = "round"; g.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = -2.4 + i * 0.43, k = clamp(u / 0.36); if (k >= 1) break; const r0 = (0.3 + 1.5 * k) * s0, r1 = r0 + 0.16 * s0; g.globalAlpha = 1 - k; g.beginPath(); g.moveTo(o[0] + Math.cos(a) * r0 * 0.8, o[1] + Math.sin(a) * r0); g.lineTo(o[0] + Math.cos(a) * r1 * 0.8, o[1] + Math.sin(a) * r1); g.stroke(); } g.restore();
  for (let i = 0; i < 4; i++) { const k = clamp((u - 0.03 * i) / 0.7); if (k > 0 && k < 1) puff(g, [o[0] + (i - 1.5) * 0.4 * s0 + 0.5 * s0 * k, o[1] + 0.9 * s0 - 0.5 * s0 * k], (0.5 + 0.9 * k) * s0, 0.8 * (1 - k), "214,204,186"); } };
const deskOn = (g: G, id: string) => { sheetOnQuad(g, quad(id, CH0 - 2.0, CH0 - 1.66, 1.04, 1.46, 0.8), 6, 0.5); sheetOnQuad(g, quad(id, CH0 - 1.42, CH0 - 1.06, 1.04, 1.46, 0.8), 6, 1, 4); const b: V3 = [CH0 - 1.58, 1.4, 0.8]; inkBottle(g, P(id, b), 0.1 * pxm(id, b)); };
// ==== s6 (7.75-8.80): the chamber's door bursts inward in pieces; the two officials at their table jerk their heads toward it, brows high ====
const s6: Shot = { id: "s6", drift: [1.04, 1.06, 0, 0], capForce: 1560, shake: (t) => [9 * pulse(t, HIT, 0.14), 6 * pulse(t, HIT + 0.02, 0.12)],
  under: start("s6", (g, t) => doorBurst(g, "s6", t)), over: (g) => { deskOn(g, "s6"); replay(g); },
  actors: [
    person(TALL, TLH, 65, 0, TL6, (t) => { const j = ease((t - HIT - 0.04) / 0.08), wx = CH0 - 1.8 + 0.05 * Math.sin(Math.min(t, HIT) * 16) * (1 - j); return standF({ facing: t < HIT + 0.04 ? 0 : -1, look: -0.9 * j, expr: t < HIT + 0.04 ? "neutral" : t < 0.7 ? "shock" : "startled", headTilt: 3 - 9 * j + 4 * ease((t - 0.7) / 0.2), hatOff: [0, -16 * pulse(t, HIT + 0.04, 0.26), -5 * pulse(t, HIT + 0.04, 0.3)], reachL: reach("s6", TL6, TLH, [CH0 - 1.98, 1.3, 0.83 + 0.04 * j]), reachR: reach("s6", TL6, TLH, [wx, 1.22, 0.86 + 0.09 * j]) }); },
      { clip: behindTable("s6", TBC), rot: (t) => 1.5 * ease((t - HIT - 0.04) / 0.08) * (1 - 0.5 * ease((t - 0.6) / 0.3)), hold: quillHold(TALL, -0.82) }),
    person(ROUND, RDH, 62, 0, RD6, (t) => { const j = ease((t - HIT - 0.07) / 0.08); return standF({ facing: t < HIT + 0.07 ? 0 : -1, look: -0.9 * j, expr: t < HIT + 0.07 ? "smile" : "shock", headTilt: 2 - 8 * j, reachL: reach("s6", RD6, RDH, [CH0 - 1.35, 1.28, 0.83 + 0.07 * j]), reachR: reach("s6", RD6, RDH, [CH0 - 1.13, 1.28, 0.83 + 0.07 * j]) }); },      /* (each hand under its own shoulder, lifted a hand's breadth: the arm keeps its elbow side and stays far from the mouth) */
      { clip: behindTable("s6", TBC), rot: (t) => 1.5 * ease((t - HIT - 0.07) / 0.08) * (1 - 0.5 * ease((t - 0.6) / 0.3)), hold: (p, h, t, toD) => { chained(p); tableHold(ROUND)(p, h, t, toD); } })] };

// ==== the chamber toward its door (plate chDoor): the door's pieces on the floor, nobles in the doorway ====
const OD7: [number, number] = [CH0 - 3.5, 0.3], YG7: [number, number] = [CH0 - 3.22, 3.2], NB7: [number, number] = [CH0 - 2.68, 4.4];
const doorway = (id: string) => (): P2[] => [P(id, [DX0, 3.0, 0]), P(id, [DX1, 3.0, 0]), P(id, [DX1, 3.0, 2.3]), P(id, [DX0, 3.0, 2.3])];
// ==== s7 (8.80-10.30): nobles in the doorway. The older noble in front points at the two officials, then swings his arm on toward the window ====
const s7: Shot = { id: "s7", drift: [1.0, 1.04, 0, 0], capForce: 1740, under: start("s7", (g) => doorPieces(g, "s7", 9)),
  actors: [
    person(NOBLES[1], 1.7, 81, 0, NB7, (t) => stand({ facing: 1, look: 0.9, expr: Math.floor(t * 3) % 2 ? "shout" : "stern", headTilt: 3 * Math.sin(t * 7 + 1) }), {      /* (his arms hang: a stout figure's shaken fist changed its elbow side) */ clip: doorway("s7"), talk: (t) => 0.4 + 0.6 * Math.abs(Math.sin(t * 9)), rot: (t) => 1.2 * Math.sin(t * 7 + 1), hold: (_p, h, t) => ends("fistsN", t, h) }),
    person(YOUNG, YGH, 71, 0, YG7, (t) => stand({ facing: 1, look: 0.9, expr: t < 0.9 ? "stern" : "grin", headTilt: 3 * Math.sin(t * 6), ...fist(t, 2, 8) }), plumed("#f1ecdc", 1.25, undefined, { clip: doorway("s7"), rot: (t) => 1.2 * Math.sin(t * 6), hold: (_p, h, t) => ends("fistsY", t, h) })),
    person(OLDER, ODH, 61, 0, OD7, (t) => { const sw = ease((t - 0.95) / 0.3), jab = pulse(t, 0.12, 0.26) + pulse(t, 0.48, 0.26); return standF({ facing: 1, look: 0.9, expr: t < 0.9 ? "shout" : "grin", headTilt: -3 - 5 * sw, reachR: [lerp(462, 470, sw) + 14 * jab * (1 - sw), lerp(520, 432, sw)] }); },
      plumed("#f1ecdc", 1, undefined, { talk: (t) => (t < 0.9 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 10)) : 0), rot: (t) => 1.5 * (pulse(t, 0.12, 0.26) + pulse(t, 0.48, 0.26)) + 2.5 * ease((t - 0.95) / 0.3), hold: (p, h, t) => { plated(p); ends("hands", t, h); } }))] };

// ==== s11 (13.55-15.20): SUSPENSE. From below: the young noble's head and shoulders come up over the sill; he peers down, brows up: "...Wait. Are they moving?" ====
const YGW = 3.38, YGZ = 18.16;      // (seen from far below the window is foreshortened: his card is placed by its picture size, his shoulders at the sill's line)
const lower = (id: string) => (): P2[] => [P(id, [PR0 - WW, 0, WZ0]), P(id, [PR0 + WW, 0, WZ0]), P(id, [PR0 + WW, 0, WZ1 + 0.3]), P(id, [PR0 - WW, 0, WZ1 + 0.3])];      // (between the jambs, from the sill up: he leans out, so his plume may lie before the transom)
const s11: Shot = { id: "s11", drift: [1.0, 1.05, 0, 0], capForce: 1500, under: start("s11"),
  over: (g, t) => shutters(g, "s11", 0.25 + 0.05 * Math.sin(t * 2.2), 0.2 + 0.04 * Math.sin(t * 2.6 + 1)),
  actors: [{ ...person(YOUNG, YGW, 71, YGZ, [PR0 + 0.02, 0.3], (t) => { const T = T0("s11") + t, k = talkOf(["w7"], T), lean = ease((t - 1.0) / 0.3); return stand({ facing: 0, look: 0.25 * Math.sin(t * 2.2) * (1 - lean), expr: t < 0.38 ? "neutral" : k > 0 ? "startled" : t > 1.25 ? "shock" : "startled", blink: t > 0.24 && t < 0.34 ? 1 : undefined, headTilt: 5 * ease((t - 0.3) / 0.2) - 9 * lean, hatOff: [0, 10 * lean, 3 * lean] }); },
      plumed("#f1ecdc", 1.25, (t) => [0, 10 * ease((t - 1.0) / 0.3), 3 * ease((t - 1.0) / 0.3)], { clip: lower("s11"), talk: (t) => talkOf(["w7"], T0("s11") + t), rot: (t) => 1.2 * Math.sin(t * 2.2) })),
    lift: (t) => YGZ - 0.9 * (1 - ease(t / 0.28)) + 0.12 * ease((t - 1.0) / 0.3), floor: () => YGZ - 3 }] };

// ==== s12 (15.20-16.84): SUSPENSE. The ditch at the wall's foot: one, two, three heads rise behind its grassy bank, hats askew, blinking. What lies in the ditch is never seen ====
const BANK = "#a8ad84";      // (the plate's own bank colour at its crest)
const CRY = -6.354, CRZ = 1.249;      // (the bank's crest as the camera sees it)
const above = (id: string) => (): P2[] => { const a = P(id, [PR0 - 6, CRY, CRZ]), b = P(id, [PR0 + 6, CRY, CRZ]); return [[-60, -60], [1140, -60], [1140, b[1] + ((1140 - b[0]) * (b[1] - a[1])) / (b[0] - a[0])], [-60, a[1] + ((-60 - a[0]) * (b[1] - a[1])) / (b[0] - a[0])]]; };
const rise = (t: number, at: number, to: number) => { const u = clamp((t - at) / 0.3); return lerp(to - 1.25, to, 1 - (1 - u) ** 3) + 0.07 * Math.sin(Math.PI * clamp((t - at - 0.3) / 0.25)); };
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const s12: Shot = { id: "s12", drift: [1.22, 1.27, 0, 0, 0, 40], capForce: 1480,
  over: (g) => { const a = P("s12", [PR0 - 2.4, CRY, CRZ]), b = P("s12", [PR0 + 2.4, CRY, CRZ]); g.fillStyle = BANK; for (let i = 0; i < 80; i++) { const u = (i + rnd(i)) / 80, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), h = 12 + 26 * rnd(i + 20), w = 6 + 6 * rnd(i + 40), lean = (rnd(i + 60) - 0.5) * 16; g.beginPath(); g.moveTo(x - w, y + 8); g.lineTo(x + lean, y - h); g.lineTo(x + w, y + 8); g.closePath(); g.fill(); } g.fillRect(a[0], a[1] - 2, b[0] - a[0], 12); },      // (grass along the bank's crest, before the three: no hard line where the bank hides them)
  under: start("s12", (g, t) => { for (let i = 0; i < 6; i++) { const k = clamp((t + 0.25 + 0.05 * i) / 1.1), c = P("s12", [PR0 - 1.8 + i * 0.75, CRY, CRZ + 0.15 + 0.5 * k]); puff(g, c, 70 + 90 * k, 0.75 * (1 - k), "214,204,186"); } }),
  actors: [
    { ...person(TALL, TLH, 65, 0, [PR0 - 0.9, -5.2], (t) => stand({ facing: 0, look: t > 1.2 ? 0.5 : 0, expr: t < 0.75 ? "dazed" : t < 1.2 ? "neutral" : "doubt", blink: t > 0.78 && t < 0.9 ? 1 : undefined, headTilt: 5 - 3 * ease((t - 0.75) / 0.2), hatOff: [16, 4, 15] }), ruffed({ clip: above("s12") })), lift: (t) => rise(t, 0.12, 0.16), floor: () => -3 },
    { ...person(ROUND, RDH, 62, 0, [PR0 - 0.12, -5.2], (t) => stand({ facing: 0, look: t > 1.2 ? -0.5 : 0, expr: t < 0.95 ? "dazed" : "relief_open", blink: (t > 0.98 && t < 1.1) || (t > 1.36 && t < 1.46) ? 1 : undefined, headTilt: -5 + 4 * ease((t - 0.95) / 0.2) }), ruffed({ clip: above("s12"), hold: (p) => chained(p) })), lift: (t) => rise(t, 0.42, 0.35), floor: () => -3 },
    { ...person(SECR, SCH, 63, 0, [PR0 + 0.6, -5.2], (t) => stand({ facing: t > 1.3 ? -1 : 0, look: t > 1.3 ? -0.9 : 0, expr: t < 1.15 ? "dazed" : "startled", blink: t > 1.18 && t < 1.3 ? 1 : undefined }), { clip: above("s12"), rot: (t) => 4 - 3 * ease((t - 1.15) / 0.2), hold: (p) => { const hd = LAST_HEAD; quill(p.g, [hd.x + 1.0 * hd.a, hd.y - 4], -1.05, 120); } }), lift: (t) => rise(t, 0.72, 0.27), floor: () => -3 }] };

// ==== the two pamphlets: inserts, each held up in one hand from below ====
const HEAVEN = "SAVED BY HEAVEN", DUNG = "A DUNG HEAP";
const edgeArm = (g: G, c: P2, side: number, sleeve: string, skin: string) => { const b: P2 = [c[0] - side * 150, 2100], d = [c[0] - b[0], c[1] - b[1]], L = Math.hypot(d[0], d[1]), n = [(-d[1] / L) * 72, (d[0] / L) * 72]; poly(g, [[b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [c[0] - n[0] * 0.75, c[1] - n[1] * 0.75], [c[0] + n[0] * 0.75, c[1] + n[1] * 0.75]], sleeve, 8);
  g.beginPath(); g.ellipse(c[0], c[1], 64, 56, 0, 0, 7); g.fillStyle = skin; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(c[0] - 36 + i * 24, c[1] - 36, 13, 25, 0, 0, 7); g.fillStyle = skin; g.fill(); g.lineWidth = 5; g.stroke(); } };
const insert = (id: string, kind: "heaven" | "dung", head: string, o: Outfit, side: number): Shot => ({ id, drift: [1.0, 1.05, 0, 40], actors: [], capForce: 150, blur: 9, bright: 0.8,
  over: (g, t) => { const up = (1 - ease(t / 0.22)) * 300 + 10 * pulse(t, 0.55, 0.3), w = 700, x0 = 190, y0 = 400 + up; g.save(); g.translate(540, y0 + 476); g.rotate(side * (-0.03 + 0.012 * Math.sin(t * 2.4))); g.translate(-350, -476); pamphlet(g, w, kind, head); g.restore(); edgeArm(g, [540 + side * 210, y0 + 980], side, o.jacket, o.skin ?? SKIN); } });
// ==== s13 (16.84-17.91): a printer's hand holds up a pamphlet: three small men under rays and a glow from a cloud. SAVED BY HEAVEN ====
const s13 = insert("s13", "heaven", HEAVEN, PRINTER_A, 1);
// ==== s15 (19.03-20.07): a second hand holds up the rival pamphlet: three hats on a steaming heap, flies round it. A DUNG HEAP ====
const s15 = insert("s15", "dung", DUNG, PRINTER_B, -1);

// ==== the print shop (plates print and printC): the press, the counter, the stacks ====
const CT: Tab = { x0: PS0 - 1.6, x1: PS0, y0: 0.9, y1: 1.6, h: 0.8, legs: [[PS0 - 1.52, 0.97], [PS0 - 0.08, 0.97], [PS0 - 1.52, 1.53], [PS0 - 0.08, 1.53]] };
const pr = (t: number, a: number) => ease((t - a) / 0.08) * (1 - ease((t - a - 0.2) / 0.25));
/** the press's platen and its screw: z the platen's underside */
const platen = (g: G, id: string, z: number) => { const x0 = PS0 + 0.78, x1 = PS0 + 2.02, y0 = 1.62, y1 = 2.38, s = pxm(id, [PS0 + 1.4, 2.0, 1.4]); poly(g, quad(id, PS0 + 0.9, PS0 + 1.9, 1.72, 2.28, 1.005), "#f1ead4", 3);      // (the sheet on the bed)
  const a = P(id, [PS0 + 1.4, 2.0, z + 0.14]), b = P(id, [PS0 + 1.4, 2.0, 1.8]); g.lineCap = "butt"; g.strokeStyle = INK; g.lineWidth = 0.15 * s; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = "#3a3c42"; g.lineWidth = 0.15 * s - 8; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  poly(g, [P(id, [x0, y0, z + 0.14]), P(id, [x1, y0, z + 0.14]), P(id, [x1, y0, z]), P(id, [x0, y0, z])], "#6a4a30", 5); poly(g, [P(id, [x0, y0, z]), P(id, [x1, y0, z]), P(id, [x1, y1, z]), P(id, [x0, y1, z])], "#3e2c1c", 4); };
/** a stack of printed sheets on the counter: its middle at (x, y), h tall; its top sheet lines of print */
const stack = (g: G, id: string, x: number, y: number, h: number, seed: number) => { const x0 = x - 0.16, x1 = x + 0.16, y0 = y - 0.2, y1 = y + 0.2, z0 = 0.8, z1 = 0.8 + h; poly(g, [P(id, [x0, y0, z0]), P(id, [x1, y0, z0]), P(id, [x1, y0, z1]), P(id, [x0, y0, z1])], "#d9cfb2", 4);
  g.strokeStyle = "rgba(27,20,32,0.35)"; g.lineWidth = 2; for (let z = z0 + 0.012; z < z1 - 0.004; z += 0.012) { const a = P(id, [x0, y0, z]), b = P(id, [x1, y0, z]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } sheetOnQuad(g, quad(id, x0, x1, y0, y1, z1), 5, 1, seed); };
const PA14: [number, number] = [PS0 + 0.52, 0.9], TH14 = [0.14, 0.58], OUT14 = 0.2, FLY14 = 0.28, COPY = 22;
const pile14 = (t: number) => 3 + TH14.filter((q) => t >= q + OUT14 + FLY14).length;      // (how many copies lie on his pile)
// ==== s14 (17.91-19.03): the print shop. The press comes down, thump, thump; as it lifts, a fresh copy slides out from under it and flies onto the pile in the printer's arms; he grins ====
const s14: Shot = { id: "s14", drift: [1.02, 1.05, 0, 0], capForce: 1740, shake: (t) => [0, 5 * (pulse(t, TH14[0], 0.12) + pulse(t, TH14[1], 0.12))],
  under: start("s14", (g, t) => platen(g, "s14", 1.62 - 0.6 * (pr(t, TH14[0] - 0.08) + pr(t, TH14[1] - 0.08)))),
  over: (g, t) => { for (const th of TH14) { const u = (t - th - OUT14) / FLY14; if (u <= 0 || u >= 1) continue; const a = P("s14", [PS0 + 1.1, 1.66, 1.06]), b = fromDes("s14", PA14, PAH, [318, 650 - COPY * (pile14(th) + 1)]), c: P2 = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 70], q: P2 = [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]];
      g.save(); g.translate(q[0], q[1]); g.rotate(-0.5 * (1 - u)); g.scale(clamp(u / 0.5), lerp(0.5, 0.1, u ** 0.7) * clamp(u / 0.5)); g.translate(-125, -170); pamphlet(g, 250, "heaven", HEAVEN); g.restore(); } },      // (it grows out from under the lifting platen, and lies down nearly edge on, on the pile at his chest)
  actors: [person(PRINTER_A, PAH, 91, 0, PA14, (t) => { const land = TH14.map((q) => q + OUT14 + FLY14), b = 10 * (pulse(t, land[0], 0.22) + pulse(t, land[1], 0.22)), look = TH14.some((q) => t > q + OUT14 - 0.04 && t < q + OUT14 + FLY14); return standF({ facing: 0, look: look ? 0.9 : 0, expr: t > land[1] ? "laugh" : "grin", headTilt: 3 * Math.sin(t * 4), reachL: [214, 650 + b], reachR: [386, 650 + b] }); },
    { hold: (p, h, t) => { const g = p.g, n = pile14(t), x0 = h[0][0] - 34, x1 = h[1][0] + 34, y1 = Math.max(h[0][1], h[1][1]) - 4; for (let i = 0; i < n; i++) { const dx = 6 * ((i * 7) % 3 - 1); poly(g, [[x0 + dx, y1 - COPY * (i + 1)], [x1 + dx, y1 - COPY * (i + 1)], [x1 + dx, y1 - COPY * i], [x0 + dx, y1 - COPY * i]], i % 2 ? "#e2d6b4" : "#f6f0dc", 5); g.fillStyle = "#3a3444"; g.fillRect(x0 + dx + 14, y1 - COPY * (i + 1) + 8, x1 - x0 - 28, 5); }
      armsOver(PRINTER_A)(p); ends("pile", t, [...h, [x0, y1 - COPY * n], [x1, y1 - COPY * n]]); } })] };
const PA16: [number, number] = [PS0 - 1.15, 1.9], PB16: [number, number] = [PS0 - 0.45, 1.9], SLA = [0.14, 0.66, 1.06], SLB = [0.4, 0.86, 1.22], STK = 0.14;      // (each printer's stack stands as tall all shot: nothing is added to it)
const slap = (t: number, ts: number[]) => Math.max(0, ...ts.map((s) => { const u = t - (s - 0.2); return u <= 0 || u >= 0.2 ? 0 : u < 0.13 ? ease(u / 0.13) : 1 - ease((u - 0.13) / 0.07); }));
// ==== s16 (20.07-21.45): the two rival printers at one counter, each with his own stack: each slaps his hand down on his stack in turn, glaring at the other; thump, thump ====
const s16: Shot = { id: "s16", drift: [1.02, 1.05, 0, 0], capForce: 1740, shake: (t) => [0, 4 * [...SLA, ...SLB].reduce((a, s) => a + pulse(t, s, 0.1), 0)], under: start("s16"),
  over: (g) => { stack(g, "s16", PA16[0] + 0.05, 1.14, STK, 3); stack(g, "s16", PB16[0] - 0.05, 1.14, STK, 8); replay(g); },
  actors: [
    person(PRINTER_A, PAH, 91, 0, PA16, (t) => { const late = t > 1.12; return standF({ facing: 1, look: late ? 0 : 0.9, expr: late ? "stern" : slap(t, SLA) > 0.3 ? "shout" : "stern", headTilt: 4 - 3 * slap(t, SLA), reachL: reach("s16", PA16, PAH, [PA16[0] - 0.1, 1.5, 0.83]), reachR: reach("s16", PA16, PAH, [PA16[0] + 0.12, 1.12, 0.8 + STK + 0.03 + 0.07 * slap(t, SLA)]) }); }, { clip: behindTable("s16", CT), talk: (t) => (slap(t, SLA) > 0.3 ? 0.8 : 0), hold: tableHold(PRINTER_A) }),
    person(PRINTER_B, PBH, 92, 0, PB16, (t) => { const late = t > 1.26; return standF({ facing: -1, look: late ? 0 : -0.9, expr: late ? "stern" : slap(t, SLB) > 0.3 ? "shout" : "grin", headTilt: -4 + 3 * slap(t, SLB), reachR: reach("s16", PB16, PBH, [PB16[0] + 0.1, 1.5, 0.83]), reachL: reach("s16", PB16, PBH, [PB16[0] - 0.12, 1.12, 0.8 + STK + 0.03 + 0.07 * slap(t, SLB)]) }); }, { clip: behindTable("s16", CT), talk: (t) => (slap(t, SLB) > 0.3 ? 0.8 : 0), hold: tableHold(PRINTER_B) })] };
// ==== s17 (21.45-22.80): both pamphlets pinned side by side on a wall; a hand comes up and its finger goes from one to the other and back, and gives up: "Take your pick." ====
const s17: Shot = { id: "s17", drift: [1.0, 1.04, 0, 0], actors: [], capForce: 170,
  over: (g, t) => { const gust = pulse(t, 0.95, 0.4); for (const [x0, kind, head, sd] of [[86, "heaven", HEAVEN, -1], [564, "dung", DUNG, 1]] as [number, "heaven" | "dung", string, number][]) { g.save(); g.translate(x0 + 215, 400); g.rotate(sd * 0.02 + 0.03 * gust * sd); g.transform(1, 0, 0.05 * gust * sd, 1, 0, 0); g.translate(-215, 0); g.fillStyle = "rgba(20,14,10,0.25)"; g.fillRect(10, 12, 430, 585); pamphlet(g, 430, kind, head); g.beginPath(); g.arc(215, 9, 8, 0, 7); g.fillStyle = "#3a3c42"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore(); }
    const x = 540 + lerp(0, -235, ease((t - 0.12) / 0.2)) + 470 * ease((t - 0.48) / 0.24) - 235 * ease((t - 0.92) / 0.2), y = 1330 - 150 * ease(t / 0.14) + 40 * pulse(t, 0.6, 0.24) + 760 * ease((t - 1.02) / 0.3) ** 2; pointHand(g, [x, y], -Math.PI / 2 + 0.12 * Math.sin(t * 5), "#6a573c", SKIN); } };

// ==== s19 (25.20-27.20): COMEDY. Close: the older noble before the open window; his eyes go left, right, then to us: "...So. Now what?", with a small shrug ====
const OD19: [number, number] = [CH0 + 1.6, 1.15];
const brow19 = (t: number) => 12 * ease((t - 0.66) / 0.1);      // (his hat lifts with his brow, so the brow is never drawn on the brim)
const s19: Shot = { id: "s19", drift: [1.02, 1.05, 0, 0, 0, 20], capForce: 1740, under: start("s19"),
  actors: [person(OLDER, ODH, 61, 0, OD19, (t) => { const T = T0("s19") + t, k = talkOf(["d13"], T), sh = ease((t - 0.98) / 0.22), lk = -0.95 * ease((t - 0.03) / 0.1) + 1.9 * ease((t - 0.3) / 0.1) - 0.95 * ease((t - 0.58) / 0.1); return stand({ facing: 0, look: lk, expr: t < 0.66 ? "stern" : k > 0 ? "doubt" : t > 1.5 ? "doubt" : "neutral", blink: t > 1.66 && t < 1.78 ? 1 : undefined, headTilt: 4 * sh, hatOff: [0, -brow19(t), 0], ...palms(0.6 * sh, true) }); },
    plumed("#f1ecdc", 1, (t) => [0, -brow19(t), 0], { talk: (t) => talkOf(["d13"], T0("s19") + t), hold: (p, h, t) => { plated(p); ends("hands", t, h); } }))] };

// ==== s20 (27.20-29.03): the map table from above. Tokens slide in from every edge onto Bohemia, one after another; one bumps another, which tips over ====
const MAPQ = (id: string): [P2, P2, P2, P2] => [P(id, [MT0 - 0.74, 1.34, 0.8]), P(id, [MT0 + 0.74, 1.34, 0.8]), P(id, [MT0 + 0.74, -1.34, 0.8]), P(id, [MT0 - 0.74, -1.34, 0.8])];
const TOK: [number, number, number, number, number, string, string][] = [[0.0, 1.7, -0.06, 0.44, 0.08, "#d9b24a", "#231d2c"], [-1.1, 0.34, -0.5, 0.26, 0.3, "#b83a30", "#f2eee2"], [1.1, -0.16, 0.5, -0.02, 0.52, "#3a5a9a", "#e2bb4c"], [1.1, -0.78, 0.26, -0.36, 0.78, "#f2eee2", "#b83a30"], [1.0, 1.5, 0.58, 0.16, 1.02, "#5d7a3a", "#f2eee2"], [-1.1, -0.82, -0.28, -0.32, 1.22, "#7a3c58", "#e2bb4c"]];      // (from x, y; to x, y; when; its colour and its flag's)
const s20: Shot = { id: "s20", drift: [1.0, 1.04, 0, 0], actors: [], capForce: 1720,
  over: (g, t) => { mapSheet(g, MAPQ("s20")); const s = 0.14 * Math.abs(P("s20", [MT0 + 1, 0, 0.8])[0] - P("s20", [MT0, 0, 0.8])[0]), bump = t - 1.36;
    TOK.forEach(([x0, y0, x1, y1, at, col, fl], i) => { const k = 1 - (1 - clamp((t - at) / 0.36)) ** 2; if (t < at) return; let x = lerp(x0, x1, k), y = lerp(y0, y1, k), lie = 0; if (i === 2 && bump > 0) { x += 0.07 * ease(bump / 0.1); y -= 0.05 * ease(bump / 0.1); lie = ease(bump / 0.14); }
      token(g, P("s20", [MT0 + x, y, 0.8]), s, col, fl, lie, (i - 2.5) * 0.14); }); } };

// ==== the open field (plate field) ====
const GUNS: [number, number, number, number][] = [[300, 1590, 150, 0.36], [565, 1420, 112, 0.52], [800, 1300, 86, 0.68]];      // (each gun's wheel in the picture, its px per metre, when it fires)
// ==== s21 (29.03-30.07): a row of field guns runs out and fires, one after another: flashes and smoke; two banners topple in the dust ====
const s21: Shot = { id: "s21", drift: [1.02, 1.05, 0, 0], actors: [], capForce: 1740, tint: "rgba(255,190,110,0.10)", shake: (t) => [0, 7 * GUNS.reduce((a, q) => a + pulse(t, q[3], 0.12), 0)],
  over: (g, t) => { for (const [bx, by, a0] of [[690, 1150, 0.62], [775, 1195, 0.72]] as [number, number, number][]) { const a = 1.45 * ease((t - a0) / 0.3); g.save(); g.translate(bx, by); g.rotate(a); g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -230); g.stroke(); g.strokeStyle = "#7a5a3a"; g.lineWidth = 5; g.stroke(); banner(g, [0, -230], 120, 80, t, "#3a5a9a", "#2e4a82"); g.restore(); if (a > 0.9) puff(g, [bx + 150, by - 20], 60 + 80 * clamp((t - a0 - 0.25) / 0.4), 0.8 * (1 - clamp((t - a0 - 0.25) / 0.4)), "200,190,170"); }
    for (const [x, y, s, at] of GUNS.slice().reverse()) { const run = (1 - ease(t / 0.3)) * 340, u = t - at, back = u > 0 ? 0.55 * Math.exp(-u * 7) * Math.min(1, u / 0.03) : 0; cannon(g, [x - run, y], s, back);
      if (u > 0) { const m: P2 = [x - run - back * s + 1.36 * s, y - 0.95 * s]; if (u < 0.08) { g.save(); g.translate(m[0], m[1]); g.fillStyle = "#fff2b0"; g.strokeStyle = "#f2a030"; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = (i % 2 ? 0.28 : 0.7) * s; if (i) g.lineTo(0.3 * s + Math.cos(a) * r, Math.sin(a) * r * 0.7); else g.moveTo(0.3 * s + Math.cos(a) * r, Math.sin(a) * r * 0.7); } g.closePath(); g.fill(); g.stroke(); g.restore(); }
        for (let i = 0; i < 4; i++) { const k = clamp((u - 0.03 * i) / 0.7); if (k > 0 && k < 1) puff(g, [m[0] + (0.4 + i * 0.5 + 1.4 * k) * s, m[1] - (0.1 * i + 0.5 * k) * s], (0.45 + 0.9 * k) * s, 0.95 * (1 - k), "232,228,220"); } } } } };
// ==== s22 (30.07-32.04): the same field as the years pass: the sun crosses again and again, snow comes and goes; a milestone's carved year runs from 1618 to 1648 ====
/** drawn in the picture's own place, whatever the shot's zoom and pan (sc; dx, dy): undoes the drift for what follows */
const unDrift = (g: G, sc: number, dx: number, dy: number) => { g.translate(540, 1152); g.scale(1 / sc, 1 / sc); g.translate(-540 - dx, -1152 - dy); };
const Z22 = (t: number) => lerp(1.3, 1.34, clamp(t / DUR("s22"))), PAN22 = 190;      // (nearer and lower than shot 21 on the same field, so the cut reads as a new shot: more sky for the sun)
const s22: Shot = { id: "s22", drift: [1.3, 1.34, 0, 0, 0, PAN22], actors: [], capForce: 1740,
  back: (g, t) => { g.save(); unDrift(g, Z22(t), 0, PAN22); const hz = (P("s22", [FD0, 600, 0])[1] - 1152) * Z22(t) + 1152 + PAN22, u = ((t + 0.25) / 0.5) % 1, c: P2 = [-260 + 1600 * u, hz - 330 - (hz - 630) * Math.sin(Math.PI * u)]; const gr = g.createRadialGradient(c[0], c[1], 20, c[0], c[1], 190); gr.addColorStop(0, "rgba(255,244,190,0.95)"); gr.addColorStop(0.35, "rgba(255,236,160,0.55)"); gr.addColorStop(1, "rgba(255,236,160,0)"); g.fillStyle = gr; g.fillRect(c[0] - 200, c[1] - 200, 400, 400); g.beginPath(); g.arc(c[0], c[1], 58, 0, 7); g.fillStyle = "#fff6c8"; g.fill(); g.restore(); },
  over: (g, t) => { g.save(); unDrift(g, Z22(t), 0, PAN22); const hz = (P("s22", [FD0, 600, 0])[1] - 1152) * Z22(t) + 1152 + PAN22, snow = (0.5 - 0.5 * Math.cos((2 * Math.PI * (t - 0.1)) / 0.93)) ** 1.5; g.fillStyle = `rgba(240,244,248,${(0.9 * snow).toFixed(3)})`; g.fillRect(-20, hz - 4, 1120, 1960 - hz);
    const yr = 1618 + Math.round(30 * clamp((t - 0.2) / 1.45)); milestone(g, [330, 1690], 600, String(yr)); g.restore(); } };

// ==== s23 (32.04-34.74): a village in snow, empty: a broken cart, empty boots and a helmet by a door, smoke from a burnt roof. No bodies ====
const s23: Shot = { id: "s23", drift: [1.0, 1.06, 0, 0], actors: [], capForce: 1700, tint: "rgba(120,130,160,0.14)",
  under: (g, t) => { for (let i = 0; i < 7; i++) { const u = ((t * 0.22 + i * 0.143) % 1), c = P("s23", [VL0 + 2.2 + 0.6 * Math.sin(i * 2.2) + 1.6 * u, 13, 4.2 + 7 * u]); puff(g, c, 50 + 120 * u, 0.85 * (1 - u) * Math.min(1, u * 5), "58,56,64"); }
    const b: V3 = [VL0 + 0.05, 1.28, 0.12], s = pxm("s23", b), bp = P("s23", b), h: V3 = [VL0 + 0.62, 1.0, 0.0], hp = P("s23", h), hs = pxm("s23", h); for (const [c, rx] of [[bp, 0.34 * s], [hp, 0.26 * hs]] as [P2, number][]) { g.fillStyle = "rgba(60,70,100,0.28)"; g.beginPath(); g.ellipse(c[0] + 0.1 * rx, c[1] + 2, rx, rx * 0.22, 0, 0, 7); g.fill(); } boots(g, bp, 0.46 * s); helmet(g, hp, 0.34 * hs); },
  over: (g, t) => { g.fillStyle = "rgba(255,255,255,0.85)"; for (let i = 0; i < 46; i++) { const x = (i * 197.3 + 40 * Math.sin(t * 0.9 + i)) % 1080, y = (i * 331.7 + t * (70 + (i % 5) * 16)) % 1920, r = 3 + (i % 3) * 1.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } } };

// ==== s24 (34.74-37.60): night. The castle on its ridge again, under fire: flash after flash along its walls, each leaving a glow and smoke ====
const FL: [number, number, number][] = [[-120, 86, 0.12], [-30, 88, 0.42], [70, 85, 0.68], [130, 90, 1.0], [-80, 87, 1.28], [20, 100, 1.56], [100, 88, 1.86], [-140, 90, 2.14], [50, 86, 2.42]];      // (along the wall: x, z; when)
const s24: Shot = { id: "s24", drift: [1.0, 1.1, 0, 0], actors: [], capForce: 1500, bright: 1.5,
  over: (g, t) => { for (const [x, z, at] of FL) { const u = t - at; if (u <= 0) continue; const c = P("s24", [PV0 + x, 498, z]), a = u < 0.07 ? 1 : Math.max(0.22 * Math.exp(-(u - 0.07) * 0.9), Math.exp(-(u - 0.07) * 5)), R0 = 270; const gr = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], R0); gr.addColorStop(0, `rgba(255,240,180,${a})`); gr.addColorStop(0.25, `rgba(255,170,70,${0.8 * a})`); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(c[0] - R0, c[1] - R0, 2 * R0, 2 * R0); if (u < 1) puff(g, [c[0] + 40 * u, c[1] - 90 * u], 40 + 110 * u, 0.7 * (1 - u), "160,160,180"); } } };      // (each hit: a flash, then a glow that stays, and smoke going up)

/** a caption ends at the cut: a word begun before a cut does not run on into the next shot (it would jump to that shot's caption place) */
const FILM = SPECS.filter((q) => q.t0 < 90);
const CUTS = FILM.filter((q) => q.t0 > 0).map((q) => q.t0);
const WORDS_CUT = WORDS.map((w) => { const c = CUTS.find((q) => q > w.a + 0.001 && q < w.b); return c === undefined ? w : c - w.a >= 0.14 ? { ...w, b: c } : { ...w, a: c }; });
const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23, s24, s25];
export const PRAGUE_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
void [WZ1, FD0, YGH, SKIN];

export const PragueFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = FILM.find((q) => T >= q.t0 && T < q.t1) ?? FILM[FILM.length - 1];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS_CUT} T={T} />
    {muted ? null : <Audio src={staticFile("craft/prague-1618.wav")} />}
  </>; };
