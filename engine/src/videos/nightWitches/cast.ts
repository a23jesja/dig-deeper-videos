// The Night Witches (batch 2, Short 5): the voice's words on the timeline and the cast's looks (each a different-looking person on the same
// skeleton; the cap, monocle and moustache stay Sir Digsworth's, and Sir does not appear). The women do not speak (the decision: no woman
// voiced by a man or a boy); what the rig has no part for (the pilot's braid and goggles, the navigator's freckles, lashes, the sentry's
// stubble, the young soldier's ears) is drawn by the film over the figure at its head (props.ts, from LAST_HEAD), so toon.ts stays unchanged.
import { type Outfit } from "../emu/toon";
import type { Word } from "../madJack/engine";
import TL from "../../../voice/night-witches/timeline.json";
import N1 from "../../../voice/night-witches/n1/pick.json";
import N2 from "../../../voice/night-witches/n2/pick.json";
import N3 from "../../../voice/night-witches/n3/pick.json";
import N4 from "../../../voice/night-witches/n4/pick.json";
import N5 from "../../../voice/night-witches/n5/pick.json";
import N6 from "../../../voice/night-witches/n6/pick.json";
import N7 from "../../../voice/night-witches/n7/pick.json";
import D8 from "../../../voice/night-witches/d8/pick.json";
import N9 from "../../../voice/night-witches/n9/pick.json";
import W10 from "../../../voice/night-witches/w10/pick.json";
import N11 from "../../../voice/night-witches/n11/pick.json";
import N12 from "../../../voice/night-witches/n12/pick.json";
import N13 from "../../../voice/night-witches/n13/pick.json";
import N14 from "../../../voice/night-witches/n14/pick.json";

// ---- the voice ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, n3: N3, n4: N4, n5: N5, n6: N6, n7: N7, d8: D8, n9: N9, w10: W10, n11: N11, n12: N12, n13: N13, n14: N14 } as never;
/** the recogniser's spellings put back to the script's words on the captions: "World War Two" (the voice says it as words), the sentry's
 *  pause before his question, the young soldier's shout; the captions keep the numerals (1945, 30), as in the earlier films */
const FIX: Record<string, Record<string, string>> = { n3: { "II.": "Two." }, d8: { Did: "...Did" }, w10: { "Witches.": "Witches!" } };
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
/** the pilot (no line): a young woman; a brown leather flight helmet (the close cap in leather), goggles (props.ts goggles: up on the
 *  ground, down in the air), a dark braid down her back (props.ts braid), a padded brown flying jacket */
export const PILOT: Outfit = { jacket: "#5e4a36", pants: "#4a463c", boots: "#2a2018", hat: "coif", cap: "#5a3c26", build: "adult", skin: "#f2cbb0", head: 1.04 };
/** the navigator (no line): a young woman; short fair hair, freckles (props.ts freckles), a grey-green flying jacket, a map case on a strap */
export const NAVIGATOR: Outfit = { jacket: "#5c6450", pants: "#4a4c40", boots: "#2a2018", hat: "hair", hair: "#e2c27c", build: "adult", skin: "#f6d2b8", head: 1.04 };
/** the ground-crew woman (no line): sturdy; a red headscarf, blue-grey overalls */
export const CREW: Outfit = { jacket: "#56627a", pants: "#56627a", boots: "#2e2a26", hat: "bandana", cap: "#b03a34", build: "stout", skin: "#e8b896", head: 1.0 };
/** the German sentry (Daniel): older, grey stubble (props.ts stubble), a plain grey greatcoat, a field cap; no insignia of any kind */
export const SENTRY: Outfit = { jacket: "#6c706e", pants: "#5e6264", boots: "#1e1e20", hat: "fieldcap", cap: "#6a6e70", build: "stout", skin: "#e2b08c", head: 1.0 };
/** the young German soldier (Will): skinny, big ears (props.ts ears), a plain grey jacket, a field cap; no insignia */
export const YOUNG: Outfit = { jacket: "#7a7e80", pants: "#66696c", boots: "#202022", hat: "fieldcap", cap: "#74787a", build: "kid", skin: "#f4ccb0", head: 1.1 };
/** the other crews in the wide shots: women in flying jackets and leather helmets or hair */
export const crew = (i: number): Outfit => i % 2 ? { ...PILOT, jacket: ["#5e4a36", "#54442e", "#62503a"][i % 3], skin: ["#f2cbb0", "#e8bc98", "#f4d4bc"][i % 3] } : { ...NAVIGATOR, hair: ["#e2c27c", "#4a3020", "#8a5a30"][i % 3], skin: ["#f6d2b8", "#eec4a2", "#f0c8aa"][i % 3] };
export const PH = 1.66, NH = 1.62, CRH = 1.64, SH = 1.78, YH = 1.66;      // (heights: pilot, navigator, ground crew, sentry, young soldier)
