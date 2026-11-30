# Rig work, step 3: seated in a vehicle (sheet STOPP)

## What was built (0ac70bc)

**toon `bodySide`, new opt-in mode `sit`:**
- The thighs lie level on the seat and the shins go down to the floor. He sits upright: at a lean of 0, a hand target in design units lands exactly where it is meant to.
- The arms have two parts and an elbow (`armTo`):
  - each part is a fixed length, half the arm;
  - the elbow always lies below the line from shoulder to hand, so it bends down only;
  - a target out of reach stops the hand short; the arm never stretches.
- `sitHands` gives the near and far targets. An arm without a target rests its hand on the thigh by the knee.
- `armFault` is used only for planted faults.

Roberts v11 and Blackbeard v13 are byte-identical; all seven stills keep their md5s.

**`RigSit.tsx`, the test.** A side-view open car with a seat cushion, a seat back and a steering wheel on its column. The car's side covers the hip line and the legs (your condition 4). The figure is placed so the underside of the thighs lies exactly on the cushion's top. In order:
1. Both hands hold the turning wheel. The grips are points on the rim and turn with it.
2. The car takes a bump at frames 30-38, and he goes with it.
3. The near hand lets go and rises to head height, in front of the face and clear of the head's outline. It waves, never above the head (your condition 3).
4. The hand comes back to the wheel.
5. At the end it rests on the knee.

**`sitcheck.py`, the measurer.** Your condition 2 and more:
- the upper arm and the forearm each within ±15 % of their length;
- the elbow on its own side only;
- a hand step of at most 150 px a frame;
- a hand that holds stays within 3 px of its grip, on the wheel or the knee;
- no hand above the top of the head;
- the thighs within 2 px of the seat's top: no floating, no sinking.

## A fault in my measurer that I found and fixed

On the first build the figure was drawn in the wrong place: I had left out his transform, so he floated far above the car. The measurer still said **CLEAN**.

It logged positions through the transform I had *meant* to use, not the one actually drawn. So it was consistent with itself and blind to the real picture.

I found it by looking at the stills. I fixed the drawing: the figure is now drawn through exactly the transform the log uses.

**The lesson:** the measurer alone is not proof that the picture is right. The blind agent's pixel measurement is what checks the picture itself, and here it confirms that the figure sits on the seat and moves with the car. I take the stills by eye on every step.

The stills also showed that the first waving hand slipped behind the edge of his own face. The wave was moved forward, clear of the head (`sitta-vinkning.jpg`).

## The measurer on all five (`matare.txt`)

| Variant | Measurer |
|---|---|
| 0, clean | **CLEAN** |
| 1, a stretched forearm | near arm, frames 60-80: an arm part off its length by more than 15 % |
| 2, an elbow bent the wrong way | near arm, frames 90-110: elbow bent up |
| 3, a hand off the wheel while it holds | near arm, frames 20-35: off its grip |
| 4, floating over the seat | SEAT, frames 40-55: the thighs 14 px above the seat |

## The blind sweep: five clips A-E in shuffled order, the clean one included

**The key:** A = 4, B = 1, C = 3, D = 0, E = 2. The agent did not have it.

| Clip | Planted | The agent's finding |
|---|---|---|
| A | floating | **found**: the head jumps 14 px up between frames 39 and 40, while the seat and the car stay put; it drops back at 56; there is a gap above the seat |
| B | stretched forearm | **found**: at frame 70 the hand is 147 px from the shoulder in a straight line with the elbow still bent, longer than the clean arm fully straight (131 px); frames 60-80 |
| C | hand off the wheel | **found**: frames 20-35, the hand about 24 px off the rim, hanging in the air with the forearm across the rim |
| **D** | **nothing** | **CLEAN**, checked on its own: the head moves with the car in the bump; the arm's length stays at 134-142 px; the waving hand stays below the head's top; the elbow stays below the line; the hands stay on the rim; the hand ends at the knee |
| E | elbow bent the wrong way | **found**: frames 90-110, the elbow about 40 px above the line from shoulder to hand; the upper arm goes behind the head |

**All four planted faults were found, each in its exact frames, and the clean clip was judged clean.**

## Files in this folder

| File | What it is |
|---|---|
| `sitta-ren-telefon.jpg` | the clean clip at phone size |
| `sitta-ren.mp4` | the clean clip |
| `sitta-oversikt.jpg` | an overview |
| `sitta-vinkning.jpg` | the wave in front of the face |
| `blind-*.jpg`, `blind-bevis-*.png` | the planted variants and the agent's evidence |
| `matare.txt` | the measurer's output |

## Which of the bakers' rig parts this covers (`granskning/bakers-1327/paus.md`)

- **Part 1, a seated pose with real arms:** covered here, side view. The hand reaches the lap or knee and up to head height.
- **Part 2, the resting arm with an elbow:** covered for the seated pose; a hand without a target rests by the knee with a real elbow.

The front view (`bodyFront`) already has `elbow` with `armKeep`, which the Itter film used.

**Still left for the bakers:**
- Part 3: hands in the pillory, with the hands through the board's holes and the arms behind it.
- Part 4: a forward bend.

## Next

Step 4 is the bakers' remaining parts: the pillory (part 3) and the forward bend (part 4). Each gets its own pose sheet with planted faults, and the same blind sweep with a clean control.
