# Short 2, Blackbeard in Charleston: v11 note (the twelve points of v10-granskning/beslut.md)

## Files (leverans/blackbeard-charleston/)

| File | md5 |
|---|---|
| `blackbeard-charleston-emu-v11.mp4` (33.5 MB; kept on this PC, not in git) | 82fe42f711fbd5c28e3552a86826b5cd |
| `blackbeard-charleston-emu-v11-telefon.mp4` (13.8 MB) | 2c35bfad865e0478707ee78681a6ea1e |

- Both files have 1056 frames at 30 fps and are 35.2 s long.
- The phone copy's sound is copied, not re-encoded: both audio streams have md5 7c2ec0a62d9bd79249f4beac23556380. This is new, because line 2 was re-recorded.
- `blackbeard-charleston-emu-v11-utsnitt/` holds one full-size crop sheet per point (PNG), numbered by point.

## How v11 was made

- **Rendered and spliced into v10:** the shots s9, s11–s14, s18–s20 and s24–s27.
  - The overlay is enabled on frames 165–334, 357–490, 642–749 and 885–1055.
  - s10, s15–s17 and s21–s23 come from v10 unchanged.
- **Per-shot pixel diff against v10:** in `diff-v10-v11.json`.
  - **Shots that changed:** s9, s11, s12, s13, s14, s18, s19, s20, s24, s25, s26 and s27.
  - **Caption band only (s5–s8):** these also changed, but only in rows 1488–1736. The new take of line 2 is up to 0.12 s longer word by word, so its words show a few frames later. The old caption also read "ship", from Whisper; it now reads "ships".
  - **Unchanged (0.0):** every other shot.
  - **Changed shots against a fresh render:** every changed shot matches the fresh render (0.0).
- **The cuts 677/678 and 932/933:** both sides of each cut were checked frame by frame in the finished file.
- **Second-frame check over all 28 shot starts:** clean.

## The twelve points

| # | Fix | Crop |
|---|---|---|
| 1 | **s9:** the merchant captain stands at the main mast's halyard. He hauls it hand over hand while the flag rises (311–325), then throws up his hands. The flag never crosses him. | 01 |
| 2 | **s11:** the slate is on the mast as in s7, with all seven marks. The lad raises his chalk beside it. | 02 |
| 3 | **s13:** the arm is always the same arm. It rises from where it hangs to the wig over 5 frames (448–452) and comes back down over 5 frames (456–460). It is drawn over the wig's curls all through the shot. The stars float up and fade out over 446–451. | 03 |
| 4 | **s14:** the hand stays on the quill as it turns to lay it down (478–481), then moves to the stamp, presses the seal (484) and moves to the roll. The left hand comes in from the near edge over 4 frames (482–486). Nothing jumps. | 04 |
| 5 | **The cut 677/678:** in s18 the left match is unlit, and stays unlit at the start of s19 until the taper lights it. The cutlass is half drawn, then slid home before the cut. In s19 the scabbard with the sheathed cutlass is at his hip. | 05 |
| 6 | **s18:** the hostage beside Blackbeard is the sailor in white, with his face clear. The passenger went ashore with the note in s15. | 06 |
| 7 | **s20:** the fist lands on the desk top, in front of its back edge (722–728), with the burst there. While they are on the desk, the forearm and fist are drawn over it at the toon's own width and size, so the hand does not change size when it lifts off. | 07 |
| 8 | **s24 and s26:** the lids turn up over 6 frames (s24: 891–896; s26: 981–987), with his hands on their front edges. The coins and the bottles are inside all along and are uncovered as the lid's front lifts away. Nothing fades in. | 08, 08b |
| 9 | **s24:** the raised arm keeps one drawing (in front of the body) and a normal length as it rises with the coin. | 09 |
| 10–11 | **s25, restaged inside the script line.** Details in the list below. | 10-11 |
| 12 | **s27:** the puffs drift up from the tips and fade to nothing over 20 frames (1027–1047). | 12 |
| (cheap) | **s12:** a slight pan to the left, so Blackbeard's brim clears the right edge. | 13 |

**Point 10–11 in detail (s25):**
- The shot opens with the plumed hat held just above his cap, in both hands, at the brim's ends beside his head. That is an arm's natural reach in this toon; the toon's arms cannot reach above the head without stretching.
- He lowers the hat on over 0.2 s. The hat is too big for him, so its crown covers the cap and the cap stays covered from frame 940.
- The hat slides over his eyes (the accepted gag, 947–951) and he pushes it back up with both hands.
- He lets go (956–961) and turns side to side.
- No hand or hat ever leaves the picture.

## The voice, line 2

- **Pre-count:** 99 characters x 3 takes = 297. The balance read before recording was 5 728 of 40 000 used. Now it reads 5 848; the counter lags behind the calls.
- **The takes:**

  | Take | Whisper hears | Word errors |
  |---|---|---|
  | 0 | "ship" | 0.18 |
  | 1 | "ship" | 0.18 |
  | 2 | **"ships"** | 0.12 (only the spoken year differs) |

- Take 2 is picked, in `engine/voice/blackbeard-charleston/n2b/`. The old takes are kept in `n2/`.
- **Its slot:** 3.87–9.30 s. The old take ended at 9.18. Line 3 still starts at 9.33, so no other line moved.
- **Sound cues:** all 48 sound cues and all 5 beds sit on the same frames as in v10 (compared with `sounds-v10.json`; the new list is `sounds-v11.json`).
- **Levels:** −14.5 LUFS, true peak −3.7 dB.
