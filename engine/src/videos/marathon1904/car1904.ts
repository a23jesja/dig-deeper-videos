// The 1904 Olympic marathon (Emu look): our own 1904 open touring car, drawn in code in the Emu toon's manner (flat colour, a soft shade, a
// thick ink outline), side view, facing right (mirror it for left). Its own space in metres: the ground at y = 0 under it, x = 0 at the middle
// of the wheelbase, +x forward; the caller scales by px per metre. Tall spoked wheels, a brass radiator and lamps, a short bonnet, a front seat
// (the driver, his steering wheel on a raked column) and a raised rear seat (the tonneau, Lorz), mudguards, a running board, a bulb horn.
// The seated figures are the rig's own (toon bodySide mode "sit", rig step 3, approved 30 Nov): drawn between the seat backs and the car's
// side, so the side covers their hips and legs exactly as in the step 3 test car.
type G = CanvasRenderingContext2D;
type P2 = [number, number];
const INK = "#1b1420";
const ink = (g: G, w: number) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; };
const poly = (g: G, pts: P2[], fill: string | null, w: number) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { ink(g, w); g.stroke(); } };
export const CAR = {
  wheelR: 0.44, wheelF: 1.05, wheelR_x: -1.05,      // (wheel radius; front and rear axle x)
  seatF: { x: 0.12, top: 0.92 }, seatR: { x: -1.08, top: 1.02 },      // (each seated figure's origin x and its cushion's top: the cushion runs x - 0.67 to x + 0.40, the seat's back x - 0.73 to x - 0.50, as rig step 3's test car)
  sideTop: 1.12, sideBot: 0.5,      // (the body side's top and bottom edge: it covers the seated figures' hips)
  wheelAt: { x: 0.95, y: 1.36 },      // (the steering wheel's centre, the driver's reach)
};
export type CarOpts = { spin?: number; bump?: number; smoke?: number; cough?: boolean; dust?: number; t?: number; paint?: string };
/** the parts behind the figures: the seat backs and cushions (drawn first) */
export const carBack = (g: G, s: number, o: CarOpts = {}) => { const k = (q: number[]): P2 => [q[0] * s, -q[1] * s], b = o.bump ?? 0, w = Math.max(2, s * 0.02);
  g.save(); g.translate(0, -b * s);
  for (const st of [CAR.seatR, CAR.seatF]) { const hi = st === CAR.seatR ? 0.62 : 0.55;
    poly(g, [[st.x - 0.75, st.top - 0.05], [st.x - 0.73, st.top + hi], [st.x - 0.5, st.top + hi + 0.02], [st.x - 0.48, st.top - 0.05]].map(k), "#6e3a28", w);      // (the seat's back, buttoned leather, behind him)
    poly(g, [[st.x - 0.67, st.top - 0.1], [st.x + 0.4, st.top - 0.1], [st.x + 0.4, st.top], [st.x - 0.67, st.top]].map(k), "#7e4a32", w * 0.7); }      // (the cushion: his thighs lie on its top)
  g.restore(); };
/** a spoked wooden wheel at (x, axle height) turned by ang */
const wheel = (g: G, c: P2, r: number, ang: number, w: number) => { g.save(); g.translate(c[0], c[1]);
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = "#2a2622"; g.fill(); ink(g, w); g.stroke();      // (the tyre)
  g.beginPath(); g.arc(0, 0, r * 0.84, 0, 7); g.fillStyle = "#c9a06a"; g.fill(); ink(g, w * 0.7); g.stroke();      // (the felloe, varnished wood)
  g.strokeStyle = "#8a6a44"; g.lineWidth = r * 0.07; for (let i = 0; i < 12; i++) { const a = ang + (i * Math.PI) / 6; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16); g.lineTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); g.stroke(); }      // (twelve spokes)
  g.beginPath(); g.arc(0, 0, r * 0.84, 0, 7); g.fillStyle = "rgba(0,0,0,0)"; ink(g, w * 0.5); g.stroke();
  g.beginPath(); g.arc(0, 0, r * 0.18, 0, 7); g.fillStyle = "#d8b04a"; g.fill(); ink(g, w * 0.6); g.stroke(); g.restore(); };      // (the brass hub)
/** the parts in front of the figures: the body side, bonnet, radiator, mudguards, wheels, steering wheel, lamps, horn, smoke */
export const carFront = (g: G, s: number, o: CarOpts & { wheel?: P2 } = {}) => { const k = (q: number[]): P2 => [q[0] * s, -q[1] * s], b = o.bump ?? 0, w = Math.max(2.5, s * 0.022), paint = o.paint ?? "#2f4a3a", t = o.t ?? 0;
  const ang = ((o.spin ?? 0) / CAR.wheelR);      // (spin: metres rolled)
  wheel(g, k([CAR.wheelR_x, CAR.wheelR]), CAR.wheelR * s, ang, w); wheel(g, k([CAR.wheelF, CAR.wheelR]), CAR.wheelR * s, ang, w);
  g.save(); g.translate(0, -b * s);
  poly(g, [[-1.86, CAR.sideBot], [-1.86, 1.0], [-1.74, CAR.sideTop + 0.06], [-0.62, CAR.sideTop + 0.06], [-0.5, CAR.sideTop - 0.04], [0.5, CAR.sideTop - 0.04], [0.56, CAR.sideTop], [0.74, CAR.sideTop - 0.02], [0.78, CAR.sideBot]].map(k), paint, w);      // (the body side: the rounded tonneau at the back, the front seat's lower side)
  g.save(); g.strokeStyle = "#d8b04a"; g.lineWidth = w * 0.6; g.beginPath(); const a = k([-1.8, 0.62]), c = k([0.72, 0.62]); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); g.restore();      // (a brass beading line)
  poly(g, [[-1.0, 0.78], [-0.86, 0.6], [-0.66, 0.78]].map(k), null, 0);
  poly(g, [[0.78, 0.55], [0.78, 1.02], [1.46, 0.98], [1.46, 0.6]].map(k), "#3a5a48", w);      // (the bonnet)
  for (let i = 0; i < 4; i++) { const p = k([0.9 + i * 0.13, 0.7]), q = k([0.9 + i * 0.13, 0.9]); g.save(); ink(g, w * 0.45); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.restore(); }      // (its louvres)
  poly(g, [[1.46, 0.5], [1.46, 1.06], [1.6, 1.06], [1.6, 0.5]].map(k), "#d8a43a", w);      // (the brass radiator)
  for (let i = 0; i < 5; i++) { const p = k([1.49, 0.58 + i * 0.1]), q = k([1.57, 0.58 + i * 0.1]); g.save(); g.strokeStyle = "#8a6a2a"; g.lineWidth = w * 0.4; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.restore(); }
  { const c = k([1.5, 1.16]); g.beginPath(); g.arc(c[0], c[1], 0.09 * s, 0, 7); g.fillStyle = "#e8c860"; g.fill(); ink(g, w * 0.6); g.stroke(); }      // (a brass headlamp)
  poly(g, [[-1.82, 0.5], [0.95, 0.5], [0.95, 0.44], [-1.82, 0.44]].map(k), "#2a2622", w * 0.6);      // (the chassis frame / running board)
  for (const x of [CAR.wheelR_x, CAR.wheelF]) { const pts: P2[] = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.05 + 0.9 * i / 10); pts.push(k([x - Math.cos(a) * (CAR.wheelR + 0.1), CAR.wheelR + Math.sin(a) * (CAR.wheelR + 0.1)])); } pts.push(k([x + CAR.wheelR * 0.9, CAR.wheelR + 0.08])); poly(g, pts, "#1e2a24", w * 0.8); }      // (the mudguards)
  { const wa = o.wheel ?? [CAR.wheelAt.x, CAR.wheelAt.y], base = k([0.6, 0.95]), top = k(wa); g.save(); ink(g, w * 1.1); g.beginPath(); g.moveTo(base[0], base[1]); g.lineTo(top[0], top[1]); g.stroke(); if (!o.wheel) { g.lineWidth = w * 1.2; g.strokeStyle = "#1e1e1e"; g.beginPath(); g.ellipse(top[0], top[1], 0.05 * s, 0.17 * s, -0.35, 0, 7); g.stroke(); } g.restore(); }      // (the raked column and the wheel, seen nearly edge-on)
  { const p = k([0.72, CAR.sideTop - 0.03]), q = k([0.9, 1.2]); g.save(); ink(g, w * 0.5); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.beginPath(); g.arc(q[0] + 0.03 * s, q[1], 0.05 * s, 0, 7); g.fillStyle = "#d8b04a"; g.fill(); g.stroke(); g.restore(); }      // (the bulb horn)
  g.restore();
  const sm = o.smoke ?? 0; if (sm > 0) { const ex = k([-1.95, 0.5 - b]); g.save(); g.filter = `blur(${Math.max(3, s * 0.03)}px)`; for (let i = 0; i < 6; i++) { const u = ((t * 1.6 + i / 6) % 1), r = (0.12 + 0.35 * u) * s * (0.6 + 0.6 * sm); g.fillStyle = `rgba(${o.cough ? "30,26,28" : "170,165,160"},${(o.cough ? 0.92 : 0.6) * (1 - u) * sm})`; g.beginPath(); g.arc(ex[0] - u * 0.9 * s, ex[1] - u * 0.5 * s, r, 0, 7); g.fill(); } g.restore(); }      // (exhaust: pale running, black when it coughs)
  const du = o.dust ?? 0; if (du > 0) { g.save(); g.filter = `blur(${Math.max(4, s * 0.05)}px)`; for (let i = 0; i < 7; i++) { const u = ((t * 1.3 + i / 7) % 1), r = (0.2 + 0.6 * u) * s; g.fillStyle = `rgba(200,180,140,${0.5 * (1 - u) * du})`; g.beginPath(); g.arc(-1.65 * s - u * 1.6 * s, -0.25 * s - u * 0.3 * s, r, 0, 7); g.fill(); } g.restore(); } };      // (dust thrown up behind it)
