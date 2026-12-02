# Eiffel 1925 (Lustig) v6 (671ff93), film decision (2 Dec)

**Not to Jesper yet: two faults block.** Both are short and local. Fix only them, in v7, as a splice, and change nothing else.

## What was checked
- **Commit and files:**
  - 671ff93 is on origin/main.
  - The key scan of 1355dfa..671ff93 found 0 hits.
  - The phone copy is `leverans/eiffel-emu/eiffel-1925-v6-telefon.mp4`, md5 `058dfaf94222fccbe5e137339e88f840`, both on disk and in the commit. It is 1080x1920, 30 fps, 995 frames.
- **My own pass:**
  - every 15th frame at phone size;
  - at full size: frame 0 and 994, s8 (352-420), s12 (536-596), the car, the tear (668-690) and the police counter (785-860).
- **An independent fresh agent (mine):** it read only the script and the two decisions, not the builder's note. It checked:
  - every 3rd frame at phone size;
  - every cut;
  - a per-frame difference scan;
  - full-size crops at every contact.

  Verdict: FAIL, with the same two faults I found.

## Met
- **The script decision's three changes:**
  - s13: the con man drives, both gloved hands on the rim. The car is over 90 % of the width, the wheels turn and it puffs exhaust.
  - s12: a sigh with the head tilted, no pocket.
  - s18: the tower at dusk, never lit.
- **The sheet decision's notes:**
  - Paris has roofs and chimneys up to the tower's feet;
  - the coffee cup is never lifted;
  - the tear works at full size (pull, one jagged line, each half in its own hand).
- **The tower** reads as the Eiffel Tower at phone size, in the window and at dusk.
- **Limbs:** two arms and two hands on every figure in every shot, nothing through the table or the counter.
- **Frame 0 and the loop:** frame 994 matches frame 0.

## Blocking

### 1. s12, frames 573-574: the envelope jumps from the table into the other hand
- **What happens:**
  - At 571-573 the envelope lies flat on the table. The con man's straight arm has its hand on the table at the envelope's end. His other hand, the one crossing his body, is at belly height about 110 px above the table.
  - At 574 the envelope is gone from the table and sits whole in the crossing hand.
- **Why it blocks:** a prop changes place and hand in one frame. That is an impossible thing.
- **Crops:**
  - mine: `scratchpad/eif6/env.png` (569-576);
  - the agent's: `scratchpad/agent-eif6/BLOCK_s12_envelope_jump_573-574.png`.
- **The fix (the simplest):** the envelope stays under the hand that is on it, the straight arm. That hand lifts it off the table over 4-6 frames, carries it up to the chest and into the breast pocket. The crossing hand does nothing with it. Alternatively, the crossing hand goes down to the table, closes on it for 3-4 frames, then lifts. Either way, the envelope is always touching a hand or the table.

### 2. s8, frames 352-361: the rolled plan lies across his face by the mouth
- **What happens:**
  - The shot opens on the cut (352) with the plan held upright.
  - Its top end lies over his left cheek at mouth height, inside the head outline, about half a head radius from the corner of the mouth.
  - From 362 it is below the chin.
- **Why it blocks:**
  - A held thing above the chin, over the face, close to the mouth. That breaks "a held thing stays at the chest or below the chin, at least 1.0 head radius from the mouth".
  - It falls on a shot's first frame.
  - The STOPP note's "at least 1.18 for every held thing" did not catch it. The log measures the hands, not the ends of what they hold.
- **Crops:**
  - mine: `scratchpad/eif6/ptrzoom.png` and `ptrseq.png`;
  - the agent's: `scratchpad/agent-eif6/BLOCK_s8_plan_over_face_352-362.png`.
- **The fix:** start the shot with the plan already lowered, its upper end below the chin, and swing it out from there. Add the plan's two ends to the hand-to-mouth log for every held long thing (the plan, the stamp handle, the pen).

## For the v7 note
- **framemd5 against v6:** only frames inside 352-362 and the s12 block differ.
- **A fresh agent on those blocks, every frame:** it checks the plan's ends and the envelope's contact, plus the cuts 351/352 and those around s12.
- **The phone copy:** `eiffel-1925-v7-telefon.mp4`, with its md5.
- **No other changes.**

## Soft notes (to Jesper with the film, not to be fixed now)
1. **s17, the steamer:** the weakest shot.
   - The lower half of the frame is a flat dark slab, and the con man is a small head over the rail.
   - The sea is a thin strip, and no coat flaps.
   - It reads with the caption.
2. **s14, the tear (681):** the deed's border and the word SOLD vanish from the halves. Only squiggles and an empty red box remain.
3. **s8:** the plan points at the bottom of the window, not at the tower.
4. **s7:**
   - no window in frame;
   - the dealers' heads barely turn;
   - their hats in hand read as small dark shapes.
5. **s13:** the driver's face and hands are small at phone size (head about 110 px), though they read.
6. **s15-16:** the grey dealer's side-whiskers read as earmuffs at phone size.
7. **s4 (190-193):** the paper drops out of frame with both arms hanging, so "lowered in both hands" reads weakly.
8. **s2 (66-72):** the pen turns about 85° in 5 frames. It is fast but continuous.
9. **"One dealer won."** is heard as "one dealer, one". The captions spell "won". I cannot judge sound, so Jesper hears it.

I cannot judge sound. Nothing is published without Jesper's own yes.

---

# v7 (3c67fac), decision (2 Dec)

**GODKÄND from my side.** It goes to Jesper with the soft notes above and below. This was the last round.

## What was checked
- **Commit and files:**
  - 3c67fac is on origin/main.
  - The key scan of 671ff93..3c67fac found 0 hits.
  - The phone copy is `leverans/eiffel-emu/eiffel-1925-v7-telefon.mp4`, md5 `49c6fe31a8aa846365715da54bc31cde`, both on disk and in the commit. It is 995 frames.
- **The picture against v6 (my own PSNR):** under 40 dB only in 352-367 and 535-591. That matches the note; 307-351 and 369-396 are encoding noise.
- **The sound:** the decoded audio is bit-identical to v6.
- **My own look:** every frame of 350-371 and every 2nd frame of 560-593 at full size, and every 6th frame of 534-592 at phone size.
- **An independent fresh agent (mine):** every frame of 345-400 and 530-597 at full size, plus the cuts 351/352, 396/397, 534/535 and 591/592. Verdict: PASS.

## The two v6 faults: fixed
- **s8:** the plan starts low at the cut and swings out toward the tower. It stays below his chin and away from his face in every frame, held in both hands, with one length.
- **s12:** the top-hat man's hand covers the envelope on the table, lifts it (576-582), carries it to his coat and slides it into the pocket slit (584-591). It always touches a hand, the table or the pocket, and keeps one size.

## Soft notes added (to Jesper)
1. **s12, the envelope:**
   - At 566-567 it slides on about 10-12 px after the dealer's hand has lifted.
   - At 590-591 it sinks into the slit below the still hand.
2. **s12, the dealer's hand:** at 576 it is hidden behind the lifted envelope for one frame, and at 571-575 it is mostly covered by the con man's hand.
3. **s12, the pocket:** it is a slit at belly height, not a breast pocket.
4. **s12, the coat:** at 585-588 a coat button shows at the envelope's right edge.
5. **The stamp's knob at frame 0 and the loop:** 1.02 head radii from the mouth. It is at the limit but within it, held at the chest.

## My viewer judgement
- **What carries it:**
  - the SOLD stamp in frame 0;
  - the rusting plan;
  - the dealer's "Do you deliver?";
  - the bribe;
  - the getaway car;
  - the torn deed;
  - doing it all again;
  - the loop on "Any offers?".
- **The weak point:** the steamer (s17).
- **What to send:** I would send it.

I cannot judge sound. Nothing is published without Jesper's own yes.
