# The War of Jenkins' Ear 1739 in the Emu look: film STOPP, v1

Build session 2 (dig-deeper-videos-db). The script is `granskning/manus-batch-3/04-jenkins-ear.md` (9d4470c on the cloud's branch, brought to main unchanged in this commit) with the decision `04-jenkins-ear-beslut.md`. The shot list as built is `bildlista-v1.md`.

## The file
- **Phone copy:** `leverans/jenkins-ear/jenkins-ear-1739-v1-telefon.mp4`
  - 21.6 MB, md5 `06d7c35b67f4d9d1d5c5d1ad6c179e62`.
  - the picture encoded again for the size limit (x264 crf 19, slow); the render itself is 29.4 MB.
  - 1338 frames (44.6 s) at a constant 1/30 s, 1080 x 1920. Under the 50 s the decision set.
  - framemd5: `framemd5-v1.txt`.
- **Sound list:** `ljudlista-v1.md`.
  - The voice: 19 lines, three takes each (57 calls), recorded 3 Dec. Pre-count 2 163 characters, counted again before the call. The account's counter showed 15 391 before and 16 216 after (825); it lags, so book the pre-count.
  - small.en hears every picked take as written, with three spellings of its own ("1731", "doubted" for "doubt it", "Portobello"). The captions carry the script's spelling. **Portobelo, Cartagena and Greenwich are on Jesper's listen list.**
  - Every kit sound on its cause's frame; the beds (the river, the sea, the coffeehouse, the committee room, the crowd on the quay); the "shanty" music, lowered over the empty sea after the sword and over the quiet anchorage.
  - No footsteps, scuffs or creaks: the script stops if such a sound is listed; the hammocks sway in silence. -14.5 LUFS.
- **Hand to mouth, every frame:** `film-v1-hand-mun.txt`.
- **The plates:** 17 of our own, `plattor-telefon-v1.jpg` (set `engine/blender/deck/jenkins_set.py`).

## Comedy and suspense
- **Comedy: shot 8.** The old Member peers down over his spectacles at the jar, his brows climbing: "...Is that... an ear?" Also the callback: the young sailor's "...Easy!" (shot 12) and his grin dropping at Cartagena (shot 15b).
- **Suspense: shots 5 and 5b.** The Spanish captain's hand on his hilt; a hand's length of steel leaves the scabbard; cut to the empty sea, where a gull lifts off the yard. The music drops.

## The decision's changes, as built
1. **Line 16** is "Disease killed far more of them than the fighting."
2. **Faces in the second half:**
   - shot 14: the medal maker taps the die with a small mallet; shot 14c: he holds the new medal up at his chest and grins;
   - shot 15b: the young sailor from "Easy!": his grin drops;
   - shot 17: the old Member at the map table: his hands are folded at his belly; his eyes follow the tokens, his brows climb, he shakes his head and his hands come out at his sides in a shrug. **He does not take his spectacles off:** a hand at his temple would pass within a head radius of his mouth.
   - shot 16, the quiet anchorage, is objects only and 2.5 s.
3. **Shot 2:** no warning shot. The sloop cuts across the brig's bow; the brig's sails fall slack and she slows.
4. **Shot 11:** no white flag. The fort's Spanish flag comes down its pole.
5. **Shot 5:** the sword is drawn straight up along the scabbard, a hand's length; the cut comes before it is clear; Jenkins is not in the frame.
6. **Shot 7:** the jar goes from his waist to the table. It is never nearer a mouth than 1.0 head radius, and no one lifts it or sniffs it.
7. **Shot 1 and the loop:** the sheet is in front of his chest; the gust flaps it and never covers his face.

## Where the film differs from the shot list in the script
- **Shot 5 is two shots** (the sword; the sea and the gull), and so are 7 (the room; the jar close), 14 (the maker; the bench from above; the maker with the medal) and 15 (the fort; the sailor).
- **Shot 4:** no guard sets a crate down behind the two.
- **Shot 10:** the flag flies from the first frame; nobody is seen hauling it. One of the three holds a bill that reads WAR.
- **Shot 14:** the medal lies flat with its legend to be read (VERNON CONQUERED CARTAGENA). It does not spin, and no shot of it falling flat follows.
- **Shot 15** is the harbour plate mirrored, with three ships; the fort's shot falls in the water among them.
- **Shot 16:** two empty hammocks hang in a dark frame of the deck's rail, posts and beam in the foreground.
- **Shots 1 and 19:** the warship flies no ensign: at her stern it sat behind the seller's hat and read as a plume.
- **Shot 13:** the pushing arm comes in from the left edge.
- **The map** names CUBA, PORTOBELO and CARTAGENA only.
- **The hook text** is the voice's own words, one at a time from frame 1, as in the approved Emu films.

## Checks on v1
- **Elbow sides (bendside):** no changes.
- **Arm table:** 0 over the limits.
- **Boxes:** 0 flags (no figure or head cut by an edge while it stands).
- **Stillness:** 0 stretches.
- **Edge strips:** none.
- **Hand to mouth, per shot (head radii; the limit is 1.0):**

| Shot | Who or what | Nearest |
|---|---|---|
| s1 | the sheet and the hands on it | 1.17 |
| s4 | the tag and the hands on it | 1.75 |
| s5 | the sword and the hands on it | 1.42 |
| s6 | the paper and the hands on it | 1.60 |
| s6 | the fist and the hands on it | 2.01 |
| s7 | the jar and the hands on it | 1.37 |
| s10 | the hat and the hands on it | 1.66 |
| s10 | the bill and the hands on it | 1.23 |
| s14 | the mallet and the hands on it | 1.19 |
| s14c | the medal and the hands on it | 1.37 |
| s19 | the sheet and the hands on it | 1.18 |
| every shot with a figure | bare hands | 1.33 or more |

## The fresh sweeps
Four fresh agents read the film. None saw another's report.

| Check | What it read | Blocking points |
|---|---|---|
| Sweep A | the first candidate, every frame, first shot to last | 14 |
| Sweep B | the first candidate, every frame, last shot to first | 6 (all six also in A's list) |
| Check C | the corrected film, every frame | 3, none seen before |
| Check D | the film after C's fixes: shots 7, 13, 17 and 18, every frame | shots 7 and 13: none. Shots 17 and 18: one kind of fault, in nine places |

Check C's three: Jenkins' arm changed layer in one frame (shot 7); both of the Member's arms did the same (shot 17); two tokens waited under his hanging hands (shot 17).

Check D's one: in shots 17 and 18 a token that lay under another lay over it in the next frame, nine times. The tokens were drawn in the order of their place on the sheet, which changes as they slide. They are now drawn in one fixed order.

**What no fresh agent has read.** After check C: shots 1 and 19 without the ensign, and shot 16's broader posts. After check D: the tokens' fixed order (shots 17 and 18), a smaller push-in in shot 7 (Jenkins' wig came to the left edge in its last three frames), and the year card kept at one width. I checked each of these on full-size frames, and the measured checks above ran on the delivered v1.

Every blocking point is fixed in v1:

- **Shots 1 and 19:** both hands hold the sheet below its headline.
- **Shot 3:** no boarder stands against Jenkins' head, and his pigtail does not cross a face.
- **Shots 4 and 5:** the tag stays in the captain's hand across the cut.
- **Shot 6:** the night in the window is a soft shape, not a rectangle.
- **Shot 7:** the jar is one size in the hand and on the table. Jenkins' arm stays on one layer for the whole shot.
- **Shots 7, 8 and 17:** the old Member's spectacles and brows stay in place when his face changes.
- **Shots 7b and 9:** the card THE STORY GOES stays inside the frame.
- **Shot 8:** his wig is not cut by the frame.
- **Shots 10, 11, 15 and 16:** the glints lie on the water only.
- **Shots 12 and 15b:** the sailor's brows stay off his cap.
- **Shot 17:** the year counts on its own card above the Member, so no token can lie on it. His arms stay on one layer. His hands are folded at his belly until they come out in a shrug, and no token waits under them.
- **Shots 17 and 18:** no token comes to rest on a word, and no token changes from under to over another.

**Soft notes fixed as well:**
- Shots 1 and 19: the warship flies no ensign at her stern. It sat behind the seller's hat and read as a plume.
- Shot 13: the pushing arm comes in from the left, so PORTOBELO is never under the sleeve.
- Shot 16: the deck's posts are broad enough to read as timber for the whole shot, with a pale edge and plank lines.
- The map has no JAMAICA label: the pile of tokens lay over it.
- Shot 10: the flag's top is inside the frame.

**Soft notes left as they are:**
- Shot 2: the sloop comes close under the brig's bow and can read as a collision.
- Shot 3: Jenkins turns by the toon's one-frame flip, as in the approved films. Shot 15b: the same flip, from three-quarter to front.
- Shot 5: the caption lies over part of the tag in his hand, not over the hand. The hat's brim tip and feather run out of the right edge in the close-up; the face is whole.
- Shot 11: the falling stone and the flag coming down are small behind the sails.
- Shot 14c: the medal is smaller in the hand than on the bench.
- Shot 16: two hammocks, where the script's shot list had three.
- Shot 17: the Member's last gesture reads as a shrug with his hands out at his hips; no open palm is seen.
- Shot 7: the candle's flame and glow stand in front of the Member's lower wig curls (the candle is on the table in front of him).

## Title and description
- **Title (title.py, `title-py.txt`):** "1739: Britain Fought a War Over One Ear" (39 characters, 100/100). The script's own title scored 76.
- **The description** should say that the scenes are dramatised and that the jar is a story historians doubt.

I cannot judge sound. Nothing is published without Jesper's own yes.
