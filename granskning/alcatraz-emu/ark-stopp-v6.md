# Alcatraz 1962 (Emu look): sheet STOPP v6

The script decision (`manus-beslut.md`, in this commit) asked for a sheet before the film: the dummy head, the raft, and plates 1, 5 and 8.

## The file
- **Sheet:** `alcatraz-ark-v6.mp4`, 14 s, md5 `a6aaee50e85bcfcbcb148c389c24e3ce`.
- **Phone view:** `alcatraz-ark-v6-telefon.jpg`, one frame of each part at 360 x 640.
- **Hand to mouth:** `alcatraz-ark-v6-hand-mun.txt`, every frame.

| Part | Time | What it shows |
|---|---|---|
| 1 | 0-3 s | The dummy head in its bed, seen from the bed's side inside the cell. Its crown is toward the bars (out of the frame to the left) and its face is turned to us. The blanket over rolled clothes runs to the right, pulled up over its jaw. The torch's light comes in from the bars on the left and settles on it at 0.15 s. The head never moves. |
| 2 | 3-6.5 s | Plate 1, cell block B at night, from above the guard's shoulder height. The night guard stands at the bars with his torch in his hand, turned to the cell. Behind the bars the bed runs away from us: the dummy head lies on its pillow seen from its crown's end, and the blanket lies as a mound over the whole cot beyond its chin. |
| 3 | 6.5-8.5 s | Plate 5, the roof at night. The ventilator with its cover (the film lifts it in shot 12), and the lighthouse's two beams turning. |
| 4 | 8.5-11.5 s | Plate 8, the bay at night. The raft of raincoats close, with three men seated in it. Each man's paddle lies still across his lap in both hands, its blade resting on the raft's tube ahead of him. The raft rocks on the waves, and no paddle makes a stroke. |
| 5 | 11.5-14 s | The raft far out on the bay, with the lighthouse beam sweeping the water behind it. No face or arm reads at this size. |

## How it is made
- **The plates:** our own Blender sets (`engine/blender/deck/alcatraz_set.py`, the ALCATRAZ flag in set.py, primitives and one CC0 texture already in use).
  - **Cell block B:** three tiers of barred cells at the real size (1.52 x 2.74 x 2.13 m, 5 x 9 x 7 ft). Each cell has a bed along its left wall with the pillow at the bars' end, a sink, and the vent grille low in the back wall. At night, cold light comes from high windows and a few dim caged bulbs.
  - **The roof:** flat tar, a parapet, skylights, the ventilator housing, the lighthouse on the island's top, the bay below and the city's lights.
  - **The bay:** dark water with small waves, and the city low on the far shore.
- **Drawn in code** (`engine/src/videos/alcatrazEmu/props.ts`), in the toon style:
  - **The dummy head, the pillow and the blanket.** In the close plate the Blender pillow is hidden, because it showed small black shading specks.
  - **The dummy heads are drawn at the cast's own head size** (a toon head is about twice a real one on the same body), so they read as heads in the wide gallery shot too.
  - **The dummy head is a plaster cast, not a face:**
    - white plaster, with flesh paint only over the middle of the face: the temple, a cheek and the chin are bare white plaster;
    - a crack running through the bare plaster at the temple, and the nose's tip chipped to white;
    - the features painted on crudely: two straight dark eye lines a little out of level, two flat brow strokes, a dull red stripe for lips, no rouge;
    - the hair glued on in rows, with dark seams between them;
    - one small shine on the paint, and the cast mask's trimmed edge as a line round the face;
    - no neck: the blanket's turned-down fold covers it below the jaw, and the blanket runs along the bed over rolled clothes.
  - **The other props:** the torch and its beam, the lighthouse's beams, the raft, the paddles and the waterline.
- **The three in the raft:**
  - **Pose:** rig step 3's seated pose (`seated` from the marathon's car sheet), the same as the Eiffel driver. They are clipped at the raft's floor, so nothing of them shows in the water.
  - **Paddles:** each man's paddle lies across his lap in both hands, its blade resting on top of the raft's tube ahead of him, in plain view. No blade is in the water. The paddles are held still and only rock with the raft.
  - **Hands and arms:** the hands are drawn again over the shaft (the car sheet's mitten), and each arm is traced again in ink from shoulder to elbow to hand. Both arms run down together to the lap, as the approved side rig draws them from one shoulder point.
- **The guard:** the rig's front pose, turned toward the cell, his right hand (drawn as the rig draws hands) holding the torch. He looks at the pillow he lights. The beam goes away from him into the cell, never across his face, and its pool covers the pillow and the bed round it.
- **The bars over the bed** are drawn again in the plate's own colour and softness, band to band, so the bed and the head lie behind them.

## Hand to mouth (every frame, in head radii)

| Who | Nearest hand | Held ends |
|---|---|---|
| The night guard | 2.60 | torch tip 2.63, torch back 2.60 |
| Each man in the raft | 1.71 | paddle grip 1.74, blade 2.95 |

All are at least 1.0. The paddles lie at the lap, well below the chin.

## Your three changes, and how the film will take them
1. **s19:** the two guards run empty-handed, using the approved run cycle and the marathon's four conditions:
   - every take starts and ends at least 1.08 head radii from the mouth;
   - nothing is held;
   - the log is marked "löp";
   - the empty fist never covers the mouth.

   No torches at dawn.
2. **s11, the concertina:** I found no second source I could read in the normal way.
   - NPS's Alcatraz pages answer 404.
   - Smithsonian answers 403, and so does US Marshals. The archived copy at the Marshals address was an unrelated page.
   - Wikipedia names a concertina used as a bellows, but it is not one of the sources you asked for.

   So, as your decision says, two hands press a raincoat seam onto the bench and the raft grows panel by panel, carried by "a raft made of raincoats" (FBI, PBS, BOP). No concertina, and no steam pipe.
3. **s21, the posters:** I have no read source for wanted posters. The FBI page does not mention them, and the Marshals pages answer 403. So they become plain "MISSING" notes with drawn faces.

## The fresh agents
- **On v1, a fresh agent blocked four things:**
  - the dummy head read as a man's head with a stitched wound and a scrambled face, with no blanket;
  - a grey "rail" (the blanket's fold) floated in front of the small heads in plate 1;
  - the torch had no hand;
  - the raft men's arms could not be traced on a phone.

  It also found a pop: the lighthouse beam jumped sides in one frame (232-233).
- **All are fixed in v2:**
  - the head laid out as a face with the made cues above;
  - the blanket laid along the bed;
  - the guard's hand drawn;
  - the arms traced in ink, the paddles upright;
  - the beam swinging through continuously and fading as it turns away.
- **On v2, a second fresh agent blocked two things:**
  - at phone size, and in frame 0 above all, the head still read as a sleeping cartoon man (crescent eyes, rouge, red lips; the brow crack read as a scar, the nose chip as a plaster);
  - in part 5 the lighthouse beam's spot crossed the raft and left it unlit.

  Its soft notes included the beam ends showing as floating discs in the roof's sky.
- **Fixed in v3:**
  - the head redrawn as the plaster cast above, unlit in frame 0 too;
  - the far beam sweeps the water between the raft and the city, never under it;
  - the roof's beams have no end spots;
  - the guard's beam is a little stronger, so its link to the pillow reads.
- **On v3, a third fresh agent blocked three things:**
  - the head still read as asleep at phone size, and its paint streaks read as light through blinds;
  - the guard's torch arm bowed out like a white handle;
  - the paddle blades hung below the raft's hull.
- **Fixed in v4:**
  - the head with bare plaster, the crack and the chipped nose above, and no streaks;
  - the guard's torch hand where his arm hangs straight;
  - the paddles drawn inside the raft, behind the near tube;
  - the blanket's edge trimmed.
- **On v4, a fourth fresh agent passed the close dummy head** (a made object at phone size and full size, in frame 0 too; never moving) **and blocked two things:**
  - each raft man's upper hand had a forearm but no upper arm of its own to trace it to;
  - in the wide gallery framing the dummy head was about 25 px on a phone, and unreadable.

  Its notes for the film: the close-up's light had no source on its side of the bars, the guard never looked at what he lit, the paddles could not be told as paddles, and the bars in the close plate looked kinked.
- **Fixed in v5:**
  - the paddles across the laps with both arms running down together;
  - the heads at the cast's head size, and the gallery framed closer (lens 32);
  - the close-up taken from the bed's side with the light from the bars, and no bars behind the head;
  - the guard turned to the cell;
  - the waterline moving with the raft.
- **On v5, a fifth fresh agent passed parts 1, 3, 4 and 5** (the head as a made thing in frame 0 and at phone size; the raft's limbs and still paddles; no pops) **and blocked one thing:** in part 2 the dummy head lay alone on its pillow with no body under the blanket.

  Its strongest soft note: the guard stood frontal and looked at the viewer, not at the cell.
- **Fixed in v6:**
  - the gallery bed has the blanket as a mound over the whole cot, and the head lies seen from its crown's end;
  - the gallery camera is higher (2.5 m), so the cot's length shows;
  - the guard is turned to the cell with his eyes on the pillow;
  - the hairline's pale stripes and one shine are gone, the lips sit inside the face, and the bow man's blade no longer overhangs the bow.
- **On v6, a sixth fresh agent found no blocking fault.** It checked every part at phone size and at full size:
  - **Part 1:** the head reads as a made thing in frame 0 and when lit, never as asleep or severed, and never moves (eight points tracked within 1.5 px of the camera's push-in).
  - **Part 2:** a head on a lit pillow with bedding behind it, readable at phone size; no light on a living face; the torch in his fist; bars over everything in the cells.
  - **Part 4:** three men, two arms and two hands each, every hand on its shaft and joined to an arm; no stroke (each blade within 2 px of its hands across the part); nothing in the water.
  - **Cuts and motion:** no pops or flicker.

## Soft notes from the last check (not fixed on the sheet)
- **Part 2, the mound:** the area right behind the head shows the cot's dark blue, so the mound can read as a hood or an arch. I will fill it with blanket grey in the film.
- **Part 2, the neighbour's mound** sits right behind the guard's side and can read as a cape on him. In the film I will keep it clear of him.
- **The guard's glance** toward the cell is slight (the front rig cannot turn the body), and his torch is small.
- **The rig's pale outline** on his torch arm reads as piping.
- **Part 1:** the two brow strokes and the two eye lines are four equal dark bars. I will thin the brows in the film.
- **Part 4:** the bow man's eye is under his fringe, and the arms merge with the shirts at phone size.
- **The skyline** is crude: a row of dark slabs.

## Risks for the film
- **The dummy head:** the close view carries "fake" (shots 2 and 17). In the wide gallery shots it reads as a head on a pillow behind the bars.
- **The guard's torch:** it is held low at his hip with his arm straight, not at his chest. With the hand at the chest or the waist the rig's reach bowed the arm into a hook.
- **The film's set grows after the sheet:** the cellhouse's walls under the roof and the island's rock (for shot 4), so the roof plate's far ground may differ a little from this sheet.
- **The skyline** (plates 5 and 8) reads as plain dark slabs. It is a soft point I can vary in the film.

Nothing is published or sent to Jesper.
