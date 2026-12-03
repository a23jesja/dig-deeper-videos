// Operation Mincemeat 1943 (Emu look): the voice's words on the timeline and the cast's looks (each a different-looking person on the same
// skeleton; the cap, monocle and moustache stay Sir Digsworth's, and Sir does not appear). Glyndwr Michael is never drawn. Nobody is named on
// screen except his name on a card and the invented Major Martin on the ID card. The Germans wear plain grey: no insignia, no flags.
import { type Outfit } from "../emu/toon";
import type { Word } from "./engine";
import TL from "../../../voice/mincemeat/timeline.json";
import N1 from "../../../voice/mincemeat/n1/pick.json";
import N2 from "../../../voice/mincemeat/n2/pick.json";
import N3 from "../../../voice/mincemeat/n3/pick.json";
import N4 from "../../../voice/mincemeat/n4/pick.json";
import N5 from "../../../voice/mincemeat/n5/pick.json";
import N6 from "../../../voice/mincemeat/n6/pick.json";
import D7 from "../../../voice/mincemeat/d7/pick.json";
import N8 from "../../../voice/mincemeat/n8/pick.json";
import N9 from "../../../voice/mincemeat/n9/pick.json";
import N10 from "../../../voice/mincemeat/n10/pick.json";
import N11 from "../../../voice/mincemeat/n11/pick.json";
import N12 from "../../../voice/mincemeat/n12/pick.json";
import W13 from "../../../voice/mincemeat/w13/pick.json";
import N14 from "../../../voice/mincemeat/n14/pick.json";
import N15 from "../../../voice/mincemeat/n15/pick.json";
import N16 from "../../../voice/mincemeat/n16/pick.json";
import N17 from "../../../voice/mincemeat/n17/pick.json";

// ---- the voice: George narrates, Daniel is the older intelligence officer (d7), Will the young German clerk (w13) ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, n3: N3, n4: N4, n5: N5, n6: N6, d7: D7, n8: N8, n9: N9, n10: N10, n11: N11, n12: N12, w13: W13, n14: N14, n15: N15, n16: N16, n17: N17 } as never;
/** the captions carry the script's own spelling: the recogniser writes the name as it sounds ("Glindor": the voice text says "Glyn-door") and
 *  drops the accent; a line's first word gets its capital back */
const SPELL: [RegExp, string][] = [[/^Gl[ie]ndor/i, "Glyndwr"], [/^fianc.+s$/i, "fiancée's"], [/^1943,?$/, "1943"]];
const fixWords = (ws: Word[]): Word[] => ws.map((w, i) => { let s = w.w; for (const [re, to] of SPELL) if (re.test(s.replace(/[.,!?]+$/, ""))) s = to + (s.match(/[.,!?]+$/)?.[0] ?? ""); if (i === 0) s = s.charAt(0).toUpperCase() + s.slice(1); return { ...w, w: s }; });
export const VOICE = (TL as { voices: { id: string; start: number }[] }).voices.map((v) => ({ id: v.id, at: v.start, words: fixWords(PICKS[v.id].words) }));
const WORDS0: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => ({ w: w.w, a: w.a + v.at, b: Math.min(w.b + v.at + 0.25, (ws[i + 1]?.a ?? w.b + 0.4) + v.at) })));
/** a word shown for under 0.2 s is joined to the next one in the same line (two words on one caption), so nothing flashes past unread */
export const WORDS: Word[] = WORDS0.reduce<Word[]>((o, w) => { const l = o[o.length - 1] as (Word & { join?: boolean }) | undefined; if (l && l.join) { o[o.length - 1] = { w: l.w + " " + w.w, a: l.a, b: w.b }; } else o.push({ ...w });
  const m = o[o.length - 1] as Word & { join?: boolean }; m.join = m.b - m.a < 0.2; return o; }, []);
WORDS[0] = { ...WORDS[0], a: 0 };      // (the first word is on screen from frame 1)
export const END = (TL as { end: number }).end;
/** a line's start on the film's clock */
export const lineAt = (id: string) => VOICE.find((v) => v.id === id)!.at;
/** a speaker's mouth (0-1) at film time T: open while one of their words is spoken */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) { const a = w.a + v.at, b = w.b + v.at; if (T >= a && T < b) return 0.35 + 0.65 * Math.abs(Math.sin((T - a) * 16)); } return 0; };

// ---- the cast ----
/** the older intelligence officer (Daniel): tall and thin, grey hair, horn-rimmed glasses, a dark naval jacket with brass buttons */
export const ELDER: Outfit = { jacket: "#22304e", pants: "#1c2640", boots: "#121216", hat: "hair", hair: "#9a9a94", build: "adult", skin: "#efc8a8", buttons: "#d8b85a", head: 0.97 };
/** the second officer (no line): very tall, dark hair, round wire spectacles, an air-force-blue jacket */
export const AIRMAN: Outfit = { jacket: "#5d7696", pants: "#4c627e", boots: "#16161a", hat: "hair", hair: "#3a2a1e", build: "adult", skin: "#f2ccac", buttons: "#c8ccd4" };
/** the submarine's captain (no line): a camel duffel coat, a white-topped peaked cap, a brown beard; seen above the conning tower's rim only */
export const CAPTAIN: Outfit = { jacket: "#b8935c", pants: "#2a3048", boots: "#16161a", hat: "peaked", cap: "#e8e4d8", beard: "#6a4a2e", build: "stout", skin: "#e8b896", buttons: "#5a4630" };
/** the young clerk (Will): a plain grey shirt, slicked fair hair, no insignia of any kind */
export const CLERK: Outfit = { jacket: "#8d9196", pants: "#4c4e54", boots: "#1e1e22", hat: "hair", hair: "#c8a45a", build: "adult", skin: "#f4ceae", buttons: "#6a6e72", head: 1.08 };
/** the man in grey (no line): a plain grey suit, heavy-set, dark hair; his plain grey felt hat is drawn by the film (props.ts fedora: the
 *  toon's own brimmed hat carries a badge), no insignia of any kind */
export const GREYMAN: Outfit = { jacket: "#70747a", pants: "#5c6066", boots: "#1e1e22", hat: "hair", hair: "#2e2620", build: "stout", skin: "#e4b490", buttons: "#4a4e54" };
/** the people on the quay at Huelva (no lines): a fisherman in a blue smock and a red knitted cap, bearded; a man in a white shirt and a straw
 *  hat; a harbour man in a black beret */
export const FISHER: Outfit = { jacket: "#3d5f92", pants: "#4a4038", boots: "#2a2220", hat: "beanie", cap: "#a8322e", beard: "#3a2a1e", build: "adult", skin: "#d8a47e" };
export const STRAW: Outfit = { jacket: "#ece6d4", pants: "#5a4a3a", boots: "#2a2220", hat: "slouch", cap: "#d8b868", build: "stout", skin: "#deac86", buttons: "#b8b0a0" };
export const BOINA: Outfit = { jacket: "#5e6e4c", pants: "#3a3a3e", boots: "#1e1e22", hat: "basque", cap: "#1e1e22", build: "adult", skin: "#e0b08a" };
export const EH = 1.9, AH = 1.98, CAPH = 1.8, CLH = 1.7, GMH = 1.8, QH = 1.75;
/** the rims of the two officers' glasses */
export const HORN = "#2a1e16", WIRE = "#5a5e66";
