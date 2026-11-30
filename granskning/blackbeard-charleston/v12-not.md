# Short 2, Blackbeard in Charleston: v12 note (the four points of v11-granskning)

## Files (leverans/blackbeard-charleston/)

| File | md5 |
|---|---|
| `blackbeard-charleston-emu-v12.mp4` (31.4 MB; kept on this PC, not in git) | c0841dea00edc622be2b59020e673d1b |
| `blackbeard-charleston-emu-v12-telefon.mp4` (13.6 MB) | 6ae4af26730da599de9aff166b9f1de4 |

- Both files have 1056 frames.
- The sound is copied unchanged from v11. The audio md5 is **7c2ec0a62d9bd79249f4beac23556380** in both files.
- `blackbeard-charleston-emu-v12-utsnitt/` holds full-size crops of 479–486, 716–740, 357–389 and 676–690. There is also `1b`, all of s14 (465–490).

## How v12 was made

- A full render, of which only s11 (357–389), s14 (465–490), s19 (678–715) and s20 (716–749) were spliced into v11.
- **Per-shot pixel diff against v11** (`diff-v11-v12.json`):
  - only s11, s14, s19 and s20 changed;
  - every other shot is 0.0;
  - the four changed shots match the fresh render (0.0).
- **Second-frame check over all shot starts:** clean.
- **Code** (`engine/src/videos/blackbeardEmu/film.tsx`): only s11, s14, s19 and s20 changed. `desk()` got an optional back-edge depth; its default (0.35) keeps s16 and s17 as they were.

## The four points

| # | Fix | My own check |
|---|---|---|
| 1 | **s14:** the writing is a little quicker. The quill is then laid down over four frames (474–478), and the hand moves from the quill to the stamp over four frames (478–482). It presses the seal and moves to the roll's end over three frames (487–490), a short way. | Every hand move, frame by frame over 465–490 (sheet `1b`): no step larger than about 140 px a frame. The quill and the stamp are always in the hand or lying down. |
| 2 | **s20:** the fist comes down to exactly where his hand hangs at rest. In this shot the desk's back edge sits just in front of him (0.64 m instead of 0.35), so the desk top lies under the fist. The burst is drawn at the fist, without the white disc. The forearm is drawn over the desk only below its edge, so there is no tone seam along the sleeve. | Shoulder to fist: about 491 px at impact (724–730), about 496 px hanging (731–734). The arm keeps its length; it is never stretched. |
| 3 | **s11:** the chalk is in his fist from the first frame. On "Another one" (357–371) his hand is at the slate and draws the eighth mark from top to bottom. He then turns with the chalk raised; the lean is eased (6°, 0.3 s). | The chalk in every frame from 357 to 389, in the fist. The slate shows 7 marks plus the growing 8th. |
| 4 | **The cut 677/678:** s19 opens with his left hand below the frame's lower edge. The hand rises into the picture with the lit taper (683 onward), up to the match. | 676–690: no hand or taper at 678; the flame enters from the lower edge. |

## Unchanged, as decided

- The left match is lit in s12 and s15.
- The cork in s3 and s27.
- The small things in the decision.
