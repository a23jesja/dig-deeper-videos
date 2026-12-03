# Operation Mincemeat 1943 in the Emu look: film STOPP, v1

Build session 2 (dig-deeper-videos-db). The script is `granskning/manus-batch-3/02-mincemeat.md` (b686692 on the cloud's branch, brought to main unchanged in this commit) with the decision `02-mincemeat-beslut.md`. No script STOPP of its own was asked for; the shot list as built is `bildlista-v1.md`.

## The file
- **Phone copy:** `leverans/mincemeat/mincemeat-1943-v1-telefon.mp4`
  - 24.3 MB, md5 `51a041ff84ba086c203db5fa436edacc`.
  - the picture encoded again for the size limit (x264 crf 19, slow); the render itself is 32.9 MB.
  - 1386 frames (46.2 s) at a constant 1/30 s, 1080 x 1920.
  - framemd5: `framemd5-v1.txt`.
- **Sound list:** `ljudlista-v1.md`.
  - The voice: 17 lines, three takes each (51 calls), recorded 2 Dec. Pre-count 2 079 characters, counted again before the call. The account's counter showed 13 720 before and 14 521 after (801); it lags, so book the pre-count.
  - small.en hears every picked take as written. Line 10 uses take 1 ("off Spain"; the other two came back as "of Spain"). "Glyn-door" comes back as "Glindor"; the captions spell Glyndwr.
  - Made in code: the rain on the doorway (shot 5) and the teleprinter (shot 15).
  - Every kit sound on its cause's frame; the beds (the sea, the water at the quay, the surf, the flag, the train); the "roman" music, lowered at the doorway and at the name card.
  - No footsteps, scuffs or creaks: the script stops if such a sound is listed. -14.5 LUFS.
- **Hand to mouth, every frame:** `film-v1-hand-mun.txt`.
- **The plates:** 18 of our own, `plattor-telefon-v1.jpg` (set `engine/blender/deck/mincemeat_set.py`).

## Comedy and suspense
- **Comedy: shot 8.** The older officer holds the snapshot at his chest and peers at it over his glasses for half a second before "...Every spy needs a sweetheart."; the second officer shrugs. Also shot 16: the clerk who is being fooled turns round in triumph: "...Greece! I knew it!"
- **Suspense: shot 14.** 1.4 s with no voice: the man in grey reads the letter by the lamp, looks over his shoulder at the shutter, his eyes widen, and the letter goes into an envelope. Also shot 17: the grey hand hangs over the blocks on Sicily for half a second before it sweeps them away.

## Your three points from the note before the render
1. **Shot 8:** the photo is at his chest all through, also while he peers. Its top stays 1.17 head radii or more from his mouth (the log's `s8 held-photo`).
2. **Shot 14:** the look over the shoulder is a head turn. The body does not turn; the letter stays by the lamp in his hand.
3. **The credits:** three takes for each of the 17 lines. See "The voice" above.

## A correction to my note
I wrote that shots 9 and 11 are split. It is **shots 6 and 11**: 6 is the uniform hung on the rail and 6b the stamp on the identity card; 11 is the submarine surfacing and 11b the captain above the tower's rim. Shot 9 is one shot.

## The decision's changes, as built
1. **Line 4** is "Glyn-door Michael, a homeless man, had died in London."
2. **Line 7** is "...Every spy needs a sweetheart."
3. **Shot 14** has no camera.
4. **Shot 5** (the empty doorway, his cap on the step) is 2.5 s.
5. **Frame 1 and shot 22** have no life jacket: the briefcase on its chain, a corner of paper marked SECRET at its lid.

## Where the film differs from the shot list in the script
- **Shot 6 is two shots**, and so is shot 11 (above).
- **Shot 9:** the case lies open; a paper marked SECRET is laid in; the lid is shut and the locks snap; then the chain is clipped on.
- **Shot 12:** the submarine dives in white water (it does not fade into the dark). A small orange shape rides the swell where the splash was. No body is seen.
- **Shot 13:** the fisherman stands on the quay with the wet briefcase in both hands at his chest; one man points at it, the other stares. The script had the boat nosing up to the quay; from the water its bow did not read at phone size.
- **Shot 16:** the clerk holds a sheet and jabs his finger at it. The toon cannot reach a map on a wall above its own shoulder height. A medium shot, cut above his knees.
- **Shot 20:** two hands haul the halyard, so the flag has a cause; they let go and swing down out of the frame, the halyard stays made fast on a cleat, and days and nights pass.
- **The hook text** is the voice's own words, one at a time from frame 1, as in the approved Emu films.

## Checks on v1
- **Elbow sides (bendside):** no changes.
- **Arm table:** 0 over the limits.
- **Boxes:** 0 flags (no figure or head cut by an edge while it stands).
- **Stillness:** 0 stretches.
- **Edge strips:** none. (The scan names frame 770: the night sea's own bottom rows are nearly as dark as an empty frame. Nothing is uncovered there.) The scan does not see a strip of a different surface: check C found two by eye (shots 6 and 14), both fixed.
- **Hand to mouth, per shot (head radii; the limit is 1.0):**

| Shot | Who or what | Nearest |
|---|---|---|
| s4 | the file and the hands on it | 1.30 |
| s8 | the photo and the hands on it | 1.17 |
| s13 | the case and the hands on it | 1.72 |
| s14 | the letter and the hands on it | 1.27 |
| s16 | the sheet and the hands on it | 1.24 |
| every shot with a figure | bare hands | 1.68 or more |

## The fresh sweeps
Five fresh agents read the film. None saw another's report.

| Check | What it read | Blocking points |
|---|---|---|
| Sweep A | the first candidate, every frame, first shot to last | 13 |
| Sweep B | the first candidate, every frame, last shot to first | 14 (eleven of them also in A's list) |
| Check C | the corrected film, every frame | 4, none seen before |
| Check D | the film after C's fixes: the five changed shots (6, 10, 14, 16, 20), every frame | 2 small ones |
| Check E | the film after D's fixes: shots 16 and 20, every frame | shot 16: none. Shot 20: 2 small ones |

Check D's two: the word GREECE ran 6 px over the wall map's border (shot 16), and the halyard stood on across the sand after the hands let go (shot 20).

Check E's two, both in shot 20: three stars and, for one frame twice, a ray of the sun were drawn in front of the plate's clouds.

**What no fresh agent has read.** After check D: a smaller swing of the jacket (shot 6), the caption a little higher (shot 10), hardly any push-in (shot 14). After check E: shot 20's stars and sun moved to the open sky above the clouds, no star on the pole, and the night's dark laid over the flag and the hands too. I checked each of these on full-size frames, and the measured checks above ran on the delivered v1.

Every blocking point is fixed in v1:

- **Shots 1 and 22:** SECRET fits its paper; no glitter strip at the right edge.
- **Shot 3:** the hand is the right size for the blocks it pushes.
- **Shot 4:** the sheet inside the file is there from the start.
- **Shot 5:** rain rings only on the cap's crown, not on the door; the cap dims with the light.
- **Shot 6:** the set's end (a black corner) is out of the frame.
- **Shots 7 and 10:** no gilt strip along the side edges. Shot 10: the second pencil stroke runs back from the right, so the hand never jumps.
- **Shot 8:** the second officer shrugs with his shoulders and head; no arm leaves the frame.
- **Shot 9:** the lid shows its lining until it is nearly shut.
- **Shot 12:** no dark strip at the edge, no dark patch under the orange shape.
- **Shot 13:** nobody's beret is cut by the frame.
- **Shot 14:** the envelope is in his hand from the first frame; the floor strip under the desk is out of the frame.
- **Shot 16:** the clerk's head stays inside the right edge; GREECE sits inside the wall map.
- **Shot 20:** day turns to night in ramps; the hands let go and swing down past the caption's ends; the halyard is made fast on a cleat near the pole's foot; the stars and the sun keep to the open sky, clear of the clouds and the pole.

**One point I did not take as a fault.** Sweeps A and B both listed the clerk in shot 16 as cut by the bottom edge. I made the shot a clear medium shot (cut above the knees) instead of pulling back. If you count that as a cut figure, say so and I pull back.

**Soft notes fixed as well:** the night falls on the flag and the hauling hands too; the clerk's grin holds to the end of shot 16; the first caption is on screen from frame 1; the arrow in shot 2 travels further; the stamp's mark is a star in two rings (it read as a no-entry sign); the blocks carry a map sign for troops; the flag is drawn finer; shot 18 is nearer the ships.

**Soft notes left as they are:**
- Shot 5: the cap can read as a baseball cap. The plate's light flickers, as it did in the candidate.
- Shot 6: the hanger's hook sits just above the rail.
- Shot 8: the shrug is small, since the arms now hang.
- Shot 9: the briefcase has no gold corners here, and has them in shots 1, 13 and 22.
- Shot 12: the orange shape is small. Shot 19: the landing craft read as crates until the ramps drop.
- Shot 14: the letter goes into the envelope through its short side.
- Cut from shot 6b to 7: the stamped card is gone from the desk and returns in shot 21.

## Title and description
- **Title (title.py, `title-py.txt`):** "1943: A Dead Man Fooled Hitler" (30 characters, 100/100).
- **The description** should say that the scenes are dramatised and name Glyndwr Michael.

I cannot judge sound. Nothing is published without Jesper's own yes.
