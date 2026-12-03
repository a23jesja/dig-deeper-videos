// The Defenestration of Prague 1618 (Emu look): the phone-size sheet before the film (the reviewer's picture condition in
// granskning/manus-batch-3/01-prague-beslut.md): the falling figures of shots 2, 8 and 10, seen from far below. It passes only if the figure is
// small (at most about a fifth of the frame's height), no face can be read, his cloak moves with the fall (not a stiff card), he is out of
// the frame in under 0.4 s, nothing is shown in the air over ground, and no landing is shown. If it fails, the fallback is part 5.
// Parts, each a full phone frame of the castle's wall from the ditch at its foot (our Blender plate, blender/deck/prague_set.py):
//  1 (0-2 s) shot 2: the tall official drops from the high window and out of the frame's bottom; papers flutter down after him;
//  2 (2-4.2 s) shot 8: the round official drops, the tall one 0.6 s after him; the shutters bang;
//  3 (4.2-6 s) shot 10: the secretary drops; his papers swirl;
//  4 (6-8 s) the fallback: no figure; papers and a tall hat fall past the window; the shutters swing.
// With the armlog prop each faller's height against the frame and his time in the frame are logged (FALL).
// v2, after the fresh check of v1: each figure and each paper first shows inside the dark opening (no popping onto the wall); each man holds his
// own pose; the cloak hangs from the shoulders; the shutters take two frames to swing; no lower window under the fall line; a plumed hat.
// v3, after the fresh check of v2: each man, paper and hat comes out from under the window's stone transom (clipped to the lower opening and
// what lies below the sill), so nothing shows whole in one frame or in front of the stone cross.
import React from "react";
import { AbsoluteFill, useCurrentFrame, getInputProps } from "remotion";
import { ShotView, proj, clamp, type Shot, type ShotSpec, type P2, type V3 } from "./engine";
import { faller, sheet, hat, shutter, TALL_MAN, ROUND_MAN, SECRETARY, type Faller } from "./props";

export const PRAGUESHEET_S = 8;
const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
export const PR0 = 160000, WZ0 = 20.0, WZ1 = 22.6, WW = 0.75;
type G = CanvasRenderingContext2D;
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
/** px per metre across the wall at a height (the picture's sideways scale there: the camera looks steeply up, so heights are foreshortened) */
export const pxmX = (id: string, z: number) => proj(id, [PR0 + 0.5, -0.6, z])[0] - proj(id, [PR0 - 0.5, -0.6, z])[0];
/** where a thing coming out of the window may show: the lower opening (under the stone transom, between the jambs) and everything below the
 *  sill. So a man or a paper comes out from under the transom, never in front of the stone cross or the wall above. */
export const TRZ = WZ1 - 0.86;      // (the transom's underside)
export const outOfWindow = (g: G, id: string) => { const a = P(id, [PR0 - WW, 0, TRZ]), b = P(id, [PR0 + WW, 0, TRZ]), c = P(id, [PR0 + WW, 0, WZ0]), d = P(id, [PR0 - WW, 0, WZ0]), y = Math.min(c[1], d[1]) - 2;
  g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.rect(-20, y, 1120, 2000 - y); g.clip(); };
/** a fall: he comes down out of the dark from under the transom, already moving, and is out of the frame's bottom (near 11.5 m) about ten
 *  frames after his feet first show. The height of his middle t seconds after that. */
const FALL_A = 190, FALL_V = 7, SMALL = 0.85;      // (SMALL: he is drawn at 85 % of the wall's own scale, so he stays small as he nears the camera)
const fallZ = (t: number) => TRZ + 0.72 - FALL_V * t - 0.5 * FALL_A * t * t;
/** one faller in a shot: his feet first show at t0, at dx metres along the wall */
export const drop = (g: G, id: string, t: number, t0: number, dx: number, F: Faller, tag: string) => { const u = t - t0; if (u < 0) return; const z = fallZ(u); if (z < 7) return;      /* (well below the frame's bottom: nothing to draw, and the camera's projection ends there) */
  const c = P(id, [PR0 + dx, -0.6, z]), s = SMALL * pxmX(id, z); if (s <= 0 || c[1] > 1920 + 1.6 * s) return;
  g.save(); if (u < 0.2) outOfWindow(g, id); faller(g, c, s, u, clamp(u / 0.2), F); g.restore();
  if (LOG) console.log("FALL " + JSON.stringify({ who: tag, t: +u.toFixed(3), y: Math.round(c[1]), tall: Math.round(1.9 * s), share: +(1.9 * s / 1920).toFixed(3), inFrame: c[1] - 1.0 * s < 1920 })); };
/** loose papers after a fall: n sheets from t0. Each comes out from under the transom inside the lower opening, already moving, at the wall's
 *  own depth (a paper nearer the camera would climb in this upward view and show before the stone cross); they drift apart only once they are
 *  below the sill, and are shown only in the lower opening and below the sill until then. */
export const papers = (g: G, id: string, t: number, t0: number, n: number, seed: number) => { for (let i = 0; i < n; i++) { const u = t - t0 - 0.05 * i; if (u < 0) continue; const z = TRZ + 0.15 - 1.8 * u - 2.6 * u * u; if (z < 7) continue;
    const xi = n > 1 ? (2 * i) / (n - 1) - 1 : 0, below = clamp((WZ0 - 0.2 - z) / 1.6), x = PR0 + 0.5 * xi * Math.cos(i * 1.3) + below * (1.3 * xi + 0.45 * Math.sin(u * 3 + i)), c = P(id, [x, -0.6, z]), s = pxmX(id, z); if (s <= 0 || c[1] > 1990) continue;
    g.save(); if (z > WZ0 - 0.5) outOfWindow(g, id); sheet(g, c, 0.24 * s, u, seed + i); g.restore(); } };
/** the open window's two shutters, each swung out from the wall by its own angle (0 flat against the wall, about 1.5 across the opening) */
export const shutters = (g: G, id: string, aL: number, aR: number) => { for (const [sx, a] of [[-1, aL], [1, aR]] as [number, number][]) { const hx = PR0 + sx * (WW + 0.02), L = 0.74, fx = hx + sx * L * Math.cos(a), fy = -0.06 - L * Math.sin(a); shutter(g, P(id, [hx, -0.06, WZ0]), P(id, [hx, -0.06, WZ1]), P(id, [fx, fy, WZ0]), P(id, [fx, fy, WZ1])); } };
export const bang = (t: number, t0: number) => (t < t0 ? 0 : 0.95 * Math.exp(-(t - t0) * 4) * Math.sin((t - t0) * 10) ** 2);      // (it swings out over four frames from rest, then back and forth, smaller each time)

const one = (): Shot => ({ id: "wall", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 1640, over: (g, t) => { papers(g, "wall", t, 0.72, 7, 3); drop(g, "wall", t, 0.5, 0.0, TALL_MAN, "s2 tall"); shutters(g, "wall", 0.25 + bang(t, 0.56), 0.2 + bang(t, 0.6)); } });
const two = (): Shot => ({ id: "wall", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 1640, over: (g, t) => { drop(g, "wall", t, 0.3, 0.0, ROUND_MAN, "s8 round"); drop(g, "wall", t, 0.9, 0.05, TALL_MAN, "s8 tall"); shutters(g, "wall", 0.25 + bang(t, 0.36) + bang(t, 0.96), 0.2 + bang(t, 0.4) + bang(t, 1.0)); } });
const three = (): Shot => ({ id: "wall", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 1640, over: (g, t) => { papers(g, "wall", t, 0.44, 12, 9); drop(g, "wall", t, 0.4, 0.05, SECRETARY, "s10 secretary"); shutters(g, "wall", 0.25 + bang(t, 0.46), 0.2 + bang(t, 0.5)); } });
const four = (): Shot => ({ id: "wall", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 1640, over: (g, t) => { papers(g, "wall", t, 0.3, 10, 5); shutters(g, "wall", 0.25 + bang(t, 0.3), 0.2 + bang(t, 0.34));
  const u = t - 0.45; if (u > 0) { const z = TRZ + 0.3 - 3 * u - 6.5 * u * u; if (z > 7) { const c = P("wall", [PR0 + 0.2 + 0.5 * u, -0.7, z]); g.save(); if (u < 0.3) outOfWindow(g, "wall"); if (c[1] < 2000) hat(g, c, pxmX("wall", z), u * 5.5); g.restore(); } } } });

const PARTS: { t0: number; t1: number; label: string; spec: ShotSpec; shot: () => Shot }[] = [
  { t0: 0, t1: 2, label: "1 the tall official drops (shot 2)", spec: { id: "wall", t0: 0, t1: 2, plate: "wall" }, shot: one },
  { t0: 2, t1: 4.2, label: "2 two drop, 0.6 s apart (shot 8)", spec: { id: "wall", t0: 2, t1: 4.2, plate: "wall" }, shot: two },
  { t0: 4.2, t1: 6, label: "3 the secretary drops (shot 10)", spec: { id: "wall", t0: 4.2, t1: 6, plate: "wall" }, shot: three },
  { t0: 6, t1: 8, label: "4 the fallback: papers and a hat only", spec: { id: "wall", t0: 6, t1: 8, plate: "wall" }, shot: four },
];
export const PragueSheet: React.FC = () => {
  const T = useCurrentFrame() / 30, Pt = PARTS.find((q) => T >= q.t0 && T < q.t1) ?? PARTS[PARTS.length - 1], t = T - Pt.t0;
  return <AbsoluteFill style={{ background: "#000" }}>
    <ShotView shot={Pt.shot()} spec={Pt.spec} t={t} words={[]} T={T} />
    <div style={{ position: "absolute", left: 24, top: 96, padding: "10px 16px", background: "rgba(255,255,255,0.9)", color: "#1b1420", font: "700 32px Arial" }}>{Pt.label}</div>
  </AbsoluteFill>; };
