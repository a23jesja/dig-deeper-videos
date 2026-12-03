// The Defenestration of Prague 1618 (Emu look): the voice's words and the cast's looks (each a different-looking person on the same skeleton; the
// cap, monocle and moustache stay Sir Digsworth's, and Sir does not appear; the beards of 1618 are drawn with no moustache).
import { type Outfit } from "../emu/toon";
import TL from "../../../voice/prague-1618/timeline.json";
export type Word = { w: string; a: number; b: number };
export const VOICE = (TL as { voices: { id: string; voice: string; start: number; end: number; words: Word[] }[] }).voices;
export const END = (TL as { end: number }).end;
/** (a word the timing gives no length is started 0.3 s earlier, not before the word before it ended) */
const WORDS0: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => { const a = w.a < 0.05 ? 0 : w.b - w.a < 0.02 ? Math.max(ws[i - 1]?.b ?? w.a - 0.3, w.a - 0.3) : w.a;      /* (the film's first word is on frame 1) */ return { w: w.w, a, b: Math.min(Math.max(w.b, a + 0.3) + (w.b - w.a < 0.02 ? 0 : 0.25), ws[i + 1]?.a && ws[i + 1].a > a + 0.05 ? ws[i + 1].a : w.b + 0.4) }; }));
/** a word shown for under 0.2 s is joined to the next one (two words on one caption), so nothing flashes past unread; not across a
 *  sentence's end and not when the two together would run to a second line: then the short word is held for 0.2 s and the next starts later */
export const WORDS: Word[] = WORDS0.reduce<Word[]>((o, w) => { const l = o[o.length - 1] as (Word & { join?: boolean }) | undefined;
  if (l && l.join && !/[.?!]$/.test(l.w) && (l.w + " " + w.w).length <= 13) o[o.length - 1] = { w: l.w + " " + w.w, a: l.a, b: w.b };
  else { if (l && l.join) { l.b = l.a + 0.2; o.push({ ...w, a: Math.max(w.a, l.b), b: Math.max(w.b, l.b + 0.2) }); } else o.push({ ...w }); }
  const m = o[o.length - 1] as Word & { join?: boolean }; m.join = m.b - m.a < 0.2; return o; }, []);
/** a speaking mouth: 0 shut .. 1 open, on the words of these lines (film time T) */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) if (T >= w.a && T < w.b) return 0.35 + 0.65 * Math.abs(Math.sin((T - w.a) * 16)); return 0; };

/** the tall official: a long grey beard, a black doublet, a tall black hat (his white ruff is drawn by the film) */
export const TALL: Outfit = { jacket: "#2b2936", pants: "#2c2a34", boots: "#1c1a20", hat: "tophat", beard: "#bdb8ae", build: "adult", skin: "#ecc4a4", buttons: "#8a8478" };
/** the round official: short and round, bald, a red doublet (his ruff and gold chain are drawn by the film) */
export const ROUND: Outfit = { jacket: "#8a2f2a", pants: "#3a2a2e", boots: "#1c1a20", hat: null, build: "stout", skin: "#f0c4a2", buttons: "#c8a250" };
/** the secretary: young and thin, brown hair, a plain brown doublet (the quill behind his ear and his papers are the film's) */
export const SECR: Outfit = { jacket: "#6a573c", pants: "#4a4034", boots: "#2a2420", hat: "hair", hair: "#6a4a2c", build: "adult", skin: "#f2ccac", buttons: "#4a4034" };
/** the young noble (Will): small, a green doublet, a wide plumed hat too big for him (the plume is the film's) */
export const YOUNG: Outfit = { jacket: "#3f7a4a", pants: "#3a3a44", boots: "#2a2420", hat: "slouch", cap: "#2e3a52", hair: "#c8a060", build: "adult", skin: "#f4d0b4", buttons: "#d8c890" };
/** the older noble (Daniel): broad, grey side-whiskers, a plumed hat (his breastplate is drawn by the film over a dark blue doublet) */
export const OLDER: Outfit = { jacket: "#2f4468", pants: "#3a3640", boots: "#2a2420", hat: "slouch", cap: "#3a2c44", build: "stout", skin: "#e8b896", buttons: "#c8b060", whiskers: "#b8b4ac" };
/** the decree reader: lean, a pointed dark beard, a purple doublet, a soft cap */
export const READER: Outfit = { jacket: "#6a3c7a", pants: "#3a3640", boots: "#2a2420", hat: "cap", cap: "#3a2c44", beard: "#3a2a20", build: "adult", skin: "#ecc4a4", buttons: "#d8c890" };
/** nobles and townspeople of the wide shots: each his own hat, coat and skin */
export const NOBLES: Outfit[] = [
  { jacket: "#7a3c58", pants: "#3b3f52", boots: "#2a2420", hat: "slouch", cap: "#2a2430", build: "adult", skin: "#f0c8a8", beard: "#6a4a2c" },
  { jacket: "#b5653f", pants: "#3b3f52", boots: "#2a2420", hat: "cap", cap: "#5a2a2a", build: "stout", skin: "#e8b896" },
  { jacket: "#2f5f6a", pants: "#4a4650", boots: "#2a2420", hat: "slouch", cap: "#4a3626", build: "adult", skin: "#d8a47c", beard: "#2a201a" },
  { jacket: "#c8a03c", pants: "#3b3f52", boots: "#2a2420", hat: "hair", hair: "#3a2a20", build: "adult", skin: "#f4d0b4" },
  { jacket: "#5d7a3a", pants: "#4a4034", boots: "#2a2420", hat: "cap", cap: "#2e3a52", build: "stout", skin: "#f0c8a8", beard: "#9a9288" },
  { jacket: "#8a2f4a", pants: "#3a3640", boots: "#2a2420", hat: "slouch", cap: "#1c1a20", build: "adult", skin: "#c89068" },
];
/** the two rival printers: one lean in a cap and a grey smock, one stout and bald-crowned in a brown one; each in a printer's apron */
export const PRINTER_A: Outfit = { jacket: "#5a6a7a", pants: "#3a3a44", boots: "#2a2420", hat: "cap", cap: "#2e3a52", build: "adult", skin: "#f0c8a8", apron: "#8a6a4a" };      // (a leather apron: the cream pile in his arms stands out against it)
export const PRINTER_B: Outfit = { jacket: "#7a4a3a", pants: "#4a4034", boots: "#2a2420", hat: "fringe", hair: "#9a9288", build: "stout", skin: "#e8b896", apron: "#cfc4a6" };
export const TLH = 1.9, RDH = 1.6, SCH = 1.72, YGH = 1.58, ODH = 1.78, RRH = 1.76, PAH = 1.74, PBH = 1.64;
