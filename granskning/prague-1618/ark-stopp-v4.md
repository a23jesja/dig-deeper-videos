# The Defenestration of Prague 1618 (Emu look): sheet STOPP v4 (the fall), with the voice

Your script decision (`granskning/manus-batch-3/01-prague-beslut.md`) asked for two text changes, the voice, and the falling figures of shots 2, 8 and 10 on a sheet before the film. The script itself (`01-prague.md`) is brought onto main from f21270d in this commit.

## The voice (recorded 3 Dec)
- **Lines:** `engine/voice/prague-1618/lines.json`, 18 lines, with your two changes:
  - line 4: "They stormed in on two of his top officials."
  - line 9: "Catholics said heaven had saved them."
- **Voices:** George narrates (16 lines), Will is the young noble (line 7), Daniel is the older noble (line 13).
- **Characters:** pre-count 1 788, as your decision counted. The balance was read before the first call (17 035 of 40 000) and after (17 755). The second build session records on the same account, so the difference is not this film's alone.
- **medium.en on every picked take:** 14 of 18 are heard word for word. The other four are sound-alikes:
  - "sixteen eighteen" is written "1618" (line 2), and "thirty" is written "30" (line 15);
  - "Then their secretary, too." is heard as "Then there's Secretary, too." (line 6);
  - "in open revolt" is heard as "an open revolt" (line 12).
- **Timeline:** `engine/voice/prague-1618/timeline.json` (built by `mktimeline.py`), 39.9 s, well under 50. The pauses are set there: a beat before "...Wait. Are they moving?", a beat before "...So. Now what?", and room after "War, hunger and disease killed millions."

## The sheet
- **File:** `prag-ark-v4.mp4`, 8.0 s, md5 `3a838f6de3d2a54229b023a544da29ea`.
- **Phone view:** `prag-ark-v4-telefon.jpg`.
- **Fall log, every frame:** `prag-ark-v4-fall.txt`.

| Part | Frames | What it shows |
|---|---|---|
| 1 | 0-59 | Shot 2. The tall official drops from the high window and out of the frame's bottom; papers flutter down after him. |
| 2 | 60-125 | Shot 8. The round official drops, the tall one 0.6 s after him; the shutters bang. |
| 3 | 126-179 | Shot 10. The secretary drops; his papers swirl. |
| 4 | 180-239 | **The fallback,** if you fail the figures: no figure; papers and a tall hat fall past the window, and the shutters swing. |

## How it is made
- **The wall:** our own Blender plate (`engine/blender/deck/prague_set.py`, the PRAGUE lines in set.py). A wall of light castle stone 34 m tall with string courses, a row of windows on its third floor (the open one with a stone cross in its top light), buttresses, a tiled roof. The open window's sill is 20 m up (the sources' "70 foot fall"). The camera stands 22 m back and looks up; the frame's bottom edge is 11.5 m up the wall, so **no ground is in the picture.**
- **The falling figure:** drawn in code, not the rig. A dark body with boots down, the back of a head, **no face.** His cloak hangs from his shoulders and is blown up behind him, fluttering every frame; three short speed lines stand above him. His pose is held: no flailing and no turning.
  - Each man has his own pose and look. The tall official is dark with a tall hat and a white ruff, arms up in a V. The round official is red and bare-headed with a ruff, arms out level, legs apart. The secretary is brown with a flat cap, arms straight up.
- **The fall:** he comes down out of the dark from under the window's stone transom, feet first, already moving, and drops straight down. While he is inside he shows only in the lower opening, never in front of the stone cross. He is drawn at 85 % of the wall's own scale, so he stays small as he nears the camera.
- **Shutters, papers, hat:** the two shutters swing out from rest over four frames and settle after each fall. Papers come out from under the transom, fall through the lower opening at the wall's own depth, and drift apart only below the sill. The fallback's plumed hat comes out the same way.

## Your five conditions
| Condition | Result |
|---|---|
| Small: at most about a fifth of the frame's height | 11.7 % at his largest by my log (the fresh check of v2 measured 10-14 % with the cloak). |
| No face can be read | He is seen from behind and below: the back of a head and a hat. |
| The cloak moves with the fall | Its edge changes every frame, and it streams higher as he speeds up. |
| Out of the frame in under 0.4 s | 9 or 10 frames (0.30-0.33 s) from his feet first showing to the bottom edge. |
| Nothing in mid-air over ground, no landing | The ground is not in the frame; he leaves by its bottom edge. |

## The fresh checks
| Version | Result | What was done |
|---|---|---|
| v1 | All five conditions held, and the recommendation was to use the falling figures. Blocking: each figure popped in fully formed outside the wall and seemed to hang before dropping; the first paper of each part appeared outside the opening. Soft: a brown shutter of a lower window right under the fall line; three men in one pose; the cloak read as hair or a crown; the shutters swung in one frame; the wall read as a marbled palace front; the hat was a top hat. | Each figure and paper first shows inside the opening; the fall starts already moving; the lower window under the fall line is gone; each man has his own pose; the cloak hangs from the shoulders; the shutters take two frames; light castle stone; a plumed hat. |
| v2 | All conditions held again; the hang was gone and the papers started inside the window; the three poses differed clearly. Blocking: each man still appeared whole in one frame, in front of the window's stone cross, with his hat or an arm cut flat by the opening's edges. | Each man, paper and hat is now shown only in the lower opening and below the sill, so he comes out from under the transom feet first. Also: a lighter cloak on the tall official, a smaller ruff, coat tails on the secretary, papers that start already moving. |
| v3 | The men and the hat passed: each comes out from under the transom feet first, nothing over the stone cross, continuous, 9 frames each. Blocking: the papers still showed whole in front of the upper panes, the stone cross and the wall above (a paper nearer the camera climbs in this upward view). | The papers now stay at the wall's own depth, come out from under the transom, and spread only below the sill. The round man is centred in the opening; the shutters ease out over four frames. |
| v4 | **No blocking fault; "ready to show the reviewer".** No paper over the upper panes, the stone cross, the lintel, the shutters or the wall in any frame; each paper first shows at the transom's underside and grows; below the sill they tumble and spread; the shutters swing out over 3-4 frames and settle; the men and the hat are as in v3 (feet first from under the transom, nothing over the stone cross). | Nothing to do. |

**Soft notes left as they are:**
- **The fallback (part 4):** the shutters start to swing six or seven frames before the first paper and the hat show.
- **The papers** leave as an evenly spaced string along one curve, which looks a little mechanical.
- **The hat's plume** is cut by the right jamb for three frames as it comes out (it reads as still inside the room).
- **The left-most paper** brushes the lower corner of the left shutter as it turns, below the sill.
- **The tall official** is dark against the dark opening while he is inside it; he reads once he is over the wall.

## For the film (not on the sheet)
- **Frame 1:** you suggested the window from below with the first figure dropping, under "They threw the king's men out of a window." If you pass the figures, I will open on that, with the papers of the chamber shot second.
- **Suspense:** shots 11-12. The young noble peers down from the sill ("...Wait. Are they moving?"), then three heads rise above the ditch's edge one by one.
- **Comedy:** shot 19, the older noble's "...So. Now what?", and the two rival pamphlets with their growing stacks.

Nothing is published or sent to Jesper.
