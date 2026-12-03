// The Great Moon Hoax 1835 (Emu look): the cast's looks (each a different-looking person or creature on the same skeleton; the cap, monocle and
// moustache stay Sir Digsworth's, and Sir does not appear).
import { type Outfit } from "../emu/toon";
import TL from "../../../voice/moon-hoax/timeline.json";
/** a bat-man of the story-world: furry brown, a round head; his ears and wings are drawn by props.ts behind him */
export const BATMAN: Outfit = { jacket: "#8a6846", pants: "#7a5a3c", boots: "#4a3626", hat: "hair", hair: "#6a4a30", build: "adult", skin: "#d6b08a", buttons: "#8a6846" };
export const BATMAN2: Outfit = { ...BATMAN, jacket: "#7a5c40", pants: "#6c5038", hair: "#5a3e28", skin: "#cfa680", buttons: "#7a5c40" };
export const BATMAN3: Outfit = { ...BATMAN, jacket: "#96744e", pants: "#846442", hair: "#74543a", skin: "#dcb690", buttons: "#96744e", build: "stout" };
/** an upright beaver of the story-world: stout, dark brown; its tail, ears and teeth are drawn by props.ts */
export const BEAVER: Outfit = { jacket: "#6a4c34", pants: "#5c422e", boots: "#3a2a20", hat: "hair", hair: "#5c422e", build: "stout", skin: "#b8926c", buttons: "#6a4c34" };
export const BEAVER2: Outfit = { ...BEAVER, jacket: "#74563c", pants: "#664a34", hair: "#664a34", skin: "#c09a74", buttons: "#74563c" };
export const BH = 1.6, BVH = 1.15;      // (heights: a bat-man, a beaver)

// ---- the voice (voice/moon-hoax/timeline.json, written by mktimeline.py from the picked takes; the captions carry the script's own words) ----
export type Word = { w: string; a: number; b: number };
export const VOICE = (TL as { voices: { id: string; voice: string; start: number; end: number; words: Word[] }[] }).voices;
export const END = (TL as { end: number }).end;
/** (a word the timing gives no length (its start = its end = the next word's start) is started 0.3 s earlier, not before the word before it ended) */
const WORDS0: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => { const a = w.b - w.a < 0.02 ? Math.max(ws[i - 1]?.b ?? w.a - 0.3, w.a - 0.3) : w.a; return { w: w.w, a, b: Math.min(Math.max(w.b, a + 0.3) + (w.b - w.a < 0.02 ? 0 : 0.25), ws[i + 1]?.a && ws[i + 1].a > a + 0.05 ? ws[i + 1].a : w.b + 0.4) }; }));
/** a word shown for under 0.2 s is joined to the next one (two words on one caption), so nothing flashes past unread; not across a
 *  sentence's end and not when the two together would run to a second line: then the short word is held for 0.2 s and the next starts later */
export const WORDS: Word[] = WORDS0.reduce<Word[]>((o, w) => { const l = o[o.length - 1] as (Word & { join?: boolean }) | undefined;
  if (l && l.join && !/[.?!]$/.test(l.w) && (l.w + " " + w.w).length <= 13) o[o.length - 1] = { w: l.w + " " + w.w, a: l.a, b: w.b };
  else { if (l && l.join) { l.b = l.a + 0.2; o.push({ ...w, a: Math.max(w.a, l.b), b: Math.max(w.b, l.b + 0.2) }); } else o.push({ ...w }); }
  const m = o[o.length - 1] as Word & { join?: boolean }; m.join = m.b - m.a < 0.2; return o; }, []);
/** a speaking mouth: 0 shut .. 1 open, on the words of these lines (film time T) */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) if (T >= w.a && T < w.b) return 0.35 + 0.65 * Math.abs(Math.sin((T - w.a) * 16)); return 0; };
export const lineAt = (id: string) => VOICE.find((v) => v.id === id)!.start;

// ---- the people of 1835 ----
/** the newsboy: a small boy, ginger hair, a patched brown jacket too big for him */
export const NEWSBOY: Outfit = { jacket: "#8a6a42", pants: "#5a5a66", boots: "#3a2a20", hat: "hair", hair: "#c8642a", build: "kid", skin: "#f2c8a4", buttons: "#5a4630", patch: "#b8a878" };
/** the old reader: stout, a tall hat, white side-whiskers, a bottle-green coat */
export const OLDMAN: Outfit = { jacket: "#3f5a46", pants: "#4a4650", boots: "#2a2420", hat: "tophat", build: "stout", skin: "#eec0a0", buttons: "#c8b060", whiskers: "#e8e4dc" };
/** the young woman: a bonnet, a blue dress */
export const WOMAN: Outfit = { jacket: "#5a8fc2", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#5a8fc2", build: "adult", skin: "#f4d0b4" };
/** the laughing reader: lean, a tall hat, a plum coat */
export const LAUGHER: Outfit = { jacket: "#7a3c58", pants: "#3b3f52", boots: "#2a2420", hat: "tophat", build: "adult", skin: "#e8b896", buttons: "#d8c890" };
/** John Herschel at the Cape: dark hair, dark side-whiskers, a navy coat with brass buttons */
export const HERSCHEL: Outfit = { jacket: "#2f4468", pants: "#c8bfa4", boots: "#2a2420", hat: "hair", hair: "#4a3424", build: "adult", skin: "#f0c8a8", buttons: "#d0b060", whiskers: "#4a3424" };
/** Richard Adams Locke: lean, black hair, a mustard waistcoat, shirt sleeves */
export const LOCKE: Outfit = { jacket: "#c09a3e", pants: "#3a3640", boots: "#2a2420", hat: "hair", hair: "#1e1a1c", build: "adult", skin: "#ecc4a4", buttons: "#3a3640" };
/** the street's crowd (shot 3): each his or her own hat, coat and skin */
export const CROWD: Outfit[] = [
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", hat: "tophat", build: "adult", skin: "#f0c8a8" },
  { jacket: "#c25a7a", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#c25a7a", build: "adult", skin: "#e8b896" },
  { jacket: "#5d7a3a", pants: "#4a4034", boots: "#2a2420", hat: "hair", hair: "#6a4a2c", build: "stout", skin: "#d8a47c" },
  { jacket: "#b5653f", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#9a9288", build: "stout", skin: "#f4d0b4" },
  { jacket: "#d9a441", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#d9a441", build: "adult", skin: "#f0c8a8" },
  { jacket: "#2f5f6a", pants: "#4a4650", boots: "#2a2420", hat: "hair", hair: "#2a201a", build: "adult", skin: "#c89068" },
];
/** heights of the rig's 835 design units, in metres. The kid build is drawn at 73 % of that (his crown at 377 of 985), so the newsboy's 1.7 stands 1.24 m tall. */
export const NBH = 1.7, OMH = 1.7, WMH = 1.62, LAH = 1.78, HEH = 1.78, LOH = 1.76;
