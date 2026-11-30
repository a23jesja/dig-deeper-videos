# The Pig War: the pig's sheet (sheet STOPP, the decision's point 6)

## The pig (`engine/src/videos/pigWar/pig.ts`, test `PigSheet.tsx`)

A Berkshire boar drawn in the Emu toon's flat ink style. HistoryLink 5724 has "Griffin's Berkshire boars"; HC6 calls it a "black boar".

**For reading on a phone (your point 6):**
- a pale rim light along the top edge of the body and head (light from the upper left);
- a pink snout disc with nostrils and a pink-lined ear flap that flops forward;
- a large eye with a white and a highlight.

The breed's white feet are added; they also help the legs read against grass.

**Body:** a heavy barrel with short hams, a bristle ridge along the back and a curly tail. The far pair of legs stands a little ahead of the near pair, so the four legs read as two pairs.

**Motion.** He never walks and is never hit.
- **Chew:** the lower jaw swings 11° about its hinge, the head bobs a little, and the potato rides on the chin. The potato is drawn over the lip so it reads as being in the mouth.
- **Shot 5's pose:** the head lifts and the eye looks up. The cheeks are stuffed (they swell the outline under the jaw), and a potato leaf (a stalk with leaflets) sits on the snout.
- **Blink:** a curved lid line.

## The measurer (`pigcheck.py`): log and pixels

**From the log:**
- every hoof's sole within 2 px of the ground;
- the held potato touching both jaws: its centre within 1.1 radii of the lip's tip and of the chin's tip.

**From the rendered frames,** compared with a background-only render:
- the drawn hoof bottom on the ground under every hoof, and nothing of the pig below the ground;
- the drawn top where the log puts it;
- the drawn potato's pixels where the log puts the potato.

| Variant | Measurer |
|---|---|
| 0, clean | **CLEAN** |
| 1, **the planted fault:** the potato drifts out of the mouth and floats in front of the snout | frames 30-50, in the log and in the pixels |
| 9, the measurer's own test: the pig drawn without its transform | every frame, in the pixels |

**Two faults in my own work, caught by the measurer on the clean clip and fixed:**
1. **The logged top left out the bristles and the leaf.** The logged top now includes both.
2. **At the widest chew the potato was 42 px from the lip,** just over the limit of 41 (1.1 radii). It sat on the chin and was not falling, but I kept the strict check and narrowed the chew from 13° to 11° instead.

## The blind tests

**Reading test** (a fresh agent, two stills at phone size, asked "What animal is this, and what is it doing? What is in or on its face?"):
- **Still 1:** "A black pig … holding a round brown-yellow lump in its mouth … It looks like a potato." It read fine.
- **Still 2:** a black pig looking up, with "a small green thing" on the snout that it could not name.
- **My fix:** the leaf is now a real potato leaf (a stalk with two pairs of leaflets and one at the tip), about three times larger. In the film, shot 5 is a close-up; the close framing is shown in the sheet. The old still is `lastest-2-gammalt-blad.png`.

**Blind sweep** (two clips in shuffled order; key A = fault, B = clean; the agent did not have it):

| Clip | Planted | The agent's finding |
|---|---|---|
| A | the potato floats | **found**, frames 30-50. The potato jumps 115 px in one frame, hangs in front of the snout partly behind the pink disc, the jaw is empty below it, and it pops back at 51. |
| **B** | **nothing** | **CLEAN.** The potato is in the jaws in every frame, moving at most 5 px a frame. The hooves sit on the same ground line in all 120 frames. The head stays joined through the lift, and the leaf stays seated. No pops apart from the cut at frame 72. |

The agent's style note, that the blink drew an empty dark ring, is fixed: the blink is now a lid line.

**Not swept again:** the clips it swept had the small leaf and the old blink. Both were changed after the sweep, and the measurer has been re-run on the new clips (`matare.txt`).

## Files in this folder

| File | What it is |
|---|---|
| `grisark-telefon.jpg` | two phone-size stills, shot 5's close framing, and the chew shut, at its widest and blinking |
| `gris-ren.mp4` | the clean clip |
| `blind-A-fel.jpg`, `blind-B-ren.jpg`, `blind-bevis-AB.png` | the sweep's clips and the agent's evidence |
| `lastest-1.png`, `lastest-2-gammalt-blad.png` | the reading test's stills |
| `matare.txt` | the measurer's output |

## Not in this sheet; for the film

**Frame 1's fill** (the pig large in the foreground, 50-80 %, the ships small behind) is set in shot 1's framing.

**Also done:**
- **The voice is recorded:** 17 lines, each take checked against the script with zero word errors. It cost 810 credits, below the 2,013 counted in advance; the account now stands at 8,275 of 40,000. The timeline comes to 51 s.
- **`title.py` was run** on both titles (`../title-py.txt`):
  - "1859: A Pig Nearly Started a War" scores 100: 32 characters, with a number.
  - "A Pig Nearly Started a War Between the US and Britain" scores 76: the mobile feed cuts it, and it has no number.
  - Jesper sets the title.
