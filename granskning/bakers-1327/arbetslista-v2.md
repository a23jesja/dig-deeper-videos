# Short 3 (bakers 1327): work list after the two fresh sweeps of build v1 (30 Nov)

**v1:** `engine/out/bkr/v1/` (frames, armtable). Not sent; the sweeps fail it throughout.
- My own checks were clean on what they cover: arm length 1.000, no hand step over 150 px, shot starts clean.
- The sweeps found about 80 faults, listed below.

## The fault list

Numbered as in the two sweep reports. Sweep A covers frames 0–681; sweep B covers 682–1363.

### Causes that run through many shots, and their fixes

| # | Cause | Fix |
|---|---|---|
| 1 | Props pop | The basket counts a piece only when the hand lets go of it over the basket. The hand holds the piece until then. Dough is shown in the hole whenever the door is open, clipped to the hole: never larger than the hole, and never over the rail or the boards. |
| 2 | Hairpin arms (s1 left arm, s11, s22) | No hand target may lie within about 0.6 of the arm's length from the shoulder. Use `arc()` targets at 0.8–0.95 of the length, or both hands on the prop. |
| 3 | A hand leaves while the effect goes on (the s2 and s12 doors) | The door swings out into the lane and is pulled by the hand, which stays on its edge the whole way (about 45 degrees). Every effect needs a hand on its cause for the whole move. |
| 4 | Stillness | Every shot gets a beat every 1–2 s (weight shifts, nods, the props in use). No still stretch over about 0.7 s. |
| 5 | Framing | No figure cut by the frame edge while still: s4 Sir, s12 the baker, s23 Sir, s5/s9 the hands. The figures must fill the frame: s2, s12, s15, s20, s21. |
| 6 | Captions over a hand or the feet (s1, s2, s7, s13) | Add `extraZones` for the hands. |
| 7 | The set reads modern | Earth or stone floor in the bakehouse, not parquet. Beams on the plaster walls. A plank door with iron straps. No white void through the doorway. The cloth: a short hem with legs showing, not a white cabinet front. |
| 8 | The baker's coif reads as a helmet | No chin-strap lines; a soft cap. |
| 9 | Sir | The monocle chain hangs down (opt-in). No "shock" mouth (the pipe floats). No cane appearing in s11: both hands on the loaf. |

### Shot by shot

**s1**
- The door slide must be visible: ≥ 8 frames, his hand on the knob, not hidden behind his head.
- The dough clipped to the hole.
- The piece lands in the basket only on release.
- His left hand rests on the basket rim (no hairpin).
- No dead end: he pinches again.
- The underside drawn in perspective, receding, with the front edge, so it reads as under a table.

**s2:** pull the door open outward (fix 3). Sir in action after: lifts the bowl, nods, leans. Bigger in frame.

**s3**
- A long peel (~1.8 m) that really goes into a visible oven mouth.
- A loaf comes out on its blade over about 1 s, then he turns with it.
- The three townsfolk spread out, every head visible.

**s4**
- Sir in frame.
- The cloth goes from the bowl into his other hand and is tucked under his arm, never vanishing.
- No hand jump; continuous action.
- The dough lands on the seam, which is visible.

**s5 and s9**
- A bold seam, larger than the dough.
- The hands come in from the top edge (no frame-cut hands).
- The slap visible: the flour puff smaller and after the contact.
- s9: the dough visibly smaller after the two pinches (ledger 0.25 a piece), shown between two pats.

**s7 and s13**
- The cloth geometry fixed: one cloth, lifted at its hem.
- The boy sits on a little stool (no hovering).
- Finger to his lips (s7).
- In s13 his hands up beside his face, not behind his head.
- The basket on the same side as in s1/s8 (screen right).
- The serjeant's hand keeps holding the hem.
- The sleeve has a fixed direction (no telescoping).

**s8 and s10:** the dough in the hole from the moment the door opens; the pieces counted on release.

**s11**
- The plate brighter.
- Both hands on the loaf at the right height.
- The monocle chain from a fixed buttonhole to the ring, the same before and after the drop.

**s12**
- The serjeant pulls the door, his hand on it.
- His mace in a visible hand.
- The baker fully in frame and nearer the door.
- Tighter framing.

**s14**
- A real table (top and legs) in both his hands, lifted onto the stack over ≥ 8 frames, then released.
- The 1–9 count beside the stack, readable on a phone.
- He moves after: dusts his hands.

**s15, s16, s18 and s20 (the pillory)**
- Holes ringed in light wood with the hands in them; the holes wider (±140), so the arms are not splayed.
- The post visible below the board.
- Both bakers in every pillory shot (no stray post with dough).
- The dough in frame.
- The camera lower and tighter.
- A jeering townsman for life in s15.
- s16: the pigeon's feet land on the dough and it pecks; it flies off away from his face.
- s20:
  - a colour grade from morning to evening over the whole picture (and the figures);
  - the baker visibly droops: the head down, the eyes closing;
  - the Vespers bell at the end.

**s17:** Sir apart from the pillory; the baker's hands in the holes, not reaching to Sir.

**s19**
- The book gets an entry: a heading "ASSISA PANIS", script lines and a small drawing of a pillory.
- It lies on a desk, not the floor.
- The taps are visible.

**s21**
- The camera close to the gate; the baker large.
- A cloth bundle tied at the top, hanging from his hand.
- He looks back and reacts.
- The doors close by about 1.5 s.

**s22:** the loaf held up at arm's length (no hairpin); then set down on the table by his hand.

**s23**
- A new idea: seen from under Sir's own table, his head and shoulders tilt in from the side to peer underneath.
- "...check under the table."
- Then the cut to frame 1 (under a table: the loop).

## The reviewer's answer (30 Nov)

1. **The pigeon (s16) is cut**, as decided in point 4 of manus-beslut.md: it had to be right in the first build. Its 2 s go to s15: the jeering townsman, the dough and both bakers.
2. **s20:**
   - The four sun plates of the same camera must show the shadows and the light's direction moving.
   - The colour grade goes on top.
   - The baker sags further on each plate.
   - No text on screen gives a time.
3. **A phone-size still of frame 1** goes with the film STOPP: the boy's face, fingers and the dough must read.

## Checks before the film STOPP

1. `armlog` table: arm length within ±15 % and hand steps ≤ 150 px a frame (now including every drawn hand).
2. The cut sheet.
3. Each prop enters and leaves the picture only once.
4. Two fresh whole-film sweeps again.
5. Full-size crops.
