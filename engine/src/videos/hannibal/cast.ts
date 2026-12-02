// Hannibal (batch 2, Short 6): the voice's words on the timeline and the cast's looks (each a different-looking person on the same skeleton;
// the cap, monocle and moustache stay Sir Digsworth's, and Sir does not appear). What the rig has no part for (Hannibal's red cloak and his
// helmet's crest, the furs, the tribesman's braids, shields) is drawn by the film over or behind the figure from its head (props.ts), so
// toon.ts stays unchanged.
import { type Outfit } from "../emu/toon";
import type { Word } from "./engine";
import TL from "../../../voice/hannibal/timeline.json";
import N1 from "../../../voice/hannibal/n1/pick.json";
import N2 from "../../../voice/hannibal/n2/pick.json";
import N3 from "../../../voice/hannibal/n3/pick.json";
import N4 from "../../../voice/hannibal/n4/pick.json";
import N5 from "../../../voice/hannibal/n5/pick.json";
import N6 from "../../../voice/hannibal/n6/pick.json";
import D7 from "../../../voice/hannibal/d7/pick.json";
import N8 from "../../../voice/hannibal/n8/pick.json";
import N9 from "../../../voice/hannibal/n9/pick.json";
import W10 from "../../../voice/hannibal/w10/pick.json";
import N11 from "../../../voice/hannibal/n11/pick.json";
import N12 from "../../../voice/hannibal/n12/pick.json";
import N13 from "../../../voice/hannibal/n13/pick.json";
import N14 from "../../../voice/hannibal/n14/pick.json";
import N15 from "../../../voice/hannibal/n15/pick.json";
import N16 from "../../../voice/hannibal/n16/pick.json";

// ---- the voice ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, n3: N3, n4: N4, n5: N5, n6: N6, d7: D7, n8: N8, n9: N9, w10: W10, n11: N11, n12: N12, n13: N13, n14: N14, n15: N15, n16: N16 } as never;
/** the recogniser's spellings put back to the script's words on the captions: the tribesman's pause before his question, line 16's two
 *  sentences ("Alps. With elephants."); the captions keep the numerals (218, 37, 9), as in the earlier films */
const FIX: Record<string, Record<string, string>> = { d7: { What: "...What" }, n16: { Alps: "Alps.", with: "With" } };
const fixWords0 = (id: string, ws: Word[]): Word[] => ws.map((w, i) => { const r = FIX[id]?.[w.w] ?? w.w; return { ...w, w: i === 0 ? r.charAt(0).toUpperCase() + r.slice(1) : r }; });
/** a piece the recogniser split off with a hyphen ("all" + "-female") is joined back onto the word before it: one caption, "all-female" */
const fixWords = (id: string, ws: Word[]): Word[] => fixWords0(id, ws).reduce<Word[]>((o, w) => { const l = o[o.length - 1]; if (l && w.w.startsWith("-")) o[o.length - 1] = { w: l.w + w.w, a: l.a, b: w.b }; else o.push(w); return o; }, []);
export const VOICE = (TL as { voices: { id: string; start: number }[] }).voices.map((v) => ({ id: v.id, at: v.start, words: fixWords(v.id, PICKS[v.id].words) }));
const WORDS0: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => ({ w: w.w, a: w.a + v.at, b: Math.min(w.b + v.at + 0.25, (ws[i + 1]?.a ?? w.b + 0.4) + v.at) })));
/** a word shown for under 0.2 s is joined to the next one in the same line (two words on one caption), so nothing flashes past unread */
export const WORDS: Word[] = WORDS0.reduce<Word[]>((o, w) => { const l = o[o.length - 1] as (Word & { join?: boolean }) | undefined; if (l && l.join) { o[o.length - 1] = { w: l.w + " " + w.w, a: l.a, b: w.b }; } else o.push({ ...w });
  const m = o[o.length - 1] as Word & { join?: boolean }; m.join = m.b - m.a < 0.2; return o; }, []);
export const END = (TL as { end: number }).end;
/** a speaker's mouth (0-1) at film time T: open while one of their words is spoken */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) { const a = w.a + v.at, b = w.b + v.at; if (T >= a && T < b) return 0.35 + 0.65 * Math.abs(Math.sin((T - a) * 16)); } return 0; };

// ---- the cast ----
/** Hannibal (no line): a bronze cuirass, a red cloak (props.ts cloak, behind him), a crested bronze helmet (props.ts crest), a curly dark
 *  beard and no moustache */
export const HANNIBAL: Outfit = { jacket: "#b08a48", pants: "#8a2c22", boots: "#5a3e26", hat: "helmet", cap: "#c49a44", build: "adult", skin: "#c99068", beard: "#2a1a10", head: 1.05 };
/** the tribal elder (no line): grey hair and beard, a brown wool tunic, a fur over his shoulders (props.ts fur) */
export const ELDER: Outfit = { jacket: "#6a5a44", pants: "#5a4c3a", boots: "#3a2c20", hat: "hair", hair: "#d9d4ca", beard: "#d0cac0", build: "stout", skin: "#e2b28e", head: 1.02 };
/** the tribesman (Daniel, "...What is that?"): fair hair in two braids (props.ts braids), a fur cloak, a green-brown tunic */
export const TRIBESMAN: Outfit = { jacket: "#5e6a44", pants: "#4e4a36", boots: "#3a2c20", hat: "hair", hair: "#e0c070", build: "adult", skin: "#f0c8a6", head: 1.04 };
/** the young soldier (Will, "Is that Italy?"): skinny, a plain bronze helmet, an ochre tunic */
export const YOUNG: Outfit = { jacket: "#b8864e", pants: "#e8b890", boots: "#5a3e26", hat: "helmet", cap: "#b8893a", build: "kid", skin: "#f0c8a8", head: 1.1 };
/** the two sappers (shots 17, 18): bronze helmets; one stout in brown, one in faded blue */
export const SAPPER_A: Outfit = { jacket: "#7a5a3a", pants: "#d8a882", boots: "#4a3422", hat: "helmet", cap: "#a87a30", build: "stout", skin: "#d49a70", beard: "#3a2a1a" };
export const SAPPER_B: Outfit = { jacket: "#5a6a7a", pants: "#e0b48c", boots: "#4a3422", hat: "helmet", cap: "#c09040", build: "adult", skin: "#c88c64" };
/** the column's soldiers: tunics in several colours, bronze helmets, skins of many lands */
export const SOLDIER = (i: number): Outfit => ({ jacket: ["#b0885a", "#a07a50", "#8a4a32", "#6a6a52", "#b89464"][i % 5], pants: ["#e2b48c", "#c88c64", "#e8c0a0"][i % 3], boots: "#5a3e26", hat: "helmet", cap: ["#b8893a", "#a87a30", "#c09040"][i % 3], build: i % 4 === 3 ? "stout" : "adult", skin: ["#d8a27a", "#a8704a", "#e0b088", "#8a5a3a", "#c89068"][i % 5], beard: i % 3 === 1 ? "#2a1a10" : undefined });
/** the mountain tribesmen on the heights: furs and wool, bare heads or hoods */
export const TRIBE = (i: number): Outfit => ({ jacket: ["#5e6a44", "#6a5040", "#7a6a50"][i % 3], pants: "#4e4a36", boots: "#3a2c20", hat: i % 2 ? "hood" : "hair", cap: "#6a5a44", hair: ["#e0c070", "#8a5a30", "#c09050"][i % 3], build: "adult", skin: ["#f0c8a6", "#e8b896", "#f4d0b0"][i % 3] });
export const HH = 1.8, EH = 1.72, TH = 1.78, YH = 1.62, SAH = 1.76, SBH = 1.8, SOH = 1.76;      // (heights: Hannibal, elder, tribesman, young soldier, sappers, soldiers)
