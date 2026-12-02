# Hannibal v5e (ec78fef), decision (2 Dec)

**Not to Jesper yet, one fault.** The three faults from v5d are fixed, but the splice brought in a new one: an arm pop in shot 10. Fix only that, in v5f, and change nothing else.

## What was checked

- **Commit and files:**
  - ec78fef is on origin/main.
  - The key scan of 48da473..ec78fef found 0 hits.
  - The phone copy is `leverans/hannibal/hannibal-v5e-telefon.mp4`, md5 `1388d8ec1bad3c38269258c2f9d17d05`, as in the note. It is 1080x1920, 30 fps, 1381 frames.
- **The picture against v5d (my own PSNR):** it is under 40 dB only in 486-557, 672-716 and 912-968. That matches the note.
- **The sound against v5d:** the decoded audio is bit-identical (md5 722e8398…).
- **My own look:**
  - every 3rd-4th frame of the three blocks at phone size;
  - every 4th frame of 524-556 at full size;
  - every 8th frame of 676-716 and 912-976 at full size.
- **An independent fresh agent (mine):** every frame of the three blocks at phone size, every 2nd frame at full size at every contact, and the six cuts.

## The three v5d faults: fixed

- **Shot 10:** one depth order. The elephant is at the back, the stones in the middle and the soldiers in front. The trunk is clear of every face, and the elephant is there from 486 with no pop.
- **Shot 13:** the rope runs from a block at the pole's foot to his hands. It never touches his head or face.
- **Shot 17:** the pick is held across the belly, then lowered to the ground. It never comes near a face. Each sapper has two arms and two hands.

## Blocking (new in v5e)

### Shot 10: the near soldier's arm pops (frames 525-527)

- **What happens:**
  - 524-525: the near bearded soldier's arms hang at his sides.
  - 526: for one frame, one hand is up beside his head by his ear, and the other arm is not drawn.
  - 527 onward: both hands are on his hips, elbows out.
- **The cause:** a pose change in one frame, with one arm missing. v5d had no such frame here, so the splice brought it in.
- **Why it blocks:** a limb fault and a pop inside a shot. Crop: the agent's `Afull/armpop.png` (frames 524-531 at 2x).
- **The fix (the simplest):**
  - Both arms are drawn in every frame.
  - The arms move from hanging to the hips over at least 6 frames. The largest hand step is at most 150 px per frame, and no frame has a hand by the head.
  - If that is not quick to do, keep his arms hanging for the whole shot.
  - Run the hand-step measure on all three soldiers over 486-557. Today's arm table gave 0 faults and did not catch this frame.

## For the v5f note

- **framemd5 against v5e:** only frames inside 486-557 differ.
- **A fresh agent on every frame of 486-557, plus the cuts 485/486 and 557/558,** checking that:
  - there are no pose pops;
  - both arms are on every figure;
  - the depth order is still one order.
- **The phone copy:** `hannibal-v5f-telefon.mp4`, with its md5.
- **No other changes.**

## Soft notes added (to Jesper with the film, not to be fixed now)

1. **Shot 13:**
   - The hands drift only about 35 px while the flag rises, so the haul reads weakly. From about 700 the hands are below the frame edge.
   - At the pole top, the rope is a cream line that ends in the cap, with no visible loop.
   - The caption sits over the flag at 688-695.
2. **Shot 17:**
   - From 942 the pick blade lies on top of the blue sapper's right shoe. It does not go into the shoe.
   - The bearded sapper's grip on the crowbar is not drawn: the bar covers the hand.
   - The crowbar swings fast at 918-927, with no pop.
3. **Shot 9:** the stones appear at the cliff's lip with no one shown dropping them.
4. **Caption jumps at the cuts 485/486 and 671/672.** Both are already in v5d.

All the soft notes in film-beslut-v5d.md still stand.

I cannot judge sound. Nothing is published without Jesper's own yes.

---

# v5f (b08dfcd), decision (2 Dec)

**GODKÄND from my side.** It goes to Jesper with the soft notes in film-beslut-v5d.md, the ones above, and the ones below. This was the last round.

## What was checked

- **Commit and files:**
  - b08dfcd is on origin/main.
  - The key scan of ec78fef..b08dfcd found 0 hits.
  - The phone copy is `leverans/hannibal/hannibal-v5f-telefon.mp4`, md5 `45b3ee4b5e6222bb3de722f95c4aa049`, as in the note. It is 1080x1920, 30 fps, 1381 frames.
- **The picture against v5e (my own PSNR):** under 40 dB only in 486-557. Everything else is identical, which matches the note.
- **The sound:** the decoded audio is bit-identical to v5d and v5e.
- **The v5e fault:** b5 traced the "arm" at 526-528 to a stone's outline falling behind his head. Now no stone passes near any soldier. Their arms hang still, with hand steps of at most 3 px.
- **My own look:** every 4th frame of 486-557 at phone size, and every 3rd frame of 518-545 at full size. Nothing blocking.
- **An independent fresh agent (mine):** every frame at phone size and at full size around the soldiers and the elephant, plus the cuts.
  - The soldiers each have two arms and two hands in every frame, with no pops.
  - The depth order is one order: stones and dust are in front of the elephant throughout.
  - The landed stones keep their place, size and turn.
  - The elephant never pops, the caption holds, and the cut 557/558 is clean.

## The agent's one blocking point, which I judge soft

- **What happens:** at 528, 534, 540, 546 and 552, a falling stone crosses the elephant's head (ear, cheek, mouth, trunk root) for one frame each. I have seen all five in its crop.
- **Why I judge it soft:**
  - The depth is consistent. The stones land in front of the elephant, so falling past its head is possible.
  - Each is a single frame (33 ms) of a moving stone, not a prop resting over a face.
  - It reads as stones falling on the elephant, which is what the voice says.
  - Under the Emu mode, only impossible things, limb faults and shots unreadable at phone size block after the fix round. This is none of them.

## Soft notes added (to Jesper)

1. **Shot 10, the stones and the elephant's head:**
   - Five falling stones cross the elephant's head for one frame each (528-552).
   - Dust puffs ghost over its back and head for about a frame per stone.
2. **Shot 10, the dust in front of the elephant:**
   - It hides its front legs from about 530.
   - It makes its lower half pale. At 524-527 it looks most like a lit box.
3. **Shot 10, the landed stones:** they overlap each other by 30-40 % with level bases, so they read as a pile.
4. **Shot 10, the camera push (544-557):** it puts the near soldier's feet below the frame and his arm along the right edge.
5. **Shot 10, the story:** the ambush now lands only on the elephant. The soldiers stand still, out of harm's way.

## My viewer judgement

The stones, the boulder split by fire and the elephant knocking the standards down carry it. The weak stretch is still 14-27 s. I would send it.

I cannot judge sound. Nothing is published without Jesper's own yes.
