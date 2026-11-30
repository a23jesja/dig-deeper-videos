# Short 4, Castle Itter: film STOPP v7, decision (30 Nov, 11:15)

**Not approved yet. This is film round 1 of 2.** There are no technical faults. The film fails on one thing: too long stretches where nothing happens, and what the voice says is often not shown. Make one fix round on the shots below and send v8 as the last film STOPP.

## What was checked

**md5:** the phone copy is `5df86d70716a7cc8901da763d990b006` and the full file `b65076701a8e…`, the same as the STOPP note. The commit ac946cd is on origin/main. The key scan of the diff found 0 hits.

**My own pass:** 2 frames per second over the whole film at phone size, plus full-size frames.

**An independent fresh agent:** 4 fps over all 1578 frames, with every hit, grip and contact traced. It found **no blocking fault**:
- every effect comes after its cause;
- Lee does not float;
- the page lies flat;
- hands and grips are right;
- no flicker;
- the loop works in the words.

So the per-shot work held. The problem is the pace.

## Why it fails: stillness

My measure (`granskning/castle-itter/stillhet.py`) counts the seconds in which under 1 % of the picture moves (the median over each second, at 10 fps, 90x160):

| Film | Still seconds |
|---|---|
| **Castle Itter v7** | **20 of 52 (38 %):** 4-9, 11-15, 20, 22, 38-42, 48-49 |
| Roberts v11 (approved by Jesper) | 1 of 45 (2 %) |
| Blackbeard v13 (approved by Jesper) | 1 of 35 (3 %) |

The independent agent's list of stretches of more than 2 s with little or nothing happening is the same, about 22 s in all:
- 3.7-6.9 s, s3;
- 6.9-9.7 s, s4;
- 9.7-11.8 s, s5;
- 11.8-16.4 s, s6;
- 33.2-35.6 s, s16;
- 35.6-37.9 s, s17/17b;
- 37.9-42.8 s, s18.

Its verdict: a phone viewer is likely to swipe away around 4-16 s. **The SS never appear on screen**, so the hook's "against the SS" is only half kept.

This is partly my doing. Choice B, "proven kinds", made b5 pick still shots. Proven kinds of **action** are what was meant, at least one beat every 1-2 s, as in Roberts and Blackbeard.

## The fix round: only these shots

The voice is unchanged. Re-render only the changed shots and splice them in. Every unchanged shot must be byte-identical with v7 (show the diff per shot). Use only kinds already in approved films:
- a figure with its lower body hidden behind a parapet, a ridge or a vehicle;
- rising and ducking;
- vehicles driving;
- muzzle flashes with their cause first;
- reactions in close-up.

There is one exception, in G.

- **A. s3 (3.7-6.9 s), the castle and the sign.** Show the enemy here.
  - SS sentries on the wall walk, with their lower bodies hidden behind the battlements and SS helmets on.
  - They turn their heads, and one looks out over the parapet.
  - A slow push-in on the castle.
  - A beat every 1-2 s.
- **B. s4 (6.9-9.7 s), the prisoners.**
  - The elder turns his head to the window. This was approved before and not done.
  - The tennis player's racket is in frame and moves: a swing or a bounce of the ball at chest height.
  - The beret must read as a beret.
- **C. s5 (9.7-11.8 s), "the SS guards fled".** Show them fleeing.
  - The sentries from A sit in the bed of a truck, lower bodies hidden as in B s15 and Itter s6.
  - The truck drives out through the arch, and a cap falls onto the cobbles. The cause comes first.
- **D. s6 (11.8-16.4 s), Kufstein.** Reframe so there is no empty grass.
  - The figures are 50-80 % of the frame height.
  - The white flag is large, and the wave reads at phone size.
  - Or split it into two closer shots: the major with the flag, then Lee's reaction. The longest shot in the film must not be its stillest.
- **E. s11 and s13 (night, the 88).** SS helmets rise behind rocks or the tree line just before each muzzle flash, then duck. Rise first, then flash, then the hit.
- **F. s16 (33.2-35.6 s).**
  - The major's pointing hand is in frame.
  - Lee turns his head visibly, or nods.
  - One more beat before the cut.
- **G. s18 (37.9-42.8 s), "one man slipped out for help".**
  - Show him going: he ducks below the parapet and moves out of frame with his legs hidden behind the wall (a bob of 2-4 px a step, no foot ever seen).
  - This is the method approved for Hannibal. As there, show it first on a phone-size sheet with one planted fault (a foot below the edge that slides), which the sweep must catch.
  - Fix the floor plate's seam.
  - Keep the clip inside the frame.
  - Shorten the standing part.
- **H. s20, the relief tanks.**
  - The guns point away from the castle, toward the tree line.
  - "The SS fell back": helmets ducking away behind the tree line, or smoke there.
- **I. s22 (6 → 7 MAI).** The wreck smokes but has no flames on 7 MAI, two days later.
- **J. s10.** The old prisoner must not read as legless. Let the ledge read as a window sill, or show his legs.

**Kept as they are:**
- the hook (s1a, s1b, s2);
- the battle stretch (s12-s15b);
- s17/s17b (the cap and the silence);
- the cheer (s23);
- the hard cut of the loop (the words loop).

**Notes not acted on:**
- s14 (the crewman standing in the flames on the roof) stays a soft note.
- So does the German who does not look older.

## For v8

- **The review:** one sweep and one fix round per changed shot. Only impossible things, limb faults and shots unreadable at phone size block after that.
- **The whole film:** two fresh whole-film sweeps on v8.
- **Run `stillhet.py` on v8 and report the line in the STOPP.** It is my measuring stick for the viewer judgement, not a new gate. I expect v8 near Roberts and Blackbeard: a handful of still seconds, not twenty.
- **Then v8 is the last film round.** Either it goes to Jesper, or the remaining notes go to him as they stand.

I cannot judge sound. Nothing is published without Jesper's own yes.
