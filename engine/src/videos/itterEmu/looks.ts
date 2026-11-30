// Short 4, Castle Itter (Tyrol, 4-5 May 1945), in the Emu look: the cast's own looks, each with its own head, build and clothes on the same
// skeleton (cap, monocle and moustache stay Sir Digsworth's alone; he does not appear: George only narrates). No insignia of any kind.
import type { Outfit } from "../emu/toon";

/** Jack Lee (no line): stocky, a US M1 helmet, an olive field jacket, dark stubble */
export const LEE: Outfit = { jacket: "#6b6a45", pants: "#5d5a3c", boots: "#3a2a1e", hat: "helmet", cap: "#5a6440", build: "stout", skin: "#eebc98", belt: "#8a7a50" };
/** the German major (no line, not named in the voice): tall and thin, a peaked field cap, a field-grey tunic with no insignia */
export const GANGL: Outfit = { jacket: "#6a6e62", pants: "#5a5e54", boots: "#1e1e22", hat: "peaked", cap: "#5e6256", build: "adult", skin: "#ecc0a0", head: 0.94 };
/** one of the major's men (no line): older (grey at the temples, drawn in the film), clean-shaven, the M43 field cap, field grey */
export const GERMAN: Outfit = { jacket: "#70746a", pants: "#5e6258", boots: "#1e1e22", hat: "fieldcap", cap: "#666a5e", build: "stout", skin: "#e8b898" };
/** the young GI (Will): small, freckles, a helmet a size too big */
export const GI: Outfit = { jacket: "#6f6e48", pants: "#605d3e", boots: "#3a2a1e", hat: "helmet", cap: "#5e6844", build: "adult", skin: "#f2c8a6", head: 1.08 };
/** the elderly French prisoner (Daniel): bald on top with white sides, round glasses (setGlasses), a grey three-piece suit */
export const ELDER: Outfit = { jacket: "#7a7a82", pants: "#66666e", boots: "#1e1e22", hat: "fringe", hair: "#ecebe6", build: "stout", skin: "#efc6a8", buttons: "#3a3a40" };
/** the beret prisoner (no line, unnamed): tall, athletic, a black Basque beret, a white cable-knit sweater */
export const BERET: Outfit = { jacket: "#ecebe4", pants: "#4a4a52", boots: "#2a2220", hat: "beret", cap: "#1e1e24", build: "adult", skin: "#e9b48e" };
/** the tank crewman (no line): a tanker's helmet (olive), coveralls */
export const CREW: Outfit = { jacket: "#5e6040", pants: "#5e6040", boots: "#3a2a1e", hat: "helmet", cap: "#4e5638", build: "adult", skin: "#e6b08c" };
export const GLASSES_ELDER = "#2a2a30";
