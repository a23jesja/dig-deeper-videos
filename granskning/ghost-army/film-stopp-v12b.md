# The Ghost Army: film STOPP (v12b, the sound only)

**The order:** the cloud session's, passing on Jesper's own words from listening to v12: "Enda med spökarmen var att rösten säger 1100 men fel i början." Line 2 was recorded again with its numbers written as words (DAILY-RULES pronunciation, 0302b99 on claude/emu-short-cloud).

## Line 2
- **The voice text:** "In nineteen forty-four, America formed a secret unit of eleven hundred men. Many were artists." (before: "In 1944, America formed a secret unit of 1,100 men. Many were artists.").
- **What was wrong:** faster-whisper medium.en hears the old take as "...a secret unit of **one thousand hundred** men" (kept in `engine/voice/ghost-army/n2-v12`).
- **The new takes:** all three say "eleven hundred" (medium.en, with word timing: "eleven" + "hundred", about 0.5 s together) and "nineteen forty-four".
- **Picked:** take 1, the shortest (its last word ends at 5.60 s), so line 2 still ends before line 3. The timeline is otherwise unchanged.
- **In the sound:** line 2 starts at 2.07 s and ends at 7.92 s. Line 3 starts at 8.21 s, as before.
- **On screen:** the captions still show 1944 and 1,100. The recogniser writes the numbers as digits ("1944", "1" + ",100"), and cast.ts joins them as before.
- **Credits:** pre-count 94 characters × 3 takes = 282 (the cap). Balance read before: used 10,000 of 40,000 (30,000 left). After: used 10,114 of 40,000 (**29,886 left**; 114 billed).

## The file
- **Phone copy:** `leverans/ghost-army/ghost-army-v12b-telefon.mp4`, 14.3 MB, md5 `c90820d339b9b86e6080982d19e513e4`.
- **Mix:** `engine/audio/ghost_army_audio.py` again: -14.5 LUFS, peak -3.8 dB.

## framemd5, the picture against v12
`granskning/ghost-army/framemd5-v12b-mot-v12.txt`:
- **Changed:** only the captions of line 2, which fall on new times. Frames 63-238 (shots 2-4); each changed area lies in the caption band.
- **Every other frame:** bit-identical or encoder noise.
