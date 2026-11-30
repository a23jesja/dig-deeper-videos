// The Pig War: the voice's words on the timeline, the cast's looks, and the props and effects in toon style, each outlined like the figures.
// Props take picture px unless said otherwise. Effects always come after their cause.
import { Pen, INK, GOLD, type Outfit } from "../emu/toon";
import type { P2, Word } from "./engine";
import TL from "../../../voice/pig-war/timeline.json";
import N1 from "../../../voice/pig-war/n1/pick.json";
import N2 from "../../../voice/pig-war/n2/pick.json";
import N3 from "../../../voice/pig-war/n3/pick.json";
import N4 from "../../../voice/pig-war/n4/pick.json";
import D5 from "../../../voice/pig-war/d5/pick.json";
import N6 from "../../../voice/pig-war/n6/pick.json";
import N7 from "../../../voice/pig-war/n7/pick.json";
import N8 from "../../../voice/pig-war/n8/pick.json";
import N9 from "../../../voice/pig-war/n9/pick.json";
import N10 from "../../../voice/pig-war/n10/pick.json";
import N11 from "../../../voice/pig-war/n11/pick.json";
import W12 from "../../../voice/pig-war/w12/pick.json";
import N13 from "../../../voice/pig-war/n13/pick.json";
import N14 from "../../../voice/pig-war/n14/pick.json";
import N15 from "../../../voice/pig-war/n15/pick.json";
import N16 from "../../../voice/pig-war/n16/pick.json";
import N17 from "../../../voice/pig-war/n17/pick.json";

// ---- the voice ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, n3: N3, n4: N4, d5: D5, n6: N6, n7: N7, n8: N8, n9: N9, n10: N10, n11: N11, w12: W12, n13: N13, n14: N14, n15: N15, n16: N16, n17: N17 } as never;
/** a token the speech recogniser split off ("U" + ".S.") joined back to the word before it, so the caption shows "U.S." */
const joinDots = (ws: Word[]): Word[] => ws.reduce<Word[]>((o, w) => { if (o.length && w.w.startsWith(".")) { const l = o[o.length - 1]; o[o.length - 1] = { w: (l.w + w.w).replace(/^U\.S$/, "U.S."), a: l.a, b: w.b }; } else o.push({ ...w }); return o; }, []);
export const VOICE = (TL as { voices: { id: string; start: number }[] }).voices.map((v) => ({ id: v.id, at: v.start, words: joinDots(PICKS[v.id].words) }));
const WORDS0: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => ({ w: w.w, a: w.a + v.at, b: Math.min(w.b + v.at + 0.25, (ws[i + 1]?.a ?? w.b + 0.4) + v.at) })));
/** a word shown for under 0.2 s is joined to the next one in the same line (two words on one caption), so nothing flashes past unread */
export const WORDS: Word[] = WORDS0.reduce<Word[]>((o, w) => { const l = o[o.length - 1]; if (l && (l as Word & { join?: boolean }).join) { o[o.length - 1] = { w: l.w + " " + w.w, a: l.a, b: w.b }; } else o.push({ ...w }); const m = o[o.length - 1]; (m as Word & { join?: boolean }).join = m.b - m.a < 0.2 && !/[.?!]$/.test(m.w); return o; }, []);
export const END = (TL as { end: number }).end;
/** a speaker's mouth (0-1) at film time T: open while one of their words is spoken */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) { const a = w.a + v.at, b = w.b + v.at; if (T >= a && T < b) return 0.35 + 0.65 * Math.abs(Math.sin((T - a) * 16)); } return 0; };

// ---- the cast (each a different-looking person on the same skeleton; the moustache stays Sir Digsworth's) ----
/** Lyman Cutlar, the farmer (Daniel): young and lanky, a battered straw hat, a patched shirt, braces */
export const CUTLAR: Outfit = { jacket: "#d8c8a0", pants: "#5a6a8a", boots: "#4a3324", hat: "slouch", cap: "#d8b868", buttons: "#8a6a4a", patch: "#b0784a", belt: null, build: "adult", skin: "#f2c6a0", hair: "#c8a050" };
/** the Hudson's Bay Company's farm manager (Charles Griffin; no line): portly, grey side-whiskers, a top hat, a brown tweed coat */
export const MANAGER: Outfit = { jacket: "#7a5a3a", pants: "#5a4a3a", boots: "#2a2220", hat: "tophat", cap: "#2a2228", whiskers: "#9a9a96", buttons: "#c9a23a", build: "stout", skin: "#f4c8a8" };
/** the young US soldier (Will): small and freckled, a navy kepi too big for him, a blue jacket */
export const YOUNGSOL: Outfit = { jacket: "#3a4e86", pants: "#7a8ab0", boots: "#2a2220", hat: "peaked", cap: "#26325a", buttons: "#d9b05a", belt: "#2a2220", build: "kid", skin: "#f4caa4" };
/** the old British admiral (Robert Baynes; no line): a navy officer's peaked cap, white side-whiskers, a dark blue coat, gold epaulettes (white hair read as an egg on a phone: sweep A) */
export const ADMIRAL: Outfit = { jacket: "#1e2a4e", pants: "#f0ece0", boots: "#1a171d", hat: "peaked", cap: "#f4f2ea", whiskers: "#eeeeea",      // (the Royal Navy's white summer cap cover: not the US soldier's navy kepi)
   buttons: GOLD, build: "stout", skin: "#f2c4a8" };
/** the Kaiser (Wilhelm I, 1872; no line): white hair and a white beard, a Prussian-blue tunic; his spiked helmet is on the desk */
export const KAISER: Outfit = { jacket: "#1f3466", pants: "#1a1a22", boots: "#141218", hat: null, beard: "#ecece8", whiskers: "#ecece8", buttons: GOLD, build: "adult", skin: "#f0c4a4" };      // (bald on top, as Wilhelm I was; white whiskers into his beard)
/** US soldiers in the wide shots: blue jackets, navy kepis */
export const usSoldier = (i: number): Outfit => ({ jacket: ["#34487e", "#3a4e86", "#2e4276"][i % 3], pants: "#7a8ab0", boots: "#2a2220", hat: "peaked", cap: "#26325a", buttons: "#d9b05a", belt: "#2a2220", build: i % 4 === 1 ? "stout" : "adult", skin: ["#f2c6a0", "#e8b48e", "#f4caa4", "#c99067"][i % 4] });
/** a British marine: a red coat, a white belt, a dark shako */
export const MARINE: Outfit = { jacket: "#b8262c", pants: "#2a2630", boots: "#1a171d", hat: "shako", cap: "#1a1a22", belt: "#f1efe6", buttons: GOLD, build: "adult" };
void INK; void Pen;
