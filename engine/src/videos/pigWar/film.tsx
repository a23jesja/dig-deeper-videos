// The Pig War (batch 2, Short 1): "A pig nearly started a war." in the Emu look: code-drawn toon figures and props over our own Blender plates
// (public/pig, blender/deck/pigwar_set.py). Shot list granskning/pig-war/bildlista-v1.md: an event every 1-2 s; every action has an approved
// precedent (Roberts v11 R, Blackbeard v13 B); arms bend at a real elbow and keep their length (armKeep); held props are drawn from the real
// hands; every effect after its cause. Nobody walks or runs; the pig never walks and is never shown hit.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, INK, mix, LAST_HEAD, bodyFront, LAST_HANDS, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, talkOf, CUTLAR, MANAGER, YOUNGSOL, ADMIRAL, KAISER, MARINE, usSoldier } from "./cast";
import { pig, GROUND as PIG_GROUND, type PigOpts } from "./pig";
import { frigate, steamer, flagPole, bill, cuffs, spade, dirt, slateBoard, slateNib, armIn, token, islandMap, dispatch, document1872, pickelhaube, longboat, snow, leaves, daysPass, potato, signBoard, WOOD, WOOD_D, SKINH } from "./props";
import { cannon, quill, stamp } from "../blackbeardEmu/cast";
import { flash, puff } from "../itterEmu/cast";

const L0 = 2.3, ZG = 0.5;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o });
const still = (x: number, y: number) => () => [x, y] as [number, number];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const mixP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
type Fr = { ft: number[]; k: number };
const frameOf = (id: string, x: number, y: number, h: number, z = ZG): Fr => { const ft = proj(id, [x, y, z]), hd = proj(id, [x, y, z + h]); return { ft, k: (ft[1] - hd[1]) / 835 }; };
const toDes = (F: Fr, q: P2): P2 => [(q[0] - F.ft[0]) / F.k + 300, (q[1] - F.ft[1]) / F.k + 985];
/** an actor standing on the meadow (its feet and its shadow at z = 0.5) */
const onGround = (o: Outfit, h: number, seed: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at, f, lift: () => ZG, floor: () => ZG, ...x });
const dotR = () => (5.5 * 2 * LAST_HEAD.a) / 100;
const fist = (p: Pen, h: P2) => p.dot(h[0], h[1], dotR());

// ---- the pig, drawn at a world point (the ground under its neck, design x 800), 590 design units to the metre (a 1.5 m boar) ----
const PIG_DU_M = 590;
const pigAt = (g: CanvasRenderingContext2D, id: string, q: V3, o: PigOpts, dx = 0, mul = 1, flip = 1) => { const c = P(id, q), k = (pxm(id, q) / PIG_DU_M) * mul; g.save(); g.translate(c[0] + dx, c[1]); g.scale(k * flip, k); g.translate(-800, -PIG_GROUND); pig(new Pen(g), o); g.restore(); };

// ---- the cast's heights and face seeds ----
const CUT_H = 1.85, MAN_H = 1.72, YS_H = 1.55, ADM_H = 1.7, KAI_H = 1.8;
const CUT = (at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}) => onGround(CUTLAR, CUT_H, 61, at, f, x);
const MAN = (at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}) => onGround(MANAGER, MAN_H, 67, at, f, x);
const hatJump = (t: number, at: number): [number, number, number] | undefined => { const u = pulse(t, at, 0.28); return u > 0.01 ? [0, -55 * u, 6 * u] : undefined; };

// ==== s1 (0-2.25) / s28 (49.4-51.0): frame 1 and the loop: the pig close, chewing; soldiers by a cannon on the shore; the frigate in the bay ====
const S1PIG: V3 = [3085.45, -21.3, ZG];
const s1Frig = (g: CanvasRenderingContext2D, id: string, ports: number, guns: number, t: number) => { const q: V3 = [3146, -430, 0], c = P(id, q); frigate(g, c, pxm(id, q), -1, { ports: Array.from({ length: 9 }, (_, k) => clamp((ports - k * 0.04) / 0.12)), guns, t }); };
const shoreSoldiers = (id: string, jolt: number): Actor[] => [[3088.1, -37.4], [3087.4, -37.9]].map(([x, y], i) => onGround(usSoldier(i), 1.75, 171 + i, still(x, y), (t) => stand({ facing: i === 1 ? 0 : 1, expr: t > jolt ? "startled" : "neutral", tilt: t > jolt && t < jolt + 0.3 ? 5 * pulse(t, jolt, 0.3) : 0 })));
const pigShot = (id: string, chew: (t: number) => number, blink: (t: number) => number, ports: (t: number) => number, guns: (t: number) => number, jolt: number, drift: [number, number]): Shot => ({ id, blur: 2.2, focus: 1.4, drift: [drift[0], drift[1], 0, 0],
  under: (g, t) => { s1Frig(g, id, ports(t), guns(t), t); const c = P(id, [3088.9, -38.6, ZG]); cannon(g, c, pxm(id, [3088.9, -38.6, ZG]) / 330, 0, -1); },
  actors: shoreSoldiers(id, jolt),
  over: (g, t) => { pigAt(g, id, S1PIG, { chew: chew(t), potato: true, blink: blink(t) }, -250); } });
const s1 = pigShot("s1", (t) => (t * 1.6) % 1, (t) => (t > 1.95 && t < 2.08 ? 1 : 0), (t) => clamp((t - 0.7) / 0.4), (t) => ease((t - 1.2) / 0.35), 1.7, [1.0, 1.04]);
const S28D = 1.6;
const s28 = pigShot("s28", (t) => (((t - S28D) * 1.6) % 1 + 1) % 1, (t) => (t > 0.8 && t < 0.93 ? 1 : 0), () => 0, () => 0, 99, [1.04, 1.0]);      // (the last frame is frame 1: chew phase 0, the drift back at 1.0, the frigate's ports shut)

// ==== s2 (2.25-4.90): the table map from above: a hand slides on the Union Jack, another the US token; they bump; the US one tips ====
const MAPC: P2 = [540, 980], MAPW = 820;
const tokPic = (q: P2): P2 => [MAPC[0] + q[0] * MAPW, MAPC[1] + q[1] * MAPW * 1.25];
const s2: Shot = { id: "s2", blur: 1.5, focus: 1, drift: [1.0, 1.04, 0, 0], actors: [], extraZones: () => [[100, 420, 980, 1540]],
  over: (g, t) => { islandMap(g, MAPC[0], MAPC[1], MAPW, "1859");
    const uk = mixP([0.62, 0.05], [-0.05, -0.04], ease((t - 0.15) / 0.55)), bump = ease((t - 1.85) / 0.12), us = mixP(mixP([-0.62, 0.1], [0.1, -0.03], ease((t - 1.15) / 0.55)), [0.045, -0.035], bump);
    const tip = ease((t - 2.2) / 0.18);
    token(g, tokPic(uk), 2.0, "uk"); token(g, tokPic(us), 2.0, "us", tip);
    const ukHand = t < 0.7 ? tokPic(uk) : mixP(tokPic([-0.05, -0.04]), tokPic([0.75, 0.3]), ease((t - 0.75) / 0.35)), usHand = t < 1.15 ? tokPic([-0.75, 0.35]) : t < 2.0 ? tokPic(us) : mixP(tokPic([0.045, -0.035]), tokPic([-0.75, 0.35]), ease((t - 2.05) / 0.35));
    if (t > 0.0 && t < 1.15) armIn(g, [ukHand[0] + 20, ukHand[1] + 40], 1400, 35, "#b8262c", "#f1efe6", 0.8);      // (a British red sleeve from the lower right)
    if (t > 1.0) armIn(g, [usHand[0] - 20, usHand[1] + 40], 1400, -35, "#3a4e86", "#d9b05a", 0.8); } };      // (a US blue sleeve from the lower left)

// ==== s3 (4.90-7.70) / s9 (15.6-17.7) / s10 (17.7-19.7): the two-shot at the fence, the gate between them ====
const MAN_XY: [number, number] = [2990.3, 33.62], CUT_XY: [number, number] = [2990.3, 34.58];
const s3: Shot = { id: "s3", blur: 1.6, focus: 4.2, drift: [1.0, 1.12, 0, 40],
  actors: [MAN(still(...MAN_XY), (t) => stand({ facing: 1, expr: t < 0.95 ? "stern" : "shout", reachR: mixP([395, 640], [600, 440 + 25 * Math.sin(t * 7)], ease(t / 0.25) * (1 - ease((t - 1.5) / 0.3))), hatOff: hatJump(t, 0.95), look: 0.4, headTilt: 5 * Math.sin(t * 5) })),
    CUT(still(...CUT_XY), (t) => { const pt = ease((t - 1.55) / 0.2), jab = 30 * (pulse(t, 2.15, 0.18) + pulse(t, 2.45, 0.18)); return stand({ facing: -1, expr: t < 1.5 ? "doubt" : "stern", look: -0.4, reachL: pt > 0.01 ? mixP([215, 640], [40 - jab, 430], pt) : undefined }); })] };
const s9: Shot = { id: "s9", blur: 1.6, focus: 4.2, drift: [1.0, 1.12, -30, 40],
  actors: [MAN(still(...MAN_XY), (t) => { const up = ease((t - 0.2) / 0.25), tap = pulse(t, 0.9, 0.2) + pulse(t, 1.4, 0.2); return stand({ facing: 1, expr: "stern", look: 0.5, headTilt: 4 * Math.sin(t * 6), reachR: mixP([395, 640], [470 + 35 * Math.sin(t * 7) * ease((t - 0.5) / 0.2), 430], up), reachL: up > 0.5 ? mixP([250, 560], [430, 470], tap) : undefined }); },
    { hold: (p, h, t) => { if (t > 0.15) { bill(p, h[1], 1.15); fist(p, h[1]); } } }),
    CUT(still(...CUT_XY), (t) => stand({ facing: -1, expr: t < 1.7 ? "doubt" : "shock", tilt: -7 * ease((t - 1.7) / 0.2), look: -0.4 }))] };
const s10: Shot = { id: "s10", blur: 1.6, focus: 4.2, drift: [1.14, 1.0, 30, 0],
  actors: [MAN(still(...MAN_XY), (t) => stand({ facing: 1, expr: t < 1.7 ? "stern" : "shout", look: 0.5, hatOff: hatJump(t, 1.7) })),
    CUT(still(...CUT_XY), (t) => { const shake = t > 0.1 && t < 0.9, pt = ease((t - 1.2) / 0.2); return stand({ facing: shake ? (Math.sin((t - 0.1) * 16) > 0 ? -1 : 0) : -1, expr: t < 1.2 ? "stern" : "shout", reachL: pt > 0.01 ? mixP([215, 640], [60, 420], pt) : undefined, talk: 0 } as FrontOpts); })] };

// ==== s4 (7.70-9.30): dawn, the potato patch: the farmer in his doorway leans out, sees the pig, flings his arm at it ====
const s4: Shot = { id: "s4", blur: 1.4, focus: 15, drift: [1.0, 1.05, 0, 0],
  under: (g, t) => { g.save(); g.fillStyle = "rgba(255,190,120,0.10)"; g.fillRect(0, 0, 1080, 1920); g.restore(); pigAt(g, "s4", [3000.0, 56.5, ZG], { chew: (t * 1.6) % 1, potato: true }, 0, 1, -1);      /* (facing him, by the cabin wall to his right, clear of his figure) */ },      // (dawn: a warm wash; the pig small in the patch, rooting)
  actors: [onGround(CUTLAR, CUT_H, 61, still(2998.9, 57.45), (t) => stand({ expr: t < 0.85 ? "neutral" : "shout", tilt: 6 * ease((t - 0.1) / 0.3), look: 0.6, reachR: t > 0.85 ? mixP([395, 640], [580, 500], ease((t - 0.85) / 0.15)) : undefined, facing: 1 } as FrontOpts), { lift: () => 0.62, floor: () => 0.62 })] };

// ==== s5 (9.30-10.75): close: the pig looks up, cheeks stuffed, a potato leaf on his snout; a blink ====
const S5PIG: V3 = [3001.7, 46.83, ZG];
const s5: Shot = { id: "s5", blur: 2.0, focus: 2, drift: [1.0, 1.05, 0, 0], actors: [],
  over: (g, t) => pigAt(g, "s5", S5PIG, { chew: (t * 1.4) % 1, jawAmp: 0.15, lift: ease((t - 0.1) / 0.35), cheeks: 1, leaf: true, blink: t > 0.9 && t < 1.03 ? 1 : 0 }, -170) };

// ==== s6 (10.75-12.10): the cabin side-on: a flash and a puff at the window; a potato pops up out of the plants and flies on along the shot's line ====
const WIN: V3 = [3001.3, 57.78, 1.95], S6FIRE = 0.25;
const s6Pot = (t: number): V3 => { const u = clamp((t - S6FIRE - 0.05) / 0.55); return [lerp(3001.3, 3001.7, u), lerp(51.4, 47.2, u), 1.0 + 1.6 * u - 1.3 * u * u]; };      // (knocked out of his mouth by the ball: onward from the window, up over the woodpile, toward us)
const s6: Shot = { id: "s6", blur: 1.4, focus: 6, drift: [1.0, 1.03, 0, 0], actors: [],
  over: (g, t) => { const p = new Pen(g), w = P("s6", WIN), s = pxm("s6", WIN); flash(p, [w[0] - s * 0.3, w[1]], s * 0.9, (t - S6FIRE) / 0.12, 180); puff(p, [w[0] - s * 0.5, w[1] - s * 0.1], s * 0.8, (t - S6FIRE - 0.04) / 1.0, "#e6e6e6");
    if (t > S6FIRE + 0.05 && t < S6FIRE + 0.62) { const q = s6Pot(t), a = P("s6", [3000.2, 49.55, 1.33]), b = P("s6", [3001.7, 49.55, 1.33]), sl = (b[1] - a[1]) / (b[0] - a[0]);
      g.save(); if (q[1] > 49.55) { g.beginPath(); g.moveTo(-50, a[1] + sl * (-50 - a[0])); g.lineTo(1130, a[1] + sl * (1130 - a[0])); g.lineTo(1130, -10); g.lineTo(-50, -10); g.closePath(); g.clip(); }      // (behind the woodpile it shows only above the pile's top)
      potato(p, P("s6", q), pxm("s6", q) * 0.07, t * 14); g.restore(); } } };

// ==== s7 (12.10-13.20): close: the farmer at the window, smoke drifting by: brows up, mouth an O ("...Oops."), eyes dart ====
const winClip = (id: string) => (): P2[] => [[3000.7, 57.84, 1.5], [3001.9, 57.84, 1.5], [3001.9, 57.84, 2.4], [3000.7, 57.84, 2.4]].map((q) => P(id, q as V3));
const s7: Shot = { id: "s7", blur: 1.6, focus: 3.2, drift: [1.0, 1.05, 0, 0],
  actors: [{ o: CUTLAR, h: CUT_H, seed: 61, sharp: true, at: still(3001.3, 58.9), lift: () => 0.42, floor: () => 0.42, clip: winClip("s7"),
    f: (t) => stand({ facing: 0, expr: t < 0.05 ? "neutral" : "shock", look: t < 0.8 ? -0.1 : 0.7 }), talk: (t) => talkOf(["d5"], t + 12.1) }],
};

// ==== s8 (13.20-15.60): the company's sign; the British flag runs up the farm's pole, a farmhand hauling hand over hand ====
const POLE: V3 = [2966.5, 49.0, ZG], POLE_H = 9.0;
const s8Up = (t: number) => ease((t - 0.7) / 1.1);
const s8: Shot = { id: "s8", blur: 1.4, focus: 4, drift: [1.0, 1.16, 40, 60],
  under: (g, t) => { const f0 = P("s8", POLE), f1 = P("s8", [POLE[0], POLE[1], ZG + POLE_H]), s = pxm("s8", POLE); flagPole(g, f0, f1, s8Up(t), "uk", s * 1.4, t, f0[1] - s * (1.0 + 0.4 * Math.sin(t * 9))); },
  actors: [onGround({ jacket: "#6a5a44", pants: "#4a3a2a", boots: "#2a2220", hat: "slouch", cap: "#6a5a3a", build: "adult" }, 1.75, 181, still(2966.9, 48.55), (t) => { const haul = t > 0.7 && t < 1.8, ph = t * 9; const hx = toDes(frameOf("s8", 2966.9, 48.55, 1.75), P("s8", [POLE[0] + 0.12, POLE[1], ZG + 1.2]))[0];
    return stand({ facing: -1, expr: haul ? "pained" : "neutral", reachL: haul ? [hx, 470 + 80 * Math.sin(ph)] : undefined, reachR: haul ? [hx + 14, 470 - 80 * Math.sin(ph)] : undefined }); })],
  over: (g) => { const c = P("s8", [2978.0, 32.25, ZG + 1.55]), s = pxm("s8", [2978.0, 32.25, ZG + 1.55]); signBoard(g, c, s * 1.3, ["HUDSON'S BAY", "COMPANY"], s * 1.6); } };

// ==== s11 (19.70-21.75): close: the manager reddens, holds up handcuffs; steam puffs from his ears ====
const s11Red = (t: number) => ease((t - 0.1) / 0.6);
const s11: Shot = { id: "s11", blur: 1.8, focus: 2.6, drift: [1.0, 1.05, 0, 0],
  actors: [{ o: MANAGER, h: MAN_H, seed: 67, sharp: true, at: still(2990.4, 33.4), lift: () => ZG, floor: () => ZG,
    f: (t) => stand({ facing: 0, expr: t < 0.4 ? "stern" : "shout", reachR: mixP([395, 640], [470, 440], ease((t - 0.45) / 0.25)) }),
    hold: (p, h, t) => { if (t > 0.45) { cuffs(p, h[1], 1.0, t); fist(p, h[1]); } },
    fx: (p, t) => { const r = s11Red(t); if (r > 0) { const hd = LAST_HEAD, g = p.g; g.save(); g.beginPath(); g.ellipse(hd.x, hd.y, hd.a * 0.98, hd.b * 0.98, 0, 0, 7); g.clip(); g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(255,96,80,${(0.55 * r).toFixed(3)})`; g.fillRect(hd.x - hd.a, hd.y - hd.b, 2 * hd.a, 2 * hd.b); g.restore(); }      // (his face reddens: a multiply tint inside the head's outline, the features still drawn through it)
      for (const [at0, sd] of [[1.05, -1], [1.55, 1], [1.75, -1]] as [number, number][]) { const u = (t - at0) / 0.6; if (u > 0 && u < 1) { const hd = LAST_HEAD; puff(p, [hd.x + sd * hd.a * 1.15 + sd * 30 * u, hd.y - 60 * u], 40, u, "#f4f6f8"); } } } }],      // (steam from his ears, out to the sides: never over the face)
};

// ==== s12 (21.75-23.30): wide: a US steamer noses in by the wharf; the soldiers on its deck jolt to attention ====
const s12X = (t: number) => lerp(2995, 2962, ease(t / 1.3)), S12Y = -125, S12K = 0.8;      // (from the left, heading right toward the wharf beyond the frame's right edge; a 24 m steamer)
const s12: Shot = { id: "s12", blur: 1.3, focus: 60, drift: [1.0, 1.04, 0, 0],
  under: (g, t) => { const q: V3 = [s12X(t), S12Y, 0]; steamer(g, P("s12", q), pxm("s12", q) * S12K, 1, t); },
  actors: [0, 1, 2, 3, 4, 5].map((i) => ({ o: usSoldier(i + 3), h: 1.75, seed: 191 + i, sharp: true, at: (t: number) => [s12X(t) - 7 + i * 2.1, S12Y - 0.4] as [number, number], lift: () => 2.6 * S12K, floor: () => 2.6 * S12K,
    f: (t: number) => stand({ facing: 0, expr: t > 0.85 ? "startled" : "neutral", tilt: 4 * pulse(t, 0.85, 0.3) }) }))};

// ==== s13 (23.30-24.75) / s17 (29.90-31.35): the camp slate: a hand chalks CO. D: 64 MEN; later wipes 64 and chalks 461 ====
const SLATE: V3 = [3097.2, -23.6, ZG + 1.55];
const slateAt = () => ({ c: P("s13", SLATE), w: pxm("s13", SLATE) * 0.75 });
const s13: Shot = { id: "s13", blur: 2.2, focus: 2.4, drift: [1.0, 1.05, 0, 0], actors: [],
  over: (g, t) => { const { c, w } = slateAt(), L = ["CO. D", "64 MEN"], n = Math.floor(11 * clamp((t - 0.1) / 1.0)); slateBoard(g, c, w, L, n);
    const li = n < 5 ? 0 : 1, nib = slateNib(g, c, w, L, li, li ? n - 5 : n), h: P2 = t < 1.15 ? nib : mixP(nib, [1200, 1900], ease((t - 1.15) / 0.3)); armIn(g, [h[0] + 30, h[1] + 30], 1600, 30, "#3a4e86", "#d9b05a", 0.55); } };
const s17: Shot = { id: "s17", blur: 2.2, focus: 2.4, drift: [1.05, 1.08, 0, 0], actors: [],
  over: (g, t) => { const { c, w } = slateAt(), wipe = clamp((t - 0.1) / 0.3), L = wipe < 1 ? ["CO. D", "64 MEN"] : ["CO. D", "461 MEN"], n = wipe < 1 ? 11 : 5 + Math.floor(7 * clamp((t - 0.5) / 0.6));
    slateBoard(g, c, w, L, n, wipe < 1 ? wipe : 0);
    const h: P2 = t < 0.45 ? [lerp(c[0] - w * 0.3, c[0] + w * 0.3, 0.5 + 0.5 * Math.sin(t * 40)), c[1] + w * 0.4] : t < 1.15 ? slateNib(g, c, w, L, 1, n - 5) : mixP(slateNib(g, c, w, L, 1, 7), [1200, 1900], ease((t - 1.15) / 0.3));
    armIn(g, [h[0] + 30, h[1] + 30], 1600, 30, "#3a4e86", "#d9b05a", 0.55); } } as Shot;

// ==== s14 (24.75-26.60) / s19 (33.40-34.60): the bay: the frigate glides in; ports bang open one after another; guns run out; then two more ships ====
const FR1 = (t: number): V3 => [lerp(3030, 3070, ease(t / 0.9)), -130, 0];
const portsAt = (t: number, t0: number) => Array.from({ length: 9 }, (_, k) => clamp((t - t0 - Math.floor(k / 3) * 0.3) / 0.1));
const s14: Shot = { id: "s14", blur: 1.0, focus: 200, drift: [1.0, 1.04, 0, 0], actors: [],
  under: (g, t) => { const q = FR1(t); frigate(g, P("s14", q), pxm("s14", q), -1, { ports: portsAt(t, 0.55), guns: ease((t - 1.45) / 0.3), wake: 1 - ease((t - 0.7) / 0.5), t }); } };
const s19: Shot = { id: "s19", blur: 1.0, focus: 200, drift: [1.04, 1.07, 0, 0], actors: [],
  under: (g, t) => { const all = Array(9).fill(1);
    const q3: V3 = [lerp(2950, 3012, ease((t - 0.6) / 0.5)), -400, 0], q2: V3 = [lerp(3190, 3128, ease((t - 0.1) / 0.5)), -400, 0], q1: V3 = [3070, -400, 0];      // (three in a line far out across the bay: the first in the middle, one sliding in from each side)
    if (t > 0.6) frigate(g, P("s19", q3), pxm("s19", q3), -1, { ports: all, guns: 1, wake: 1 - ease((t - 0.9) / 0.3), t });
    if (t > 0.1) frigate(g, P("s19", q2), pxm("s19", q2), 1, { ports: all, guns: 1, wake: 1 - ease((t - 0.4) / 0.3), t });
    frigate(g, P("s19", q1), pxm("s19", q1), -1, { ports: all, guns: 1, t }); } };

// ==== s15 (26.60-28.60): the earth wall from the beach: a spadeful of dirt flies off a blade over the top every 0.5 s; the hands stay behind ====
const CREST_Y = -30.6, CREST_Z = 1.93;
const throws = [[0.15, 3119.1], [0.45, 3120.9], [0.8, 3119.8], [1.1, 3120.5], [1.4, 3119.4], [1.7, 3120.8]] as [number, number][];
const s15: Shot = { id: "s15", blur: 1.2, focus: 9, drift: [1.0, 1.1, 0, 30], actors: [],
  over: (g, t) => { const p = new Pen(g), a = P("s15", [3100, CREST_Y, CREST_Z]), b = P("s15", [3140, CREST_Y, CREST_Z]);
    for (const [t0, x] of throws) { const u = t - t0; if (u < 0 || u > 1.0) continue;
      const rise = ease(u / 0.15) * (1 - ease((u - 0.3) / 0.2)), tipA = -35 * ease((u - 0.12) / 0.08)      /* (tipped only so far that the shaft still runs down behind the crest, to the hands we never see) */, z = CREST_Z - 0.4 + 0.95 * rise, q: V3 = [x, -29.9, z], s = pxm("s15", q);
      g.save(); g.beginPath(); g.moveTo(a[0] - 2000, a[1] - (b[1] - a[1]) / (b[0] - a[0]) * 2000); g.lineTo(b[0] + 2000, b[1] + (b[1] - a[1]) / (b[0] - a[0]) * 2000); g.lineTo(b[0] + 2000, -10); g.lineTo(a[0] - 2000, -10); g.closePath(); g.clip();      // (the blade shows only above the wall's crest)
      spade(p, P("s15", q), 180 + tipA, s, u < 0.2 ? 1 : 0); g.restore();
      const du = (u - 0.2) / 0.55; if (du > 0 && du < 1) { const dq: V3 = [x, -29.9 - 2.4 * du, z + 0.15 + 1.6 * du - 3.1 * du * du]; dirt(p, P("s15", dq), pxm("s15", dq) * 0.2, du, x); } } } };      // (the earth leaves the blade as it tips, along the blade's swing: up, out toward us, down onto the wall's face)

// ==== s16 (28.60-29.90): behind the wall: a soldier shoves a cannon to the embrasure; it rolls on from his hand; a row of soldiers behind ====
const s16Run = (t: number) => ease((t - 0.1) / 0.9), S16C0: V3 = [3128.0, -25.8, ZG], S16C1: V3 = [3128.0, -28.0, ZG];
const s16C = (t: number): V3 => [S16C0[0], lerp(S16C0[1], S16C1[1], s16Run(t)), ZG];
const s16: Shot = { id: "s16", blur: 1.4, focus: 6, drift: [1.0, 1.14, -60, 40],
  under: (g, t) => { const q = s16C(t); cannon(g, P("s16", q), pxm("s16", q) / 330, 0, -1); },
  actors: [onGround(usSoldier(7), 1.75, 201, still(3128.0, -25.0), (t) => { const F = frameOf("s16", 3128.0, -25.0, 1.75), q = s16C(Math.min(t, 0.25)), s = pxm("s16", q) / 330, br = toDes(F, [P("s16", q)[0] + 150 * s, P("s16", q)[1] - 100 * s]);
      return stand({ facing: -1, expr: t < 0.3 ? "pained" : "grin", reachL: t < 0.25 ? br : mixP(br, [215, 640], ease((t - 0.25) / 0.25)) }); }),
  ] };      /* (no row of soldiers behind him: in this frame they would stand over the nearer cannon's path, a depth-order fault) */

// ==== s18 (31.35-33.40): close: the young soldier at the wall: head turns, brows up, points out over the bay, steps back once ====
const s18Back = (t: number) => ease((t - 1.55) / 0.4) * 0.35;
const s18: Shot = { id: "s18", blur: 2.0, focus: 3, drift: [1.0, 1.12, 0, 40],
  actors: [onGround(YOUNGSOL, YS_H, 221, (t) => [3129.6, -27.2 + s18Back(t)], (t) => stand({ facing: t < 0.05 ? 1 : -1, expr: t < 0.25 ? "neutral" : "shock", look: t < 0.85 ? -0.8 : 0, headTilt: 5 * Math.sin(t * 6), reachR: mixP([395, 640], [600, 440 + 20 * Math.sin(t * 9) * ease((t - 1.05) / 0.1)], ease((t - 0.85) / 0.25)),
      mode: t > 1.55 && t < 1.95 ? "march" : "stand", phase: (t - 1.55) * 2, lift: 50 } as FrontOpts), { talk: (t) => talkOf(["w12"], t + 31.35) })] };

// ==== s20 (34.60-36.90): the admiral's great cabin: he holds up the dispatch, shakes his head; his whiskers twitch ====
const ADM_XY: [number, number] = [4000.0, 0.5];
const s20: Shot = { id: "s20", blur: 1.6, focus: 2.2, drift: [1.0, 1.06, 0, 20],
  actors: [{ o: ADMIRAL, h: ADM_H, seed: 231, sharp: true, at: still(...ADM_XY),
    f: (t) => { const up = ease((t - 0.1) / 0.3), shake = t > 0.9 && t < 1.7; return stand({ facing: shake ? (Math.sin((t - 0.9) * 16) > 0 ? 1 : -1) : 0, expr: t < 0.9 ? "doubt" : "stern", twitch: pulse(t, 2.0, 0.2), reachL: [lerp(250, 200, up), lerp(640, 560, up)], reachR: [lerp(350, 400, up), lerp(640, 560, up)] }); },
    hold: (p, h, t) => { const c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 20], w = Math.abs(h[1][0] - h[0][0]) + 60; dispatch(p.g, c, w, 0); fist(p, h[0]); fist(p, h[1]); void t; } }] };
// ==== s21 (36.90-38.30): the dispatch itself, held in his hands: the pig sketch; his thumb taps the pig ====
const s21: Shot = { id: "s21", blur: 10, focus: 2, drift: [1.0, 1.03, 0, 0], actors: [], tint: "rgba(20,14,8,0.25)", extraZones: () => [[60, 560, 1020, 1420]],
  over: (g, t) => { dispatch(g, [540, 980], 900, 0); const p = new Pen(g); for (const sx of [-1, 1]) { const tap = sx > 0 ? 30 * (pulse(t, 0.7, 0.15) + pulse(t, 0.95, 0.15)) : 0, x = 540 + sx * 470 - (sx > 0 ? tap * 3 : 0), y = 980 + 40 * Math.sin(t * 2) - tap;
      p.poly([[x - 40 * sx, y + 30], [x + 120 * sx, y + 80], [x + 140 * sx, y + 400], [x + 10 * sx, y + 400]], "#1e2a4e", 8); p.dot(x, y, 52, INK); p.dot(x, y, 45, SKINH); } } };

// ==== s22a (38.30-39.90) / s22b (39.90-41.50): the two camps; the days pass; snow, then green leaves ====
const s22a: Shot = { id: "s22a", blur: 1.3, focus: 30, drift: [1.0, 1.03, 0, 0], actors: [],
  under: (g, t) => { const f0 = P("s22a", [3112, -10, ZG]), f1 = P("s22a", [3112, -10, ZG + 8]); flagPole(g, f0, f1, 1, "us", pxm("s22a", [3112, -10, ZG]) * 1.6, t); },
  over: (g, t) => { daysPass(g, t / 0.8 + 0.5); snow(g, t, clamp((t - 0.7) / 0.2) * (1 - clamp((t - 1.45) / 0.15))); } };
const s22b: Shot = { id: "s22b", blur: 1.3, focus: 60, drift: [1.0, 1.03, 0, 0], actors: [],
  under: (g, t) => { const f0 = P("s22b", [2884, 490, ZG]), f1 = P("s22b", [2884, 490, ZG + 8]); flagPole(g, f0, f1, 1, "uk", pxm("s22b", [2884, 490, ZG]) * 1.6, t); },
  over: (g, t) => { daysPass(g, t / 0.8 + 0.5); leaves(g, t, clamp((t - 0.6) / 0.2)); } };

// ==== s23 (41.50-42.90): the Kaiser at his desk, his spiked helmet beside him; he looks down at the document and nods once ====
const deskFront = (g: CanvasRenderingContext2D, id: string, x0: number, x1: number, y: number, d: number, zt: number) => { const p = new Pen(g), q = (x: number, yy: number, z: number) => P(id, [x, yy, z]);
  p.poly([q(x0, y - d, zt), q(x1, y - d, zt), q(x1, y + d, zt), q(x0, y + d, zt)], "#7a4e2e", 6); p.poly([q(x0, y - d, zt), q(x1, y - d, zt), q(x1, y - d, 0), q(x0, y - d, 0)], "#5a3820", 7); p.poly([q(x0 + 0.15, y - d, zt - 0.12), q(x1 - 0.15, y - d, zt - 0.12), q(x1 - 0.15, y - d, zt - 0.2), q(x0 + 0.15, y - d, zt - 0.2)], "#6a4428", 4); };
const s23: Shot = { id: "s23", blur: 1.6, focus: 2.4, drift: [1.0, 1.05, 0, 0],
  actors: [{ o: KAISER, h: KAI_H, seed: 241, sharp: true, at: still(4201.0, 0.9), f: (t) => stand({ facing: 0, expr: t < 0.75 ? "neutral" : "stern", headTilt: 8 * ease((t - 0.1) / 0.25) + 7 * pulse(t, 0.8, 0.3), look: 0, reachL: [230, 640], reachR: [370, 640] }) }],
  over: (g) => { deskFront(g, "s23", 4199.9, 4202.1, 0.25, 0.4, 0.95); const c = P("s23", [4200.45, 0.3, 0.95]); pickelhaube(new Pen(g), c, pxm("s23", [4200.45, 0.3, 0.95]) * 0.3); } };

// ==== s24 (42.90-44.60): hands: the seal presses into the wax on a document dated 1872, then lifts ====
const s24: Shot = { id: "s24", blur: 1.5, focus: 1, drift: [1.0, 1.04, 0, 0], actors: [], extraZones: () => [[100, 420, 980, 1540]],
  over: (g, t) => { const press = t > 0.3 && t < 0.9; document1872(g, 540, 960, 640, ease((t - 0.9) / 0.15)); const seal: P2 = [540 + 640 * 0.18, 960 + 640 * 1.3 * 0.32], p = new Pen(g);
    const down = t < 0.3 ? ease(t / 0.3) : press ? 1 : 1 - ease((t - 0.9) / 0.35), st: P2 = [lerp(seal[0] + 220, seal[0], down), lerp(seal[1] + 460, seal[1] - (press ? 0 : 40 * (1 - down)), down)];
    stamp(p, st, 2.6); armIn(g, [st[0], st[1] - 120], 1600, 18, "#1f3466", "#d9b05a", 0.9); } };

// ==== s25 (44.60-46.60): the map: a quill draws the line through the strait; a hand slides the British token off; the US token stays ====
const s25: Shot = { id: "s25", blur: 1.5, focus: 1, drift: [1.04, 1.08, 0, 0], actors: [], extraZones: () => [[100, 420, 980, 1540]],
  over: (g, t) => { const lu = ease((t - 0.1) / 0.8); islandMap(g, MAPC[0], MAPC[1], MAPW, "1872", lu); const p = new Pen(g);
    const off = ease((t - 1.2) / 0.5), uk = mixP([-0.05, -0.04], [-0.38, -0.02], off); token(g, tokPic(uk), 2.0, "uk"); token(g, tokPic([0.06, -0.03]), 2.0, "us");
    const nib: P2 = tokPic([lerp(-0.17, -0.2, lu), lerp(-0.47 / 1.25 * 1.25 * 0.8, 0.47 * 0.8, lu)]);
    if (t < 1.05) { quill(p, nib, 25, 3.2); armIn(g, [nib[0] + 60, nib[1] + 90], 1600, 30, "#1f3466", "#d9b05a", 0.8); }
    else { const h = t < 1.2 ? mixP([1200, 1900], tokPic([-0.05, -0.04]), ease((t - 1.05) / 0.15)) : t < 1.75 ? tokPic(uk) : mixP(tokPic(uk), [1200, 1900], ease((t - 1.75) / 0.25)); armIn(g, [h[0] + 20, h[1] + 40], 1400, 35, "#1f3466", "#d9b05a", 0.8); } } };

// ==== s26 (46.60-47.95): the British camp: the Union Jack runs down its pole; a marine in a longboat on the cove waves ====
const s26Down = (t: number) => 1 - ease((t - 0.1) / 0.9) * 0.88;
const s26: Shot = { id: "s26", blur: 1.3, focus: 60, drift: [1.0, 1.16, 30, 60],
  under: (g, t) => { const f0 = P("s26", [2884, 490, ZG]), f1 = P("s26", [2884, 490, ZG + 8]), s = pxm("s26", [2884, 490, ZG]); flagPole(g, f0, f1, s26Down(t), "uk", s * 1.6, t, f0[1] - s * (1.0 + 0.4 * Math.sin(t * 9)));
    const bq: V3 = [2876, 452, 0]; longboat(new Pen(g), P("s26", bq), pxm("s26", bq), 1); },
  actors: [onGround(MARINE, 1.75, 251, still(2884.4, 489.6), (t) => { const haul = t > 0.1 && t < 1.0, ph = t * 9; return stand({ facing: -1, expr: "neutral", reachL: haul ? [150, 470 + 80 * Math.sin(ph)] : undefined, reachR: haul ? [170, 470 - 80 * Math.sin(ph)] : undefined }); }),
    { o: MARINE, h: 1.75, seed: 253, sharp: true, at: still(2876.2, 452.0), lift: () => 0.25, floor: () => 0.25, clip: () => { const a = P("s26", [2870, 452, 0.55]), b = P("s26", [2882, 452, 0.55]); return [[a[0], -10], [b[0], -10], [b[0], a[1]], [a[0], a[1]]]; },
      f: (t) => stand({ facing: 1, expr: "smile", reachR: mixP([395, 640], [560 + 45 * Math.sin((t - 0.4) * 10), 330], ease((t - 0.4) / 0.2)) }) }] };      /* (waving: the hand side to side at head height, the arm at its own length) */      // (seated in the boat: shown from the gunwale up)

// ==== s27 (47.95-49.40): the potato patch, quiet: one potato rolls to a stop; the camera pushes in ====
const s27: Shot = { id: "s27", blur: 2.0, focus: 2, drift: [1.0, 1.12, 0, 30], actors: [],
  over: (g, t) => { const u = ease(t / 0.85), q: V3 = [lerp(3003.6, 3001.5, u), 46.83, 0.56], r = pxm("s27", q) * 0.06; potato(new Pen(g), P("s27", q), r, -u * 9); } };

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22a, s22b, s23, s24, s25, s26, s27, s28];
export const PIGWAR_S = 51.0;
export const PigWarFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/pig-war.wav")} />}</>; };
void mix; void bodyFront; void LAST_HANDS; void WOOD; void WOOD_D;
