# Short 3 (bakers 1327): the sweeps of v3b (35a3a6b), and a choice, 30 Nov night

## Results so far

| Build | Commit | My own checks | Two fresh sweeps |
|---|---|---|---|
| v1 | 306660a | arm table clean | about 80 faults |
| v2 | bf03c34 | arm table clean | about 83 faults |
| v3b | 35a3a6b | arm table, box check and stillness check all clean | **71 faults**: 36 in s1–s11, 35 in s12–s23 |

My checks pass every time and the sweeps fail every time. The checks measure the wrong things.

## Fixed in v3, and confirmed by the sweeps

- No still stretches.
- No captions over faces.
- No door opening on screen.
- Sir has no cane.
- The pinch ledger works.
- The arch and the open door read.

## What keeps failing, and why

1. **Bent arms.**
   - `armKeep` keeps the arm's length by bowing one curved stroke. Whenever a target is nearer than about 0.8 of the arm's length, the stroke reads as a V, a U or a hairpin.
   - It recurs in s1, s3, s4, s7, s8, s10, s12, s14 and s22.
   - **The fix is in the rig:** a bent arm drawn as two straight segments with a real elbow (opt-in), checked on a pose sheet before any shot.
2. **A prop changing hands.** The pieces of business are:
   - the cloth from the bowl to the other hand;
   - the bowl righting itself after the tip;
   - the loaf set down on the table;
   - the pinched dough drawn over the hand.

   Each needs frame-exact hand-offs, and they break.
3. **Staging that does not read on a phone.**
   - Under the table: s1, s8 and s10 read as "a boy beside a wall hatch".
   - The top view in s5 and s9 is not from above.
   - The pillory hands are not visible in their rings.
   - The tower behind the pillories reads as modern concrete.
   - s14: the 1–9 count is outside the frame, and the mace never touches the tables.
   - s21: the baker is small.
   - s23: Sir is a rigid board.
4. **Repeats.** s1, s8 and s10 use one setup, and s5 and s9 another.

## The choice (I recommend B)

- **A. Another round, shot by shot.** The bent-arm rig fix first, then every shot again. Probably 1–2 more rounds before the sweeps are clean, about a day each.
- **B. Simplify, then build.**
  1. The bent-arm rig fix and a pose sheet (one STOPP).
  2. A shorter, simpler shot list: about 14 shots instead of 21, at the same 45 s.
     - Fewer hand-offs between props.
     - Each beat a single clear action with the arms at or near full length:
       - the trapdoor from below with only the dough, the hole and the boy's hand (no stool, no basket walk);
       - one overhead shot;
       - the pillory drawn closer, with the hands through the board.
  3. Then one full build and the sweeps.

  This is about a day. The reviewer's points still hold: action every 1–2 s, s14 and s21 kept, s20's sun.
- **C. Pause the bakers.** Go on with the next Short, and come back when the rig fix exists.
