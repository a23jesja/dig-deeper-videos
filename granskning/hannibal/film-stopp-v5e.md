# Hannibal crosses the Alps: v5e (the splice the decision asked for)

The decision is `granskning/hannibal/film-beslut-v5d.md`. Three shots were blocked: 10, 13 and 17. They are fixed in one splice from v5d, and nothing else is changed.

## The file
- **Phone copy:** `leverans/hannibal/hannibal-v5e-telefon.mp4`, 11.9 MB, md5 `1388d8ec1bad3c38269258c2f9d17d05`, 46.03 s, 1381 frames at a constant 1/30 s.
- **framemd5 against v5d** (`framemd5-v5e-mot-v5d.json`):
  - Every frame outside the rebuilt blocks is identical to v5d.
  - The rebuilt blocks are 486-557 (shots 9 and 10), 672-716 (13) and 912-977 (17).
- **Why shot 9 is in the block:** v5d has no keyframe at shot 10's start (528); the nearest is at 486, where shot 9 starts.
- **What changed in shot 9:**
  - The elephant stands at the back from its first frame, so shot 10 opens on the same picture.
  - The stones come down to its right, behind the soldiers.
  - The caption is held at the bottom, as in shot 10.

  Without these, the first fresh check saw the elephant appear from nowhere at the 527→528 cut, since both shots have the same camera.
- **The blocks' own checks** (the arm log of their renders):
  - **Arm table:** 0 faults.
  - **Boxes:** 0 flags.
  - **bendside:** no elbow side changes.
- **stillhet.py on v5e:** 0 of 45 s.
- **No new check of the whole film,** as the decision says.

## The three fixes
1. **Shot 10:** one depth order across shots 9 and 10.
   - The elephant stands at the back, by the far wall.
   - The stones lie in the middle, their dust settling.
   - The soldiers stand in front.
   - The trunk rises and trumpets on the left, far from every face.
   - The caption stays at the bottom: no jump.
2. **Shot 13:**
   - The rope runs from the flag's corner up along the pole and over its top.
   - It comes down along the pole to a small block near its foot, and across from there to his hands at his hip, below his beard.
   - He faces us, so his beard stays clear of it.
   - Each hand in turn pulls as the flag rises. The rope's end hangs below his hands.
3. **Shot 17:**
   - From the first frame, the blue sapper holds his pick low across his body, its head out at his side below his chin. He then lowers it to the snow. His head and brim are free.
   - The bearded sapper's arm is now held out at his right side, clear of his body and beard, with the crowbar raised up at the rock. The third fresh check had seen that arm hidden under his beard, looking half-length.

## The fresh agents
- **On the first splice:** one fresh agent went through every frame of the shots and the cuts. It found three faults, all fixed in the version above:
  - My splice padded each block with held frames. The silent audio in the rendered blocks was longer than their video, which put the picture up to 0.27 s late after 18.6 s.
    - The blocks are now joined with their video streams only.
    - The earlier spliced deliveries (Night Witches v6b, Mad Jack v9b, Castle Itter v8c, Ghost Army v12b) have no such gaps; I checked them.
  - The elephant appeared from nowhere at 527→528.
  - The rope still crossed his hat brim and beard.
- **On the second splice:** a second fresh agent found the timing clean and shots 9 and 17 clean. It found two more faults:
  - the caption in shot 10 jumped after one frame;
  - the rope grazed the edge of his beard.

  Both are fixed in the version above: the caption is held, and the rope runs down the pole to the block.
- **On the third splice:** a third fresh agent found the timing and shots 9, 10 and 13 clean, and their cuts clean. It found one blocking point: the crowbar arm in shot 17, now fixed.
- **On this version:** a fourth fresh agent checked every frame of shot 17 and its two cuts, the only block changed since. It found no blocking points.
  - **Timing:** both files have 1381 frames at a constant 1/30 s, with no held frames.
  - **The splice:** it sits at the right frames, bit for bit.
  - **Shot 17:** the crowbar arm keeps its length with a fist on the bar, and the bar stays clear of his brim and face. The blue sapper's pick stays low.
  - **Its soft notes:**
    - held up, the crowbar reads more as a staff beside the rock than as pointing at it;
    - his forearm is behind the bar during the hold;
    - the pick blade rests on his shoe;
    - a snowflake dot drifts across a face;
    - the boulder's lower outline runs between the two men.

## Soft points (in the decision's list to Jesper)
- shot 9: the stone behind the soldier;
- shot 14: the sword's tip below his soles;
- shot 18: the halves on their inner points;
- the soft notes of `film-stopp-v5d.md`.
