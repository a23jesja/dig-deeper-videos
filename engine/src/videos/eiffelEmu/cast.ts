// Eiffel 1925 (Emu look): the voice's words on the timeline (the 23 Nov takes, George and Daniel, placed on the first film's onsets:
// voice/eiffel/timeline-emu.json) and the cast's looks (each a different-looking person on the same skeleton; the cap, monocle and moustache
// stay Sir Digsworth's, and Sir does not appear).
import { type Outfit } from "../emu/toon";
import type { Word } from "./engine";
import TL from "../../../voice/eiffel/timeline-emu.json";
import G19 from "../../../voice/eiffel/g19/pick.json";
import G02 from "../../../voice/eiffel/g02/pick.json";
import G03 from "../../../voice/eiffel/g03/pick.json";
import G04 from "../../../voice/eiffel/g04/pick.json";
import G05 from "../../../voice/eiffel/g05/pick.json";
import G06 from "../../../voice/eiffel/g06/pick.json";
import D01 from "../../../voice/eiffel/d01/pick.json";
import G07 from "../../../voice/eiffel/g07/pick.json";
import G08 from "../../../voice/eiffel/g08/pick.json";
import G09 from "../../../voice/eiffel/g09/pick.json";
import G10 from "../../../voice/eiffel/g10/pick.json";
import G11 from "../../../voice/eiffel/g11/pick.json";
import G12 from "../../../voice/eiffel/g12/pick.json";
import G13 from "../../../voice/eiffel/g13/pick.json";
import G14 from "../../../voice/eiffel/g14/pick.json";
import G15B from "../../../voice/eiffel/g15b/pick.json";
import G16 from "../../../voice/eiffel/g16/pick.json";

// ---- the voice ----
const PICKS: Record<string, { words: Word[] }> = { g19: G19, g02: G02, g03: G03, g04: G04, g05: G05, g06: G06, d01: D01, g07: G07, g08: G08, g09: G09, g10: G10, g11: G11, g12: G12, g13: G13, g14: G14, g15b: G15B, g16: G16 } as never;
/** the recogniser's spellings put back to the script's words on the captions (filled after the medium.en check of every picked take) */
const FIX: Record<string, Record<string, string>> = { d01: { "deliver.": "deliver?" }, g16: { "offers.": "offers?" }, g15b: { "or": "Or", "so": "so," } };
/** by word index, for a line whose words the recogniser got wrong more than once ("One Dealer One" for "One dealer won.") */
const FIXI: Record<string, Record<number, string>> = { g07: { 1: "dealer", 2: "won." }, g12: { 0: "Later,", 2: "con man" } };
const fixWords0 = (id: string, ws: Word[]): Word[] => ws.map((w, i) => { const r = FIXI[id]?.[i] ?? FIX[id]?.[w.w] ?? w.w; return { ...w, w: i === 0 ? r.charAt(0).toUpperCase() + r.slice(1) : r }; });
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
/** the con man (no line): a tall black top hat, a dark frock coat, clean-shaven; the red rosette is drawn by the film from shot 5 */
export const CON: Outfit = { jacket: "#24242c", pants: "#2c2c34", boots: "#141416", hat: "tophat", cap: "#121216", build: "adult", skin: "#f0c8a8", buttons: "#8a8a90" };
/** the young dealer (Daniel, "Do you deliver?"): a beret, a brown work jacket */
export const YOUNG: Outfit = { jacket: "#7a5434", pants: "#4a3e34", boots: "#2a2018", hat: "beret", cap: "#3a2e4a", hair: "#2a1a12", build: "adult", skin: "#f2cdb0" };
/** two other dealers in shot 7: a slouch hat; a stout one in grey */
export const SLOUCH: Outfit = { jacket: "#5a6a4a", pants: "#3a3a32", boots: "#2a2420", hat: "slouch", cap: "#3a3028", build: "adult", skin: "#e0b088" };
export const STOUT: Outfit = { jacket: "#8a8a88", pants: "#5a5a5c", boots: "#2a2420", hat: "hair", hair: "#d0ccc4", build: "stout", skin: "#f0c8a8" };
/** the second dealer (from shot 15): a grey suit, a green fieldcap, grey side-whiskers (the Pig War's opt-in) */
export const SECOND: Outfit = { jacket: "#7a7a82", pants: "#5a5a62", boots: "#222226", hat: "fieldcap", cap: "#4a6a3a", whiskers: "#b8b8b4", build: "adult", skin: "#e8bc98" };
/** the police officer (shot 16): a peaked cap, a blue tunic with brass buttons */
export const OFFICER: Outfit = { jacket: "#2a3a6a", pants: "#1e2440", boots: "#141418", hat: "peaked", cap: "#1e2440", buttons: "#d8b04a", build: "adult", skin: "#e8b896" };
export const CH = 1.85, YH = 1.72, SLH = 1.75, STH = 1.7, SEH = 1.75, OFH = 1.8;      // (heights: the con man tall, the others)
