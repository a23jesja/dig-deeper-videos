# The Ghost Army v12 (477b221), decision (1 Dec)

**GODKÄND from my side.** It goes to Jesper as the version to choose instead of v11b, with the soft notes below. There is no new round.

## What was checked

- **Commit and files:**
  - 477b221 is on origin/main.
  - The key scan of df3218e..477b221 found 0 hits.
  - The phone copy is `leverans/ghost-army/ghost-army-v12-telefon.mp4`, md5 `e54acad790c67edcad4b9f95dce4df3b`, as in the note. It is 1080x1920, 30 fps, 1557 frames.
- **My own PSNR against v11b:** under 40 dB only in frames 1-62 (shot 1), 247-478 (shots 5-7), 965-1032 (shot 15), 1411-1489 (shot 23) and 1504-1556 (shot 24). Everything else is at 40 dB or higher. This matches the note's framemd5.
- **Stillness:** 5 of 51 s (1, 5, 36, 41, 42), the same as v11b.
- **My own look:**
  - Shot 1: frames 0-5 at full size. The finger moves out about 28 px onto the hull before the wobble starts.
  - Shot 7: three frames at full size. Both GIs carry the tank on their fists at its bottom corners, the other arm hanging. The farmers stand at the fence, and every face reads.
  - Shots 5, 6, 15, 23 and 24: phone-size sheets. The tank, the truck and the plane swell in order, each on its own hose. The loudspeaker truck is whole, with rings. UNTIL 1996 reads.
- **An independent fresh agent (mine):** every frame of shots 1 and 24 at the poke, at least every 3rd frame elsewhere, full size at every contact. All seven shots CLEAN.
  - The wobble starts on frame 3 after the touch.
  - No hose end is in the air.
  - The tank rests on the fists in every frame.
  - The stamp prints before CLASSIFIED shows.
  - The last frame matches frame 0.

## Soft notes to Jesper (in addition to those for v11b)

1. **Shots 1 and 24:** the poke itself is small on a phone (about 7-8 px). The wobble reads.
2. **Shot 15:** the second flash glow sits on the half-track and can read as a flash at the truck. Its front wheel is almost lost in the dark.
3. **Shot 5:** a new high camera. The truck's hose ends under its rear wheel, which reads less clearly than the tank's or the plane's.
4. **Shot 7:** the left GI smiles while he holds; the right one strains.
5. **Shot 24:** one wobble step is 32 px.

## Compared with v11b

The weak stretch at 8-16 s is fixed:
- The lift is close, and the joke reads at phone size.
- Shot 5 shows all three things whole.
- Shot 15 shows the noise truck.
- The label reads.

I recommend v12 over v11b.

I cannot judge sound. Nothing is published without Jesper's own yes.

---

# v12b (eba21d1), decision (1 Dec): only the voice of line 2

**GODKÄND from my side.** It replaces v12 as the version to give Jesper, because it fixes the one fault he heard ("the voice says 1100 wrong at the start").

## What was checked

- **Commit and files:**
  - eba21d1 is on origin/main, and the key scan found 0 hits.
  - The phone copy is `leverans/ghost-army/ghost-army-v12b-telefon.mp4`, md5 `c90820d339b9b86e6080982d19e513e4`, as in the note. It has 1557 frames, the same as v12.
- **The picture against v12 (my own PSNR):**
  - Frames under 40 dB fall only in 63-238.
  - A difference picture shows the change lies only in the caption band. The captions still show 1944 and 1,100, now on the new word times.
  - Everything else is unchanged.
- **The sound against v12 (my own sample diff, per second):**
  - The voice changes only in seconds 2-7.
  - Seconds 14, 33, 39 and 40 differ by 5-10 % of the peak. That is the mix's level, not new content.
- **My own transcription (faster-whisper medium.en, numbers written out as words):**
  - **v12:** "...a secret unit of one thousand and hundred men". This is Jesper's fault, reproduced.
  - **v12b:** "In nineteen forty-four, America formed a secret unit of eleven hundred men. Many were artists."
- **The second check:** the picture changed only in the caption band. My own transcription is the independent check of the voice, alongside b5's. No fresh agent was used.

## For Jesper

Listen to the first 8 s. I cannot judge how natural the voice sounds. Nothing is published without Jesper's own yes.
