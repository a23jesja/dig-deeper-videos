// Hannibal (batch 2, Short 6): our own war elephant, drawn in code in the Emu toon's manner (flat grey with a soft shade, a thick ink
// outline, a dot eye), seen from its side, facing right (mirror it for left). A new animal (the decision 06-hannibal-beslut.md: tusks,
// ears and a trunk that read at phone size; trunk raise, head swing, swaying back). Its own design space: the ground at y = 0 under its
// feet, the shoulder at about y = -250, the length from tail to trunk tip about 420 units; drawn about the feet's midpoint.
//   o.trunk 0..1: the trunk hanging (0) to raised and curled up over its head (1, trumpeting); o.head: degrees the head swings (+ up);
//   o.ear 0..1: the ear flapping out; o.walk: a phase (cycles) for the legs and the back's sway; o.mouth 0..1 open (trumpeting).
export type EleOpts = { trunk?: number; head?: number; ear?: number; walk?: number; mouth?: number; cloth?: boolean };
const INK = "#1b1420", SKIN = "#8c9198", SHADE = "#6f747c", DARK = "#62666d", IVORY = "#f2ead6", CLOTH = "#9a2a22", GOLD = "#d8b04a";
type P2 = [number, number];
const ink = (g: CanvasRenderingContext2D, w: number) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; };
const blob = (g: CanvasRenderingContext2D, pts: P2[], fill: string, w = 6) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.quadraticCurveTo(a[0], a[1], m[0], m[1]); }
  g.closePath(); g.fillStyle = fill; g.fill(); ink(g, w); g.stroke(); };
/** one leg: a tapered pillar from the hip/shoulder at (x, top) to the ground, swung by ang (radians) about its top; nails at its foot */
const leg = (g: CanvasRenderingContext2D, x: number, top: number, ang: number, fill: string, wTop = 40, wFoot = 36) => {
  const L = -top, lift = Math.max(0, Math.sin(ang * 3)) * 0; void lift; g.save(); g.translate(x, top); g.rotate(ang);
  g.beginPath(); g.moveTo(-wTop / 2, 0); g.lineTo(-wFoot / 2, L - 4); g.quadraticCurveTo(0, L + 4, wFoot / 2, L - 4); g.lineTo(wTop / 2, 0); g.closePath(); g.fillStyle = fill; g.fill(); ink(g, 6); g.stroke();
  for (const dx of [-9, 2, 12]) { g.beginPath(); g.arc(dx, L - 6, 4, Math.PI, 2 * Math.PI); g.fillStyle = IVORY; g.fill(); ink(g, 2.5); g.stroke(); }
  g.restore(); };
/** the elephant at its feet's midpoint (the canvas already translated there and scaled); its design units as above */
export const elephant = (g: CanvasRenderingContext2D, o: EleOpts = {}) => {
  const tr = o.trunk ?? 0, hd = ((o.head ?? 0) * Math.PI) / 180, ear = o.ear ?? 0, w = o.walk ?? 0, mo = o.mouth ?? 0;
  const sway = Math.sin(w * 2 * Math.PI * 2) * 3, ph = w * 2 * Math.PI;      // (the back rises a little twice a cycle: on each pair of steps)
  const legAng = (k: number) => (o.walk === undefined ? 0 : 0.16 * Math.sin(ph + k));
  // all four legs first (far ones darker): their tops go up under the belly, so no leg's top edge shows on the body
  leg(g, 58, -150 + sway, legAng(Math.PI), DARK); leg(g, -92, -148 + sway, legAng(0), DARK);
  leg(g, 92, -150 + sway, legAng(0), SKIN, 44, 40); leg(g, -62, -148 + sway, legAng(Math.PI), SKIN, 44, 40);
  g.save(); g.translate(0, sway);
  ink(g, 5); g.beginPath(); g.moveTo(-150, -190); g.quadraticCurveTo(-172, -150, -166, -110); g.stroke(); blob(g, [[-172, -116], [-160, -112], [-162, -96], [-174, -100]], DARK, 3);      // (the tail and its tuft)
  blob(g, [[-150, -150], [-150, -225], [-90, -262], [10, -270], [95, -252], [140, -205], [120, -128], [40, -108], [-60, -104], [-140, -118]], SKIN);      // (the body: a high round back, the belly)
  g.save(); g.globalAlpha = 0.35; g.fillStyle = SHADE; g.beginPath(); g.ellipse(-10, -122, 120, 22, 0, 0, 2 * Math.PI); g.fill(); g.restore();      // (the belly's shade)
  if (o.cloth !== false) { blob(g, [[-95, -250], [55, -258], [70, -168], [-90, -160]], CLOTH, 5); g.strokeStyle = GOLD; g.lineWidth = 6; g.beginPath(); g.moveTo(-88, -168); g.lineTo(66, -175); g.stroke(); }      // (a red war cloth with a gold hem)
  g.restore();
  blob(g, [[70, -255], [128, -262], [150, -200], [140, -150], [90, -140], [60, -190]], SKIN);      // (the neck: body and head joined, no notch when the head swings)
  // the head, swinging about its neck (130, -210)
  g.save(); g.translate(130, -210 + sway); g.rotate(-hd); g.translate(-130, 210);
  const earF = 1 + 0.35 * ear;
  g.save(); g.translate(108, -228); g.scale(earF, 1); blob(g, [[0, 0], [-58, -12], [-74, 40], [-48, 92], [-6, 70], [10, 30]], SKIN); g.restore();      // (the big ear behind the head, flapping out)
  // the trunk: a chain from the face, hanging (curving down) to raised and curled up
  const segs = 10; let x = 172, y = -192, a = Math.PI / 2 - 0.15 - tr * 2.4; const pts: P2[] = [[x, y]], ws: number[] = [];
  for (let i = 0; i < segs; i++) { const sl = 15; a += (0.05 - tr * 0.06) + tr * 0.11 * (i / segs) * 3.2 - 0.02; x += Math.cos(a) * sl; y += Math.sin(a) * sl; pts.push([x, y]); }
  for (let i = 0; i <= segs; i++) ws.push(36 - 24 * (i / segs));
  const left: P2[] = [], right: P2[] = [];
  for (let i = 0; i <= segs; i++) { const p = pts[i], q = pts[Math.min(segs, i + 1)], r = pts[Math.max(0, i - 1)], dx = q[0] - r[0], dy = q[1] - r[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; left.push([p[0] + nx * ws[i] / 2, p[1] + ny * ws[i] / 2]); right.push([p[0] - nx * ws[i] / 2, p[1] - ny * ws[i] / 2]); }
  g.beginPath(); g.moveTo(left[0][0], left[0][1]); for (const p of left) g.lineTo(p[0], p[1]); for (const p of right.slice().reverse()) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = SKIN; g.fill(); ink(g, 6); g.stroke();
  { const b = pts[0]; g.beginPath(); g.arc(b[0], b[1], ws[0] / 2 + 4, 0, 2 * Math.PI); g.fillStyle = SKIN; g.fill(); }      // (the root rounded, under the head)
  { const e = pts[segs], r = ws[segs] / 2; g.beginPath(); g.arc(e[0], e[1], r, 0, 2 * Math.PI); g.fillStyle = SKIN; g.fill(); ink(g, 5); g.stroke(); }      // (a round tip)
  blob(g, [[100, -250], [150, -262], [190, -236], [196, -196], [176, -168], [130, -160], [100, -190]], SKIN);      // (the head over the trunk's root)
  for (let i = 2; i < segs; i += 2) { const p = pts[i]; g.strokeStyle = SHADE; g.lineWidth = 2.5; g.beginPath(); g.moveTo(left[i][0] * 0.8 + p[0] * 0.2, left[i][1] * 0.8 + p[1] * 0.2); g.lineTo(right[i][0] * 0.8 + p[0] * 0.2, right[i][1] * 0.8 + p[1] * 0.2); g.stroke(); }      // (its wrinkles)
  if (mo > 0.02) { const s = mo; blob(g, [[168, -168], [168 + 16 * s, -168 + 4 * s], [168 + 12 * s, -168 + 18 * s], [168 - 2 * s, -168 + 14 * s]], "#c0606a", 3 + 1.5 * s); }      // (the mouth under the trunk opening by degrees, trumpeting)
  // the tusks: ivory, curving forward from under the trunk's root
  for (const dy of [0]) { g.beginPath(); g.moveTo(168, -172 + dy); g.quadraticCurveTo(200, -150, 224, -168); g.lineTo(218, -176); g.quadraticCurveTo(198, -166, 176, -182); g.closePath(); g.fillStyle = IVORY; g.fill(); ink(g, 4.5); g.stroke(); }
  g.fillStyle = INK; g.beginPath(); g.arc(160, -222, 6, 0, 2 * Math.PI); g.fill(); ink(g, 4); g.beginPath(); g.moveTo(148, -236); g.quadraticCurveTo(160, -242, 172, -236); g.stroke();      // (the eye and its brow)
  g.restore(); };
/** where the trunk's tip is (design units), for its trumpet blast's lines */
export const trunkTip = (o: EleOpts): P2 => { const tr = o.trunk ?? 0; let x = 172, y = -192, a = Math.PI / 2 - 0.15 - tr * 2.4;
  for (let i = 0; i < 10; i++) { a += (0.05 - tr * 0.06) + tr * 0.11 * (i / 10) * 3.2 - 0.02; x += Math.cos(a) * 15; y += Math.sin(a) * 15; } return [x, y]; };
