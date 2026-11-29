// Short 2, Blackbeard at Charleston (May 1718), in the Emu look: the cast's own looks (the script decision 29 Nov: no figure from Roberts;
// Blackbeard, the governor, the passenger and the young pirate are new; side characters get their own clothes and heads).
import type { Outfit } from "../emu/toon";

/** Blackbeard: very big, black beard plaited in two tails with red ribbons, black tricorn (no feather) with two slow matches, a long dark coat, a red sash with two pistols */
export const BLACKBEARD: Outfit = { jacket: "#34303a", pants: "#2a2630", boots: "#1a171d", hat: "tricorn", feather: false, matches: true, beard: "#17131a", braids: "#c8282e",
  sash: "#b8262c", pistols: true, buttons: "#c9a23a", build: "stout" };
/** the governor (Daniel's voice): tall and thin, a white powdered tie-wig, clean-shaven, a blue coat with gold buttons */
export const GOVERNOR: Outfit = { jacket: "#2f4f8f", pants: "#e8e2d2", boots: "#1d1a20", hat: "tiewig", buttons: "#e2bb4c", build: "adult" };
/** the passenger who carries the demand: plump, a brown full-bottomed wig, a brown velvet coat */
export const PASSENGER: Outfit = { jacket: "#5a3020", pants: "#4a3424", boots: "#2a1e16", hat: "fullwig", hair: "#b07a40", buttons: "#d9b05a", build: "stout", skin: "#f2c6a8" };
/** the young pirate (Will's voice): a red knitted cap, a striped-looking green shirt, a kid's build; he never drinks */
export const LAD: Outfit = { jacket: "#3f7a5a", pants: "#6a5a44", boots: "#3a2a20", hat: "beanie", cap: "#c42a2e", build: "kid", skin: "#e8b48e" };
/** the merchant sailors taken with the ships (hostages): plain shirts, one in a knitted cap, one bare-headed */
export const SAILOR1: Outfit = { jacket: "#d9d2bf", pants: "#3b4a6a", boots: "#2a2220", hat: "hair", hair: "#8a5a2a", build: "adult", moustache: "#6a3a1a" };
export const SAILOR2: Outfit = { jacket: "#8aa2b8", pants: "#4a3a2a", boots: "#2a2220", hat: "cap", cap: "#3a4a6a", build: "adult" };
/** Blackbeard's gunner: bald, a grey beard, a leather jerkin */
export const GUNNER2: Outfit = { jacket: "#7a5a3a", pants: "#3a3430", boots: "#2a2220", hat: null, beard: "#8a8a8a", build: "stout", belt: "#2a1e16" };
const JACKETS = ["#b07a3a", "#5a6a8a", "#c9c0a8", "#6a3a3a", "#4a6a4a", "#9a8a6a"], CAPS = ["#1f3f6a", "#6a2a2a", "#2f5a3a", "#c9a24a"];
const HAIR = ["#2a1e14", "#5a3a1e", "#a0602a"], BEARDS = ["#2a1e14", "#5a3a1e", "#7a5a3a"];
/** Blackbeard's crew (seeded, a different seed from Roberts' crew): bandanas or bare heads, beards, waistcoats */
export const hand = (i: number): Outfit => { const r = (k: number) => { const x = Math.sin(i * 91.7 + k * 271.3) * 43758.5453; return x - Math.floor(x); };
  const o: Outfit = { jacket: JACKETS[Math.floor(r(1) * JACKETS.length)], pants: ["#3a3a3a", "#5a4630", "#2f3a4a"][Math.floor(r(2) * 3)], boots: "#2a2220", build: r(3) < 0.35 ? "stout" : "adult" };
  if (r(4) < 0.5) { o.hat = "bandana"; o.cap = CAPS[Math.floor(r(5) * CAPS.length)]; } else { o.hat = "hair"; o.hair = HAIR[Math.floor(r(6) * HAIR.length)]; }
  if (r(7) < 0.35) o.beard = BEARDS[Math.floor(r(8) * BEARDS.length)]; else if (r(7) < 0.7) o.moustache = BEARDS[Math.floor(r(9) * BEARDS.length)];
  return o; };
