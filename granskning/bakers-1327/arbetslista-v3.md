# Short 3 (bakers 1327): after the two fresh sweeps of build v2 (bf03c34), 30 Nov

v2 fails both sweeps again: about 39 faults in s1–s11 and 44 in s12–s23. My own checks were clean: arm table 0 over, shot starts clean. Several faults recur from v1, so v3 changes the method, not just the shots.

## Root causes, and the fix for each

1. **Props drawn at my target points, not at the figure's hands.** With `armKeep` the toon stops a hand short of a far target, and the prop then floats: the peel (s3), the table (s14), the loaf (s11, s22), the cloth (s4), the bowl.
   - **Fix:** every held prop is drawn from the real hands (`LAST_HANDS`, via `hold`).
   - A moving prop follows the hands, never the reverse.
   - A put-down prop stays where the hand actually was when it let go.
   - The dough piece's place in the basket is the exact point the hand carries it to.
2. **Close-up hands as flat bars with pink ovals.** They match nothing else in the film.
   - **Fix:** all close-up arms are drawn in the toon's own style: a noodle stroke with its pale edge and an ink dot for the hand, coming in from the frame edge.
   - Arms are white-edged (`reachFront`) wherever they are seen in front, so the figures look the same across cuts.
3. **Doors opening on screen (s2, s12) and the gate doors sliding in (s21).** They failed in both rounds.
   - **Fix:** the bakehouse door stands open against the inside wall, and the figure is already in the doorway. s12's action is the serjeant raising his mace and the baker's hands flying up.
   - s21: the gate seen as a gate, an arch in a wall with London behind the camera. The baker walks nowhere; he looks back, then turns away.
4. **Sir's cane** comes and goes. **Fix:** an opt-in `cane:false`, so there is no cane anywhere in this film.
5. **Figures cut by the frame edge, and still stretches.** No check of mine caught them.
   - **Fix:** the arm log also writes each figure's bounding box in the picture.
   - The table tool flags any figure cut by an edge while it holds still, and any stretch over 0.7 s with less than a few px of change.
   - Both are run before any sweep.
6. **The pillory.** The wrist rings looked empty and the arms hung behind the board.
   - **Fix:** the arms are in front (white-edged) and the board is drawn over the forearms.
   - An ink hand is visible through each ring, and a neck hole sits round the neck.
7. **Captions over hands.** **Fix:** `capY` is set at the top for every shot with low action.
8. **Scale and reading.**
   - **s23:** Sir bends at the waist beside a table of his own size; a front view of his head under its top edge.
   - **s19:** the book fills the frame, with readable lines.
   - **s20:** the grade is lighter, so whites stay white.
   - **s14:** real tables with legs in the stack; the count 1–9 readable beside it; the carried table at the man's hands only.
   - **s17:** the loaf smaller than the dough, so the comparison reads right.

## Shot by shot

The fault lists in the two sweep reports (sweepC and sweepD crops in the scratchpad) are the checklist for v3. v3 is built shot by shot. Each shot gets a full-size contact sheet of every 3rd frame, which I review before the whole film is rendered.

## Status 30 Nov, late (v3 code in progress)

**Done in code (film.tsx v3, cast.ts, engine.tsx, toon.ts):**
- props from the real hands;
- toon-style close-up arms (`toonArm`);
- `cane: false`;
- doors standing open (s2, s12);
- s14 as taps with the mace on nine stacked tables;
- s21 through the arch, with no doors;
- the pillory with the arms in front and a neck hole;
- the basket slots;
- the trapdoor sliding right;
- `capForce` (a fixed caption band) for the under-table shots.

**Checks:** the box log and the tools `boxcheck.py` and `stillcheck.py` are in the scratchpad `tools/`. Test render r11: arm table 1 row over (the s5 knead start, fixed since), box flags 0, still stretches 0.

**My own every-3rd-frame review, so far (sheets `rv_0`–`rv_8` in the scratchpad from r11):**
- s1, s2: OK. The captions moved to the top with `capForce`.
- s3: the peel does not show at all (check the clip in `hold`); the two townsfolk overlap; the baker is small. Fix by moving the folk apart and nearer the left wall, and a tighter crop on the baker.
- s4:
  - Sir is too big in front;
  - the bowl lifted "over the seam" passes in front of his face;
  - fix by a lower bowl path (tip from the side at chest height) and Sir further back.
- s5 onward: not yet reviewed (sheets `rv_2`–`rv_8`).

**Next:**
1. Fix s3 and s4, then review `rv_2`–`rv_8` and fix.
2. Render v3 at crf 10 with the log; run the arm table, the box check and the stillness check.
3. Make the cut sheet and the phone still of frame 1.
4. Run two fresh sweeps.
5. If they are clean: the film STOPP (contact sheets, arm table, box log, cut sheet, phone still).
