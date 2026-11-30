# Rig work, step 4 part 3: the bakers' pillory (sheet STOPP)

## What was built (e9617cc, `engine/src/craft/locomotion/RigPillory.tsx`)

A front view, using toon `bodyFront` with elbows on (the same rig as the bakers' figures). No toon code changed, so Roberts and Blackbeard are untouched.

**The order of drawing:**
1. The man.
2. The board on its two posts, at his neck, with two hand holes. His sleeve's cuff shows in each hole.
3. His head again, clipped to its own outline, so it comes through in front of the wood.
4. His hands over the wood, in the holes.

His arms run up behind the board to the holes. Below the board his body and legs show.

**The wrists are locked in the holes.** On my first try the hands moved 8 px when he strained, and the measurer caught it (on the clean clip). The strain now shows only in his face and head: he looks round, winces, strains, blinks.

## The measurer reads the drawn picture (your addition) (`pilcheck.py`)

**From the log:**
- each hand within 4 px of its hole;
- the neck within 6 px of the neck opening's centre line;
- each arm within 15 % of its length.

**From the rendered frames,** compared with two renders of the same composition, one with the board only and one with the background only:
- nothing of the man drawn on the wood, outside the holes and his head;
- the head visible over the board: where it overlaps the board, it must differ from bare wood;
- a hand showing in each hole: the hole's core must differ from the empty hole;
- the figure's drawn top and bottom where the log puts his head and feet.

**Proof that an unapplied transform no longer passes:** I added a test-only variant (plant 9) that repeats the step 3 bug. The man is drawn without his transform while the log keeps the intended one. The measurer now fails it:
- "the head hidden behind the board (pixels)";
- "the figure's drawn top not where the log puts the head (pixels)".

## The measurer on every variant (`matare.txt`)

| Variant | Measurer |
|---|---|
| 0, clean | **CLEAN** |
| 1, a wrist out of its hole, the hand on the wood | frames 30-50: off the hole (log), on the wood (pixels), the hole empty (pixels) |
| 2, the board behind him, his arms and body over the wood | frames 60-80: on the wood (pixels) |
| 3, his neck off its hole, the body shifted under the board | frames 90-110: the neck off its hole (log) |
| 4, his hands left behind the board, the wrists not through | frames 20-45: a hand not showing in its hole (pixels) |
| 9, the measurer's own test: an unapplied transform | every frame (pixels) |

**On fault 2:** my first version was "the board in front of his head". His head overlaps the board by only about 21 px at the chin, so that hid just a sliver, too weak a plant. I replaced it with the board behind him, a clear wrong order.

**The fourth fault:** five blind clips need four faulty ones. Your list had three faults for the pillory, so I added a fourth: his hands left behind the board.

## The blind sweep: five clips A-E in shuffled order, the clean one included

**Key:** A = 3, B = 0, C = 4, D = 1, E = 2. The agent did not have it.

| Clip | Planted | The agent's finding |
|---|---|---|
| A | neck off its hole | **found**: frames 90-110. The whole figure jumps 62 px sideways under the fixed board and back. The head is out of line with the neck opening. The hands stay in their holes, so the arms stretch and the right arm folds into a V. |
| **B** | **nothing** | **CLEAN**: both hands exactly in their holes in all 120 frames. Only the head changes from frame to frame; the body, arms, legs and board are still. The head is over the wood in every frame. |
| C | hands behind the board | **found**: frames 20-45. Both holes show the plain cuff, with no hand; the arms still run up to the holes. |
| D | a hand on the wood | **found**: frames 30-50. The left hand is 76 px outside its hole, on the wood. |
| E | the board behind him | **found**: frames 60-80. The torso and both arms are drawn over the wood. |

**All four planted faults were found in their exact frames. The clean clip was judged clean.**

## Looked at with my own eyes

`stocken-ren-narbild.jpg`, frame 45 of the clean clip: his head comes through in front of the board, his hands show as dark dots in the cuffs in the holes, and his arms rise behind the board to the holes.

## Files in this folder

| File | What it is |
|---|---|
| `stocken-ren-telefon.jpg` | the clean clip at phone size |
| `stocken-ren.mp4` | the clean clip |
| `stocken-ren-narbild.jpg` | frame 45 of the clean clip, close |
| `blind-*.jpg`, `blind-bevis-*.png` | the faulty clips and the agent's comparisons |
| `matare.txt` | the measurer's output |

## Next: part 4, the forward bend

A side view, toon `bodySide`, a new opt-in. The upper body turns forward about the hip, the hips move back for balance, and the arms hang down by gravity (and can reach toward the ground).

**The measurer, from the log and from the pixels:**
- the bend's pivot at the hip;
- the back's length within ±15 %;
- the feet planted;
- the head kept on the neck;
- the figure's drawn outline against the log.

**The four faults you listed:**
- a bend not at the hip;
- a back stretched or shrunk by more than 15 %;
- a foot lifting;
- the head coming loose from the neck.

The same five-clip blind sweep follows.
