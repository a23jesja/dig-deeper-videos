// Short 3, the bakers' trapdoor table (London, 1327), in the Emu look: the cast's own looks (the script decision 30 Nov: the same baker in the
// bakehouse, the pillory and at the gate; the boy only in the bakehouse; Sir Digsworth as in the Emu Short).
import type { Outfit } from "../emu/toon";
export { SIR_DIGSWORTH } from "../emu/toon";

/** the baker (Daniel's voice): stout, a white linen coif tied under the chin, a floury apron over a brown tunic */
export const BAKER: Outfit = { jacket: "#7a5a3c", pants: "#5a4632", boots: "#2a1e16", hat: "coif", cap: "#f4f1e8", apron: "#efe9dc", build: "stout", skin: "#f0c0a0" };
/** the servant boy (Will's voice): a kid's build, a ginger bowl cut, a patched green tunic */
export const BOY: Outfit = { jacket: "#4a7a44", pants: "#6a5a44", boots: "#3a2a20", hat: "hair", hair: "#c8642a", patch: "#8a7a50", build: "kid", skin: "#f2c8a6" };
/** the second baker in the pillory (no line): thin, bald with a grey fringe, a long grey beard, a grey-brown tunic and an apron */
export const BAKER2: Outfit = { jacket: "#6a6252", pants: "#4a4236", boots: "#2a2220", hat: "fringe", hair: "#c4c0b8", beard: "#c4c0b8", apron: "#e6e0d2", build: "adult", skin: "#ecc0a2" };
/** the serjeant-at-mace (no line): tall, a red hood with a long tail, a grey beard, a dark blue gown */
export const SERJEANT: Outfit = { jacket: "#2a3a5a", pants: "#2a2a34", boots: "#1a1820", hat: "hood", cap: "#b0302a", beard: "#9a968e", build: "adult", buttons: "#c9a23a" };
const TUNICS = ["#8a6a4a", "#5a6a7a", "#9a8a5a", "#6a4a4a", "#5a7a5a", "#a07a5a"], HOODS = ["#6a4a3a", "#4a5a6a", "#7a6a4a", "#5a3a3a"];
/** townsfolk: hoods, caps, bonnets; seeded */
export const folk = (i: number): Outfit => { const r = (k: number) => { const x = Math.sin(i * 57.3 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const o: Outfit = { jacket: TUNICS[Math.floor(r(1) * TUNICS.length)], pants: ["#4a3a2a", "#3a3a40", "#5a4a36"][Math.floor(r(2) * 3)], boots: "#2a2220", build: r(3) < 0.3 ? "stout" : "adult" };
  const h = r(4); if (h < 0.35) { o.hat = "hood"; o.cap = HOODS[Math.floor(r(5) * HOODS.length)]; } else if (h < 0.6) { o.hat = "bonnet"; } else { o.hat = "hair"; o.hair = ["#2a1e14", "#5a3a1e", "#a0602a", "#8a8a80"][Math.floor(r(6) * 4)]; }
  if (r(7) < 0.3) o.beard = ["#2a1e14", "#5a3a1e", "#8a8a80"][Math.floor(r(8) * 3)];
  return o; };
