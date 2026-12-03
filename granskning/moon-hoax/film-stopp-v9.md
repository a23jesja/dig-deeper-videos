# The Great Moon Hoax 1835 (Emu look): film STOPP v9, a splice of shot 14 into v8

- **Phone copy:** `leverans/moon-hoax/moon-hoax-1835-v9-telefon.mp4` (27.5 MB, md5 `0220c1d0cccfd3951e4e426519476870`), 46.6 s, 1 398 frames.
- **Why:** the cloud session's decision of 3 Dec on v8 (`granskning/beslut-fran-molnsessionen.md` on `claude/emu-short-cloud`, 7d8f078): not approved, one fix in one splice. The reviewer approved the way the splice is made before it was rendered.
- **Beside this note:** `ljudlista-v9.md`, `film-v9-hand-mun.txt`, `framemd5-v9.txt`. Everything else about the film is in `film-stopp-v8.md`, which still holds.

## The two faults and what was done
| Fault in v8 | In v9 |
|---|---|
| Frames 706-709 (23.53-23.63 s): the caption "true" stayed on screen while the page fell, and slid across the bat-man's face. | The caption "true" ends at 23.40 s (its last frame is 702), before the page tips. The page tips from frame 704. No caption is on screen in frames 703-715. |
| Frames 710-715 (23.70-23.83 s): an empty brown frame for about 0.2 s before the cut. | The page's fall starts 0.23 s later (at 23.43 s, not 23.20 s) and is still under way at the cut. The last frame of the shot (715) shows the page over the lower left quarter of the frame, with the Earth and the bat-man's face on it. No frame is empty. |

**The film's length and the voice are untouched,** so no shot moved. Cutting 0.2 s out would have moved the voice and every later shot by six frames.

## Only shot 14 differs
The splice copies v8's own video stream for frames 0-674 and 716-1397 (no new encoding) and puts the new shot 14 between them.

| Shot | Frames | Frames that differ from v8 |
|---|---|---|
| 1-13 | 0-674 | 0 |
| **14** | 675-715 | 41 (the whole shot is encoded again) |
| 15-25 | 716-1397 | 0 |

Measured on the two phone copies, frame by frame (`framemd5-v8.txt` against `framemd5-v9.txt`): 1 357 of 1 398 frames are the same to the bit.

## One change in the sound, so you know
- The page's fall has its own sound, a rush of air. It moved 0.23 s later with the fall (from 23.10 s to 23.33 s), so the sound still comes with its cause. That one row is the only change in `ljudlista-v9.md`.
- Outside 23.12-23.91 s the two mixes are the same (the largest difference is 0.00002 of full scale). Loudness is -14.5 LUFS, as in v8.
- No footsteps, scuffs or creaks, as before.

## The fresh check of the splice
One fresh agent, shown only the file and the frame range, looked at every frame 670-720 at full size.

| Question | Result |
|---|---|
| A caption over the bat-man's face or head, or the goat's head | **None in any frame.** The captions sit at y 1519-1594; the nearest face is at least 635 px above them while a caption is on screen. The face passes that band in frames 713-714, and no caption is on screen then. |
| An empty frame at the cut | **None.** The page covers about 45 %, 39 %, 32 % and 25 % of frames 712-715. Frame 716 is the next shot, whole. |
| Anything broken | **None.** The page falls in steps of 7 to 155 px a frame, growing steadily; no stutter, no caption flicker, no wrong frame. |
| As a phone viewer | The fall reads as the page dropping away, and the cut lands on the motion. |

**No blocking fault.**

Its notes, left as they are:
- The picture holds still for frames 693-703 (0.37 s) while "true" is read; the only change there is the caption going off.
- The page never leaves the frame wholly: the cut comes with a quarter of it still in view.
- The crease lines cross the bat-man's hair and ear and the goat's neck from frame 686, as in v8. No eye or mouth is covered.

## Checks
- **Hand to mouth:** shot 14 measured again from the splice's render: 2.74 head radii (the bat-man's arms hang). Every other row is v8's own.
- **The other checks** (elbow sides, arm table, boxes, edge strips, stillness) are v8's: no other frame changed.

## In this commit
- The splice's code: `engine/src/videos/moonHoax/film.tsx` (the fall's start and the caption's end in shot 14), `engine/audio/moon_hoax_audio.py` (the rush of air 0.23 s later) and the mix `engine/public/craft/moon-hoax.wav`.
- The reviewer's two files, as asked: `granskning/prague-1618/ark-beslut.md` and `granskning/logg.md`.

Nothing is published or sent to Jesper.
