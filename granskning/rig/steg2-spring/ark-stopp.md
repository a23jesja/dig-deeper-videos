# Rig work, step 2: running (sheet STOPP), and the step 1 change

## The step 1 change: the stop and the start (your decision on step 1)

**Opening and closing half-steps** (toon `bodySide`, opt-in `openK` / `closeK`; `walk.ts` `gaitAt`):
- Each walk now starts from the feet together with an opening half-step.
- It ends with a closing half-step: the back foot comes up beside the front one, 0.15 m apart, and the hip settles over both.
- He then stands, and starts again from the feet together.
- One smooth profile covers the opening half-step, the steps and the closing half-step, so the speed never jumps.
- The planted foot stays fixed through the half-steps too, because the hip's advance is exactly what the walk plan adds.

**Evidence:**
- `gang-v2-stopp-start.jpg`: the stance flags frame by frame, shown at frames 0-18 (the feet together, then the opening step), 70-82 (the closing step) and 82-122 (standing, the feet 0.15 m apart, arms down).
- `gang-v2-halvsteg.mp4`: the whole walk.

**The measurer on the walk:** CLEAN (`matare.txt`).

## Running (toon `bodySide`, the new opt-in mode `run`; `RigRun.tsx`)

**How the run works:**
- Each foot bears the weight for 30 % of its cycle, which leaves two flight phases per cycle with both feet off the ground.
- One step is 1.0 m, scaled to the toon's legs (330 units, about 0.71 m). The foot lands 0.42 of a leg length ahead of the hip.
- The swing foot follows a cycloid in the world, so it leaves and lands at zero ground speed. The heel kicks up at once after toe-off.
- The hip is a soft minimum of its target (lowest at mid-stance, highest in flight) and of what each leg can reach. No leg is ever stretched, and the path has no kink.
- The arms pump bent at about a right angle, opposite the legs, with a 12° forward lean.
- The test runs at 3.5 m/s across the picture, over ground marked every 0.5 m.

**Mistakes I found and fixed on the way:**
- **The first run was scaled for longer legs.** It used a 1.3 m step with 35 % stance. The planted foot reached 64 % of a leg length ahead, so the hip sank in flight instead of rising.
- **The measurer read the arms wrong.** It judged arm phase by the hand, which is wrong for a bent arm. It now uses the elbow against the shoulder.
- **One frame of contact was counted as a drag.** A single frame caught at the exact moment of toe-off is contact, not a fault. The flight check now flags only a foot on the ground for two or more frames in a row.

**New in the measurer:** in flight (neither foot bearing weight), both feet must be clear of the ground.

## The measurer on the five run variants (`matare.txt`)

| Variant | Measurer |
|---|---|
| 0, clean | **CLEAN**, 47 flight frames |
| 1, sliding foot | SLIDE in every stance phase, 12 px |
| 2, foot through the ground | BELOW GROUND, frames 51-56, 14 px; the hip moves where the figure sinks and rises |
| 3, wrong arm phase | ARM PHASE, 98 frames |
| 4, jumping hip | HIP JUMP at frame 70, -12.2 px |

## The blind sweep: five run clips A-E in a new shuffled order, with the clean one included

**Key:** A = 2, B = 4, C = 0, D = 3, E = 1. The agent did not have it.

| Clip | Planted | The agent's finding |
|---|---|---|
| A | foot through the ground | **found**: the figure drops about 13 px at frame 49; the foot reaches 14 px below the ground in frames 51-56; a foot touches the ground in what should be flight |
| B | jumping hip | **found**: at frame 70 the body jumps about 12 px for one frame while the planted foot stays, so the stance leg snaps straight |
| **C** | **nothing** | **CLEAN**: the planted sole stays on the same 17 px through its whole contact; the steps land every 1 m; the feet are clear in every flight phase; the hip is steady; the arms swing against the legs |
| D | wrong arm phase | **found**: the near arm swings with the near leg (identified from which foot is drawn on top where the legs cross) |
| E | sliding foot | **found**: the sole slides about 2.5 px per frame, 12-15 px per step, while in C it moves 0 px |

**All four planted faults were found, and the clean clip was judged clean. No false alarm.**

## Files in this folder

| File | What it is |
|---|---|
| `spring-ren-telefon.jpg` | the clean run, every 2nd frame at phone size |
| `spring-ren.mp4` | the clean run |
| `spring-figur.jpg` | a strip of the runner, frames 40-58, with the stance flags |
| `blind-A.jpg`, `blind-B.jpg`, `blind-D.jpg`, `blind-E.jpg` | the planted variants |
| `blind-bevis-*.png` | the agent's evidence |
| `gang-v2-*` | the walk with its half-steps |
| `matare.txt` | the measurer's output |

**Earlier films:** Roberts v11 and Blackbeard v13 are byte-identical. Their seven stills keep their md5s.

**Code:** 6d15c0d.

## Not yet done for running

- The transitions walk → run and run → stop.
- A run toward or away from the camera.

Today's run is side-on at a steady speed: a figure that runs across the picture, which is the most common use in a Short. If a film needs a transition, it is its own small step with its own sheet.

## Next

**Step 3, sitting in a vehicle.** A seated pose with real arms, two parts and an elbow, with hands that can reach the wheel, the knees and up to head height. It also covers part 1 of the bakers' missing rig parts. It gets its own measurer (arm length, the hands on their targets, nothing through the seat or the vehicle) and the same five-clip blind sweep.
