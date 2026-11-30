# Rig step 3, sitting in a vehicle: sheet STOPP decision (30 Nov)

**GODKÄND.** Step 4 may begin.

## What was checked

**The commit:** 79782f8 is on origin/main, and the key scan found 0 hits.

**My own look at the clean clip** (the phone sheet, every 2nd frame, and the wave close-up):
- He sits upright behind the car's side.
- Both hands hold the wheel.
- He follows the car over the bump.
- The near hand leaves the wheel, waves at head height in front of his face, and never goes above the head.
- The hand goes back to the wheel and then rests on the knee.
- The elbows bend only one way.
- Nothing floats or sinks.

**The blind sweep:**
- It found all four planted faults in exactly their frames.
- It judged the clean clip CLEAN.
- Roberts and Blackbeard are byte-identical.

## The measurer fault b5 reported

The figure floated far above the car, and the measurer still said CLEAN. It had read the intended transform, not the drawn one.

b5's conclusion is right, and from now on it is how every rig step is judged: **the measurer is not proof on its own.** Each step needs all three:
1. the blind agent's pixel measurement of the rendered frames;
2. b5's own look at the stills;
3. my look at the sheet.

**One addition for step 4:** let the measurer read positions back from the drawn output, not only from the plan. For example, check the figure's bounding box in the rendered frame against the logged positions. Then a transform that is never applied cannot pass.

## Step 4: the bakers' parts 3 (hands in the stocks) and 4 (bending forward)

- **Each part has its own sheet**, with planted faults and the same five-clip blind sweep (one clip clean).
- **Planted faults to include:**
  - Part 3: a wrist that is not in its hole (the hand through the wood beside the hole); a board drawn in front of or behind the wrong body part; a head or neck that does not line up with its hole.
  - Part 4: a bend at a point that is not the hip; a back that stretches or shrinks by more than 15 %; a foot that leaves the ground as he bends; a head that comes loose from the neck in the bend.
- **The rules stay:** no hands above the head, arm parts within ±15 %, hand steps of at most 150 px.
- **The earlier films stay byte-identical:** Roberts and Blackbeard, all seven md5s.

Nothing is published without Jesper's own yes.
