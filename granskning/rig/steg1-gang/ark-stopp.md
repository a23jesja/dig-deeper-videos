# Rig work, step 1: walking (sheet STOPP)

The side-view toon's walk (toon `bodySide`, mode `march`, from the Emu Short) is now tied to the distance the figure covers, so a foot that bears weight never slides on the ground. The test is a walk, a stop and another walk, per your condition 3.

## What was built (`engine/src/craft/locomotion/`, d1b77a2)

**`walk.ts`**
- `walkPhase(dist, stride)` returns the walk phase as distance / (2 × 0.8 m × stride). One step at stride 1 is 0.8 m, or 370 design units.
- `distAt(plan, t)` gives the distance covered along a plan of walks. Each walk is a whole number of steps that starts and ends at zero speed, so every stop lands with both feet on the ground.

**`RigWalk.tsx`, the test composition**
- The figure walks 3 steps, stands for 1 s, then walks 3 more steps.
- The ground has a mark every 0.5 m.
- The `plant` prop selects 0 (clean) or one of four planted faults:
  1. A sliding foot: the phase runs at 0.8 of the distance.
  2. A foot through the ground: the figure sinks for 0.4 s.
  3. Arms in the wrong phase.
  4. A jumping hip: one frame, with the feet kept where they are.
- Every frame logs the feet, the stance, the hip and the hands.

**`rigcheck.py`, the measurer.** It works from that log and flags:
- a foot that moves more than 2 px while it bears weight;
- a foot more than 2 px below its planted height;
- a hip more than 3 px off its smooth path;
- an arm that swings with its same-side leg.

**toon `bodySide`: new opt-ins** (Roberts v11 and Blackbeard v13 stay byte-identical; their seven stills keep their md5s):
- `smoothHip`: while both feet are near the ground, the hip settles under both legs.
- `LAST_SIDE`: the feet and the hip, read only.
- `armFlip` and `hipDy`: used only for the planted faults.

## A fault in the old walk, found and fixed

On the clean walk, the measurer first flagged a hip kink of 4.9 px at the four fastest heel strikes. The walk from the Emu Short swings the hip over a stiff leg (an inverted pendulum), which leaves a sharp V in its path.

`smoothHip` fixes it. While both feet are near the ground, the hip may stand no higher than either leg allows (a soft minimum), the way a knee bends in double support. The hip now reaches its lowest point at each heel strike along a smooth curve. It is opt-in, so the Emu Short's drawing does not change.

## The measurer on all five (`matare.txt`)

| Variant | Measurer |
|---|---|
| 0, clean | **CLEAN** |
| 1, sliding foot | SLIDE in every stance phase, 30-39 px |
| 2, foot through ground | BELOW GROUND, frames 37-47, 14 px; the hip moves where the figure sinks and rises again |
| 3, wrong arm phase | ARM PHASE, 184 frames |
| 4, jumping hip | HIP JUMP at frame 138, -17.4 px |

## The blind sweep: five clips, A-E in shuffled order, including the clean one (your condition 2)

The agent was told only that some clips might have faults and some none.

**The key:** A = 3, B = 0, C = 4, D = 1, E = 2. The agent did not have it.

| Clip | Planted | The agent's finding |
|---|---|---|
| A | wrong arm phase | **found**: the near arm swings with the near leg in every frame (proved from which leg is drawn on top where the legs cross) |
| **B** | **nothing** | **CLEAN**: planted feet still to ±1 px, no pixel below the ground, the body bobs at most about 7 px a frame, the stop and the start change speed by at most 1.7 px per frame each frame |
| C | jumping hip | **found**: at frame 138 the body jumps 17-18 px for one frame while the planted foot stays, so the leg stretches |
| D | sliding foot | **found**: every planted foot slides 16-38 px against the marks. It also found the result: the stop no longer lands on a whole step, so one foot hangs 17 px in the air for 1.2 s. |
| E | foot through ground | **found**: the figure sinks 14-16 px in frames 37-47, with 250-505 figure pixels below the ground line |

**All four planted faults were found. The clean clip was judged clean, with no false alarm.**

The agent's framing note applies to the test composition only: at frame 0 the figure is cut by the left edge, and his last step leaves the right edge.

## Files in this folder

| File | What it is |
|---|---|
| `gang-ren-telefon.jpg` | the clean walk, every 3rd frame at phone size |
| `gang-ren.mp4` | the clean walk |
| `blind-A.jpg`, `blind-C.jpg`, `blind-D.jpg`, `blind-E.jpg` | the planted variants' sheets |
| `blind-bevis-A-mot-B.png`, `blind-bevis-E-C-D.png` | the agent's evidence crops |
| `matare.txt` | the measurer's output |

## Next

**Step 2, running:** a new opt-in mode `run` in `bodySide`, with a flight phase, a longer stride, a forward lean and arm pump. It gets the same measurer (feet planted while they bear weight, no foot below ground, a smooth hip, arms against the legs), plus a check that both feet are off the ground in the flight phase. It also gets the same five-clip blind sweep. If running does not hold up without CMU, I will send you a status saying what fails.
