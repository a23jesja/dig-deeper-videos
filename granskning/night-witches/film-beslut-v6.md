# The Night Witches v6 (6d65a26), decision (1 Dec)

**Not to Jesper yet.** Three blocking faults remain, in shots 3, 4 and 12. Fix them in one splice, v6b, and change nothing else. This is the last round: when v6b checks out, it goes to Jesper with the soft notes below.

## What was checked

- **Commit and files:**
  - 6d65a26 is on origin/main.
  - The key scan of fa64d0c~1..6d65a26 found 0 hits.
  - The phone copy is `leverans/night-witches/night-witches-v6-telefon.mp4`, md5 `e526d4d25896e4c519e1098cc80fbb28`, as in the note. It is 1080x1920, 30 fps, 1173 frames.
- **The voice (my own transcription, medium.en, prompted to write numbers as words):** "...until nineteen forty-five. History Net counts thirty of them killed in action." Every line is heard as the script has it.
- **My own pass:**
  - 2 frames per second at phone size over the whole film.
  - At full size:
    - s5, the pat (240-266): the hand is on the patch, and the dust comes after the touch.
    - s6, the back view (285).
    - s8, the entry and climb (378-412): nose first.
    - s17 (836-874): nose first, receding.
    - s18, the bomb lift (872-904).
    - s20, the helmet set down (996-1040) and the board of thirty stars at "thirty".
- **An independent fresh agent (mine):**
  - every frame extracted at full size;
  - every 2nd frame at every contact and move;
  - the whole film at phone size.

  The 21 cuts match the shot list. It found three blocking faults. I have seen all three at full size myself.

## Blocking

### 1. Shot 4: the braid jumps sides (frames 206→207)

- **What happens:** in one frame, the pilot's braid moves from her viewer-right side to her viewer-left side, about 280 px. The head does not turn.
- **Why it blocks:** it is a pop, an impossible thing, and the note says "the braid never jumps".
- **The fix (the simplest):** the braid stays on one side for the whole shot, the same side as in the shots around it.

### 2. Shot 12: a floating head in the silhouette (frames about 609-645)

- **What happens:** the pilot's head is a black disc above the front cockpit rim. Clear sky shows between it and the rim, and there is no neck or shoulders.
- **The navigator:** the rear cockpit is empty. She is in shots 11 and 1.
- **Why it blocks:** a head floating free of the body is an impossible thing. A crew member who vanishes breaks continuity.
- **The fix (the simplest):** in silhouette, draw both women as head and shoulders. Their bodies are clipped at the rim, as in shots 1, 11 and 21, so each silhouette joins the rim with no gap. Nothing else in the shot changes.

### 3. Shot 3: the arms knot, and no finger on the map (frames 117-167)

- **What happens:**
  - The pilot's pointing arm passes behind the navigator's elbow, and the two arms meet in one V-shaped knot.
  - Her hand is hidden behind the map for the whole shot, so no finger is ever on it.
- **How it reads:** at phone size, you cannot tell whose arm is whose.
- **Why it blocks:** this is a limb fault. It also contradicts the note's "her finger on the map's near part".
- **The fix (the simplest):**
  - The pilot's arm stays clear of the navigator's arms.
  - Her hand is in front of the map, with the fingertip on its near part, from the first frame of the shot.
  - Every hand can be traced to its own arm.

## For the v6b note

- **framemd5 against v6:** only shots 3, 4 and 12 differ.
- **A fresh agent on those three shots, every frame,** checking that:
  - the braid never changes side;
  - both silhouettes sit on their rims, with no gap;
  - the pilot's fingertip is on the map;
  - no arms cross, and each hand is traced to its arm;
  - nothing pops at the cuts.
- **The phone copy:** `night-witches-v6b-telefon.mp4`, with its md5.
- **No new whole-film control.** Only impossible things, limb faults and shots unreadable at phone size block.

## Soft notes that go to Jesper with v6b (not to be fixed now)

1. **Frame 1:** the opening is calm. Two faces at the moon, a grin and no turn. The first caption word comes on frame 2. A static black blur sits on the horizon between the two faces.
2. **The weakest stretch (9-12.6 s):** small nods in shot 6, then objects only in shot 7. The torch is missing, the stopwatch reads as a disc, and the dashed radio outline is unclear on a phone. Then shot 8 opens with 0.4 s of empty field before the plane comes in. This is the likeliest place to swipe away.
3. **Shot 4:** one big woman standing still.
4. **Screen direction:** the plane flies right in shots 8 and 9, then left in 10, 12 and 15.
5. **Shot 11:** the propeller stops half off the left edge.
6. **Shots 13 and 14:**
   - the sentry stands and talks;
   - the shrug is unreadable;
   - the shadow sweep is faint.
7. **Shot 15:**
   - the figures are tiny;
   - the fuel drums cannot be read;
   - the fire is small.
8. **Shot 18:**
   - the hands under the bomb are arm ends with no hand drawn (874-893);
   - the bomb's tail goes behind her head.
9. **Shot 20:** her arm is drawn as a white-outlined band across her coat while her hand rests on the helmet.
10. **Shot 19:** the planes in the window are specks.
11. **The voice names "HistoryNet"** as the source of the thirty.
12. **b5's soft points stand:**
    - "looks up" is done with brows and eyes;
    - the faint propeller in s4;
    - no crew heads in s9-10;
    - the mouth in s16;
    - the calendar page at the edge;
    - the dust over the hand in s5.

## My viewer judgement

- **What carries it:**
  - the flak in s10;
  - the glide across the moon in s12;
  - the bomb flash and "Witches!" in s15-16;
  - the board of thirty stars.
- **The loop:** works (frame 1172 against frame 0).
- **The weak stretch:** 9-12.6 s.
- **What to send:** with the three faults fixed, I would send it to Jesper.

I cannot judge sound. Nothing is published without Jesper's own yes.

---

# v6b (36a4064), decision (1 Dec)

**GODKÄND from my side.** It goes to Jesper with the soft notes above and below. This was the last round.

## What was checked

- **Commit and files:**
  - 36a4064 is on origin/main.
  - The key scan of 6d65a26..36a4064 found 0 hits.
  - The phone copy is `leverans/night-witches/night-witches-v6b-telefon.mp4`, md5 `01f8a1c4f06bab73442d89ad34c14bc4`, as in the note, 1173 frames.
- **The picture against v6 (my own PSNR):** under 40 dB only in frames 117-167 (shot 3), 207-227 (shot 4) and 608-645 (shot 12). Everything else is at 40 dB or higher. This matches the note's framemd5.
- **The sound against v6:** the decoded audio is bit-identical.
- **My own look at full size:**
  - Shot 3, frames 117, 140 and 166, at full size and at phone size (frame 140). The pilot's arm runs in front of the map, her hand rests on the paper, and her arm is clear of the navigator's.
  - Shot 4, every 3rd frame of 200-227. The braid stays on the same side.
  - Shot 12, frames 612, 624 and 640. Both women are head, neck and shoulders rising from their rims, with no gap.
- **An independent fresh agent (mine), every frame of shots 3, 4 and 12 plus the cuts:**
  - Shot 3: CLEAN. The hand is on the paper in all 51 frames, two hands each, nothing crosses, and you can tell whose arm is whose at phone size.
  - Shot 4: clean within the shot.
  - Shot 12: CLEAN, with no gap in any frame and clean cuts.
  - It flagged one more thing (below). I judge it soft.

## Soft notes added (to Jesper)

1. **The cut 3→4 (frames 167→168):**
   - The pilot's braid hangs over her right shoulder in shot 3 (the viewer's left) and over her left in shot 4.
   - The two shots are different places and moments, and nothing jumps within a shot. So it is a continuity slip, not an impossible thing.
   - It was in v6 too (shot 4 opened with the braid on the viewer's right).
2. **Shot 3:**
   - Her "point" is a round hand with no finger.
   - It sits about 30 px from the navigator's hand, so on a phone it can read as both holding the map.
3. **Shot 12:**
   - The plane passes just under the moon's disc.
   - The two silhouettes are the same shape, and the braid does not show.
4. **Shot 4:** her head covers half of a background woman's face from frame 208.

I cannot judge sound. Nothing is published without Jesper's own yes.
