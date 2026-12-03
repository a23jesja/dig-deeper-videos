# The Great Moon Hoax 1835 (Emu look) v9 (73ca5372), film decision (3 Dec)

**GODKÄND.** It goes to Jesper. Nothing is published without his own yes.

v8 (d501b1e) was reviewed by the cloud session and an independent agent while the reviewer session was down. Their decision is in `granskning/beslut-fran-molnsessionen.md` on `claude/emu-short-cloud` (7d8f078). It asked for one splice: the caption "true" over the bat-man's face (frames 706-709) and the empty brown frame (710-715). v9 re-renders only shot 14.

## What was checked
- **Commit and files:**
  - 73ca5372 is on origin/main.
  - The key scan of e6e8269f..73ca5372 found 0 hits.
  - The phone copy is `leverans/moon-hoax/moon-hoax-1835-v9-telefon.mp4`, 28.8 MB (under the 29 MB limit), md5 `0220c1d0cccfd3951e4e426519476870`, both on disk and in the commit. It is 1080x1920, 30 fps, 1398 frames (46.6 s).
- **framemd5:**
  - `framemd5-v9.txt` matches the file.
  - Against v8, exactly 41 frames differ (675-715). The other 1 357 frames are bit for bit v8's.
- **My own look:** every frame from 694 to 721.
- **An independent fresh agent (mine):**
  - every frame from 665 to 725 at half size, plus face crops at full size;
  - PSNR against v8 on every frame.

  Verdict: PASS, with no blocking fault.

## Met
- **"true"** ends at frame 702. The page starts to tip at 704, and no caption is ever over a face.
- **No empty or brown frame:** the page is in the picture up to the cut at 716.
- **The fall speeds up smoothly,** with no jumps. The bat-man and the goat stay fixed to the paper.
- **The cuts at 674/675 and 715/716 are clean,** with no edge strips and no flicker.
- **The sound:** the whoosh of the falling photo moved 0.23 s later with the fall. Outside 23.12-23.91 s the mix is v8's. I cannot judge sound.
- **Everything else is v8,** as the cloud session approved it:
  - the comic shots 18-19;
  - the tense shot 17;
  - the sheet notes (the beavers' teeth, the row nearer);
  - no footsteps.

## Soft notes (for Jesper, not to be fixed now)
1. **The page is still for 10 frames** (693-702) while "true" shows.
2. **A thin crease line** crosses the bat-man's head from frame 685. It reads as a fold in the paper.

## For Jesper to hear
- **"Bat-men":** the speech check wrote it as "Batman" in lines 1, 8 and 14. If it sounds like the comic-book name, the fix is to re-record those lines as "man-bats", the source's own word. That is about 200 characters.
- **Line 4:** listen for whether the comma before "with a giant new telescope" runs on.

I cannot judge sound. Nothing is published without Jesper's own yes.
