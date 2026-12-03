// The tulip mania 1637 (Emu look): the voice's words on the timeline and the cast's looks (each a different-looking person on the same
// skeleton; the cap, monocle and moustache stay Sir Digsworth's, and Sir does not appear; beards have no moustache). Anne Goldgar, a living
// person, is never drawn: hands only. The Victorian reader is nobody in particular and is never named. The tall black hats and the white
// collars of the 1630s are drawn by the film (props of the cast: film.tsx hatFx), since the toon's own brimmed hat carries a badge.
import { type Outfit } from "../emu/toon";
import type { Word } from "./engine";
import TL from "../../../voice/tulip-mania/timeline.json";
import N1 from "../../../voice/tulip-mania/n1/pick.json";
import N2 from "../../../voice/tulip-mania/n2/pick.json";
import N3 from "../../../voice/tulip-mania/n3/pick.json";
import N4 from "../../../voice/tulip-mania/n4/pick.json";
import N5 from "../../../voice/tulip-mania/n5/pick.json";
import W6 from "../../../voice/tulip-mania/w6/pick.json";
import N7 from "../../../voice/tulip-mania/n7/pick.json";
import N8 from "../../../voice/tulip-mania/n8/pick.json";
import N9 from "../../../voice/tulip-mania/n9/pick.json";
import D10 from "../../../voice/tulip-mania/d10/pick.json";
import N11 from "../../../voice/tulip-mania/n11/pick.json";
import N12 from "../../../voice/tulip-mania/n12/pick.json";
import N13 from "../../../voice/tulip-mania/n13/pick.json";
import N14 from "../../../voice/tulip-mania/n14/pick.json";
import N15 from "../../../voice/tulip-mania/n15/pick.json";
import N16 from "../../../voice/tulip-mania/n16/pick.json";

// ---- the voice: George narrates, Will is the young tulip trader (w6), Daniel the old merchant (d10) ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, n3: N3, n4: N4, n5: N5, w6: W6, n7: N7, n8: N8, n9: N9, d10: D10, n11: N11, n12: N12, n13: N13, n14: N14, n15: N15, n16: N16 } as never;
/** the captions carry the script's own spelling: the recogniser writes the historian's name as it sounds and the numbers as figures (the
 *  script allows 1630s, 1637 and 1841 as figures; "ten" stays a word); a line's first word gets its capital back */
const SPELL: [RegExp, string][] = [[/^Goldga+r?d?$/i, "Goldgar"], [/^10$/, "ten"], [/^Great$/, "great"], [/^Ruin$/, "ruin"]];
const fixWords = (ws: Word[]): Word[] => ws.map((w, i) => { let s = w.w; const end = s.match(/[.,!?]+$/)?.[0] ?? ""; for (const [re, to] of SPELL) if (re.test(s.replace(/[.,!?]+$/, ""))) s = to + end; if (i === 0) s = s.charAt(0).toUpperCase() + s.slice(1); return { ...w, w: s }; });
export const VOICE = (TL as { voices: { id: string; start: number }[] }).voices.map((v) => ({ id: v.id, at: v.start, words: fixWords(PICKS[v.id].words) }));
const WORDS0: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => ({ w: w.w, a: w.a + v.at, b: Math.min(w.b + v.at + 0.25, (ws[i + 1]?.a ?? w.b + 0.4) + v.at) })));
/** a word shown for under 0.2 s is joined to the next one in the same line (two words on one caption), so nothing flashes past unread */
export const WORDS: Word[] = WORDS0.reduce<Word[]>((o, w) => { const l = o[o.length - 1] as (Word & { join?: boolean }) | undefined; if (l && l.join) { o[o.length - 1] = { w: l.w + " " + w.w, a: l.a, b: w.b }; } else o.push({ ...w });
  const m = o[o.length - 1] as Word & { join?: boolean }; m.join = m.b - m.a < 0.2; return o; }, []);
WORDS[0] = { ...WORDS[0], a: 0 };      // (the first word is on screen from frame 1)
export const END = (TL as { end: number }).end;
/** a speaker's mouth (0-1) at film time T: open while one of their words is spoken */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) { const a = w.a + v.at, b = w.b + v.at; if (T >= a && T < b) return 0.35 + 0.65 * Math.abs(Math.sin((T - a) * 16)); } return 0; };

// ---- the cast ----
/** the young tulip trader (Will): skinny, brown hair under a wide black hat too big for him with a feather, a black doublet, a white collar */
export const TRADER: Outfit = { jacket: "#2e2e36", pants: "#26262c", boots: "#16161a", hat: "hair", hair: "#8a5a2e", build: "adult", skin: "#f4ceae", buttons: "#c8ccd4", head: 1.04 };
/** the old merchant (Daniel): portly, a grey beard, grey hair, a black suit, a wide white flat collar */
export const MERCHANT: Outfit = { jacket: "#26262c", pants: "#222228", boots: "#16161a", hat: "hair", hair: "#b4b4ae", beard: "#bcbcb6", build: "stout", skin: "#eec2a0", buttons: "#8a8e96" };
/** the tall collector (no line): a dark green doublet, a red sash, a black hat */
export const COLLECTOR1: Outfit = { jacket: "#2f4a3a", pants: "#26262c", boots: "#16161a", hat: "hair", hair: "#3a2a1e", sash: "#a8322e", build: "adult", skin: "#f0c8a8", buttons: "#d8b85a" };
/** the short collector (no line): a plum doublet, fair hair, a plumed hat */
export const COLLECTOR2: Outfit = { jacket: "#6a3a5a", pants: "#3a2a36", boots: "#16161a", hat: "hair", hair: "#c8a45a", build: "stout", skin: "#f2ccac", buttons: "#d8b85a", head: 1.06 };
/** the buyer at the door and in the tavern (no line): round, a brown coat, a tall hat */
export const BUYER: Outfit = { jacket: "#7a5232", pants: "#4a3626", boots: "#1e1a16", hat: "hair", hair: "#5a3a22", build: "stout", skin: "#e8b896", buttons: "#d8b85a" };
/** the reader of 1841 (no line, nobody in particular): a dark blue frock coat, dark hair, small spectacles */
export const READER: Outfit = { jacket: "#2e3a5a", pants: "#3a3a44", boots: "#16161a", hat: "hair", hair: "#4a3222", build: "adult", skin: "#f0c8a8", buttons: "#c8a24a" };
export const TRH = 1.66, MEH = 1.72, C1H = 1.9, C2H = 1.56, BUH = 1.7, REH = 1.78;
