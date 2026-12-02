// Eiffel 1925 (Emu look): our own 1920s open tourer, drawn in code in the Emu toon's manner (flat colour, a soft shade, a thick ink outline),
// side view, facing right (mirror it for left). Its own space in metres: the ground at y = 0 under it, x = 0 at the wheelbase's middle, +x
// forward; the caller scales by px per metre. Long and low: wire wheels with nickel hubs, a long bonnet with louvres, an upright nickel
// radiator, a raked windscreen, flowing black mudguards joined by a running board, a front seat (the driver at the wheel) and a rear seat in
// an open tub, the hood folded down behind, a headlamp. The seated figure is the rig's own (bodySide "sit", rig step 3, approved 30 Nov),
// drawn between the seat backs and the car's side, so the side covers its hips and legs (the marathon car sheet's way, approved 2 Dec).
type G = CanvasRenderingContext2D;
type P2 = [number, number];
const INK = "#1b1420";
const ink = (g: G, w: number) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; };
const poly = (g: G, pts: P2[], fill: string | null, w: number) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { ink(g, w); g.stroke(); } };
export const CAR25 = {
  wheelR: 0.38, wheelF: 1.45, wheelB: -1.45,
  seatF: { x: 0.05, top: 0.8 }, seatR: { x: -1.25, top: 0.82 },      // (each seated figure's origin x and its cushion's top (rig step 3's test car: cushion x - 0.67 to x + 0.40, back x - 0.73 to x - 0.50))
  sideTop: 0.94, sideBot: 0.44,      // (a low tub: the driver's coat and arms on the wheel show above it; it still covers his hips)
};
export type Car25Opts = { spin?: number; bump?: number; smoke?: number; t?: number; paint?: string; wheel?: P2; turn?: number };
const k = (s: number) => (q: number[]): P2 => [q[0] * s, -q[1] * s];
/** behind the figures: the seat backs and cushions */
export const car25Back = (g: G, s: number, o: Car25Opts = {}) => { const K = k(s), w = Math.max(2, s * 0.02); g.save(); g.translate(0, -(o.bump ?? 0) * s);
  for (const st of [CAR25.seatR, CAR25.seatF]) { poly(g, [[st.x - 0.75, st.top - 0.05], [st.x - 0.73, st.top + 0.5], [st.x - 0.5, st.top + 0.52], [st.x - 0.48, st.top - 0.05]].map(K), "#3a2a26", w);
    poly(g, [[st.x - 0.67, st.top - 0.1], [st.x + 0.4, st.top - 0.1], [st.x + 0.4, st.top], [st.x - 0.67, st.top]].map(K), "#4a3430", w * 0.7); }
  g.restore(); };
/** a wire wheel at its axle, turned by ang */
const wheel = (g: G, c: P2, r: number, ang: number, w: number) => { g.save(); g.translate(c[0], c[1]);
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = "#26242a"; g.fill(); ink(g, w); g.stroke();      // (the tyre)
  g.beginPath(); g.arc(0, 0, r * 0.78, 0, 7); g.fillStyle = "#3a3a44"; g.fill(); ink(g, w * 0.5); g.stroke();      // (the rim's dark well)
  g.strokeStyle = "#c8ccd4"; g.lineWidth = Math.max(1.2, r * 0.025); for (let i = 0; i < 24; i++) { const a = ang + (i * Math.PI) / 12, b = a + 0.5; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2); g.lineTo(Math.cos(b) * r * 0.76, Math.sin(b) * r * 0.76); g.stroke(); }      // (the crossed wire spokes)
  g.beginPath(); g.arc(0, 0, r * 0.22, 0, 7); g.fillStyle = "#d8dce2"; g.fill(); ink(g, w * 0.6); g.stroke();
  g.save(); g.rotate(ang); g.fillStyle = INK; g.fillRect(-r * 0.03, -r * 0.2, r * 0.06, r * 0.12); g.restore(); g.restore(); };      // (the nickel hub and its spinner: the turning reads)
/** in front of the figures: wheels, mudguards, running board, the tub's side, bonnet, radiator, lamp, windscreen, folded hood, the wheel and column, exhaust */
export const car25Front = (g: G, s: number, o: Car25Opts = {}) => { const K = k(s), w = Math.max(2.5, s * 0.022), paint = o.paint ?? "#6a2232", t = o.t ?? 0, ang = (o.spin ?? 0) / CAR25.wheelR;
  wheel(g, K([CAR25.wheelB, CAR25.wheelR]), CAR25.wheelR * s, ang, w); wheel(g, K([CAR25.wheelF, CAR25.wheelR]), CAR25.wheelR * s, ang, w);
  g.save(); g.translate(0, -(o.bump ?? 0) * s);
  poly(g, [[-2.2, 0.5], [-2.28, 0.72], [-2.2, 0.95], [-2.05, CAR25.sideTop], [0.85, CAR25.sideTop], [0.85, CAR25.sideBot], [-2.0, CAR25.sideBot]].map(K), paint, w);      // (the open tub's side, its rounded tail)
  poly(g, [[-1.05, CAR25.sideTop - 0.04], [-1.05, CAR25.sideBot + 0.04]].map(K), null, w * 0.5); poly(g, [[0.0 + 0.6, CAR25.sideTop - 0.04], [0.6, CAR25.sideBot + 0.04]].map(K), null, w * 0.5);      // (the door seams)
  { const a = K([-0.85, 0.72]), b = K([-0.55, 0.72]); g.save(); ink(g, w * 0.7); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.restore(); }      // (a door handle)
  poly(g, [[0.85, CAR25.sideBot + 0.06], [0.85, 0.98], [2.0, 0.92], [2.0, 0.56]].map(K), paint, w);      // (the long bonnet)
  for (let i = 0; i < 6; i++) { const p = K([1.05 + i * 0.13, 0.66]), q = K([1.05 + i * 0.13, 0.84]); g.save(); ink(g, w * 0.45); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.restore(); }      // (its louvres)
  poly(g, [[2.0, 0.46], [2.0, 1.0], [2.12, 1.0], [2.14, 0.46]].map(K), "#cdd2da", w);      // (the upright nickel radiator)
  { const c = K([2.06, 1.1]); g.beginPath(); g.arc(c[0], c[1], 0.1 * s, 0, 7); g.fillStyle = "#e8e4c8"; g.fill(); ink(g, w * 0.7); g.stroke(); }      // (the headlamp)
  for (const x of [CAR25.wheelB, CAR25.wheelF]) { const pts: P2[] = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.02 + 0.96 * i / 12); pts.push(K([x - Math.cos(a) * (CAR25.wheelR + 0.1), CAR25.wheelR + Math.sin(a) * (CAR25.wheelR + 0.12)])); }
    pts.push(K([x + (x > 0 ? 0.62 : 0.5), 0.3])); poly(g, pts, "#1c1c22", w * 0.8); }      // (the black mudguards, sweeping down)
  poly(g, [[-1.0, 0.36], [1.0, 0.36], [1.0, 0.31], [-1.0, 0.31]].map(K), "#1c1c22", w * 0.7);      // (the running board between them)
  poly(g, [[0.86, CAR25.sideTop], [0.74, 1.46], [0.8, 1.47], [0.92, CAR25.sideTop]].map(K), "#2a2a30", w * 0.7);      // (the windscreen's frame post)
  g.save(); g.globalAlpha = 0.35; poly(g, [[0.88, CAR25.sideTop + 0.02], [0.77, 1.44], [0.92, 1.45], [1.0, CAR25.sideTop + 0.02]].map(K), "#cfe4f0", 0); g.restore();      // (its glass, seen edge-on: a pale sliver)
  poly(g, [[-2.2, CAR25.sideTop - 0.02], [-2.15, 1.22], [-1.95, 1.3], [-1.75, 1.24], [-1.6, 1.12], [-1.62, CAR25.sideTop - 0.02]].map(K), "#2e2a28", w * 0.8);      // (the hood folded down behind)
  if (o.wheel) { const base = K([0.62, 0.9]), top = o.wheel; g.save(); ink(g, w * 1.1); g.beginPath(); g.moveTo(base[0], base[1]); g.lineTo(top[0], top[1]); g.stroke(); g.restore(); }      // (the raked column up to the wheel)
  g.restore();
  const sm = o.smoke ?? 0; if (sm > 0) { const ex = K([-2.3, 0.42]); g.save(); g.filter = `blur(${Math.max(3, s * 0.03)}px)`; for (let i = 0; i < 6; i++) { const u = ((t * 1.6 + i / 6) % 1), r = (0.12 + 0.3 * u) * s * (0.6 + 0.6 * sm); g.fillStyle = `rgba(150,145,140,${0.55 * (1 - u) * sm})`; g.beginPath(); g.arc(ex[0] - u * 0.8 * s, ex[1] - u * 0.4 * s, r, 0, 7); g.fill(); } g.restore(); } };
