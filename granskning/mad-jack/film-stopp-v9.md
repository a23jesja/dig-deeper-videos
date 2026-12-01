# Mad Jack Churchill: film STOPP (v9)

- **Decision:** granskning/manus-batch-2/04-mad-jack-beslut.md (script f9e3640 with the four changed lines).
- **Shot list:** granskning/mad-jack/bildlista-v1.md, with the changes below.
- **The first round's fix list:** granskning/mad-jack/fixlista-v3.md.

## The file
- **Phone copy:** `leverans/mad-jack/mad-jack-v9-telefon.mp4`, 14.7 MB, md5 `a5d66607793a7b2b57f91c9a93e74eea`, 49.7 s.
- **Code:** engine/src/videos/madJack (film.tsx, props.ts, cast.ts, engine.tsx, PipesSheet.tsx).
- **Sets:** engine/blender/deck/madjack_set.py, plus the MADJACK flag in set.py.
- **Plates:** engine/public/madjack.
- **Sound:** `engine/public/craft/mad-jack.wav`, from `engine/audio/mad_jack_audio.py`, at -14.5 LUFS with a peak of -4.1 dB.
  - **Voices:** George narrates; Will says line 6; Daniel says line 9 (take 1, the clearest beat before "Please?").
  - **The bagpipes** are our own synthesis: three drones and a chanter, playing only while his cheeks are puffed (shots 10-12 and 20). In shot 22 the drone dies out at its own pitch.
  - **Cues:** each sits on its visible cause.
  - **Music:** out from the mortar to the knock-out. Each bed overlaps the next by 0.2 s, so there is no digital silence.
  - **No footsteps, no creaks.**
- **Credits:** pre-counted 2,070 (the decision's figure); billed 795. **Balance:** 30,036 left (read with balance.py after the recording).

## Measured on v9
- **stillhet.py:** `v9.mp4 still s: 0 of 49 = 0 % []`.
- **Arm table:** 0 faults in 3,266 rows, largest hand step 45 px.
- **bendside.py:** no arm changes the side of its bend.
- **Boxes:** 0 flags.
- **Captions:** no caption over a face. In shots 3 and 25 the caption is moved below the box and above his head.

## The decision's points
1. **The bagpipes (shots 10 and 20):**
   - Held at the chest with both hands; the blowpipe is a stiff stick from the bag into his mouth (a gap of 0 px measured); the drones are over the far shoulder; no hand at his face.
   - The cheeks puff first, then the rings come from the drone tips (shot 10: cheeks from frame 498, rings from 502).
   - **The sheet:** `MadJackPipesSheet` (engine/src/videos/madJack/PipesSheet.tsx, 3 s, phone size) shows A, playing (the puff before the rings), and B, the pipes laid down (the bag sagging, the last ring).
2. **Shot 14:** the prisoners' hands are at shoulder height, never over the head.
3. **Shot 17 (the mortar, picture only):**
   - Three flashes among the rocks and smoke, no one in sight.
   - Then shot 18 (Jack alone, the smoke behind him) and shot 19 (alone on the hilltop).
   - The still figure behind a rock is left out.
4. **Shot 21:** the flash close by, the shake, white, then black. The black lies under the white, so the picture never comes back.
5. **Shot 25:**
   - The paper is held by its top corners, WAR OVER, below his face.
   - He lowers it slowly; his face falls to sorry, not angry.
   - His hands go back to his sides, and the paper falls from where it was.
6. **Title** (`granskning/mad-jack/title-py.txt`):
   - "1941: He Landed in Norway Playing the Bagpipes" scores 94.
   - "He Fought World War Two With a Sword and Bagpipes" scores 76.
   - Jesper sets the title.

## Changes from shot list v1
- **Shot 12:** he does not set the pipes on crates. He lowers them, tucks them in his left hand, and draws with his right.
  - Two attempts failed: a crate his arm could reach put the bag behind his body; and slinging them at his hip swept the drones across his face.
  - He carries them tucked in shots 18 and 19, so they are there when he plays in shot 20.
- **Shot 14:** three prisoners, not five, so the shot is close enough for a phone. Their hands are up from the first frame: raising them out to the side crosses the rig's elbow turning line.
- **Shots 15 and 16:** the runner's raised hand is before his chest (a "halt"), not out at shoulder height, for the same elbow reason.
- **Shot 11:** the young commando stands on the beach beside the craft.
- **Shots 17-19:** the hilltop has three shots (as in v1).
- **Shot 24:** he slides into the dark doorway and out the other side (no cut).

## The checks
- **v3, the first round:** two fresh whole-film sweeps (A and B) and a frame-by-frame check of the prop shots. Their faults are listed in fixlista-v3.md:
  - the blowpipe beside the mouth;
  - the bag never on the crate;
  - the blade across his face;
  - the taps missing;
  - the paper jumping;
  - a pop in the doorway;
  - no arms out of the tunnel;
  - several shots too small for a phone.
- **v4/v5, the fix round:** then two fresh agents, a whole-film control and the prop shots frame by frame. They found:
  - the bow beside his hand;
  - the paper's 331 px drop;
  - a far flash over a pine;
  - the pipes appearing in shot 20 from nowhere;
  - the drones across his face in shot 12;
  - his head at the edge in shot 5;
  - the doorway too quick and small;
  - the tunnel hands outside the hole;
  - no flash on frame 0;
  - the frog moving on the touch frame.
- **v6:** all of those fixed, then a fresh agent on every shot changed since v5.
  - CLEAN: s6, s8, s18-s20, s23, s24, s26's sheathing and the loop's figure.
  - Still blocking:
    - the paper jumping 75 px at the release (s25);
    - the blowpipe off the edge in s22;
    - a flash on frame 0 touching a pine;
    - the scabbard tip at the edge in s5.
- **v7:** fixed (the paper falls from where the rig really holds it, the pipes laid along the ground, the flashes in the gaps, s5 reframed). A fresh agent: s5 and s22 CLEAN.
  - It then found the hands hidden behind the falling paper, the snow jumping at the loop, and the flashes' glow lighting the pines.
- **v8:** fixed (the hands drawn in front as they let go, the snow on one clock across the loop, a smaller, fainter glow). A fresh agent: the loop CLEAN, the paper and hands CLEAN, the glow CLEAN.
  - The flashes hung in the sky, 270-310 px above the shore line.
- **v9:** the flashes on the far shore line (y about 1250, just above where the snow meets the sky), small, in the gaps between the trunks. A last fresh agent on s1 and s26: see the next section.

## The last check (v9, s1 and s26)
A fresh agent checked every frame of s1 (0-45) and s26 (1418-1489): **CLEAN.**
- **Five flashes:** each star 20-24 px above the shore line, at least 5 px clear of the snow, and 21-44 px from the nearest pine.
- **The glow:** it changes the pines by at most +1 of 255.
- **Popping:** none.
- **The loop (1489 to 0):** the same step as any two neighbouring frames. Only the intended flash is new on frame 0.

## framemd5
`granskning/mad-jack/framemd5-v9-mot-v6.txt` (against v6, the last version a fresh agent checked as a whole):
- **Content changed:** only in s1, s5, s22, s25 and s26.
- **Frame 46** is s1's last frame, one past the rounded cut time.
- **Every other shot:** bit-identical or encoder noise.

## Soft points
1. **Shots 1 and 26:** the far flashes are small at the shore line, so the hook's first frame is carried by the draw and the blast's sound more than by the flash.
2. **Shots 1 and 26:** two of the five flashes sit just behind his leg, which hides part of the star (the depth order is right).
3. **Shot 25:** after letting go, his hands move only a little toward his sides (the rig's reach).
4. **Shot 12:** the blowpipe's top rests on his chin while the pipes are tucked.
5. **Shot 14:** three prisoners, not five. Their hands are up from the start.
6. **Shots 15-16:** the runner's hand is at his chest, not his shoulder.
7. **Captions:** one word at a time (the house style); none stays 1.5 s.
8. **The smoke:** drawn as soft grey rounds, which can read as bubbles.
9. **Shot 9:** the landing craft is empty and boxy (an LCA's bow).
10. **Shot 13:** a bright sun glare on the water at the right edge, from the plate.
11. **Shot 8:** his bow arm folds tightly to hold the bow by its middle.
12. **Music:** the same "shanty" piece as the Pig War and the Ghost Army (there are only two pieces).
13. **Line 10's island, Brač:** the recogniser heard "Braj". I cannot judge the pronunciation; the caption shows Brač.
