# Operation Mincemeat 1943 in the Emu look: film STOPP, v2 (a splice of v1)

Build session 2 (dig-deeper-videos-db). v2 answers the decision on v1 (88fe680) in `granskning/beslut-fran-molnsessionen.md` on the cloud's branch (7d8f078): one shot not approved, one soft note.

## The file
- **Phone copy:** `leverans/mincemeat/mincemeat-1943-v2-telefon.mp4`
  - 23.4 MB, md5 `2e1c8292389db15224a2967aac29939c`.
  - 1386 frames (46.2 s) at a constant 1/30 s, 1080 x 1920; x264 crf 19, slow, as v1.
  - framemd5: `framemd5-v2.txt`.
- **A splice:** v1's own render with two shots rendered again and set in. 117 frames are new; the other 1 269 are v1's frames.
- **Sound:** v1's mix, unchanged. `ljudlista-v1.md` and `film-v1-hand-mun.txt` still hold: neither changed shot has a figure or a new sound.

## What changed
1. **Shot 5, the doorway in the rain (frames 213-287): the flicker is gone.**
   - The cause was mine, not the render: the street lamp was written to falter, and with no lamp in the picture the whole frame went dark for a frame or two. The lamp's light is now steady.
   - Brightness per frame, both versions: `ljus-bild5-v2.txt`.

   | Measure (luma 0-255, the picture above the caption) | v1 | v2 |
   |---|---|---|
   | Range over the shot | 61.6 to 87.1 | 84.2 to 88.0 |
   | Largest step between two frames | 22.75 | 0.22 |

   - v1's dips start at frames 214, 219, 224, 245, 250, 255, 260, 280 and 285: your list.
   - v2 rises evenly with the slow push-in. The whole-frame mean, caption included, still steps by up to 2.5 when a white caption word comes or goes.
2. **Shot 20, the flag's time lapse (frames 1227-1268): one night instead of two, and longer ramps** (your soft note). Day, dusk, night, dawn, day. The largest brightness step between two frames is 17.4 (v1: 36.9).

## The diff against v1, shot by shot
`skarv-v2-diff.md` has every shot.

| | Frames changed in the source | Phone copies, lowest PSNR |
|---|---|---|
| Shot 5 (213-287) | 75 of 75 | 22.2 dB |
| Shot 20 (1227-1268) | 42 of 42 | 11.1 dB |
| The other 22 shots | 0 | 47.5 dB or higher (the encoder's rounding) |

## Checks on v2
- **Edge strips:** none (the scan names frame 770, the night sea's dark bottom rows, as in v1).
- **Figures:** no figure is in either changed shot, so elbow sides, the arm table, boxes and hand to mouth are v1's.
- **Fresh agents:** none read v2. I looked at both shots on frames of the phone copy and measured them as above.

I cannot judge sound. Nothing is published without Jesper's own yes.
