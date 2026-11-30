# Short 2, Blackbeard in Charleston: v13 note (the two points of v12-granskning)

## Files (leverans/blackbeard-charleston/)

| File | md5 |
|---|---|
| `blackbeard-charleston-emu-v13.mp4` (30.3 MB; kept on this PC, not in git) | 4b1704b7eaa49025a78881f7c906a20d |
| `blackbeard-charleston-emu-v13-telefon.mp4` (13.7 MB) | 676bbc1aa1834c9a4efd26f2b9127399 |

- Both files have 1056 frames.
- The sound is copied unchanged. The audio md5 is **7c2ec0a62d9bd79249f4beac23556380** in both files.
- `blackbeard-charleston-emu-v13-utsnitt/` holds full-size crops of 465–490, 357–389, 678–700 and 716–749.
- **Per frame, arm length and hand step:** `armtabell-v13.md` (and `.json`), next to this note.
- **Per-shot pixel diff against v12:** `diff-v12-v13.json`.

## How it was made and checked

- **The render.** One full render was made, and only s11 (357–389), s14 (465–490), s19 (678–715) and s20 (716–749) were spliced into v12.
- **The diff.** Every other shot is 0.0 against v12. The four changed shots match the fresh render (0.0).
- **The measurement.**
  - It was made in that same render, through a log switched on by a render prop (`armlog`). The log changes no pixels.
  - For every figure in every frame, it records each arm's length along the drawn arm (shoulder to hand) and the same figure's rest length.
  - **Rest length** is the figure's hanging arm, which is visible in the same frame as its other arm.
  - It also records each hand's step since the frame before.
  - All values are in picture px, after the shot's slow zoom. The rest length grows a little within each shot for that reason.
- **Results for s11, s14, s19 and s20 (245 rows):**
  - Every arm is at **1.000** of its rest length.
  - The largest hand step is **133 px**.
  - No row is outside ±15 % or over 150 px.
- **Second-frame check:** it flags only 357. That is the caption "Another" appearing on the line's first word (11.91 s, unchanged audio), not a pose.

## Why v12's reference was wrong

In v12 I measured against a pose that was itself stretched. The true rest length is the hanging arm, which shows in the same frame:

| Figure | Rest length | v12 measurements |
|---|---|---|
| Governor (s20) | about 480 px | Slam 491 px (fine). Raised start 334 px (0.70) and point 274 px (0.55): too short. |
| Lad (s11) | about 400 px | Up to 828 px (2.1). |
| Blackbeard (s19) | about 600 px | Up to 1255 px (2.1) while the hand was below the frame. |

## The fix

### In the rig

`armKeep`, a new opt-in flag in `toon.ts`. Off by default.

- **What it does:**
  - A reaching arm keeps the length of the figure's own hanging arm.
  - For a near point, the elbow bends.
  - A far point is reached only as far as the straight arm goes.
- **Where it is set:** only on the figures in s11, s19 and s20.
- **Roberts:** the approved frames render byte-identical with and without the change. I checked frames 40, 150, 300, 500, 900 and 1100. Frame 700 times out with both versions of the code.

### Shot by shot

| Shot | Change |
|---|---|
| **s11** | The slate is at 1.3 m on the mast, as in s7. The lad's shoulder is at 0.65 m and his arm is 0.35 m long, so standing on the deck he can never reach the marks. He now stands on a keg (0.45 m) just right of the slate and chalks the eighth mark with his left hand. After the mark his hand stays at the slate's lower right while he laughs. The camera was moved back and to the side so the slate and the lad fit side by side. The plate was rendered again from the deck set, and the keg is drawn with its shadow. |
| **s14** | v11's writing tempo could not be brought back. It crossed 286 px and 346 px between lines in 0.04 s and 0.03 s, which are single-frame steps of over 200 px. Writing all three lines and laying the quill down at ≤150 px a frame needs more frames than 465–477. The shot now opens as he finishes "OF". The pen crosses to line 3 (465–468), writes "MEDICINES" (469–473) and lays the quill down (474–479). From the quill at rest on, everything is v12's, with a softer ease on the two moves that were at 151 and 163 px. The nib glides between the letters, so no whole word appears in one frame. |
| **s19** | The taper hand swings up on an arc about his shoulder, from outside the lower-left edge to the match. The arm keeps its length, and the taper comes into the picture over 685–691 (largest step 75 px). The taper is longer (150 instead of 90), so the hand stays well within reach while the flame meets the match. |
| **s20** | The governor stands 0.22 m further left, so his straight arm can point at the door inside the picture. The arm goes out to his side (716), then chops down on an arc onto the desk at 723–724. The burst is at the fist. The desk's back edge is computed to run just under where his hand hangs. After that he swings his arm straight out toward the door (736–742). The arm is drawn behind the body, and the desk overlay still draws the forearm over the desk at the slam. |

## Unchanged

Everything else in the film, and everything accepted in the v10, v11 and v12 decisions.
