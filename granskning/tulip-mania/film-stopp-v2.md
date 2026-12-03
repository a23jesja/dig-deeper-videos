# The tulip mania 1637 in the Emu look: film STOPP, v2 (a splice of v1)

Build session 2 (dig-deeper-videos-db). v2 answers the decision on v1 (a057c784), `film-beslut-v1.md`: one blocking fix, and the soft note on shot 8b.

## The file
- **Phone copy:** `leverans/tulip-mania/tulip-mania-1637-v2-telefon.mp4`
  - 23.2 MB, md5 `54dc88c79b33d5cd1ad97b08a0cb39f0`.
  - 1245 frames (41.5 s) at a constant 1/30 s, 1080 x 1920; the picture encoded with x264 crf 18, slow (v1's phone copy carried the render's own stream).
  - framemd5: `framemd5-v2.txt`.
- **A splice:** v1's own render with frames 849-1013 and 558-578 rendered again and set in. 186 frames are new; the other 1 059 are v1's frames.
- **The shot list as built:** `bildlista-v2.md` (25 shots).
- **Sound list:** `ljudlista-v2.md`. **Hand to mouth, every frame:** `film-v2-hand-mun.txt` (lowest 1.12, as in v1; 1.55 in the two tavern cutaways).

## The fix: a face in the archive run (frames 849-1013)
The voice and the captions are where they were: `timeline.json` is unchanged, and every cut falls between two caption words.

| Frames | v1 | v2 |
|---|---|---|
| 849-897 | shot 13, the shelf (to 905) | shot 13, the shelf |
| 898-918 | | **shot 13c, new: the young trader lifts the bulb in his hand and peers at it, doubtful (0.7 s)** |
| 919-948 | shot 13b, the ledger opened (906-935) | shot 13b: the ledger opened; the same hand goes up the page to the first name |
| 949-984 | shot 14, the ticks (936-980) | shot 14, the ticks |
| 985-1013 | shot 14b, the shrug (981-1013) | shot 14b, the shrug, now on "who went bankrupt" |

- I did not only move 14b between 13b and 14: that leaves the shelf and the opening ledger together at 2.9 s. With the trader's look after the shelf and the shrug after the ticks, the run's longest stretch is 2.2 s.
- The hand that opens the ledger goes on to the first name, so shot 14 begins on the same hand in the same place (frames 948 and 949).

## Every stretch without an acting face, v2
| Shots | Frames | Frames (count) | Seconds |
|---|---|---|---|
| 2 | 69-128 | 60 | 2.00 |
| 4 | 219-287 | 69 | 2.30 |
| 7 | 429-476 | 48 | 1.60 |
| 8, 8b | 510-578 | 69 | 2.30 |
| 12 | 762-809 | 48 | 1.60 |
| 13 | 849-897 | 49 | 1.63 |
| 13b, 14 | 919-984 | 66 | 2.20 |
| 14c | 1014-1046 | 33 | 1.10 |
| 16 | 1140-1184 | 45 | 1.50 |

Shots 4 and 8 with 8b are 2.3 s each, as in v1 (your soft note 7). They lie outside the frames this splice may change.

## Shot 8b, the rope (frames 558-578), your soft note 1
Each of the three strands that part leaves a longer gap and two longer pale ends, and a small burst of fibres marks each snap. The rope's width is the one of shots 5, 7 and 9. The push-in is smaller (to 1.12, was 1.16), so that the tilting slate's corner stays inside the left edge. The fresh agent saw three separate snaps at phone size, at frames 562, 568 and 574.

## The diff against v1, shot by shot
`skarv-v2-diff.md` has every shot (v2's own shots and frame ranges).

| | Frames changed in the source | Phone copies, lowest PSNR |
|---|---|---|
| Shot 8b (558-578) | 21 of 21 | 18.1 dB |
| Shots 13, 13c, 13b, 14, 14b (849-1013) | 165 of 165 | 8.8 to 25.6 dB |
| The other 19 shots | 0 | 47.7 dB or higher (the encoder's rounding) |

## The sound
The voice is untouched: the same takes at the same times. The kit sounds of the re-cut shots follow their pictures (the ledger opened, the seven ticks), and the tavern's murmur lies under both tavern cutaways. -14.5 LUFS.

## Checks on v2
- **Elbow sides, arm table, boxes:** none, 0, 0 on the re-rendered stretch (the other shots are v1's).
- **Edge strips:** none.
- **A fresh agent on the changed frames (849-1013 and 558-578), every frame:** one blocking point, now fixed. The page's light stepped up in one frame at the cut from shot 13b to shot 14 (frames 948 and 949): shot 14 had a wavering pool of lamplight and shot 13b had none. The pool is gone; a patch of blank page reads 217.0 on every frame from 936 to 962. The agent found the hand, finger and sleeve in the same place on both sides of that cut, no hand step over 150 px, no cut hat or word, no caption over a face or hand, and all six shots readable.
- **What no fresh agent has read:** that one fix (the pool of light removed) and shot 8b's smaller push-in. I measured the first and looked at the second on frames of the phone copy.
- **Its soft notes, left as they are:** the finger ticks lines 2 to 8, not the top line; the trader's look in shot 13c reads as a squint at us more than at the bulb; the rope's parted ends are stiff; the shelf's dust veils the ledger's top for half a second.

I cannot judge sound. Nothing is published without Jesper's own yes.
