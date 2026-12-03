// The War of Jenkins' Ear 1739 (Emu look): the voice's words on the timeline and the cast's looks (each a different-looking person on the same
// skeleton; the cap, monocle and moustache stay Sir Digsworth's, and Sir does not appear; beards have no moustache). Admiral Vernon is not
// drawn. The hats and wigs are the toon's own from the approved pirate films (tricorn, tie wig, full wig, knitted cap, bandana); the film
// adds a wig's side curls, a tarred pigtail, a plume and an apron (film.tsx).
import { type Outfit } from "../emu/toon";
import type { Word } from "./engine";
import TL from "../../../voice/jenkins-ear/timeline.json";
import N1 from "../../../voice/jenkins-ear/n1/pick.json";
import N2 from "../../../voice/jenkins-ear/n2/pick.json";
import N3 from "../../../voice/jenkins-ear/n3/pick.json";
import N4 from "../../../voice/jenkins-ear/n4/pick.json";
import N5 from "../../../voice/jenkins-ear/n5/pick.json";
import N6 from "../../../voice/jenkins-ear/n6/pick.json";
import N7 from "../../../voice/jenkins-ear/n7/pick.json";
import D8 from "../../../voice/jenkins-ear/d8/pick.json";
import N9 from "../../../voice/jenkins-ear/n9/pick.json";
import N10 from "../../../voice/jenkins-ear/n10/pick.json";
import N11 from "../../../voice/jenkins-ear/n11/pick.json";
import W12 from "../../../voice/jenkins-ear/w12/pick.json";
import N13 from "../../../voice/jenkins-ear/n13/pick.json";
import N14 from "../../../voice/jenkins-ear/n14/pick.json";
import N15 from "../../../voice/jenkins-ear/n15/pick.json";
import N16 from "../../../voice/jenkins-ear/n16/pick.json";
import N17 from "../../../voice/jenkins-ear/n17/pick.json";
import N18 from "../../../voice/jenkins-ear/n18/pick.json";
import N19 from "../../../voice/jenkins-ear/n19/pick.json";

// ---- the voice: George narrates, Daniel is the old Member of Parliament (d8), Will the young sailor (w12) ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, n3: N3, n4: N4, n5: N5, n6: N6, n7: N7, d8: D8, n9: N9, n10: N10, n11: N11, w12: W12, n13: N13, n14: N14, n15: N15, n16: N16, n17: N17, n18: N18, n19: N19 } as never;
/** the captions carry the script's own spelling: the recogniser writes the numbers as figures and the place names as they sound; a line's
 *  first word gets its capital back */
const SPELL: [RegExp, string][] = [[/^1731$/, "1731"], [/^Porto ?bell?o$/i, "Portobelo"], [/^Cart[ah]+[gh]ena$/i, "Cartagena"], [/^6$/, "six"], [/^7$/, "Seven"], [/^Greenwich$/i, "Greenwich"], [/^Jenkins'?s?$/i, "Jenkins"], [/^doubted$/i, "doubt it"], [/^Museum$/, "museum"]];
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
/** Robert Jenkins in 1731 (no line): stocky, weathered, his own dark hair in a tarred pigtail (the film draws it), a blue sea coat */
export const JENKINS: Outfit = { jacket: "#2e4468", pants: "#d8d0b8", boots: "#1e1a16", hat: "hair", hair: "#3a2a1e", build: "stout", skin: "#dca882", buttons: "#d8b85a" };
/** Jenkins in 1738 (no line): older, a long grey wig (the film adds its side curls), a brown coat */
export const JENKINS38: Outfit = { jacket: "#6a4a32", pants: "#3a3028", boots: "#1e1a16", hat: "fullwig", hair: "#a8a49a", build: "stout", skin: "#dca882", buttons: "#d8b85a" };
/** the Spanish captain (no line): tall, a black tricorn with a red plume, a red sash, a pointed black beard, a white coat faced blue */
export const SPANIARD: Outfit = { jacket: "#e8e2d2", pants: "#2e3a5e", boots: "#16161a", hat: "tricorn", sash: "#b8282e", beard: "#22201e", build: "adult", skin: "#e2b088", buttons: "#d8b85a" };
/** the old Member of Parliament (Daniel): round, a white full wig (the film adds its side curls), small spectacles, a plum coat */
export const MEMBER: Outfit = { jacket: "#5a2e4a", pants: "#2e2a30", boots: "#16161a", hat: "fullwig", hair: "#eeeae2", build: "stout", skin: "#f0c8a8", buttons: "#d8b85a", head: 1.05 };
/** the young sailor (Will): small, a red knitted cap too big for him, a blue jacket */
export const SAILOR: Outfit = { jacket: "#3a5e8e", pants: "#e2dcc8", boots: "#1e1a16", hat: "beanie", cap: "#c8322e", build: "adult", skin: "#f4ceae", buttons: "#e8e4d8", head: 1.08 };
/** the news seller (no line): thin, a battered black tricorn with no feather, a patched brown coat */
export const SELLER: Outfit = { jacket: "#7a5a3a", pants: "#4a4238", boots: "#1e1a16", hat: "tricorn", feather: false, build: "adult", skin: "#f0c8a8", buttons: "#8a7a5a", hair: "#6a4a2e" };
/** the medal maker (no line): a bald crown with a grey fringe, small spectacles, shirt sleeves, a leather apron (the film draws it) */
export const MAKER: Outfit = { jacket: "#d8d2c0", pants: "#4a4238", boots: "#1e1a16", hat: "fringe", hair: "#b8b4ac", build: "stout", skin: "#eec2a0", buttons: "#d8d2c0" };
/** two men in the coffeehouse (no line): a tie wig and a green coat; a tricorn and a grey coat */
export const COFFEE1: Outfit = { jacket: "#3e5a44", pants: "#2e2a30", boots: "#16161a", hat: "tiewig", build: "stout", skin: "#f0c8a8", buttons: "#d8b85a" };
export const COFFEE2: Outfit = { jacket: "#5a5e6a", pants: "#2e2a30", boots: "#16161a", hat: "tricorn", feather: false, build: "adult", skin: "#e8b896", buttons: "#c8ccd4", hair: "#4a3222" };
/** the Spanish coast guards over the rail (no line): a blue bandana, a dark knitted cap, bare-headed */
export const GUARD1: Outfit = { jacket: "#e8e2d2", pants: "#2e3a5e", boots: "#16161a", hat: "bandana", cap: "#2e4a7a", build: "adult", skin: "#d8a47a", buttons: "#d8b85a" };
export const GUARD2: Outfit = { jacket: "#d8d0bc", pants: "#2e3a5e", boots: "#16161a", hat: "beanie", cap: "#3a3a44", build: "stout", skin: "#e2b088", buttons: "#d8b85a", beard: "#3a2a1e" };
export const GUARD3: Outfit = { jacket: "#e8e2d2", pants: "#2e3a5e", boots: "#16161a", hat: "hair", hair: "#22201e", build: "adult", skin: "#d8a47a", buttons: "#d8b85a" };
/** three Londoners on the quay (no line): a tie wig, a bonnet, bare-headed (each holds a hat at the chest) */
export const TOWN1: Outfit = { jacket: "#3a4a6e", pants: "#2e2a30", boots: "#16161a", hat: "tiewig", build: "adult", skin: "#f0c8a8", buttons: "#d8b85a" };
export const TOWN2: Outfit = { jacket: "#8a4a3a", pants: "#3a3028", boots: "#16161a", hat: "bonnet", dress: "#8a4a3a", build: "adult", skin: "#f2ccac" };
export const TOWN3: Outfit = { jacket: "#5a5a3a", pants: "#3a3028", boots: "#16161a", hat: "hair", hair: "#8a5a2e", build: "stout", skin: "#e8b896", buttons: "#8a7a5a" };
export const JKH = 1.72, SPH = 1.9, MBH = 1.7, SAH = 1.55, SEH = 1.75, MKH = 1.7, C1H = 1.72, C2H = 1.8, GH = 1.74, T1H = 1.78, T2H = 1.62, T3H = 1.7;
