// The Toledo War 1835 (Emu look): the voice's words on the timeline and the cast's looks (each a different-looking person on the same
// skeleton; the cap, monocle and moustache stay Sir Digsworth's, and Sir does not appear; beards have no moustache). Stevens T. Mason and
// Andrew Jackson are drawn as plain toon figures (a boyish governor with dark curls; a tall man with swept-up white hair), no likeness.
// The round hats, the high collar and the white hair are drawn by the film (film.tsx): the toon's own brimmed hat carries a badge.
import { type Outfit } from "../emu/toon";
import type { Word } from "./engine";
import TL from "../../../voice/toledo-war/timeline.json";
import N1 from "../../../voice/toledo-war/n1/pick.json";
import N2 from "../../../voice/toledo-war/n2/pick.json";
import N3 from "../../../voice/toledo-war/n3/pick.json";
import W4 from "../../../voice/toledo-war/w4/pick.json";
import N5 from "../../../voice/toledo-war/n5/pick.json";
import N6 from "../../../voice/toledo-war/n6/pick.json";
import D7 from "../../../voice/toledo-war/d7/pick.json";
import N8 from "../../../voice/toledo-war/n8/pick.json";
import N9 from "../../../voice/toledo-war/n9/pick.json";
import N10 from "../../../voice/toledo-war/n10/pick.json";
import N11 from "../../../voice/toledo-war/n11/pick.json";
import N12 from "../../../voice/toledo-war/n12/pick.json";
import N13 from "../../../voice/toledo-war/n13/pick.json";
import N14 from "../../../voice/toledo-war/n14/pick.json";
import N15 from "../../../voice/toledo-war/n15/pick.json";
import N16 from "../../../voice/toledo-war/n16/pick.json";

// ---- the voice: George narrates, Will is the young Michigan militiaman (w4), Daniel the older Ohio surveyor (d7) ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, n3: N3, w4: W4, n5: N5, n6: N6, d7: D7, n8: N8, n9: N9, n10: N10, n11: N11, n12: N12, n13: N13, n14: N14, n15: N15, n16: N16 } as never;
/** the captions carry the script's own spelling: the recogniser writes the numbers as figures and the names as they sound; a line's first
 *  word gets its capital back */
const SPELL: [RegExp, string][] = [[/^20s$/i, "twenties"], [/^Too$/, "Two"], [/^two$/, "Two"], [/^1835$/, "1835"]];
const fixWords = (ws: Word[], id: string): Word[] => ws.map((w, i) => { let s = w.w; const end = s.match(/[.,!?]+$/)?.[0] ?? ""; for (const [re, to] of SPELL) if (re.test(s.replace(/[.,!?]+$/, "")) && !(to === "Two" && id !== "n9" && id !== "n10")) s = to + end; if (i === 0) s = s.charAt(0).toUpperCase() + s.slice(1); return { ...w, w: s }; });
export const VOICE = (TL as { voices: { id: string; start: number }[] }).voices.map((v) => ({ id: v.id, at: v.start, words: fixWords(PICKS[v.id].words, v.id) }));
const WORDS0: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => ({ w: w.w, a: w.a + v.at, b: Math.min(w.b + v.at + 0.25, (ws[i + 1]?.a ?? w.b + 0.4) + v.at) })));
/** a word shown for under 0.2 s is joined to the next one in the same line (two words on one caption), so nothing flashes past unread */
export const WORDS: Word[] = WORDS0.reduce<Word[]>((o, w) => { const l = o[o.length - 1] as (Word & { join?: boolean }) | undefined; if (l && l.join) { o[o.length - 1] = { w: l.w + " " + w.w, a: l.a, b: w.b }; } else o.push({ ...w });
  const m = o[o.length - 1] as Word & { join?: boolean }; m.join = m.b - m.a < 0.2; return o; }, []);
WORDS[0] = { ...WORDS[0], a: 0 };      // (the first word is on screen from frame 1)
export const END = (TL as { end: number }).end;
/** a speaker's mouth (0-1) at film time T: open while one of their words is spoken */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) { const a = w.a + v.at, b = w.b + v.at; if (T >= a && T < b) return 0.35 + 0.65 * Math.abs(Math.sin((T - a) * 16)); } return 0; };

// ---- the cast ----
/** the young Michigan militiaman (Will): small, a round hat too big for him (the film draws it), a red sash, a blue coat */
export const YOUNG: Outfit = { jacket: "#3a5a8a", pants: "#d8d0b8", boots: "#1e1a16", hat: "hair", hair: "#8a5a2e", sash: "#b8282e", build: "adult", skin: "#f4ceae", buttons: "#d8b85a", head: 1.06 };
/** the older Ohioan (Daniel): the surveyor: stocky, grey whiskers, a low brown hat (the film draws it), a tan coat */
export const OLDER: Outfit = { jacket: "#8a6a44", pants: "#4a4238", boots: "#1e1a16", hat: "hair", hair: "#a8a49a", beard: "#b4b0a6", build: "stout", skin: "#e8b896", buttons: "#5a4a36" };
/** the second surveyor (no line): thin, dark hair, a green coat */
export const SURV2: Outfit = { jacket: "#4a6a4a", pants: "#3a3028", boots: "#1e1a16", hat: "hair", hair: "#3a2a1e", build: "adult", skin: "#f0c8a8", buttons: "#8a7a5a" };
/** the militiamen of the two sides (no line): Michigan in blue, Ohio in brown; round hats drawn by the film */
export const MICH: Outfit = { jacket: "#3a5a8a", pants: "#d8d0b8", boots: "#1e1a16", hat: "hair", hair: "#5a3a22", build: "adult", skin: "#f0c8a8", buttons: "#d8b85a" };
export const MICH2: Outfit = { ...MICH, hair: "#2e241e", build: "stout", skin: "#e2b088", beard: "#2e241e" };
export const OHIO: Outfit = { jacket: "#7a5a3a", pants: "#3a3a44", boots: "#1e1a16", hat: "hair", hair: "#6a4a2e", build: "adult", skin: "#eec2a0", buttons: "#c8ccd4" };
export const OHIO2: Outfit = { ...OHIO, hair: "#b8a070", build: "stout", skin: "#f2ccac" };
/** the two officials at the map (no line): Ohio's in black with a top hat; Michigan's in green, bare-headed, a fringe of hair */
export const OFF_O: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#16161a", hat: "tophat", build: "stout", skin: "#eec2a0", buttons: "#8a8e96" };
export const OFF_M: Outfit = { jacket: "#3e5a44", pants: "#2e2a30", boots: "#16161a", hat: "fringe", hair: "#8a8478", build: "adult", skin: "#f0c8a8", buttons: "#d8b85a" };
/** the boy governor (no line): a boyish face, dark curls, a navy tailcoat, a high white collar (the film draws it) */
export const MASON: Outfit = { jacket: "#26304e", pants: "#c8c0a8", boots: "#16161a", hat: "hair", hair: "#2e2420", build: "adult", skin: "#f6d2b4", buttons: "#d8b85a", head: 1.08 };
/** the Michigan deputy (no line): tall, a long brown coat, a star on it (the film draws it), a tall hat; bare-headed after */
export const DEPUTY: Outfit = { jacket: "#5a4632", pants: "#3a3028", boots: "#1e1a16", hat: "tophat", build: "adult", skin: "#f0c8a8", buttons: "#3a2a1e", hair: "#5a3a22" };
export const DEPUTY_PALE: Outfit = { ...DEPUTY, hat: "hair", skin: "#f6ead8" };
/** Two Stickney (no line): a young Toledo man: fair hair, a rust waistcoat; his older brother One: the same colours, whiskers, taller */
export const TWO: Outfit = { jacket: "#9a4a32", pants: "#4a4238", boots: "#1e1a16", hat: "hair", hair: "#c8a45a", build: "adult", skin: "#f2ccac", buttons: "#d8b85a" };
export const ONE: Outfit = { ...TWO, beard: "#c0a060", build: "stout" };
/** President Jackson (no line): tall, white hair swept up (the film adds its height), a black coat */
export const JACKSON: Outfit = { jacket: "#26262c", pants: "#26262c", boots: "#16161a", hat: "hair", hair: "#f0f0ec", build: "adult", skin: "#eec8a8", buttons: "#3a3a44" };
/** the Michigan man in the Upper Peninsula (no line): a red shirt, a wide hat and a fur collar (the film draws them) */
export const UPMAN: Outfit = { jacket: "#b03a2e", pants: "#4a4238", boots: "#2a2220", hat: "hair", hair: "#5a3a22", beard: "#5a3a22", build: "stout", skin: "#e8b896", buttons: "#3a2a1e" };
export const YH = 1.58, OH = 1.7, S2H = 1.8, MH = 1.74, OFH = 1.74, MAH = 1.66, DEH = 1.9, TWH = 1.72, ONH = 1.64, JAH = 1.88, UPH = 1.74;
