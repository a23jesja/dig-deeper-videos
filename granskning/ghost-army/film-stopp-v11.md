# The Ghost Army: film STOPP (v11)

## The file
- **Phone copy:** `leverans/ghost-army/ghost-army-v11-telefon.mp4`, 14.0 MB, md5 `e1279c15f2287563b1510d426da60e27`, 51.9 s.
- **Code:** the commit of this note. The master render is `engine/out/ghost/v11.mp4`, which is not in git.
- **Sound:** `engine/public/craft/ghost-army.wav`, mixed by `engine/audio/ghost_army_audio.py`, at -14.5 LUFS with a peak of -3.9 dB.
  - **Voices:** George narrates; Will speaks lines 6 and 10.
  - **Cues:** each sits on its cause in the picture.
  - **No footsteps and no creaks.**
  - **Music:** the "shanty" piece, the same tune as the Pig War, because only two pieces exist.
- **Credit:** räkna på förräkningen, 28 290 kvar. The pre-count was 2,232. That is 2,205 for the decision's change 1, plus 27 for line 12, which the decision itself lengthened.

## Measured on v11
- **stillhet.py:** `v11.mp4 still s: 3 of 51 = 6 % [5, 36, 41]`.
- **Arm table:** 0 faults in 4546 rows. The largest drawn-figure hand step is 90 px a frame.
  - The 2D hands (stamp, map, quill, drawer, paint) come and go along their sleeves over at least 0.45 s.
  - In the control they measured at most 127 px a frame.
- **bendside.py:** no arm changes the side of its bend in any frame.
  - Every arm path is planned to avoid the elbow solve's turning lines: hands start on what they hold, or point across the body.
- **Boxes:** 0 flags.

## The decision's changes, where they are
- **Narration:**
  - Line 6 is now the GI's own words, "The Americans are very strong" (Will).
  - Line 12 is "The Germans looked the wrong way. The real army crossed the Rhine. It met little resistance."
- **Shot 7:** the tank is already at waist height. Two GIs hold it, one at each end, one hand each under the edge. Their arms hang at the rest pose's length (the arm table gives 1.00-1.01). The tank's underside is computed from their hands, it bobs, and the farmers stand at the fence.
- **Shot 9:** Will, close, grins and shrugs; the farmers' faces come before him (shot 8).
- **Shot 12:** the microphone stands on the set, on its own stand bent up to his mouth. His hand turns the dial, never at his face.
- **Shot 13:** no lean. The GI talks loudly and flings his arm across his body. The spy holds the paper up, and his eyes dart.
- **Shot 23:**
  - A hand pulls the drawer open before the light spills out.
  - The label reads UNTIL 1996 throughout, so nothing changes on its own.
  - A hand stamps CLASSIFIED; the ink shows as the stamp lifts and is the size of its face.
- **The new effects** are each on the sheet `GhostFxSheet` (engine/src/videos/ghostArmy/FxSheet.tsx, 3 s, four phone-size panels), each with its cause first:
  - the poke comes before the wobble;
  - the compressor runs before the swelling, through a hose;
  - the burst comes before the sag, with a hiss;
  - the cone shakes before the rings.
- **Title** (`granskning/ghost-army/title-py.txt`):
  - "1944: This Army's Tanks Were Balloons" scores 100/100.
  - "The US Army's Tanks Were Balloons: The Ghost Army" scores 76.
  - Jesper sets the title.

## The checks
- **v5: the first round.**
  - Two fresh whole-film sweeps.
  - A frame-by-frame check of eight effect shots.
- **v6: the fix round,** for everything those found:
  - stamp ink before the lift;
  - the star painting itself ahead of the brush;
  - a map hand jumping;
  - the radio knob turning untouched;
  - the poking arm drawn faintly behind the body;
  - far trucks drawn over near ones;
  - the hatch floating;
  - a plane with no hose;
  - the old farmer's brows over his cap;
  - captions at two heights;
  - the loop's face and sound.
- **Then only the three blocking classes,** in controls by fresh agents:
  - **On v6:** the control (whole film) and the effect clips, fixed in v8.
  - **On v8:** a whole-film control, fixed in v10.
  - **On v10:** a control of the shots changed since v8. It passed shots 3 and 24, with soft notes only on shot 1. It found five faults:
    - the plane's hose short and the truck and plane cut by the frame edges (shot 5);
    - the forearm drawn too thick, with the mic far from his mouth (shot 12);
    - the pat beside his jaw (shot 16);
    - the stencil's round hole with a star appearing under it, and the dabbing hand never reaching it (shot 17);
    - the hiss drawn over the smoke (shot 19).

    v11 fixes them: the truck and plane moved inward, the hose to the plane's belly, an arm-width forearm, the stand bent to his mouth, the pat at his waist, a star cut-out with the dabbing hand in it, and the hiss under the smoke. I checked these by stills only: no agent has seen v11's shots 5, 12, 16, 17 and 19.
- **framemd5 v10 against v8:** `granskning/ghost-army/framemd5-v10-mot-v8.txt`.
  - Content changed in shots 1, 3, 5, 12, 16, 17, 19, 23 and 24. Shots 4, 13 and 18 changed only in frames at their boundaries.
  - Every other shot is bit-identical or encoder noise.
  - v11 changes only shots 5, 12, 16, 17 and 19.

## Changes from shot list v1
- **Shot 4:** the star is painted beside the artist with a long brush, smaller (0.22 m) and low on the hull. It is revealed only along the bristle tip's path, within his reach, never in front of him.
- **Shot 5:** no figure. The compressor's hoses run to each swelling thing, the plane's from its right side.
- **Shot 14:** the hand fetches each balloon token from a pile at the map's edge, its arm coming in from the left, clear of the captions.
- **Shot 17:** a stencil with a star cut out of it is held by its edge. The other hand dabs in the star, and he lowers the stencil off the white star.
- **Shot 19:** one tank, with the shell bursting beside it.
- **Shot 22:** open trucks seen from behind, driving away over a pontoon bridge; one GI waves.
- **Shot 23:** no flip of the date. The label reads UNTIL 1996.
- **Shot 3:** the camera looks down on three staggered rows, so every head shows. The sign stands behind them.

## Soft points (not blocking)
1. **Stillness:** 3 of 51 s, at seconds 5, 36 and 41. These are the end of the crowd shot, the stencil shot and the burst.
2. **Shot 1 and the loop:** at the start of the wobble, the tank's rear corner shows behind the GI's back. On a phone it can read as a bent arm.
3. **Shot 7:** the tank is already up and only bobs, as the decision asks. The GIs' glances and the farmers' nudge carry the life.
4. **Shot 16:** the pat is small, and its dent hard to see. The wobble after it reads.
5. **Small things in wide shots:**
   - the inflating plane (5);
   - the trucks on the bridge (22);
   - the drawer label's small text (23).
6. **Captions:** at 78-82 % of the height, the standard of the approved films.
7. **Music:** the same tune as the Pig War.
