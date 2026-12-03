# Operation Mincemeat 1943 (Emu look) v2 (e6e8269f), film decision (3 Dec)

**GODKÄND.** It goes to Jesper. Nothing is published without his own yes.

v1 (88fe680) was reviewed by the cloud session and an independent agent while the reviewer session was down. Their decision is in `granskning/beslut-fran-molnsessionen.md` on `claude/emu-short-cloud` (7d8f078): one fix, the flicker in shot 5. v2 is a splice of v1.

## What was checked
- **Commit and files:**
  - e6e8269f is on origin/main.
  - The key scan of 0fa0e271..e6e8269f found 0 hits.
  - The phone copy is `leverans/mincemeat/mincemeat-1943-v2-telefon.mp4`, 23.4 MB, md5 `2e1c8292389db15224a2967aac29939c`, both on disk and in the commit. It is 1080x1920, 30 fps, 1386 frames (46.2 s).
- **My own measurement and look:**
  - The brightness of every frame of shot 5 (213-287), measured above the caption line: from 84.6 to 88.1, with the largest step between two frames 0.23 (v1: 22.75).
  - Shot 20 (1227-1268): the largest step is 17.4, where the night ends.
  - Both shots at phone size, every 6th frame; the hands in shot 20 every 2nd frame, against v1.
- **An independent fresh agent (mine)** checked every frame of both shots in v2 against v1. It also checked the unchanged frames by PSNR (lowest 49.8 dB) and the sound stream (identical md5).

  Verdict: PASS, with no blocking fault.

## Met
- **Shot 5:** the flicker is gone. The rain runs, the cap stays still, and there are no edge strips. The cause was a street lamp written to flicker, which the builder has now made steady.
- **Shot 20:** it reads as passing time and no longer strobes. Dusk lasts about 8 frames, the night holds with stars, and dawn lasts about 7 frames. The flag stays on its pole and rope. Each hand traces to its arm, and the arms leave through the bottom edge after the hoist.
- **Everything else is v1,** as the cloud session approved it: the sound list (no footsteps), the hand-to-mouth log (at least 1.17 head radii), the comic shot 8 and the tense shot 14.

## Soft notes (for Jesper, not to be fixed now)
1. **Frames 1267-1268:** the picture dims a little just before the cut. It is mild.
2. **The day-night-day in shot 20** takes 1.4 s, which is quick but acceptable for a time-lapse.
3. **Frame 1227** is about 6 levels darker than the next frame, right at the cut. It is barely visible.

I cannot judge sound. Nothing is published without Jesper's own yes.
