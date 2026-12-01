// Mad Jack Churchill (batch 2, Short 4): the voice's words on the timeline and the cast's looks (each a different-looking person on the same
// skeleton; the cap, monocle and moustache stay Sir Digsworth's, and Sir does not appear; the real Jack wore a moustache, ours does not).
import { type Outfit } from "../emu/toon";
import type { Word } from "./engine";
import TL from "../../../voice/mad-jack/timeline.json";
import N1 from "../../../voice/mad-jack/n1/pick.json";
import N2 from "../../../voice/mad-jack/n2/pick.json";
import N3 from "../../../voice/mad-jack/n3/pick.json";
import N4 from "../../../voice/mad-jack/n4/pick.json";
import N5 from "../../../voice/mad-jack/n5/pick.json";
import W6 from "../../../voice/mad-jack/w6/pick.json";
import N7 from "../../../voice/mad-jack/n7/pick.json";
import N8 from "../../../voice/mad-jack/n8/pick.json";
import D9 from "../../../voice/mad-jack/d9/pick.json";
import N10 from "../../../voice/mad-jack/n10/pick.json";
import N11 from "../../../voice/mad-jack/n11/pick.json";
import N12 from "../../../voice/mad-jack/n12/pick.json";
import N13 from "../../../voice/mad-jack/n13/pick.json";
import N14 from "../../../voice/mad-jack/n14/pick.json";

// ---- the voice ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, n3: N3, n4: N4, n5: N5, w6: W6, n7: N7, n8: N8, d9: D9, n10: N10, n11: N11, n12: N12, n13: N13, n14: N14 } as never;
/** the recogniser's spellings put back to the script's words on the captions: line 1 says "World War Two" (the hook's words), line 10's
 *  island is Brač, the young commando's "Is he..." keeps its pause, the runner's "Hands up! ...Please?" its two beats */
const FIX: Record<string, Record<string, string>> = { n1: { II: "Two" }, n10: { "Braj,": "Brač," }, w6: { he: "he..." }, d9: { "up,": "up!", "please.": "Please?" } };
const fixWords = (id: string, ws: Word[]): Word[] => ws.map((w, i) => { const r = FIX[id]?.[w.w] ?? w.w; return { ...w, w: i === 0 ? r.charAt(0).toUpperCase() + r.slice(1) : r }; });
export const VOICE = (TL as { voices: { id: string; start: number }[] }).voices.map((v) => ({ id: v.id, at: v.start, words: fixWords(v.id, PICKS[v.id].words) }));
const WORDS0: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => ({ w: w.w, a: w.a + v.at, b: Math.min(w.b + v.at + 0.25, (ws[i + 1]?.a ?? w.b + 0.4) + v.at) })));
/** a word shown for under 0.2 s is joined to the next one in the same line (two words on one caption), so nothing flashes past unread */
export const WORDS: Word[] = WORDS0.reduce<Word[]>((o, w) => { const l = o[o.length - 1] as (Word & { join?: boolean }) | undefined; if (l && l.join) { o[o.length - 1] = { w: l.w + " " + w.w, a: l.a, b: w.b }; } else o.push({ ...w });
  const m = o[o.length - 1] as Word & { join?: boolean }; m.join = m.b - m.a < 0.2; return o; }, []);
export const END = (TL as { end: number }).end;
/** a speaker's mouth (0-1) at film time T: open while one of their words is spoken */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) { const a = w.a + v.at, b = w.b + v.at; if (T >= a && T < b) return 0.35 + 0.65 * Math.abs(Math.sin((T - a) * 16)); } return 0; };

// ---- the cast ----
const KHAKI = "#857a52", KHAKI_D = "#6e6444";
/** Jack Churchill (no line): tall and lean, his dark hair swept back, British battledress; the sword is the film's own prop */
export const JACK: Outfit = { jacket: KHAKI, pants: KHAKI_D, boots: "#3a2a1e", hat: "hair", hair: "#3e2c20", belt: "#4a3420", build: "adult", skin: "#eec4a2", head: 1.02 };
/** Jack in Norway: the kilt is drawn by the film over bare knees (his legs skin, his hose and boots below) */
export const JACK_KILT: Outfit = { ...JACK, pants: "#e6bc9a" };
/** the young commando (Will): small, freckled, a green beret too big for him */
export const YOUNGC: Outfit = { jacket: KHAKI, pants: KHAKI_D, boots: "#3a2a1e", hat: "beret", cap: "#3d5a36", build: "kid", skin: "#f4caa4", head: 1.12 };
/** the runner (Daniel): stocky and square, a steel helmet */
export const RUNNER: Outfit = { jacket: "#7e7450", pants: KHAKI_D, boots: "#30241a", hat: "helmet", cap: "#5e5a3e", build: "stout", skin: "#e2b08c", head: 1.0 };
/** the plump officer (no line): a peaked cap, round glasses (setGlasses when drawn), an empty sword belt (the film's) */
export const OFFICER: Outfit = { jacket: "#8a7e56", pants: "#72684a", boots: "#2a1e16", hat: "peaked", cap: "#6e6446", build: "stout", skin: "#f0c0a0", head: 1.06 };
/** commandos in the wide shots: steel helmets, khaki */
export const commando = (i: number): Outfit => ({ jacket: ["#857a52", "#7e7450", "#8a7e56"][i % 3], pants: KHAKI_D, boots: "#3a2a1e", hat: "helmet", cap: ["#5e5a3e", "#5a5a3c", "#625e40"][i % 3], build: i % 3 === 1 ? "stout" : "adult", skin: ["#eec4a2", "#e2b08c", "#c8946e", "#f4caa4"][i % 4] });
/** German soldiers: small standing figures in plain grey, the helmet's plain shape, no insignia of any kind */
export const german = (i: number): Outfit => ({ jacket: ["#7a7e80", "#74787a", "#80847e"][i % 3], pants: "#66696c", boots: "#202022", hat: "stahlhelm", cap: "#6c7072", build: i % 4 === 2 ? "stout" : "adult", skin: ["#efc6a8", "#e8b896", "#f2ccb0"][i % 3] });
