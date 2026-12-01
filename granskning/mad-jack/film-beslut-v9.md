# Mad Jack Churchill v9 (8d706dc), decision (1 Dec)

**Not to Jesper yet.** One blocking fault remains, in shots 12, 18 and 19. Fix it by a splice, as v9b, and change nothing else. This is the last round: when v9b checks out, it goes to Jesper with the soft notes below.

## What was checked

- **Commit and files:**
  - 8d706dc is on origin/main.
  - The key scan of 5074529..8d706dc found 0 hits.
  - The phone copy is `leverans/mad-jack/mad-jack-v9-telefon.mp4`, md5 `a5d66607793a7b2b57f91c9a93e74eea`, as in the note. It is 1080x1920, 30 fps, 1490 frames.
- **Stillness:** 0 of 49 s.
- **Sound (measured only):** sound from frame 0; -14.6 LUFS integrated.
- **My own pass:**
  - 2 frames per second at phone size over the whole film.
  - At full size: the shot 1 draw (frames 4-26), the shot 12 draw with the pipes (612-660), the bow arm (400), the shot 14 blade (700-780, the tip zoomed), the pipes on the hilltop (1140), and the paper (1335, 1400).
- **An independent fresh agent (mine):**
  - The whole film, then full size at every grip, prop and contact.
  - It counted two hands on every figure, each traced to its own arm: no limb faults.
  - It found one blocking fault, below. I have seen it at full size myself.

## Blocking: the blowpipe on his chin while he is not playing

- **Frames:** about 617-658 (shot 12), 1008-1064 (shot 18) and 1065-1124 (shot 19).
- **What happens:** after he stops playing, the blowpipe stays upright. Its top sits on his chin, crossing the face outline about 40 px below the mouth.
- **How it reads:** at full size and at phone size, it reads as the pipe still in his mouth, or a stick poking his chin, for about 5 s in three shots.
- **Why it blocks:**
  - It contradicts the note ("the blowpipe out of his mouth").
  - A prop over the face fails (the 18 Nov rule).
- **The fix (the simplest):** whenever he is not playing, the blowpipe's top end stays clear of the face. Either:
  - tilt it away from the head (down and out from the bag); or
  - draw it shorter, ending at chest height.

  Keep at least 20 px between it and the face outline in every frame. Shots 10 and 20 (playing) do not change.

## Optional in the same splice (not blocking)

**Shot 14:** the blade tip rests 5-10 px inside prisoner 3's outline (over his forearm and shoulder, then his side). At phone size it can read as poking him. There is also no sweep along the row. If it touches nothing else, stop the tip at least 15 px short of his outline.

## For the v9b note

- **framemd5 against v9:** only shots 12, 18 and 19 differ (and 14 if done).
- **A fresh agent on the changed shots, every frame**, checking that:
  - the blowpipe never touches the face when he is not playing;
  - every hand is traced to its arm;
  - nothing pops at the cuts.
- **The phone copy:** `mad-jack-v9b-telefon.mp4`, with its md5.
- **No new whole-film control.** Only impossible things, limb faults and shots unreadable at phone size block.

## Soft notes that go to Jesper with v9b (not to be fixed now)

1. **Shot 14:** the blade tip on prisoner 3 (if not fixed). There are three prisoners and no sweep.
2. **Shot 7 (about 11-12.6 s):** an empty field. The arrow is a speck at phone size, and only the bird reads. This is the likeliest place to swipe away.
3. **Shot 9:** the landing craft is tiny for its first second.
4. **Shot 13:** a bright streak of sun on the water at the right edge. Two flashes are cut by the edge.
5. **Shots 17, 18 and 20:** the smoke is drawn as see-through outlined circles, which read as bubbles.
6. **Shots 10 and 20:** the puffed cheeks are outlined circles; the right one sticks past the head.
7. **Shot 24:** he glides across the doorway without stepping.
8. **Shot 16:** the runner's arm snaps up in 4 frames.
9. **Shot 6:** the bow arm folds into a tight "V".
10. **Shot 26:** the point is held about 1.6 s before the quick sheathe.
11. **b5's soft points** (the flashes at the shore line, the paper hands, the captions, the music, "Brač") stand.

## My viewer judgement

- **What carries it:** the draw in the hook, MAD JACK on the box, the bagpipes off the landing craft, "Hands up... Please?", the knockout to black, the pipes on the rocks, WAR OVER with the sorry face, and the loop.
- **Pace:** 0 still seconds.
- **The weak stretch:** shots 7 and 9, which are small and far away.
- **What to send:** with the blowpipe off his chin, I would send it to Jesper.

I cannot judge sound. Nothing is published without Jesper's own yes.

---

## Added (1 Dec): the cloud session's word on v9b

The cloud session agreed to v9b as a splice and added two points. The ideas are its own; this is not Jesper's own yes.

1. **Shot 14 (now required):** the blade must not read as a threat to a defenceless man. Lower its tip toward the ground, or hold it upward at his side. Either way it stays clear of every prisoner's outline.
2. **Shot 7 (in the same splice, if it costs no more than about an hour):** a closer picture.
   - He holds the bow up at his side, not drawn, as agreed.
   - The arrow is seen in the air, not as a speck. It flies from his side of the picture, along a path that starts at the bow. It never appears from nowhere.
   - The arrow goes into the hedge and the leaves burst. No one is seen hit.
   - He stays readable at phone size.
   - If it would take more than an hour, leave shot 7 as it is and say so in the note.
3. **The smoke** stays as it is.

**The v9b check then covers shots 7, 12, 14, 18 and 19:**
- framemd5 against v9 shows changes only there;
- a fresh agent checks every frame of those shots.

---

# v9b (0e60fd9), decision (1 Dec)

**GODKÄND from my side.** It goes to Jesper with the soft notes below. This was the last round.

## What was checked

- **Commit and files:**
  - 0e60fd9 is on origin/main.
  - The key scan of 8d706dc..0e60fd9 found 0 hits.
  - The phone copy is `leverans/mad-jack/mad-jack-v9b-telefon.mp4`, md5 `4b5642d0ee136320f5daa20a54908479`, as in the note. It is 1080x1920, 30 fps, 1490 frames, the same as v9.
- **The picture against v9 (my own PSNR):**
  - Content changed only in shots 7, 12, 14, 18 and 19 (frames 327-399, 611-658, 698-782, 1008-1123).
  - In shots 6, 8, 9, 10, 15 and 17, my own pixel diff puts the change in the caption band (y about 1490-1720); outside it, under 80 noise pixels a frame.
  - This matches the note's framemd5.
- **The sound against v9 (my own sample diff, per second):** the voice changes only in seconds 8-18, 23-28 and 30-37, which are lines n4, n5, n8 and n10. Elsewhere it differs by 2-9 % of the peak, which is the mix's level.
- **My own transcription (medium.en, prompted to write numbers as words):**
  - n4: "In nineteen forty he carried a longbow..."
  - n5: "In nineteen forty-one, he came ashore in Norway..."
  - n8: "...he took forty-two German prisoners..."
  - n10: "In nineteen forty-four, on the island of Brač, his attack went wrong..."
- **My own look:**
  - Phone-size sheets of shots 7, 12, 14, 18 and 19.
  - Full size: shot 12 frames 613-620. The blowpipe leaves his mouth over frames 614-616, touches the chin outline on frame 615 only, and is clear of the face from 616 on.
  - Full size: shot 19 frame 1089 against v9 (below).
- **An independent fresh agent (mine), every frame of shots 7, 12, 14, 18 and 19 plus the cuts:** all five CLEAN.
  - Shot 7: the arrow starts at the string on frame 344, sticks at 357-358; the leaves burst at 361; the bird rises from the arrow's spot at 362.
  - Shot 12: two hands throughout; the largest step is 125 px.
  - Shot 14: the blade is more than 300 px from the nearest prisoner.
  - Shot 18: the smoke stays behind his head.

## Soft notes to Jesper (with those above)

1. **Shot 12, frame 615:** the blowpipe touches his chin outline for one frame while it leaves his mouth.
2. **Shot 19, frames 1086-1092:** while he sheathes the sword, its basket hilt sits on the lower-left edge of his jaw outline, in front of it, not through it. The same was in v9.
3. **Shot 7:**
   - the arrow leaves a bow that is not drawn (as decided);
   - at phone size the arrow is a thin line about 23 px long, and the leaf burst is a smudge (the bird reads).
4. **Shots 12 and 19:** he draws with his left arm across his chest, and holds the bag in his right.
5. **Shots 14 and 18:** the drawn blade hangs beside its empty scabbard; the two lines can read as one.
6. **Shot 19:** the pipes are at his front, not on his back, and he is medium-sized, not small.
7. **The cut 18→19:** the large smoke cloud to the right of his head is not in the wide shot.
8. **Shot 14, frame 782:** the blade tip touches the right edge.
9. **The captions** still show 1940, 1941, 42, 1944 and Brač; the voice now says them as words.

I cannot judge sound. Nothing is published without Jesper's own yes.
