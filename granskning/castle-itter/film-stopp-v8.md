# Short 4, Castle Itter: film STOPP v8 (the last film round)

"1945: Americans and Germans Fought Together. Against the SS." Emu look, 52.6 s. The voice is unchanged.

## Files (`leverans/castle-itter/`)

| File | Size | md5 |
|---|---|---|
| `castle-itter-emu-v8-telefon.mp4` (phone copy, in git) | 15.9 MB | `b6cf004751447bcf91d6ab021eca3327` |
| `castle-itter-emu-v8.mp4` (full quality, crf 10, not in git) | 157.1 MB | `d78b939756db49fdbbc57e5cee6e53be` |
| `castle-itter-emu-v8-ruta1-telefon.jpg` | | frame 1 at phone size |
| `castle-itter-emu-v8-utsnitt/` | | one still per shot (25) |

**Code:** 1a2e1a1, plus this commit.

## Stillness (your `stillhet.py`)

```
full.mp4 still s: 6 of 52 = 12 % [14, 20, 40, 42, 48, 49]
```

v7 measured 20 of 52. The six seconds that remain:

| Second | Shot | What is there |
|---|---|---|
| 14 | s6b | Lee's look and brows (a small movement in a large frame) |
| 20 | s9 | Unchanged since v7 |
| 40 | s18b | The runner's glances and nod |
| 42 | s18b | The empty wall after he has gone |
| 48-49 | s22 | The calendar after the page has landed; the smoke only |

## Your fix list A-J: what was built

- **A. s3.** A long lens from the meadow on the gatehouse and the west wall.
  - Two SS sentries, waist down behind the battlements, in plain steel helmets. The one on the wall turns his head (0.4 s) and back (1.8 s). The one on the gatehouse terrace leans out over the parapet to look down the road (0.9-2.3 s).
  - A pennant blows in the wind on a pole on the terrace.
  - The SCHLOSS ITTER name board hangs on the gatehouse, with a MAI 1945 notice flapping under it. Leaves blow past and the camera pushes in slowly.
- **B. s4.**
  - The elder turns his head to the window (1.0-2.0 s).
  - The beret prisoner bounces a tennis ball on his racket at chest height every 0.7 s.
  - The beret is a new opt-in toon hat, `basque`: wide, tilted, with an overhang and a stalk.
- **C. s5.** The guards from s3 stand in the open bed of a truck that drives out through the arch.
  - Inside the passage the truck is seen only through the arch.
  - The rear wheels jolt over the threshold (0.95 s), a guard's peaked cap flies off and lands on the road, and it lies there. He clutches his bare head and looks back.
- **D. s6 is split into two shots.**
  - **s6 (11.8-14.15).** Close on the major in the small car, with the onion-domed church tower behind him. The car rolls in and stops with a jolt; he waves a big white flag, then flings out his free arm and shouts.
  - **s6b (14.15-16.4), on "Americans".** Lee by his Sherman: his brows go up, he nods and raises a hand in greeting.
- **E. s11 and s13.**
  - **s11 (night), seen from an embrasure.** Three SS riflemen are behind rocks. Each rises, fires (the flash at his rifle's muzzle) and ducks; the tracer then strikes the sill in front.
  - **s13.** A long lens on the 88 at the treeline. The crew's helmets rise over the shield, then the gun fires: flash, recoil, dust and smoke. The round flies off toward the castle; the crew duck, and one looks up again.
- **F. s16.** The major's pointing hand stays in the picture. Lee turns and nods. The major lowers his arm and turns to Lee.
- **G. s18 is split into two shots.**
  - **s18, on "Ammunition was running low".** A new hall angle, so there is no floor seam. Lee lifts the clip beside his head, frowns and shakes it. The clip stays in the picture and never covers his face.
  - **s18b, on "So one man slipped out to run for help".** Outside the west wall, the beret prisoner glances, nods, ducks and slips away along the wall walk behind the merlons. Only his head shows in the gaps, bobbing a few px per step; no leg or foot is ever seen.
  - **The test sheet with a planted fault:** `granskning/castle-itter/v8-s18b-planterat-fel.jpg`. It shows a foot below the parapet's edge, sliding with him. A fresh, blind agent got only the sheet and the clip, with no word about the plant. It found the foot as BLOCKING: "a body part shows through the stone … it moves right with him the whole time".
- **H. s20.**
  - The Shermans' turrets are turned back toward the pines on the right, away from the castle.
  - SS rifle flashes in the pines come first. Each tank's shot then goes: muzzle flash, tracer, a burst in the pines with dark smoke. The smoke drifts away.
  - A tank with no pines to its right fires out of the right edge of the picture.
- **I. s22.** On 7 MAI the wreck smokes and does not burn.
- **J. s10.** The elder stands behind the window with the sill at his waist, in the left pane.

## The sweeps

**Per shot.** One fresh sweep per rebuilt shot and one fix round. The round fixed:
- s11: no rifle (the flash came from empty air).
- s20: rounds that went back toward their own tanks.
- s5: the truck drawn at full length over the wall beside the arch (now foreshortened to its true projection).
- s3: the pole over a merlon.
- s4: the ball turned in mid-air above the racket.
- s18b: head jumps when he turned his face.

**Whole film, three pairs of fresh sweeps.**

| Round | Blocking faults found, then fixed |
|---|---|
| 1 | s3: the pole at the gatehouse's south corner, visible over the south parapet. s4: each bounce's contact fell between two frames. |
| 2 | s20: two tanks' rounds flew left, back over their own guns. s10 and s15b: the window's middle bar went behind the man's head (in s15b this was already true in v7, and the earlier sweeps passed it). |
| 3 | **Both CLEAN.** |

## Unchanged shots: diff per shot (`granskning/castle-itter/v8-skarv-diff.json`)

Only the changed blocks were rendered and spliced into v7's stream (stream copy at v7's keyframes). framemd5 per frame against v7:

| Kept, every frame identical | Rebuilt |
|---|---|
| s1a 24/24, s1b 10/10, s2 77/77, s8 69/69, s9 69/69, s12 81/81, s17 39/39, s17b 30/30, s23 93/93 | s3, s4, s5, s6, s6b, s10, s11, s13, s16, s18, s18b, s20, s22; s14, s15a, s15b |

Three shots outside your list were rebuilt:
- **s14:** unchanged code. v7 has no keyframe at s14's start (frame 870), so the block had to run from s13 to 933. The picture is the same: PSNR against v7 is at least 50.6 dB on every frame.
- **s15a and s15b:** s15b had a blocking fault, the bar behind his head (above). The man now stands in the window's left pane, so the shot strikes the pane beside his head. s15a's code is unchanged; it lies in the same block.

**Earlier films.** Roberts v11 and Blackbeard v13 are byte-identical with the toon after v8. The new `basque` hat is opt-in. The seven stills r40, r300, r1100, b100, b500, b760 and b980 still have the md5s 0e4ac9b18343, 94a9709efc93, 373e5670506d, 71bfeccecfd8, bd9c23370b43, 1730aca534ad and d3ae86e793f9.

## Sound

- **Level:** -14.5 LUFS, true peak -3.7 dB, the same as v7. The voice is unchanged.
- **New sounds, each on its cause:**
  - s5: the truck's engine, the jolts over the threshold, the cap landing.
  - s6: the car stopping.
  - s11: each rifle, then its strike.
  - s13: the 88.
  - s18: the clip being shaken.
  - s20: the bursts in the pines.
  - s22: wind in place of fire.
- **Removed sounds** (at gain 0, so the other sounds keep their random draws):
  - s5: the keys.
  - s11 and s13: the old strikes.
  - s18: the box lid.
  - s22: the fire.
- **v7's loudness gains are kept.**
- **Sample diff against v7's sound per shot:**
  - Identical in s1a, s1b, s2, s3, s4, s6b, s8, s9, s10, s15b, s16, s17, s17b.
  - Changed where the sounds changed: s5, s6, s11, s13, s18, s20, s22.
  - Tails from a neighbour's changed sounds:
    - s14 and s15a: the old 88 blast's echo is gone.
    - s12: -70 dB.
    - s18b: -98 dB.
    - s23: -72 dB.
- No footsteps.

## The exception for the hook (your decision, 30 Nov)

The cuts at 0.79 s and 1.13 s are unchanged.

## Reading notes (soft, for your judgement as a viewer)

These are gathered from all the sweeps; none blocks. The most noticeable come first.

1. **s11 (night):** the riflemen are small (heads about 50 px), and the rifle is a thin dark stroke that hardly shows on a phone. The flash can read as coming from the man. The rocks are dark blobs.
2. **s10:** about three quarters of the frame is empty pink pane; the elder sits small at the bottom. The glare band also runs over the stone sill.
3. **s20:**
   - The three overlapping tanks are a busy picture.
   - They grow toward the camera more than they move toward the castle.
   - The front tank's barrel is hard to see against the second tank in the first frames.
4. **The insignia:** the peaked caps (the major in s6/s16, the guard in s5) have a gold dot. In s17 the cap on the stones has no dot and is a field cap.
5. **Small head movements** in s3 (the wall sentry), s6b, s16 and s4 (the elder) are subtle or are one-frame view swaps.
6. **s5:** only two guards read most of the time; the third shows from about 324. The cap reads as a small dark slab. The truck's sideways exit reads somewhat oddly.
7. **s13:** the gun sits in the upper part of the frame with grass below. The screen direction flips between s13 (the round leaves to the left) and s14 (it comes in from the left).
8. **s18b:** the runner moves faster behind the merlon than in the gaps.
9. **s6:** the flag's sweep is small, and the flag partly leaves the right edge.
10. **s15b:** the beret's overhang goes translucent in the light band.
11. **Not done as approved:** the German who should look older (three tries read as ear muffs, sweat or a bandage).

Nothing is published without Jesper's own yes.
