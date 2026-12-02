// The 1904 Olympic marathon (Emu look): the voice's words on the timeline and the cast's looks (each a different-looking person on the same
// skeleton; the cap, monocle and moustache stay Sir Digsworth's, and Sir does not appear). Drawn by the film where the rig has none: the boy's
// straw boater (props.ts), the trainer's bow tie.
import { type Outfit } from "../emu/toon";
import type { Word } from "./engine";
import TL from "../../../voice/marathon-1904/timeline.json";
import N1 from "../../../voice/marathon-1904/n1/pick.json";
import N2 from "../../../voice/marathon-1904/n2/pick.json";
import N3 from "../../../voice/marathon-1904/n3/pick.json";
import D4 from "../../../voice/marathon-1904/d4/pick.json";
import N5 from "../../../voice/marathon-1904/n5/pick.json";
import N6 from "../../../voice/marathon-1904/n6/pick.json";
import N7 from "../../../voice/marathon-1904/n7/pick.json";
import N8 from "../../../voice/marathon-1904/n8/pick.json";
import N9 from "../../../voice/marathon-1904/n9/pick.json";
import N10 from "../../../voice/marathon-1904/n10/pick.json";
import W11 from "../../../voice/marathon-1904/w11/pick.json";
import N13 from "../../../voice/marathon-1904/n13/pick.json";
import N14 from "../../../voice/marathon-1904/n14/pick.json";
import N15 from "../../../voice/marathon-1904/n15/pick.json";

// ---- the voice ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, n3: N3, d4: D4, n5: N5, n6: N6, n7: N7, n8: N8, n9: N9, n10: N10, w11: W11, n13: N13, n14: N14, n15: N15 } as never;
/** the recogniser's spellings put back to the script's words on the captions: "Lorz" (the voice says it the British way, "Laws"), the
 *  driver's and the boy's questions and shout, the script's sentence breaks; the captions keep the numerals (1904), as in the earlier films */
const FIX: Record<string, Record<string, string>> = { n3: { "Law's": "Lorz" }, d4: { "way.": "way?" }, n6: { "out,": "out." }, w11: { "Mr.": "Mister,", "race.": "race!" }, n13: { "stand,": "stand." }, n14: { "Laws.": "Lorz?", "Briefly,": "Briefly." }, n9: { "Brandy.": "brandy." } };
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
/** Fred Lorz: tall and thin, curly dark hair, a white vest, dark trousers (no line) */
export const LORZ: Outfit = { jacket: "#f2efe6", pants: "#4a4a52", boots: "#2a2420", hat: "hair", hair: "#2a1a12", build: "adult", skin: "#f0c8a8", head: 1.02 };
/** the driver (Daniel, "Going my way?"): stocky, a full brown beard, a leather cap, a tan duster */
export const DRIVER: Outfit = { jacket: "#b89a6a", pants: "#6a5a44", boots: "#3a2a1e", hat: "coif", cap: "#5a3c26", build: "stout", skin: "#e8b48e", beard: "#5a3a22" };
/** Thomas Hicks: short and wiry, thin light hair, pale, a grey vest */
export const HICKS: Outfit = { jacket: "#a4a49c", pants: "#3a3a42", boots: "#2a2420", hat: "hair", hair: "#a07a52", build: "adult", skin: "#f6dcc8", head: 1.0 };
/** the trainer (no line): big, bald, a waistcoat over a white shirt */
export const TRAINER: Outfit = { jacket: "#6a4a32", pants: "#4a4038", boots: "#2a2420", hat: null, build: "stout", skin: "#e8b896", buttons: "#d8b04a" };
/** Félix Carvajal (no line): short and slim, black hair under a beret, a long-sleeved shirt, cut-off trousers, street shoes (OLY) */
export const CARVAJAL: Outfit = { jacket: "#e6e0d2", pants: "#3e3e4c", boots: "#4a3020", hat: "beret", cap: "#2a2a32", hair: "#1a1410", build: "adult", skin: "#d4a07a", head: 1.0 };
/** the boy spectator (Will, "Mister, you're in a race!"): braces, freckles, a straw boater drawn by the film */
export const BOY: Outfit = { jacket: "#e8dcc4", pants: "#5a4a3a", boots: "#3a2a1e", hat: "hair", hair: "#a0602a", build: "kid", skin: "#f6d2b4", head: 1.1 };
/** officials: dark suits and hats */
export const OFFICIAL = (i: number): Outfit => ({ jacket: ["#2e2e38", "#3a3428", "#2a3440"][i % 3], pants: "#2a2a2e", boots: "#1e1e20", hat: i % 2 ? "tophat" : "slouch", cap: "#1e1e22", build: i % 2 ? "stout" : "adult", skin: ["#f0c8a8", "#e0b088", "#d8a27a"][i % 3] });
/** spectators and other runners: 1904 dress, varied */
export const CROWD = (i: number): Outfit => ({ jacket: ["#7a5a3a", "#3a4a5a", "#8a3a2a", "#5a6a4a", "#e8e0d0"][i % 5], pants: ["#3a3a42", "#5a4a3a", "#2a2a30"][i % 3], boots: "#2a2420", hat: ["slouch", "tophat", "hair", "bonnet", "beret"][i % 5], cap: ["#3a3028", "#1e1e22", "#2a2420", "#d8c8a0", "#2a2a32"][i % 5], hair: ["#2a1a12", "#8a6a4a", "#c09050"][i % 3], dress: i % 5 === 3 ? "#8a5a6a" : undefined, build: i % 4 === 2 ? "stout" : "adult", skin: ["#f0c8a8", "#e0b088", "#d8a27a", "#c89068", "#f4d4bc"][i % 5] });
export const RUNNER = (i: number): Outfit => ({ jacket: ["#f2efe6", "#e8d8b0", "#c8d0e0", "#e0e0d8"][i % 4], pants: ["#3a3a42", "#5a4a3a", "#2a2a30"][i % 3], boots: "#2a2420", hat: "hair", hair: ["#2a1a12", "#8a6a4a", "#c09050", "#4a3020"][i % 4], build: "adult", skin: ["#f0c8a8", "#e0b088", "#d8a27a", "#c89068"][i % 4] });
export const LH = 1.8, HH = 1.68, TRH = 1.78, CH = 1.55, BH = 1.3, OH = 1.75, DRH = 1.75;      // (heights: Lorz, Hicks, trainer, Carvajal (5-foot, OLY), boy, officials, driver)
