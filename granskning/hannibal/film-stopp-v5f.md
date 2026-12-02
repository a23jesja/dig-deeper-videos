# Hannibal crosses the Alps: v5f (the splice the decision asked for)

The decision is `granskning/hannibal/film-beslut-v5e.md`. One fault remained in shot 10's block, frames 525-527, and the splice had brought it in. It is fixed in v5f, and nothing else is changed.

## What it was
- **What the decision saw:** at frame 526 the near bearded soldier seemed to have a hand up at his ear and one arm missing; from 527 his hands seemed to be on his hips.
- **What the rig drew:** his arms hang still the whole time. The arm log shows him at the same length, with a hand step of at most 3 px.
- **What it was instead:** the dark outline of a stone falling straight down behind his head and then landing behind his body. It showed on both sides of him and read as arms. In v5e four of the stones landed behind him in the picture.
- **Why the arm table missed it:** it measures the rig's arms, not what lies behind them.

## The fix
- **Where they fall:** seven stones now fall in front of the elephant, nearer us than it. Each lands beside the one before, in a row on the ground before it, well left of all the soldiers in the picture (about 100 px clear). No path passes behind a soldier.
- **How they lie:** each stone keeps its place, size and turn as it lands. All the dust is drawn first and the stones after it, so a landed stone stays solid and never turns see-through.
- **The dust:** lighter, so the elephant stays visible.
- Both of his arms hang in every frame. There is no pose change and no hand at his head.
- I checked this myself in full-size crops of the soldiers across the shot.

## The file
- **Phone copy:** `leverans/hannibal/hannibal-v5f-telefon.mp4`, 11.9 MB, md5 `45b3ee4b5e6222bb3de722f95c4aa049`, 1381 frames at a constant 1/30 s.
- **framemd5 against v5e** (`framemd5-v5f-mot-v5e.json`): only frames inside 486-557 differ. Every other frame is identical to v5e.
- **Hand steps, measured on all the soldiers over 486-557:** at most 3 px per frame.
  - Arm table: 0 faults.
  - Boxes: 0 flags.
  - bendside: no elbow side changes.
- **stillhet.py:** 0 of 45 s.

## The fresh agents
- **The first block:** a fresh agent went through every frame 486-557 and both cuts. It found the timing clean and no arm at a head. It found two faults:
  - the landed stones faded under the next stone's dust;
  - one landed stone's outline ended on a soldier's hand.
- **The second block:** a second fresh agent found the stones still popping where they landed: a sudden turn, and stones landing behind others and sinking into the pile.
- **This version:** a third fresh agent checked every frame 486-557 at full and phone size, and both cuts. It found **no blocking faults**.
  - **Timing:** both files have 1381 frames at a constant 1/30 s, with no held frames. The phone copy matches the master frame for frame.
  - **The stones:** the seven stones land at 518, 524, 530, 536, 542, 548 and 554, each beside the one before. Each stays solid and in place, with no jump at landing, and none comes within about 100 px of a soldier.
  - **The soldiers:** each has two arms with hands in every frame, with no pose change and no hand jump.
  - **Depth and cuts:** the depth order holds; 527→528 is clean; the captions hold within each shot.
  - **Its soft notes:**
    - "peace" hops at the cut 485→486;
    - falling stones cross the elephant's ear and trunk root for 1-2 frames, in front of it as agreed;
    - the dust makes the elephant pale;
    - each landed stone covers part of the one before;
    - the falling stones are small high on the wall;
    - the figures are low in the frame, with thin arms on a phone.

## Soft (not fixed, as the decision says)
- shot 13: the hoist reads weakly;
- shot 17: the pick's blade rests on his shoe, and his grip on the crowbar can't be seen.
