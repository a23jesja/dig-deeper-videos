# The Great Moon Hoax 1835 (Emu look): wing sheet STOPP v4, with the voice

The script decision (`granskning/manus-batch-3/05-moon-hoax-beslut.md`) asked for the changed line 13, the voice, and the bat-man's wing and glide on a sheet before the film. The script itself (`05-moon-hoax.md`) is brought onto main from 1245b2c in this commit.

**The glide is cut.** The fresh check of v1 found that it read as a stiff cut-out sliding behind the row, so I used the decision's own fallback: the row turning their heads and one spreading both wings.

## The voice (recorded 3 Dec)
- **Lines:** `engine/voice/moon-hoax/lines.json`, 18 lines. Line 13 is your two short sentences: "The writer was most likely Richard Adams Locke. A Sun reporter."
- **Voices:** George narrates (16 lines), Will is the newsboy (line 9), Daniel is the old reader (line 14).
- **Characters:** pre-count 2 067; the account went from 12 886 to 13 915, so 1 029 were used. The balance was read before the first call.
- **medium.en on every picked take:** 12 of 18 are heard word for word. The other six are sound-alikes, not wrong words:
  - "Bat-men" is written "Batman" in lines 1, 8 and 14, and "batmen" in line 18. This is the film's one risk word: the captions say "Bat-men", and Jesper hears whether it sounds plural.
  - "Eighteen thirty-five." is written "1835." (line 2).
  - "Then unicorns." is written "than unicorns." (line 6).
- **Line 4** ("The finder? Astronomer John Herschel, with a giant new telescope."): medium.en hears no break at the comma. Jesper hears whether it runs on, as your decision says.
- **Timeline:** `engine/voice/moon-hoax/timeline.json` (built by `mktimeline.py`), 46.6 s with the loop's last shot. The pauses are set there: short through the list of creatures, 0.55 s before "None of it was true.", and 0.9 s after the line on Locke, before the old reader's "...So. No bat-men, then?".

## The sheet
- **File:** `moon-ark-v4.mp4`, 9.8 s, md5 `2a59efd761b6640cb31a7ff59b970019`.
- **Phone view:** `moon-ark-v4-telefon.jpg`.
- **Wing log, every frame:** `moon-ark-v4-vingar.txt`.

| Part | Frames | What it shows |
|---|---|---|
| 1 | 0-89 | Shot 1. A bat-man on a moon rock looks from the goat to us, spreads one wing out sideways and blinks. Behind him the blue one-horned goat tosses its head. |
| 2 | 90-191 | Shot 11. A row of four bat-men on a ridge. The third spreads both wings. The others' heads turn to him one after another, and they lean away a little. |
| 3 | 192-233 | Shot 9, framed as in the film. The goat alone: its head toss and snort. |
| 4 | 234-293 | Shot 10, framed as in the film. Two beavers standing upright who turn to each other and shrug. |

## How it is made
- **The story-world Moon:** our own Blender plate (`engine/blender/deck/moonhoax_set.py`, the MOONHOAX flag in set.py): a grey-lilac plain of rock, boulders, crater rims, a flat rock, a low ridge and slim far peaks under a dark sky with stars. The Earth in the sky is drawn in code.
- **The printed page:** drawn over every story-world shot (`pageFrame` in `engine/src/videos/moonHoax/props.ts`). Cream paper with columns of print (squiggles, nothing readable), a ragged torn edge round the window, and fine slanted hatching over the picture. The page does not move or zoom.
- **The bat-man:** the toon rig's own figure in fur brown, with pointed ears and a paler belly (which also covers the rig's coat buttons).
  - **The wings are separate limbs behind his back, never his arms.** Each is a membrane with three ribs, hinged at his own shoulder joint.
  - Folded, a wing hangs down behind the arm and ends above the hand. Spread, it reaches out sideways.
  - His arms hang at his sides the whole time, so no arm swings and no elbow can flip.
- **The goat:** drawn in code, side on: blue, one straight horn, a chin tuft, four legs, a flicking tail, its own shadow. Its neck and head turn about the shoulder for the toss.
- **The beavers:** the rig's stout figure in dark brown, with round ears, two front teeth and a paler belly. **No tails:** your decision quotes "Beavers without tails walked on two legs".
- **The shrug:** both hands go from hanging out to the sides and up to the waist over about seven frames. The rig's own shrug is a single pose with no way into it, so it jumped a hundred pixels in one frame in v2.

## The decision's three tests
| Test | Result |
|---|---|
| Wings at or below shoulder height | Every wing tip is at least 46 design units below its own shoulder joint in every frame (498 logged lines). |
| Legs stand naturally | Every figure keeps the rig's standing legs, and its feet stay on its shadow. |
| Inside the page's torn edge | Every creature stands inside the window in every part. |

Hand to mouth: every figure's hands are 2.05 head radii or more from its mouth.

## The fresh checks
Four versions, each checked once by a fresh agent on the file itself.

| Version | Result | What was done |
|---|---|---|
| v1 | Blocked. The glide read as a stiff cut-out; the glider fused with the bat-men he passed behind; he hung still in the air; one bat-man's feet left the ground. | The glide cut. Feet planted. Also taken: a dark sky with stars and the Earth, slimmer peaks, the beavers' tails removed (the source), the wing hinged at the shoulder joint. |
| v2 | The wing passed. Blocked in the last part: the goat was cut by the page's left edge, and the beavers' arms jumped 105 px in one frame (the rig's own shrug pose). The row's outer bat-men stood under 30 px from the edge. | The goat moved in. The shrug rebuilt as a smooth reach. The row moved in. Also taken: a paler belly over the coat buttons, a matt lake, stronger hatching. |
| v3 | The wing passed, and v2's three faults were confirmed fixed (largest hand step 17 px). Blocked: a beaver's arm went under the page's right edge during the shrug. | The last part split in two, each framed as the film frames it. A stout figure's hanging arms now show outside its body. The part 1 bat-man moved 0.06 m left (his wing tip was 26 px from the edge). |
| v4 | **No blocking fault.** The beavers stand about 200 px from both torn edges; the largest hand step in the shrug is about 23 px; elbows stay on one side; two arms and two hands on each beaver in every frame viewed; the goat stays in one piece; all feet on their shadows; the part 1 wing tip is 54 px from the edge; no wing tip above its shoulder line (31-38 px below in part 1, about 15 px below in part 2). | Three of its soft notes are fixed in the code for the film, not on this file: the snort now leaves the nose once the head is down, as two puffs, and ends well inside the page; the goat's toss eases in and out; the beavers blink and sway a little while they stand. |

**Soft notes left as they are:**
- A stout figure's hanging arms are thin lines beside its body with two hand dots (the rig's own look).
- The shrug reads as hands out at the waist more than as lifted shoulders. The rig cannot lift a shoulder, and a hand raised further out would cross the elbow's flip line.
- The folded wing shows for two frames as a thin spike beside the arm as it starts to open.
- The row's figures are small in the frame (the page's lower part is empty rock).
- The craters do not read at phone size; the Earth, the stars and the grey ground carry the Moon.

## For the film (not on the sheet)
- **Comedy and suspense, as you asked from this film on:**
  - **Suspense:** shot 17. Locke writes at night; behind him the door's handle goes down, he freezes with the quill in the air, the door opens slowly, and two eyes show in the dark.
  - **Comedy:** shot 18, where a small hand only brings him the printed paper and he jerks and knocks his ink over the page (a figure who fails), and shot 19, the old reader's deadpan "...So. No bat-men, then?" after a 0.9 s pause.
- **Shot 24 is merged into shot 25,** as you decided.
- **The story-world shots do not zoom:** the page must stay still, so their life comes from the creatures.

Nothing is published or sent to Jesper.
