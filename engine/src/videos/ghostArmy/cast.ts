// The Ghost Army: the voice's words on the timeline and the cast's looks (each a different-looking person on the same skeleton; the cap,
// monocle and moustache stay Sir Digsworth's, and Sir does not appear).
import { type Outfit } from "../emu/toon";
import type { Word } from "./engine";
import TL from "../../../voice/ghost-army/timeline.json";
import N1 from "../../../voice/ghost-army/n1/pick.json";
import N2 from "../../../voice/ghost-army/n2/pick.json";
import N3 from "../../../voice/ghost-army/n3/pick.json";
import N4 from "../../../voice/ghost-army/n4/pick.json";
import N5 from "../../../voice/ghost-army/n5/pick.json";
import W6 from "../../../voice/ghost-army/w6/pick.json";
import N7 from "../../../voice/ghost-army/n7/pick.json";
import N8 from "../../../voice/ghost-army/n8/pick.json";
import N9 from "../../../voice/ghost-army/n9/pick.json";
import W10 from "../../../voice/ghost-army/w10/pick.json";
import N11 from "../../../voice/ghost-army/n11/pick.json";
import N12 from "../../../voice/ghost-army/n12/pick.json";
import N13 from "../../../voice/ghost-army/n13/pick.json";
import N14 from "../../../voice/ghost-army/n14/pick.json";

// ---- the voice ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, n3: N3, n4: N4, n5: N5, w6: W6, n7: N7, n8: N8, n9: N9, w10: W10, n11: N11, n12: N12, n13: N13, n14: N14 } as never;
/** tokens the speech recogniser split off a number ("1" + ",000" + ",100") joined back to the word before them; line 2 says "1,100"
 *  (checked with faster-whisper medium.en), so the caption shows 1,100; the first word of a line gets its capital back */
const fixWords = (ws: Word[]): Word[] => ws.reduce<Word[]>((o, w) => { if (o.length && /^,\d/.test(w.w)) { const l = o[o.length - 1]; o[o.length - 1] = { w: (l.w + w.w).replace(/^1,000,100/, "1,100"), a: l.a, b: w.b }; } else o.push({ ...w }); return o; }, [])
  .map((w, i) => (i === 0 ? { ...w, w: w.w.charAt(0).toUpperCase() + w.w.slice(1) } : w));
export const VOICE = (TL as { voices: { id: string; start: number }[] }).voices.map((v) => ({ id: v.id, at: v.start, words: fixWords(PICKS[v.id].words) }));
const WORDS0: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => ({ w: w.w, a: w.a + v.at, b: Math.min(w.b + v.at + 0.25, (ws[i + 1]?.a ?? w.b + 0.4) + v.at) })));
/** a word shown for under 0.2 s is joined to the next one in the same line (two words on one caption), so nothing flashes past unread */
export const WORDS: Word[] = WORDS0.reduce<Word[]>((o, w) => { const l = o[o.length - 1] as (Word & { join?: boolean }) | undefined; if (l && l.join) { o[o.length - 1] = { w: l.w + " " + w.w, a: l.a, b: w.b }; } else o.push({ ...w });
  const m = o[o.length - 1] as Word & { join?: boolean }; m.join = m.b - m.a < 0.2; return o; }, []);
export const END = (TL as { end: number }).end;
/** a speaker's mouth (0-1) at film time T: open while one of their words is spoken */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) { const a = w.a + v.at, b = w.b + v.at; if (T >= a && T < b) return 0.35 + 0.65 * Math.abs(Math.sin((T - a) * 16)); } return 0; };

// ---- the cast ----
/** the artist GI (no line): tall and thin, round glasses (setGlasses when drawn), paint on his sleeves (patch), his helmet worn back */
export const ARTIST: Outfit = { jacket: "#6f6e48", pants: "#605d3e", boots: "#3a2a1e", hat: "helmet", cap: "#5e6844", patch: "#e8e2d0", build: "adult", skin: "#f2c8a6", head: 1.04 };
/** the young GI (Will): small and freckled, his helmet too big for him */
export const YOUNGGI: Outfit = { jacket: "#6b6a45", pants: "#5d5a3c", boots: "#3a2a1e", hat: "helmet", cap: "#5a6440", build: "kid", skin: "#f4caa4", head: 1.12 };
/** the French farmer (no line since the decision's change 1): stocky, grey stubble, a straw hat, a blue smock */
export const FARMER: Outfit = { jacket: "#4a6a9a", pants: "#5a4a3a", boots: "#3a2a1e", hat: "slouch", cap: "#d8b868", build: "stout", skin: "#e8b898", beard: "#9a9a96" };
/** the old French farmer (no line): thin and old, a long white beard, a knitted scarf (red, as the sash) */
export const OLDFARMER: Outfit = { jacket: "#6a5a48", pants: "#4a4a42", boots: "#2a2220", hat: "beanie", cap: "#5a4a3a", beard: "#efefea", sash: "#a8322e", build: "adult", skin: "#efc6a8" };
/** the spy (no line): a plain grey coat, slicked dark hair, no insignia of any kind */
export const SPY: Outfit = { jacket: "#6a6e72", pants: "#4a4c50", boots: "#1e1e22", hat: "hair", hair: "#1e1a18", build: "adult", skin: "#ecc0a0" };
/** the cafe GI (no line): a GI without his helmet, short brown hair */
export const CAFEGI: Outfit = { jacket: "#6b6a45", pants: "#5d5a3c", boots: "#3a2a1e", hat: "hair", hair: "#6a4a2e", build: "stout", skin: "#eebc98" };
/** GIs in the wide shots: olive jackets, M1 helmets (the Itter GI) */
export const gi = (i: number): Outfit => ({ jacket: ["#6f6e48", "#6b6a45", "#66653f"][i % 3], pants: "#605d3e", boots: "#3a2a1e", hat: "helmet", cap: ["#5e6844", "#5a6440", "#56603c"][i % 3], build: i % 4 === 1 ? "stout" : "adult", skin: ["#f2c8a6", "#e8b48e", "#c89470", "#f4caa4"][i % 4] });
