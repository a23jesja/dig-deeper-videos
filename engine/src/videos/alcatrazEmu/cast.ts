// Alcatraz 1962 (Emu look): the cast's looks (each a different-looking person on the same skeleton; the cap, monocle and moustache stay Sir
// Digsworth's, and Sir does not appear). The names stay in the source column, never in the voice (the reviewer's point 4).
import { type Outfit } from "../emu/toon";
import type { Word } from "./engine";
import TL from "../../../voice/alcatraz/timeline-emu.json";

// ---- the voice: the twelve George takes of 22 Nov on the approved line starts (voice/alcatraz/timeline-emu.json, written from the takes' word
//      times and audio/alcatraz_audio.py's STARTS; the captions carry the script's own words) ----
export const VOICE = (TL as { voices: { id: string; start: number; words: Word[] }[] }).voices;
const WORDS0: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => ({ w: w.w, a: w.a, b: Math.min(w.b + 0.25, ws[i + 1]?.a ?? w.b + 0.4) })));
/** a word shown for under 0.2 s is joined to the next one in the same line (two words on one caption), so nothing flashes past unread */
export const WORDS: Word[] = WORDS0.reduce<Word[]>((o, w) => { const l = o[o.length - 1] as (Word & { join?: boolean }) | undefined; if (l && l.join) { o[o.length - 1] = { w: l.w + " " + w.w, a: l.a, b: w.b }; } else o.push({ ...w });
  const m = o[o.length - 1] as Word & { join?: boolean }; m.join = m.b - m.a < 0.2; return o; }, []);
export const END = (TL as { end: number }).end;

/** Frank Morris: dark hair combed back, lean, a prison-blue shirt */
export const MORRIS: Outfit = { jacket: "#7f9cc0", pants: "#45546c", boots: "#2a2420", hat: "hair", hair: "#2a1e16", build: "adult", skin: "#ecc4a2", buttons: "#d8dce4" };
/** John Anglin: fair hair, a paler prison-blue shirt */
export const JOHN: Outfit = { jacket: "#94afd0", pants: "#45546c", boots: "#2a2420", hat: "hair", hair: "#c8a060", build: "adult", skin: "#f0c8a8", buttons: "#d8dce4" };
/** Clarence Anglin: fair hair under a dark knit cap, stockier */
export const CLARENCE: Outfit = { jacket: "#7896bc", pants: "#45546c", boots: "#2a2420", hat: "beanie", cap: "#3a3a44", hair: "#c8a060", build: "stout", skin: "#eec2a0", buttons: "#d8dce4" };
/** the night guard: a grey uniform, a peaked cap, brass buttons */
export const GUARD: Outfit = { jacket: "#5e6266", pants: "#45494e", boots: "#141416", hat: "peaked", cap: "#3a3e44", buttons: "#c8b060", build: "adult", skin: "#e8b896" };
/** the morning guard: grey uniform, no cap, grey hair, heavier */
export const GUARD2: Outfit = { jacket: "#62666a", pants: "#45494e", boots: "#141416", hat: "hair", hair: "#a8a8a4", buttons: "#c8b060", build: "stout", skin: "#e4b08c" };
export const MH = 1.78, JH = 1.75, CLH = 1.74, GH = 1.82, G2H = 1.78;
/** the dummy heads' hair (each made to look like its man's) */
export const HAIR = { morris: "#2a1e16", john: "#b8904e", clarence: "#a8844a" };
