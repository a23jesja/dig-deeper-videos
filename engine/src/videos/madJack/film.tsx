// Mad Jack Churchill (batch 2, Short 4): the film. Blender plates (public/madjack; blender/deck/madjack_set.py over the Pig War island and the
// Ghost Army world), the Emu toon cast over them, the sword, bow, pipes, landing craft and paper drawn here. Shot list
// granskning/mad-jack/bildlista-v1.md: an event every 1-2 s, every action from an approved film (the reviewer's decision 04-mad-jack-beslut.md);
// arm paths planned clear of the toon's elbow turning lines (hands start on what they hold, or work across the body); bendside.py checks.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, INK, LAST_HEAD, LAST_HANDS, bodyFront, setGlasses, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, END, talkOf, JACK, JACK_KILT, YOUNGC, RUNNER, OFFICER, commando, german } from "./cast";
import { claymore, drawFromScabbard, sheathed, scabbard, SCAB_M, SCAB_AX, longbow, arrow, bagpipes, cheeks, landingCraft, splash, madBox, barnDoor, paper, beam, glow, hole, emptyFrog, kilt } from "./props";
import { rings, bird } from "../ghostArmy/props";
import { flash, puff } from "../itterEmu/cast";
import { snow } from "../pigWar/props";

const L0 = 2.3;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o });
const still = (x: number, y: number) => () => [x, y] as [number, number];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const mixP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
type Fr = { ft: number[]; k: number };
const frameOf = (id: string, x: number, y: number, h: number, z: number): Fr => { const ft = proj(id, [x, y, z]), hd = proj(id, [x, y, z + h]); return { ft, k: (ft[1] - hd[1]) / 835 }; };
const fromDes = (F: Fr, q: P2): P2 => [(q[0] - 300) * F.k + F.ft[0], (q[1] - 985) * F.k + F.ft[1]];
const toDes = (F: Fr, q: P2): P2 => [(q[0] - F.ft[0]) / F.k + 300, (q[1] - F.ft[1]) / F.k + 985];
/** a figure standing at floor height z (the snow, the beach, the hilltop, the office floor) */
const person = (o: Outfit, h: number, seed: number, z: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at, f: (t) => { setGlasses(null); return f(t); }, lift: () => z, floor: () => z, ...x });
const JH = 1.92, YH = 1.6, RH = 1.74, OH = 1.72, CH = 1.78, GH = 1.74;      // (heights: Jack, the young commando, the runner, the officer, commandos, Germans)
const jack = (z: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}, kiltOn = false) => person(kiltOn ? JACK_KILT : JACK, JH, 77, z, at, f, x);
/** Norway's beach height at y (the snow field at 0.53, falling to the water at y -52) */
const zN = (y: number) => (y >= -40 ? 0.53 : 0.53 - ((-40 - y) / 15) * 0.65);
const ZH = 0.5, ZF = 0.5, ZO = 0.0;      // (the hilltop, the fields, the office floor)
/** distant flashes with their glow (picture px): [time, x, y, size] */
const farFlashes = (g: CanvasRenderingContext2D, t: number, list: [number, number, number, number?][], glowK = 1) => { for (const [at, x, y, s] of list) { const k = (t - at) / 0.5; if (k > 0 && k < 1) { const R = 380 * ((s ?? 50) / 50) * glowK; const gr = g.createRadialGradient(x, y, 8, x, y, R); gr.addColorStop(0, `rgba(255,220,150,${(0.55 * glowK * (1 - k)).toFixed(3)})`);      /* (glowK: a fainter, smaller glow for a flash across the fjord: it must not light the near pines) */ gr.addColorStop(1, "rgba(255,220,150,0)"); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); flash(new Pen(g), [x, y], s ?? 50, k); } } };
const pipesTune = (t: number, a: number) => 0.8 + 0.2 * Math.sin(t * 9 + a);      // (the bag's fullness while he plays)

// ==== s1 (0-1.55) / s26 (47.25-49.67): Norway's beach at dawn, low: his hand on the hilt; he draws the sword and swings it round to point
//      across his body; flashes on the far shore behind him (s26 the reverse: he slides it home, his hand on the hilt: frame 1's pose) ====
const J1: [number, number] = [3380, -38];
/** the draw from frame 0 (the hook: movement at once): out along the scabbard's line, then the blade swung down and round (never up past his
 *  face) to point across his body */
const drawPath = (t: number, t0: number, endAng = 288, point: P2 = [150, 420]): { h: P2; out: boolean; ang: number } => {
  const hilt: P2 = [SCAB_M[0] - SCAB_AX[0] * 30, SCAB_M[1] - SCAB_AX[1] * 30], pulled: P2 = [SCAB_M[0] - SCAB_AX[0] * 300, SCAB_M[1] - SCAB_AX[1] * 300];
  const u1 = ease((t - t0) / 0.42), u2 = ease((t - t0 - 0.45) / 0.35);
  if (u2 <= 0) return { h: mixP(hilt, pulled, u1), out: false, ang: 0 };
  const a0 = (Math.atan2(SCAB_M[0] - pulled[0], -(SCAB_M[1] - pulled[1])) * 180) / Math.PI; return { h: mixP(pulled, point, u2), out: true, ang: lerp(a0, endAng, u2) }; };
const drawHold = (p: Pen, h: P2, d: { out: boolean; ang: number }) => { if (!d.out) drawFromScabbard(p, h); else { scabbard(p); claymore(p, h, d.ang); } p.dot(h[0], h[1], 15, INK); };
const s1: Shot = { id: "s1", blur: 1.8, focus: 3, drift: [1.0, 1.08, 0, 30],
  under: (g, t) => { farFlashes(g, t, [[-0.04, 820, 1250, 18], [0.7, 215, 1252, 16], [1.15, 580, 1250, 18]], 0.4); },      // (on the far shore: just above the snow line (y 1272), in the gaps between the pine trunks)      // (frame 1: the far blast's flash with its sound)
  actors: [jack(zN(J1[1]), still(...J1), (t) => stand({ facing: 1, expr: t < 0.9 ? "stern" : "grin", look: 0.3, reachR: drawPath(t, 0).h, reachL: [372, 600] }), { hold: (p, h, t) => drawHold(p, h[1], drawPath(t, 0)) })],
  over: (g, t) => snow(g, t + 100, 0.55) };
const s26: Shot = { id: "s26", blur: 1.8, focus: 3, drift: [1.08, 1.0, 0, 0],      // (pulls back to frame 1's framing: the loop meets at scale 1, no pan)
  under: (g, t) => { farFlashes(g, t, [[0.4, 820, 1250, 18], [1.4, 580, 1250, 18]], 0.4); },      // (in the gaps between the pines)
  actors: [jack(zN(J1[1]), still(...J1), (t) => stand({ facing: 1, expr: t < 1.6 ? "grin" : "stern", look: 0.3, reachR: drawPath(2.42 - t, 0).h, reachL: [372, 600] }), { hold: (p, h, t) => drawHold(p, h[1], drawPath(2.42 - t, 0)) })],
  over: (g, t) => snow(g, t + 100 - 2.42, 0.55) };      // (the loop: its last frame's snow is the frame before frame 1's)

// ==== s2 (1.55-2.45): two commandos stare at him, brows up ====
const s2: Shot = { id: "s2", blur: 1.6, focus: 3, drift: [1.0, 1.05, 0, 0],
  actors: [person(commando(0), CH, 31, zN(-37.6), still(3386, -37.6), (t) => stand({ facing: 1, expr: t < 0.18 ? "neutral" : "shock", look: 0.8, headTilt: -5 * ease((t - 0.18) / 0.15) })),
    person(commando(1), CH, 47, zN(-38.2), still(3387.6, -38.2), (t) => stand({ facing: 1, expr: t < 0.3 ? "neutral" : "startled", look: 0.9, headTilt: -4 * ease((t - 0.3) / 0.15) }))],
  over: (g, t) => snow(g, t + 1.55, 0.5) };

// ==== s3 (2.45-4.70): close: Jack grins; beside him a box with MAD JACK on it; he lifts the sword and taps the lid twice with its flat ====
const J3: [number, number] = [3380, -38], BOX3: V3 = [3380.62, -38.1, zN(-38.1)];
/** the tip's lift off the lid (design units): resting until 0.65, up and down onto the lid at 0.95 and 1.25, resting from 1.55 */
const s3lift = (t: number) => (t < 0.65 || t > 1.55 ? 0 : 70 * Math.abs(Math.sin((Math.PI * (t - 0.65)) / 0.3)));
const s3tip = (t: number): P2 => { const F = frameOf("s3", J3[0], J3[1], JH, zN(J3[1])), d = toDes(F, P("s3", [BOX3[0], BOX3[1], BOX3[2] + 0.32])); return [d[0], d[1] - s3lift(t)]; };
const s3: Shot = { id: "s3", blur: 1.6, focus: 3, drift: [1.0, 1.06, 0, 20], capForce: 1730,      // (the caption below the box: its lettering is the shot's point, his head is above)
  under: (g, t) => { const c = P("s3", BOX3), s = pxm("s3", BOX3), j = 8 * (pulse(t, 0.95, 0.12) + pulse(t, 1.25, 0.12)); madBox(new Pen(g), [c[0], c[1] + j], s * 0.62); },      // (the jolt on each touch)
  actors: [jack(zN(J3[1]), still(...J3), (t) => { const tp = s3tip(t); return stand({ facing: 1, expr: t < 0.3 ? "neutral" : "grin", look: t < 0.8 ? 0.2 : t < 1.6 ? 0.9 : 0, headTilt: 4 * Math.sin(t * 3), reachR: [tp[0] - 150, tp[1] - 210], reachL: [372, 600] }); },
    { hold: (p, h, t) => { scabbard(p); const tp = s3tip(t), ang = (Math.atan2(tp[0] - h[1][0], -(tp[1] - h[1][1])) * 180) / Math.PI; claymore(p, h[1], ang, Math.min(1.1, Math.hypot(tp[0] - h[1][0], tp[1] - h[1][1]) / 280)); p.dot(h[1][0], h[1][1], 15, INK); } })],
  over: (g, t) => snow(g, t + 2.45, 0.5) };

// ==== s4 (4.70-6.55): the camp: he raises the sword before him, the blade tilted out past his face; he looks along it; a glint runs up it; he turns it ====
const J4: [number, number] = [6996, -50.5];
const birds = (g: CanvasRenderingContext2D, t: number) => { const p = new Pen(g); for (let i = 0; i < 3; i++) bird(p, [((t * 110 + i * 260) % 1300) - 100, 260 + i * 70 + 20 * Math.sin(t * 2 + i)], 16 - i * 3, t + i); };
const s4ang = (t: number) => lerp(150, 55, ease(t / 0.4)) + 12 * ease((t - 1.1) / 0.3);
const s4: Shot = { id: "s4", over: (g, t) => birds(g, t + 4.7), blur: 1.6, focus: 3, drift: [1.0, 1.14, -40, 30],
  actors: [jack(ZF, still(...J4), (t) => { const up = ease(t / 0.4); return stand({ facing: 1, expr: "neutral", look: lerp(0.2, 0.8, up), headTilt: lerp(0, -8, up), reachR: mixP([330, 560], [330, 470], up) }); },
    { hold: (p, h, t) => { scabbard(p); const a = s4ang(t); claymore(p, h[1], a); if (t > 0.5 && t < 1.05) { const u = (t - 0.5) / 0.55, r = (a * Math.PI) / 180, d = 40 + 210 * u, gx = h[1][0] + Math.sin(r) * d, gy = h[1][1] - Math.cos(r) * d; p.g.save(); p.g.fillStyle = "#ffffff"; p.g.globalAlpha = Math.sin(Math.PI * u); p.g.beginPath(); for (let i = 0; i < 8; i++) { const aa = (i * Math.PI) / 4, rr = i % 2 ? 6 : 22; p.g.lineTo(gx + rr * Math.cos(aa), gy + rr * Math.sin(aa)); } p.g.closePath(); p.g.fill(); p.g.restore(); } p.dot(h[1][0], h[1][1], 15, INK); } })] };

// ==== s5 (6.55-8.60): a plump officer with an empty sword frog; Jack taps it with the flat of his sword (it swings) and shakes his head ====
//      (the camera looks south-east: smaller x is the picture's right; Jack on the right, the officer's frog on his hip nearest Jack)
const OF5: [number, number] = [6996.6, -50.6], J5: [number, number] = [6995.0, -50.6], TAP5 = 0.55;
const frog5 = (): P2 => { const F = frameOf("s5", OF5[0], OF5[1], OH, ZF); return fromDes(F, [384, 712]); };
const s5: Shot = { id: "s5", over: (g, t) => birds(g, t + 6.55), blur: 1.6, focus: 3, drift: [1.0, 1.14, 40, 20],
  actors: [person(OFFICER, OH, 53, ZF, still(...OF5), (t) => { setGlasses("#2a2a2a"); return stand({ facing: 1, expr: t < TAP5 + 0.1 ? "neutral" : t < 1.3 ? "shock" : "nervous", look: t > TAP5 && t < 1.2 ? -0.3 : 0.8, headTilt: t > TAP5 && t < 1.2 ? 10 : 0 }); },
      { hold: (p, _h, t) => emptyFrog(p, 1.2 * pulse(t, TAP5 + 0.034, 0.5) - 0.5 * pulse(t, TAP5 + 0.434, 0.5)) }),
    jack(ZF, still(...J5), (t) => { const F = frameOf("s5", J5[0], J5[1], JH, ZF), fr = toDes(F, frog5()), tap = pulse(t, TAP5 - 0.1, 0.25); return stand({ facing: -1, expr: t < 0.9 ? "stern" : "doubt", look: -0.8, headTilt: t > 0.95 ? 7 * Math.sin((t - 0.95) * 14) * (1 - ease((t - 1.5) / 0.3)) : 0, reachR: [fr[0] + 200, fr[1] - 160 - 30 * (1 - tap)], reachL: [372, 600] }); },
      { hold: (p, h, t) => { scabbard(p); const F = frameOf("s5", J5[0], J5[1], JH, ZF), fr = toDes(F, frog5()), tap = pulse(t, TAP5 - 0.1, 0.25), tip: P2 = [fr[0], fr[1] - 40 * (1 - tap)], ang = (Math.atan2(tip[0] - h[1][0], -(tip[1] - h[1][1])) * 180) / Math.PI; claymore(p, h[1], ang, Math.hypot(tip[0] - h[1][0], tip[1] - h[1][1]) / 280); p.dot(h[1][0], h[1][1], 15, INK); } })] };

// ==== s6 (8.60-10.90): France 1940, a hedgerow: he holds a longbow upright in one hand and sights along it; a big field sign: FRANCE 1940 ====
const J6: [number, number] = [7000, 93];
/** a field sign big enough for a phone: two posts, a board, FRANCE over a large 1940 */
const bigSign = (g: CanvasRenderingContext2D, c: P2, w: number, post: number) => { const p = new Pen(g), h = w * 0.62; for (const sx of [-0.36, 0.36]) p.poly([[c[0] + sx * w - w * 0.03, c[1]], [c[0] + sx * w + w * 0.03, c[1]], [c[0] + sx * w + w * 0.03, c[1] + post], [c[0] + sx * w - w * 0.03, c[1] + post]], "#5a3a22", Math.max(3, w * 0.012));
  p.poly([[c[0] - w / 2, c[1] - h / 2], [c[0] + w / 2, c[1] - h / 2], [c[0] + w / 2, c[1] + h / 2], [c[0] - w / 2, c[1] + h / 2]], "#efe6d2", Math.max(4, w * 0.014)); g.save(); g.fillStyle = "#7a1a1a"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `900 ${Math.round(w * 0.16)}px Georgia, serif`; g.fillText("FRANCE", c[0], c[1] - h * 0.24); g.font = `900 ${Math.round(w * 0.3)}px Georgia, serif`; g.fillText("1940", c[0], c[1] + h * 0.16); g.restore(); };
const s6: Shot = { id: "s6", blur: 1.6, focus: 3, drift: [1.0, 1.15, -30, 30],
  under: (g, t) => { const c = P("s6", [7001.0, 93.5, ZF + 1.2]), s = pxm("s6", [7001.0, 93.5, ZF]); bigSign(g, [c[0], c[1] + 2 * Math.sin(t * 1.3)], s * 0.78, s * 1.2); },
  actors: [jack(ZF, still(...J6), (t) => stand({ facing: -1, expr: t < 1.2 ? "neutral" : "stern", look: t < 1.2 ? 0.4 : 0.9, headTilt: t > 1.2 ? -4 : 2 * Math.sin(t * 2), reachR: [430, 470 + 8 * Math.sin(t * 1.7)] }),
    { hold: (p, h, t) => { sheathed(p); longbow(p, h[1], lerp(30, 2, ease((t - 0.15) / 0.45)) - 6 * ease((t - 1.2) / 0.3)); p.dot(h[1][0], h[1][1], 15, INK); } })] };

// ==== s7 (10.90-12.60): closer: Jack, his longbow up at his side (not drawn); an arrow leaves from the bow, flies in an arc across the field
//      into the hedge on "shot"; leaves burst; a bird flies up out of it; no one is shown hit ====
const J7: [number, number] = [6998.6, 90.4], AR7b: V3 = [7006.9, 95.2, 1.65], AR7S = 0.5;      // (AR7S: the arrow's drawn size, about 130 px long as it leaves the bow)
const s7: Shot = { id: "s7", blur: 1.4, focus: 4, drift: [1.0, 1.1, 0, 20],
  actors: [jack(ZF, still(...J7), (t) => stand({ facing: 1, expr: t < 0.6 ? "stern" : "grin", look: t < 0.55 ? 0.5 : 1, headTilt: 2 * Math.sin(t * 2), reachR: [430, 470] }),
    { hold: (p, h, t) => { sheathed(p); longbow(p, h[1], 2 + 5 * pulse(t, 0.57, 0.18)); p.dot(h[1][0], h[1][1], 15, INK); } })],      // (the bow jumps a little as the arrow leaves it)
  over: (g, t) => { const p = new Pen(g), F = frameOf("s7", J7[0], J7[1], JH, ZF), sA = pxm("s7", [J7[0], J7[1], ZF]), str = fromDes(F, [466, 430]); let hit = P("s7", AR7b); const s = pxm("s7", AR7b), u = clamp((t - 0.55) / 0.5) ** 1.25;
    const Lend = 0.75 * s * AR7S, tailEnd: P2 = [hit[0] - Lend * 0.94, hit[1] + Lend * 0.34];      // (stuck: its head in the hedge, its tail back along the flight)
    const tl = (v: number): P2 => [lerp(str[0], tailEnd[0], v), lerp(str[1], tailEnd[1], v) - 140 * Math.sin(Math.PI * v)];      // (the TAIL's path: from the bowstring, in an arc)
    const hit0 = hit; { const e = tl(1), e0 = tl(0.98), dd = Math.atan2(e[1] - e0[1], e[0] - e0[0]), L1 = 0.75 * s * AR7S; hit = [e[0] + Math.cos(dd) * L1, e[1] + Math.sin(dd) * L1]; } void hit0;      /* (the burst and the bird at the arrow's own point, where it stopped) */
    if (t >= 0.55) { const uu = Math.min(u, 1), c = tl(uu), c2 = tl(Math.min(1, uu + 0.02)), c0 = tl(Math.max(0, uu - 0.02)), dir = Math.atan2(c2[1] - c0[1], c2[0] - c0[0]), grow = Math.min(1, (t - 0.55) / 0.1 + 0.15), L = 0.75 * lerp(sA, s, uu) * AR7S * grow; const tip: P2 = [c[0] + Math.cos(dir) * L, c[1] + Math.sin(dir) * L]; if (uu >= 1) { const r = L * 0.18; g.save(); g.beginPath(); g.rect(0, 0, 1080, 1920); g.moveTo(tip[0] + r, tip[1]); g.arc(tip[0], tip[1], r, 0, 2 * Math.PI, true); g.closePath(); g.clip("evenodd"); }      /* (only the head hidden in the hedge: the shaft and fletching stay) */ arrow(p, tip, dir, lerp(sA, s, uu) * AR7S * grow); if (uu >= 1) g.restore(); }      /* (it grows out from the string over three frames as it leaves the bow) */      // (its head ahead of the tail along the flight; stuck, its head is hidden in the hedge)
    if (t > 1.05) { const k = clamp((t - 1.05) / 0.6); g.save(); g.globalAlpha = 1 - k; for (let i = 0; i < 12; i++) { const r1 = ((i * 37) % 11) / 11, r2 = ((i * 53) % 7) / 7, an = -Math.PI * (0.05 + 0.9 * r1), rr = 0.6 + 0.8 * r2; g.save(); g.translate(hit[0] + Math.cos(an) * s * rr * k, hit[1] + Math.sin(an) * s * 0.8 * rr * k + 9.8 * s * 0.06 * k * k); g.rotate(i * 1.3 + k * 4); const lz = Math.min(1, 0.25 + k * 3); p.ell(0, 0, s * 0.1 * lz, s * 0.05 * lz, i % 2 ? "#4a7a3a" : "#6a9a4a", 2); g.restore(); }      /* (the leaves start small and grow as they burst out) */      /* (scattered, each its own way and turning) */ g.restore(); }
    if (t > 1.1) { const k = t - 1.1; bird(p, [hit[0] - s * 0.1 - k * 300, hit[1] - s * 0.1 - k * 340 + 40 * k * k], s * 0.3 * Math.min(1, k / 0.15), t); } } };      // (the bird starts small inside the burst and grows as it flies out)

// ==== s8 (12.60-14.40): an extreme close: his eyes narrow, glance left, back ====
const J8: [number, number] = [7000, 92.6];
const s8: Shot = { id: "s8", blur: 1.2, focus: 2, drift: [1.0, 1.14, 0, 40],
  actors: [jack(ZF, still(...J8), (t) => stand({ facing: 0, expr: t < 0.45 ? "neutral" : "stern", look: t < 0.8 ? 0 : t < 1.25 ? -0.8 : 0.1, headTilt: 2 * Math.sin(t * 2), reachR: [430, 470] }), { hold: (p, h) => { longbow(p, h[1], 4); p.dot(h[1][0], h[1][1], 15, INK); } })] };

// ==== s9 (14.40-16.30): Norway, snow: the landing craft grinds onto the beach; the ramp drops with a splash at its lip ====
const LC: V3 = [3392, -53, 0];
const lcAt = (t: number): V3 => [LC[0], lerp(-95, LC[1], ease(t / 0.85)), 0];
const s9: Shot = { id: "s9", blur: 1.2, focus: 8, drift: [1.0, 1.05, 0, 0], actors: [],
  under: (g, t) => { const q = lcAt(t), c = P("s9", q), s = pxm("s9", q), stop = pulse(t, 0.82, 0.18) * s * 0.06, bob = t < 0.85 ? Math.sin(t * 6) * s * 0.04 : -stop, k = ease((t - 1.0) / 0.38); landingCraft(new Pen(g), c, s, k, bob); if (t < 0.9) splash(new Pen(g), [c[0], c[1]], s * 0.6, (t * 2.2) % 1, 1.8); splash(new Pen(g), [c[0], c[1] + bob + s * 0.44], s * 0.9, (t - 1.38) / 0.6, 1.6); },      // (where the ramp's lip lands)
  over: (g, t) => snow(g, t + 14.4, 0.6) };

// ==== s10 (16.30-18.45): Jack, in a kilt, at the foot of the ramp, holds his bagpipes at his chest; the blowpipe in his mouth; his cheeks puff; then rings from the drones ====
const J10: [number, number] = [3392, -49.2];
const pipesPose = (t: number, sway = 0) => stand({ facing: 1, expr: "whistle", look: 0.3, headTilt: -4 + 3 * Math.sin(t * 2.4) + sway, reachR: [262, 600], reachL: [348, 592] });
/** his mouth as the toon draws it with facing 1 (design units): right of the head's middle, a little above the head's lower third */
const mouthOf = (hd: { x: number; y: number; a: number; b: number }): P2 => [hd.x + 24, hd.y + hd.b * 0.45 - 9];
const pipesHold = (puffAt: number, x0?: (t: number) => number) => (p: Pen, h: P2[], t: number) => { const hd = LAST_HEAD, k = ease((t - puffAt) / 0.25), tops = bagpipes(p, h[1], h[0], mouthOf(hd), k * pipesTune(t, 0)); cheeks(p, { ...hd, x: hd.x + 24 }, JACK.skin!, k);
  if (t > puffAt + 0.1) for (const [i, d] of tops.entries()) rings(p.g, d, -1.1 + i * 0.25, t, puffAt + 0.1 + i * 0.07, x0 ? x0(t) : 99, 0.45, 70 - i * 10, 1.0); };
const s10: Shot = { id: "s10", blur: 1.4, focus: 3, drift: [1.0, 1.07, 0, 20],
  under: (g, t) => { const c = P("s10", LC), s = pxm("s10", LC); landingCraft(new Pen(g), c, s, 1, Math.sin(t * 2) * s * 0.01); },
  actors: [jack(zN(J10[1]), still(...J10), (t) => pipesPose(t), { hold: (p, h, t) => { kilt(p, 0.6 * Math.sin(t * 3)); sheathed(p); pipesHold(0.3)(p, h, t); } }, true)],
  over: (g, t) => snow(g, t + 16.3, 0.55) };

// ==== s11 (18.45-20.35): close: the young commando, brows up: "Is he... playing music?" The pipes' rings drift in from the right ====
const Y11: [number, number] = [3393.4, -48.6];
const s11: Shot = { id: "s11", blur: 1.4, focus: 3, drift: [1.0, 1.06, 0, 0],
  under: (g, t) => { const c = P("s11", LC), s = pxm("s11", LC); landingCraft(new Pen(g), c, s, 1, Math.sin(t * 2) * s * 0.01); },
  actors: [person(YOUNGC, YH, 61, zN(Y11[1]), still(...Y11), (t) => stand({ facing: 1, expr: t < 0.35 ? "startled" : "doubt", look: t < 0.5 ? 1 : t < 1.2 ? 0.2 : 1, headTilt: lerp(0, -6, ease((t - 0.1) / 0.2)) + 3 * Math.sin(t * 4) }), { talk: (t) => talkOf(["w6"], t + 18.45) })],
  over: (g, t) => { rings(g, [1050, 700], -2.9, t, 0, 99, 0.45, 160, 1.4); rings(g, [1050, 640], -3.1, t, 0.2, 99, 0.45, 140, 1.4); snow(g, t + 18.45, 0.5); } };

// ==== s12 (20.35-21.95): he takes the blowpipe from his mouth, swings the pipes down to hang at his side from their strap, and draws his sword ====
//      (the bag moves as one rigid piece about his left hand, turning so the drones point up and out, away from his body)
const J12: [number, number] = [3392, -47.6];
const TUCK: P2 = [320, 680], S12TILT = 0;      // (the left hand under the bag, the pipes lowered 48 from playing: the blowpipe below his mouth, the drones still over the far shoulder)
/** the pipes tucked in the left hand at hl: the whole set moved rigidly with the hand from where it was while he played */
const tucked = (p: Pen, hl: P2, m: P2, k = 1) => { const dx = hl[0] - 348, dy = hl[1] - 592, out: P2 = [305 + dx - 130, 590 + dy + 40], end = mixP([m[0] + dx, m[1] + dy], out, k); bagpipes(p, [262 + dx, 600 + dy], [348 + dx, 592 + dy], end, 0.3, false); };      // (v9b: not playing, the blowpipe hangs down and out from the bag, clear of his face; k: how far it has swung out of his mouth)
const s12L = (t: number): P2 => mixP([348, 592], TUCK, ease((t - 0.08) / 0.3));
const AX12: P2 = [0.751, 0.661];      // (shot 12's scabbard hangs flatter: drawn along it, the hilt passes below his chin, never across his jaw)
const s12Draw = (t: number): { h: P2; out: boolean; ang: number } => { const hilt: P2 = [SCAB_M[0] - AX12[0] * 30, SCAB_M[1] - AX12[1] * 30], pulled: P2 = [SCAB_M[0] - AX12[0] * 300, SCAB_M[1] - AX12[1] * 300];
  const u1 = ease((t - 0.62) / 0.42), u2 = ease((t - 1.07) / 0.35); if (u2 <= 0) return { h: mixP(hilt, pulled, u1), out: false, ang: 0 };
  const a0 = (Math.atan2(AX12[0], -AX12[1]) * 180) / Math.PI; return { h: mixP(pulled, [165, 470], u2), out: true, ang: lerp(a0, 200, u2) }; };      // (then the blade swung down to hang ready at his side)
const s12R = (t: number): P2 => { const hilt: P2 = [SCAB_M[0] - AX12[0] * 30, SCAB_M[1] - AX12[1] * 30]; if (t < 0.4) return mixP([262, 600], [392, 700], ease((t - 0.08) / 0.3)); if (t < 0.62) return mixP([392, 700], hilt, ease((t - 0.4) / 0.22)); return s12Draw(t).h; };
const s12: Shot = { id: "s12", blur: 1.4, focus: 3, drift: [1.0, 1.08, 0, 30],
  under: (g) => { const c0 = P("s12", LC), s0 = pxm("s12", LC); landingCraft(new Pen(g), c0, s0, 1, 0); },
  actors: [jack(zN(J12[1]), still(...J12), (t) => stand({ facing: 1, expr: t < 0.32 ? "whistle" : t < 0.5 ? "neutral" : "stern", look: t < 0.5 ? 0.3 : -0.2, headTilt: S12TILT * Math.sin(Math.PI * clamp((t - 0.8) / 0.5)), reachL: s12L(t), reachR: s12R(t) }),
    { hold: (p, h, t) => { kilt(p, 0.5 * Math.sin(t * 3)); const m = mouthOf(LAST_HEAD); if (t < 0.1) bagpipes(p, h[1], h[0], m, 0.6); else { tucked(p, h[0], m, ease((t - 0.1) / 0.2)); p.dot(h[0][0], h[0][1], 15, INK); }      // (the hand that holds the bag stays on it, in front, as while he played)
      if (t < 0.62) { sheathed(p, AX12); p.dot(h[1][0], h[1][1], 15, INK); }      /* (his right hand drawn throughout: it never vanishes or jumps in front) */ else { const d = s12Draw(t); if (!d.out) drawFromScabbard(p, h[1], AX12); else { scabbard(p, AX12); claymore(p, h[1], d.ang); } p.dot(h[1][0], h[1][1], 15, INK); } } }, true)],      // (the hand drawn over only once it is clear of the bag)
  over: (g, t) => snow(g, t + 20.35, 0.5) };

// ==== s13 (21.95-23.25): wide from the water: flashes and smoke along the shore batteries; no attacker figures ====
const s13: Shot = { id: "s13", blur: 0.8, focus: 20, drift: [1.0, 1.06, 0, 0], actors: [],
  over: (g, t) => { const p = new Pen(g), F: [number, V3][] = [[0.05, [3360, 38, 4]], [0.35, [3420, 42, 5]], [0.62, [3395, 36, 3.5]], [0.9, [3428, 40, 4.5]]];
    for (const [at, q] of F) { const c = P("s13", q), s = pxm("s13", q); puff(p, [c[0], c[1] - s * 0.3], s * 2.2, (t - at - 0.1) / 1.2, "#8a8a8a"); }
    farFlashes(g, t, F.map(([at, q]) => { const c = P("s13", q); return [at, c[0], c[1], 75] as [number, number, number, number]; })); snow(g, t + 21.95, 0.45); } };

const swordLow = (p: Pen, h: P2[]) => { scabbard(p); claymore(p, h[1], 145); p.dot(h[1][0], h[1][1], 15, INK); };      // (held low and out at an angle: never upright beside his legs, where it read as a third leg)
// ==== s14 (23.25-26.10): Italy, a farmyard, from above: three German soldiers in plain grey, hands up at shoulder height, trembling; Jack points
//      his sword along the row; the barn door behind them has 42 chalked on it ====
const GER14: [number, number][] = [[6961.3, 48.6], [6962.2, 48.75], [6963.1, 48.6]], J14: [number, number] = [6964.2, 47.9];
const s14: Shot = { id: "s14", blur: 1.4, focus: 6, drift: [1.0, 1.15, 40, 30],
  under: (g) => { const q = [[6960.6, 50.0, 3.4], [6963.0, 50.0, 3.4], [6963.0, 50.0, 0.5], [6960.6, 50.0, 0.5]].map((v) => P("s14", v as V3)); barnDoor(new Pen(g), q, "42", 1); },
  actors: [...GER14.map(([x, y], i) => person(german(i), GH, 101 + i * 7, ZF, still(x, y), (t) => { const tr = 7 * Math.sin(t * 9 + i * 1.7); return stand({ facing: 1, expr: i % 2 ? "nervous" : "shock", look: lerp(1, -0.4, ease((t - 0.8 - i * 0.25) / 0.3)), headTilt: 4 * Math.sin(t * 3 + i), reachL: [144, 440 - tr], reachR: [456, 440 + tr] }); })),
    jack(ZF, still(...J14), (t) => stand({ facing: -1, expr: "stern", look: -1, headTilt: 3 * Math.sin(t * 2), reachR: [400, 640] }), { hold: (p, h) => swordLow(p, h) })] };      // (v9b: the sword held low at his side, its point down and away: no threat to a defenceless man)

// ==== s15 (26.10-28.55): Jack and his runner; the runner raises a hand before him toward the prisoners and shouts; Jack glances, grins and nods ====
const J15: [number, number] = [6978.0, 50.5], R15: [number, number] = [6979.6, 50.5];
const s15: Shot = { id: "s15", blur: 1.4, focus: 3, drift: [1.0, 1.14, -40, 20],
  actors: [jack(ZF, still(...J15), (t) => stand({ facing: 1, expr: t < 1.4 ? "stern" : "grin", look: t < 1.2 ? -0.8 : 0.9, headTilt: t > 1.3 ? 6 * Math.sin((t - 1.3) * 10) * (1 - ease((t - 1.8) / 0.3)) : 0, reachR: [400, 640] }), { hold: (p, h) => swordLow(p, h) }),
    person(RUNNER, RH, 83, ZF, still(...R15), (t) => { const up = ease((t - 0.35) / 0.3) * (1 - ease((t - 1.6) / 0.3)); return stand({ facing: -1, expr: t < 0.35 ? "neutral" : "shout", look: -1, reachL: mixP([208, 700], [304, 470], up) }); })] };

// ==== s16 (28.55-30.65): close: the runner: "Hands up! ...Please?" ====
const R16: [number, number] = [6979.6, 50.5];
const s16: Shot = { id: "s16", blur: 1.2, focus: 2, drift: [1.0, 1.15, 0, 40],
  actors: [person(RUNNER, RH, 83, ZF, still(...R16), (t) => { const T = t + 28.55; return stand({ facing: -1, expr: T < 29.3 ? "shout" : "nervous", look: -1, headTilt: T > 29.3 ? 6 * ease((T - 29.3) / 0.25) : -3, reachL: [304, 470 + 10 * Math.sin(t * 6)], reachR: T > 29.3 ? mixP([392, 700], [430, 560], ease((T - 29.3) / 0.3)) : [392, 700] }); }, { talk: (t) => talkOf(["d9"], t + 28.55) })] };

// ==== s17 (30.65-33.60): night on Brač's hilltop: three mortar flashes among the rocks, smoke rolling up; no one in sight ====
const s17: Shot = { id: "s17", blur: 1.0, focus: 10, drift: [1.0, 1.15, -40, 20], actors: [],
  over: (g, t) => { const p = new Pen(g), F: [number, V3][] = [[0.3, [11006, 10, 0.9]], [1.6, [11003, 14, 0.7]], [2.4, [11008, 16, 0.8]]];
    for (const [at, q] of F) { const c = P("s17", q), s = pxm("s17", q); puff(p, [c[0], c[1] - s * 0.4], s * 1.8, (t - at - 0.08) / 1.6, "#6a6a6a"); puff(p, [c[0] + s * 0.6, c[1] - s * 0.8], s * 1.4, (t - at - 0.3) / 1.4, "#5a5a5a"); }
    farFlashes(g, t, F.map(([at, q]) => { const c = P("s17", q); return [at, c[0], c[1], 70] as [number, number, number, number]; })); } };

// ==== s18 (33.60-35.50): Jack alone, sword low, smoke drifting past behind him; he looks left, then right ====
const J18: [number, number] = [11001, 2];
const s18: Shot = { id: "s18", blur: 1.4, focus: 3, drift: [1.0, 1.15, 30, 30], moon: true,
  under: (g, t) => { const p = new Pen(g); puff(p, [180 + t * 60, 900], 260, 0.3 + t * 0.15, "#4a4a50"); puff(p, [900 - t * 40, 860], 220, 0.35 + t * 0.12, "#45454a"); },
  actors: [jack(ZH, still(...J18), (t) => stand({ facing: t < 0.9 ? -1 : 1, expr: "stern", look: t < 0.9 ? -1 : 1, headTilt: 2 * Math.sin(t * 2), reachR: [400, 640], reachL: TUCK }), { hold: (p, h) => { tucked(p, h[0], mouthOf(LAST_HEAD)); swordLow(p, h); } })] };

// ==== s19 (35.50-37.50): Jack alone on the hilltop above the dark sea, smoke drifting; he slides his sword home ====
const J19: [number, number] = [11000, 2];
/** s19: the sword held low and out, raised onto the scabbard's line (its point to the mouth), then slid home along it */
const sheathPath = (t: number): { h: P2; ang: number; home: boolean } => { const low: P2 = [400, 640], pulled: P2 = [SCAB_M[0] - SCAB_AX[0] * 300, SCAB_M[1] - SCAB_AX[1] * 300], hilt: P2 = [SCAB_M[0] - SCAB_AX[0] * 30, SCAB_M[1] - SCAB_AX[1] * 30];
  const a0 = (Math.atan2(SCAB_M[0] - pulled[0], -(SCAB_M[1] - pulled[1])) * 180) / Math.PI, u1 = ease((t - 0.35) / 0.4), u2 = ease((t - 0.8) / 0.55); if (u2 <= 0) return { h: mixP(low, pulled, u1), ang: lerp(145, a0, u1), home: false }; return { h: mixP(pulled, hilt, u2), ang: a0, home: true }; };
const s19: Shot = { id: "s19", blur: 1.0, focus: 8, drift: [1.0, 1.15, -40, 0], moon: true,
  under: (g, t) => { const p = new Pen(g); puff(p, [300 + t * 50, 1000], 200, 0.4 + t * 0.1, "#3e3e44"); },
  actors: [jack(ZH, still(...J19), (t) => stand({ facing: 1, expr: "stern", look: 0.4, reachR: sheathPath(t).h, reachL: TUCK }),
    { hold: (p, h, t) => { tucked(p, h[0], mouthOf(LAST_HEAD)); const d = sheathPath(t); if (d.home) drawFromScabbard(p, h[1]); else { scabbard(p); claymore(p, h[1], d.ang); } p.dot(h[1][0], h[1][1], 15, INK); } })] };

// ==== s20 (37.50-39.30): he plays his pipes on the hilltop, the blowpipe in his mouth, cheeks puffed, rings from the drones, smoke behind ====
const J20: [number, number] = [11001, 2];
const s20: Shot = { id: "s20", blur: 1.4, focus: 3, drift: [1.0, 1.15, 0, 40], moon: true,
  under: (g, t) => { const p = new Pen(g); puff(p, [200 + t * 50, 880], 240, 0.3 + t * 0.12, "#45454a"); },
  actors: [jack(ZH, still(...J20), (t) => pipesPose(t), { hold: (p, h, t) => { sheathed(p); pipesHold(0.15)(p, h, t); } })] };

// ==== s21 (39.30-40.40): a bright flash close by; the frame shakes; white, then black (knocked out, not saying by what) ====
const s21: Shot = { id: "s21", blur: 1.4, focus: 3, drift: [1.06, 1.08, 0, 20], moon: true, shake: (t) => (t > 0.25 && t < 0.6 ? [18 * Math.sin(t * 90), 12 * Math.cos(t * 70)] : [0, 0]),
  actors: [jack(ZH, still(...J20), (t) => pipesPose(t + 1.8), { hold: (p, h, t) => { sheathed(p); pipesHold(-1, () => 0.25)(p, h, t + 1.8); } })],
  over: (g, t) => { flash(new Pen(g), [820, 760], 260, (t - 0.18) / 0.25);      // (the flash itself, close by, then everything white)
    if (t > 0.45) { g.fillStyle = `rgba(0,0,0,${clamp((t - 0.45) / 0.05)})`; g.fillRect(0, 0, 1080, 1920); }      // (black under the white: when the white fades it shows black, never the picture again)
    if (t > 0.2) { const k = clamp((t - 0.2) / 0.12); g.fillStyle = `rgba(255,252,240,${k * (1 - clamp((t - 0.55) / 0.15))})`; g.fillRect(0, 0, 1080, 1920); } } };

// ==== s22 (40.40-41.70): the bagpipes lie on the rocks, flat on the ground; the bag sags; a last ring fades from a drone ====
const PIPE22: V3 = [11000.7, 1.2, ZH];
const s22: Shot = { id: "s22", blur: 1.4, focus: 3, drift: [1.0, 1.15, 30, 20], actors: [],
  over: (g, t) => { const c = P("s22", PIPE22), s = pxm("s22", PIPE22), p = new Pen(g), sag = ease(t / 1.1);
    const lay = (dx: number, dy: number) => { g.save(); g.translate(c[0] + dx, c[1] + dy); g.scale(s / 640, (s / 640) * 0.5); g.rotate(0.7); };      // (turned so the drones lie along the ground, pointing right)
    lay(8, 10); g.globalAlpha = 0.75; g.filter = "brightness(0)"; bagpipes(p, [-60, 0], [60, 0], [-170, 30], 0.4, false, sag); g.restore();      // (its own shadow on the rock, just under it: it lies on the rock)
    lay(0, 0); const tops = bagpipes(p, [-60, 0], [60, 0], [-170, 30], 0.4, false, sag); const M = g.getTransform(), tp = M.transformPoint(new DOMPoint(tops[2][0], tops[2][1])); g.restore();
    rings(g, [tp.x, tp.y], -1.2, t, 0.3, 0.6, 0.45, 80, 1.0); if (t < 0.25) { g.fillStyle = `rgba(0,0,0,${1 - t / 0.25})`; g.fillRect(0, 0, 1080, 1920); } } };      // (a last ring or two from a drone's tip while the bag sags)

// ==== s23 (41.70-43.00): the prison camp at night: his head and shoulders rise out of a tunnel hole by the wire, his hands on the ground beside it;
//      a searchlight swings onto him; his face falls ====
const HOLE: V3 = [13004, -9.5, ZF];
const s23rise = (t: number) => lerp(-1.6, -1.05, ease(t / 0.45));
/** a hand on the ground beside the hole (dx: world x from its middle; the camera looks south, so +x is the picture's left), just behind its rim */
const s23hand = (t: number, dx: number): P2 => { const F = frameOf("s23", HOLE[0], HOLE[1], JH, ZF + s23rise(t)); return toDes(F, P("s23", [HOLE[0] + dx, HOLE[1] + 0.05, ZF])); };      /* (on the rim itself, inside the opening: the arms come up out of the hole, never through the earth) */
const s23: Shot = { id: "s23", blur: 1.2, focus: 4, drift: [1.0, 1.05, 0, 0], moon: true,
  under: (g) => { const c = P("s23", HOLE), s = pxm("s23", HOLE); hole(new Pen(g), c, s * 0.5, s * 0.16); },
  actors: [jack(ZF, still(HOLE[0], HOLE[1]), (t) => stand({ facing: 0, expr: t < 0.95 ? "neutral" : "shock", look: t < 0.55 ? 0 : t < 0.8 ? -0.9 : 0.9, reachL: s23hand(t, 0.46), reachR: s23hand(t, -0.46) }),
    { lift: (t) => ZF + s23rise(t), clip: () => { const c = P("s23", HOLE), s = pxm("s23", HOLE), rx = s * 0.5, ry = s * 0.16, lip: P2[] = []; for (let i = 0; i <= 16; i++) { const a = (Math.PI * i) / 16; lip.push([c[0] + rx * Math.cos(a), c[1] + ry * Math.sin(a)]); }
        return [[0, 0], [1080, 0], [1080, c[1]], ...lip, [0, c[1]]]; } })],      // (the hole's front lip hides his body: an ellipse, not a straight line)
  over: (g, t) => { const a: P2 = [1240, -260],      /* (the tower's lamp off the top-right corner: the tower itself is behind the camera) */ hit = P("s23", [HOLE[0], HOLE[1], ZF + 0.6]), u = ease((t - 0.6) / 0.35), b: P2 = [lerp(hit[0] - 520, hit[0], u), lerp(hit[1] + 60, hit[1], u)]; beam(g, a, b, 120, 1); } };

// ==== s24 (43.00-44.20): another camp, another night: the hut's lights flicker and die; he leans into the dark doorway from the side, looks
//      out, and slips away the other way ====
const DOOR24: V3[] = [[12985.45, 5.94, 2.5], [12986.55, 5.94, 2.5], [12986.55, 5.94, 0.5], [12985.45, 5.94, 0.5]];
const lit24 = (t: number) => (t < 0.18 ? 1 : t < 0.36 ? (Math.sin(t * 90) > 0 ? 0.8 : 0.15) : 0);
const x24 = (t: number) => (t < 0.3 ? 12986.95 : t < 0.9 ? lerp(12986.95, 12986.0, ease((t - 0.3) / 0.3)) : lerp(12986.0, 12985.05, ease((t - 0.9) / 0.28)));
const s24: Shot = { id: "s24", blur: 1.2, focus: 4, drift: [1.0, 1.04, 0, 0], moon: true,
  under: (g, t) => { for (const wx of [-3, 3]) glow(g, [[12986 + wx - 0.6, 5.93, 2.3], [12986 + wx + 0.6, 5.93, 2.3], [12986 + wx + 0.6, 5.93, 1.5], [12986 + wx - 0.6, 5.93, 1.5]].map((v) => P("s24", v as V3)), lit24(t)); glow(g, DOOR24.map((v) => P("s24", v)), lit24(t) * 0.9); const d = DOOR24.map((v) => P("s24", v)); g.save(); g.strokeStyle = "rgba(150,165,200,0.55)"; g.lineWidth = 6; g.beginPath(); g.moveTo(d[3][0], d[3][1]); g.lineTo(d[0][0], d[0][1]); g.lineTo(d[1][0], d[1][1]); g.lineTo(d[2][0], d[2][1]); g.stroke(); g.restore(); },      // (the door frame in the moonlight: the doorway reads with the lights out)
  actors: [jack(ZF, (t) => [x24(t), 6.1], (t) => stand({ facing: 0, expr: "neutral", look: t < 0.6 ? -0.9 : 0.9 }), { clip: () => DOOR24.map((v) => P("s24", v)) })] };      // (seen only inside the doorway: he moves in and out of it, never pops)

// ==== s25 (44.20-47.25): 1945, a room: he opens a newspaper held by its top corners, WAR OVER; reads; lowers it slowly; his face falls; he lets it drop ====
const J25: [number, number] = [8200, 0.6];
const s25open = (t: number) => ease(t / 0.45), s25low = (t: number) => ease((t - 1.3) / 0.9), s25rel = (t: number) => ease((t - 2.45) / 0.3), s25fall = (t: number) => clamp((t - 2.45) / 0.6);
const s25hands = (t: number): [P2, P2] => { const o = s25open(t), y = lerp(560, 680, s25low(t)); return [[lerp(286, 196, o), y], [lerp(314, 404, o), y]]; };
let SCR25: Pen | null = null;
/** where the rig really puts his hands for a pose (a scratch drawing): the paper falls from there */
const handsOf = (o: Outfit, f: FrontOpts): P2[] => { if (!SCR25) { const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(600, 1000) : document.createElement("canvas"); SCR25 = new Pen(cv.getContext("2d") as CanvasRenderingContext2D); } bodyFront(SCR25, o, f); return LAST_HANDS.map((q) => [q[0], q[1]] as P2); };
const s25pose = (t: number) => { const [a, b] = s25hands(Math.min(t, 2.45)), r = s25rel(t); return stand({ facing: 0, expr: t < 1.5 ? "neutral" : t < 2.2 ? "doubt" : "nervous", look: 0, headTilt: lerp(-2, 8, s25low(t)), reachL: mixP(a, [182, 760], r), reachR: mixP(b, [418, 760], r) }); };
const s25: Shot = { id: "s25", blur: 1.4, focus: 2.5, drift: [1.0, 1.14, 0, 40], capForce: 260,
  actors: [jack(ZO, still(...J25), (t) => s25pose(t),
    { hold: (p, h, t) => { sheathed(p); if (t < 2.45) paper(p, h[0], h[1], "WAR OVER"); else { const [a, b] = handsOf(JACK, { seed: 77, ...s25pose(2.449) }), k = s25fall(t); if (k < 1) { const g = p.g, cx = (a[0] + b[0]) / 2, cy = a[1] + 100; g.save(); g.translate(cx, cy + 520 * k * k); g.rotate(k * 0.5); g.translate(-cx, -cy); paper(p, a, b, "WAR OVER", false); g.restore(); } p.dot(h[0][0], h[0][1], 15, INK); p.dot(h[1][0], h[1][1], 15, INK); } } })] };      /* (his hands stay in front as they let go and go to his sides) */      // (it falls from where it was, the hands gone back to his sides)

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23, s24, s25, s26];
export const MADJACK_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));

export const MadJackFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = SPECS.find((q) => T >= q.t0 && T < q.t1) ?? SPECS[SPECS.length - 1];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS} T={T} />
    {muted ? null : <Audio src={staticFile("craft/mad-jack.wav")} />}
  </>; };
