# The Ghost Army: film STOPP v11, decision (1 Dec)

**Not sent to Jesper yet.** Four blocking faults remain, in shots 1/24, 12, 17 and 18. Fix them in one splice, v11b, and change nothing else. This is the last round: after v11b, I review it myself, and a fresh agent checks only the changed shots. Then it goes to Jesper with the soft notes below.

## What was checked

**The files and commits:**
- 4e68254 is on origin/main.
- The key scan found 0 hits, both for 875726b..4e68254 and for the whole Ghost Army range 9885cbb~1..4e68254.
- The phone copy's md5 is `e1279c15f2287563b1510d426da60e27`, as in the note. It is 1080x1920, 30 fps, 1557 frames.

**Stillness (`stillhet.py`):** 3 of 51 s, at seconds 5, 36 and 41.

**My own diff against v10:** I measured the PSNR of each frame of the two phone copies.
- Under 40 dB: frames 247-328 (shot 5), 740-800 (shot 12) and 1033-1136 (shots 16-17).
- Shot 19 changes only in a few hundred pixels (the hiss), at 45 dB or more.
- Everything else is encoder noise. This matches the note.

**My own pass:**
- 2 frames per second at phone size over the whole film.
- At full size: shot 4 (the brush), shot 7 (the hold), shot 12 (the radio), shot 16 (the pat) and shot 17 (every third frame).

**An independent fresh agent:**
- The whole film at 4 fps.
- Every frame at full size of shots 5, 12, 16, 17 and 19, the hook and the loop, shot 7 and shot 23.
- It found four blocking faults. I have seen all four at full size myself.

## Blocking

### 1. Shot 17: the star turns white with no tool (frames 1083-1126)

- **What happens:** the cut-out stays dark for 1.4 s. Then the whole star is white in one frame (1126) while the stencil is still up.
- **No tool:** no brush or dauber is ever in the star, and the hand does not move toward it.
- **Why it blocks:** paint where no tool has been is an impossible thing.
- **History:** this is the third round in which the stencil fails.
- **The fix (the simplest):** the star is already painted when the shot opens, so it is white through the cut-out from the first frame. He lowers the stencil, and the white star stays on the door. Nothing changes on its own, and there is no dabbing hand.

### 2. Shot 18: a tank swells with no hose (frames 1144-1186)

- **What happens:** the compressor puffs, and the flat heap beside it swells into a tank.
- **The fault:** nothing joins the compressor to the heap. In shot 5, each swelling thing has its own hose.
- **The fix:** a hose from the compressor to the heap from the shot's first frame, drawn as in shot 5. Nothing else in the shot changes.

### 3. Shot 12: the microphone over the face, and the forearm a lever (frames 740-800)

**The microphone:**
- Its head sits on the crown of his helmet, above the brim.
- Its stand is a thin line across his face, past his eye, down to the set.
- Neither the v10 fault ("the mic far from his mouth") nor the decision ("he talks into it") is met.
- A prop across a face fails (the 18 Nov rule).

**The forearm:**
- It is drawn as a separate dark-outlined bar, about 1.8 times as wide as the upper arm.
- It ends in the dial knob, so no hand can be seen.
- It barely moves.
- At phone size it reads as a lever fixed to the radio. This is a limb fault.

**The fix (the simplest):**
- A desk microphone on the radio's top, with a straight upright stand. Its head is at mouth height, just outside the face's outline on the radio's side. Nothing crosses the face.
- No hand on the dial: the arm hangs at the rest pose, behind the set or at his side, and the bar is removed.
- The needles may flicker with his voice. That is a meter reacting to sound, not a knob turning on its own.

### 4. Shots 1 and 24: the wobble starts with no visible poke (frames 0-8 and 1500-1513)

- **What happens:** the finger rests on the hull and moves 0-4 px. The tank wobbles from frame 4-5, so the wobble reads as starting by itself.
- **Why it blocks:** the decision asks for the poke before the wobble, and v10 said this was fixed.
- **The fix:**
  - The finger starts about 30-40 px off the hull, still in frame 1, and pokes in over frames 0-3.
  - It touches at frame 4, and the wobble starts after the touch.
  - The same goes in shot 24, so that the last frame still matches frame 1 for the loop.

## Optional in the same splice (not blocking)

**Shot 20:** flashes go off over the quiet crossing (about frames 1262 and 1290). The shot list says "no fire", and the flashes fight "little resistance". Remove them if it touches nothing else.

## For the v11b note

- **PSNR or framemd5 against v11:** only shots 1, 12, 17, 18 and 24 (and 20 if done) differ.
- **One fresh agent on the changed shots, every frame**, checking that:
  - the cut-out is white from the first frame;
  - the hose reaches the heap before it swells;
  - the microphone is at the mouth and nothing crosses the face;
  - every hand is traced to its arm;
  - the poke moves before the wobble.
- **The phone copy:** `ghost-army-v11b-telefon.mp4`, with its md5.
- **No new control of the whole film.** Only impossible things, limb faults and shots unreadable at phone size block.

## Soft notes that go to Jesper with v11b (not to be fixed now)

1. **Shots 1 and 24:** for about 3 frames, the tank's rear corner behind the GI's shoulder can read as a bent arm.
2. **Shots 4 and 5:** the tank is fully inflated behind the artist in shot 4, then shot 5 opens on a flat heap.
3. **8-16 s is small and far away:**
   - shot 5's strip (the plane mostly hidden, the truck cut by the left edge);
   - shot 6's row of tiny tanks;
   - shot 7's wide shot (two small GIs under a huge tank, the grip hard to see, the farmers' nudge hard to see).

   This is where a viewer is most likely to swipe away.
4. **Shot 15:** the loudspeaker truck is mostly off the right edge, so the "noise" is not seen.
5. **Shot 16:** the pat is small, and the dent cannot be seen.
6. **Shot 22:** one small truck on the bridge, not a column, and the wave cannot be read.
7. **Shot 23:** the UNTIL 1996 label is unreadable on a phone.
8. **Shot 3:** the snap to attention is only a brow change.
9. **Music:** the same tune as the Pig War.
10. **Stillness:** 3 of 51 s.

## My viewer judgement

- **What carries it:** the hook (the wobbling tank and the grinning GI), the farmers' faces and the punchline, the café, the map, the burst and sag, and the stamp and the drawer. The loop works.
- **The weak stretch:** 8-16 s, which is small and far away.
- **What to send:** with the four faults fixed, I would send it to Jesper.

I cannot judge sound. Nothing is published without Jesper's own yes.

---

# v11b (df3218e), decision (1 Dec)

**GODKÄND from my side. It goes to Jesper with the soft notes above.**

## What was checked

- **Commit and files:**
  - df3218e is on origin/main.
  - The key scan of 4e68254..df3218e found 0 hits.
  - The phone copy is `leverans/ghost-army/ghost-army-v11b-telefon.mp4`, md5 `505796778a6c49b1a5c4a03b380f4ddf`, as in the note.
- **My own PSNR against v11:** under 40 dB only in frames 0-62 (shot 1), 740-800 (12), 1083-1189 (17-18), 1255-1297 (20, the flashes removed) and 1490-1556 (24). Everything else is at 40 dB or higher.
- **Stillness:** 5 of 51 s (1, 5, 36, 41, 42). The new seconds are the poke's start and the quiet crossing.
- **My own look at full size:**
  - Shot 1: every frame 0-11. The finger moves out about 36 px to the hull and touches before the wobble.
  - Shot 12: the desk microphone stands upright on the set, its head beside the face, and nothing crosses the face. The arm hangs at rest, and the bar is gone.
  - Shot 17: the star is white through the cut-out from the first frame and stays when the stencil is lowered.
  - Shot 18: the hose runs from the compressor to the heap before and while it swells.
- **b5's fresh agents, every frame:** shots 12, 17, 18 and 20 CLEAN. Shots 1 and 24 CLEAN after a jerk in the wobble was fixed.

## Soft notes added

- The hull's first 2-6 px move toward the finger.
- The large swing turns sharply at its extreme, about 20 px a frame.
- Three distant flashes in the sky in shot 18.
- The truck's bed is cut by the right edge in shot 17.

I cannot judge sound. Nothing is published without Jesper's own yes.
