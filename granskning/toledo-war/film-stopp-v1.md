# The Toledo War 1835 in the Emu look: film STOPP, v1

Build session 2 (dig-deeper-videos-db). The script is `granskning/manus-batch-3/06-toledo-war-OVERIFIERAD.md` (30c88f0 on the cloud's branch, brought to main unchanged in this commit) as rewritten by the decision `06-toledo-war-beslut.md`. The shot list as built is `bildlista-v1.md`.

## The file
- **Phone copy:** `leverans/toledo-war/toledo-war-1835-v1-telefon.mp4`
  - 24.8 MB, md5 `5cdd4de0377127611279e3b2c23767f8`.
  - the render's own picture stream, copied.
  - 1206 frames (40.2 s) at a constant 1/30 s, 1080 x 1920.
  - framemd5: `framemd5-v1.txt`.
- **Sound list:** `ljudlista-v1.md`.
  - The voice: 16 lines, three takes each (48 calls), recorded 3 Dec. Pre-count 1 953 characters, counted again before the call. The account's counter showed 16 255 before and 16 951 after (696); it lags, so book the pre-count.
  - small.en hears every picked take as written, with its own spellings ("1835", "Too Stickney", "twenties"). The captions carry the script's spelling.
  - Every kit sound on its cause's frame; the beds (birds and wind on the meadow and in the woods, the street, the snowfield's wind); the "roman" music, lowered from the door's bang to the end of the casualty line.
  - No footsteps, scuffs or creaks: the script stops if such a sound is listed. No sound of a blow anywhere. -14.5 LUFS.
- **Hand to mouth, every frame:** `film-v1-hand-mun.txt`.
- **The plates:** 17 of our own, `plattor-telefon-v1.jpg` (set `engine/blender/deck/toledo_set.py`).

## Comedy and suspense
- **Comedy: shots 10 and 10b.** TWO STICKNEY scowls in his doorway; cut to the same face, older, at the window: HIS BROTHER: ONE. Also shot 8: the surveyor with his hat askew: "...We were only measuring!"
- **Suspense: shots 9 to 11.** The unarmed deputy lifts his warrant before the door; the young man shakes his head; the door bangs out of sight; the deputy's hat drops onto the step and rocks. The music drops.

## The decision's picture changes, as built
1. **Shot 4:** the card reads THE BOY GOVERNOR.
2. **Shot 7:** smoke puffs from the far trees; leaves come down; both heads jerk back. No one is hit.
3. **Shots 9-12:** a Toledo street by day. The deputy has a star on his coat and no weapon. Cards: TWO STICKNEY, then HIS BROTHER: ONE. No blow is shown. The deputy then stands, pale and bare-headed, and nods once. Nothing marks where he was hurt: no hand at his side, no blade, no blood.
4. **The 1,200 men, the midnight court and the WASTELAND newspaper are not in the film.**
5. **Shot 16:** the man in the snow looks around and his hands come out at his sides. **Shot 17:** the rock cracks on a coloured seam with no label.
6. **Muskets stay grounded;** nobody marches or aims.

## Where the film differs from the draft's shot list
- **Shot 1** is the two men alone; the ranks and the TOLEDO signpost come in its second half (1b), from further back. No flag flies until shot 6.
- **Shot 3:** each official holds up his own survey with one inked line on it. They do not point at a map on the table: from this height the table's top cannot be read.
- **Shot 6:** each side's flag runs up its pole, a man standing at each pole.
- **Shot 7b:** the slate that reads 9 ARRESTED is drawn large, hung by two cords from a branch.
- **Shot 11:** the deputy's hat on the step is the builder's way to say that something happened without showing it.
- **Shot 13:** the letter lies on the desk and the stamp comes down on it: REMOVED. Shot 14 shows the same letter in the governor's hand.
- **Shot 18:** a second board drops from above the frame onto the signpost under the first: TOLEDO, OHIO.
- **Shot 12:** no card. An earlier build had THE ONLY CASUALTY on a card; it lay across his hair, and the caption says the words.
- **Shot 16:** the man wears a scarf. The fur collar read as a row of knuckles.
- **The hook text** is the voice's own words, one at a time from frame 1.

## Checks on v1
- **Elbow sides (bendside):** no changes.
- **Arm table:** 0 over the limits.
- **Boxes:** 0 flags.
- **Stillness:** 0 stretches.
- **Edge strips:** none.
- **Hand to mouth, per shot (head radii; the limit is 1.0):**

| Shot | Who or what | Nearest |
|---|---|---|
| s1b | the musket and the hands on it | 1.27 |
| s3 | the survey and the hands on it | 1.18 |
| s4 | the sheet and the hands on it | 1.26 |
| s5 | the fist and the hands on it | 1.87 |
| s6 | the musket and the hands on it | 1.27 |
| s7 | the chain and the hands on it | 2.00 |
| s7b | the musket and the hands on it | 1.27 |
| s9 | the warrant and the hands on it | 1.48 |
| s13 | the stamp and the hands on it | 2.18 |
| s14 | the letter and the hands on it | 1.32 |
| s18 | the musket and the hands on it | 1.27 |
| every shot with a figure | bare hands | 1.82 or more |

## The fresh sweeps
Three fresh agents read the film, every frame each. None saw another's report.

| Check | What it read | Blocking points |
|---|---|---|
| Sweep A | the first candidate, every frame, first shot to last | 15 |
| Sweep B | the first candidate, every frame, last shot to first | 16 (fourteen of them also in A's list) |
| Check C | the corrected film, every frame | 5 |

Check C's five: the flag poles popped in at shot 6's sixth frame; in shots 5 and 8 the head swayed under a still hat; the OHIO board slid between the TOLEDO board and the post; snowflakes crossed the man's face in shot 16; his fur collar read as a row of knuckles.

**The hats, plainly.** Sweeps A and B said the hat slid over the head, so I made the drawn hat follow only a little of the head's tilt. That was wrong: check C then saw the head slide under the hat. I measured it: in the close-up the head sways 50 px, and the hat must turn with it. v1 has the hat turning fully with the head again, with smaller sways and the men placed so that every brim stays inside the frame. The one-frame jolts A and B saw came from the sway switching on and off with the spoken line; it now eases in and out.

**What no fresh agent has read.** The fixes of check C's five points, and three of its soft notes (the stamp's face on the letter's middle, a slower lift of the surveyor's arms, the scarf not worn in summer). I checked each on frames of v1, and the measured checks above ran on v1. I did not run a fourth agent.

Every blocking point is fixed in v1:

- **Shots 1, 5, 7, 7b, 8, 17 and 19:** every hat brim stays inside the frame. The hat turns with the head.
- **Shots 1b, 6 and 18:** the poles stand in all three. No flag flies in 1b; in 6 the flags hang at the poles' feet from the first frame and run up; in 18 they fly.
- **Shots 2 and 15:** the map hand leaves through the frame's foot. Shot 15: the star falls in through the top edge, and the town's token ends inside OHIO.
- **Shot 7:** the leaves come down behind the two men; none crosses a face.
- **Shots 9, 10 and 10b:** no band where the set ends, no dark column on the edge, no white slits between the porch boards.
- **Shots 9 and 11:** the hat on the step is the deputy's own: black, a wide brown band, no red. Shot 11: the bang and the hat come within the first third of a second.
- **Shot 12:** no card across his hair (the caption carries the words). He does not smile.
- **Shots 13 and 14:** the stamp comes down on the letter's middle, where REMOVED appears; the seal stays on the letter; the word fits its sheet.
- **Shot 16:** his breath leaves beside his face, a puff for each way he looks; the snow falls behind him; he wears a scarf.
- **Shot 18:** the OHIO board falls in through the top edge, faster and faster, in front of the post, and comes to rest under TOLEDO.

**Soft notes left as they are:**
- Shot 3: the dark dots on the two surveys have the look of hands.
- Shot 6: the men at the poles keep their arms still while the flags rise.
- Shot 7: the smoke lies at head height behind the two heads.
- Shot 7b: the plate's own small dark panel on the trunk is cut by the left edge; the ranging rod stands behind the right-hand guard and shows between his legs.
- Shot 9: the warrant is small and ends at hip height.
- Shot 13: REMOVED on the desk is too small to read at phone size; shot 14 shows it large.
- Shot 15: the falling star crosses the caption "a state" for a frame.
- Shot 17: his hand stops short of the rock; the rock face can read as a built wall.
- Shots 3 and 13: the desk's front fills the lower third.
- Shots 5, 9, 12 and 17: captions lie across legs.

## Title and description
- **Title (title.py, `title-py.txt`):** "1835: Two States Nearly Went to War Over Toledo" (47 characters, 94/100; the checker's best of three).
- **The description** should say that the scenes are dramatised.

I cannot judge sound. Nothing is published without Jesper's own yes.
