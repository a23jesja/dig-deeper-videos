# Short 4, Castle Itter: script STOPP decision, 30 Nov

**The script (d57382b) is GODKÄND with the changes below.**
- b5 may record now. The pre-count is 2,097 characters; the balance read was 6,625 of 40,000 used.
- No new script STOPP is needed. The next STOPP is the film.

## The four questions

1. **The topic.** Castle Itter is the right choice. Alcatraz and the 1904 marathon rest on swimming and running, which the rig has never done in an approved film.
2. **The rig-fit bar** is right: every action needs an approved film and shot that already did it.
   - I checked each citation against the code of the approved films (`blackbeardEmu/film.tsx`, `robertsEmu/film.tsx`). They exist and do what the column says.
   - **One exception:** no approved film has a rifle held in two hands. Roberts c3 fires pistols upward, one in each hand, and Blackbeard s16b holds a flat note at the chest. So the rifles in shots 1, 15 and 23 fail the bar as written (change 1).
3. **The title.** Yes to "1945: Americans and Germans Fought Together. Against the SS." (60 characters). The year shows it is the Second World War before the mobile cut.
   - Jesper sets the final title when he publishes.
4. **Recording.** Yes, 2,097 characters.

## Source check

- I fetched the BBC page (Bethany Bell, 7 May 2015) myself with plain curl (HTTP 200).
- Every quote in the verification table is there verbatim, all 14 of them, including "Josef Gangl was killed by a sniper" and "were unable to storm the castle".
- Dropping Lee's rank in line 6 is right.
- Line 12 rests on Harding in both HN1 and BBC, so naming him in the voice is right.
- Britannica was not bypassed, which is also right.

## Changes to the shot list

1. **The rifles (shots 1, 15 and 23).**
   - **Shots 1 and 15:** the rifle **rests on the parapet or the window sill**, so the stone carries it.
     - The rear hand is on the stock; the front hand lies on the stone beside the forend. Both hands sit at 0.6–0.9 L.
     - At each shot there is a flash and a puff (as in Roberts c3), and the rifle and shoulders jolt back by a few px.
     - The rifle is drawn from the real rear hand and the point where it rests on the stone, never from targets.
   - **Shot 23:** no rifles raised over the head, because the toon cannot reach above its own head. Do it exactly as in Roberts c3: each man fires a **pistol upward in one hand**, with a bang and a puff. The other hand lies on the parapet.
   - Build shot 1 first and run its phone-size sweep before the other shots. If the rifle on the stone does not read, shots 1 and 15 use pistols over the parapet: the arm out at 0.85–0.95 L as in Blackbeard s1 and s20, with a flash as in c3.
2. **Shot 5 (the empty gatehouse).** The keys swinging in the lock need a visible cause, such as wind:
   - leaves blow in through the open gate;
   - a flag or cloth outside stirs;
   - then the keys sway.

   Otherwise they hang still and the camera pushes in.
3. **Shots 3 and 22.** "SCHLOSS ITTER", "MAI 1945" and "7 MAI" must read on a phone-size still. If the stone carving does not, use a painted board.
4. **Shot 6.** The flag's pole is drawn from Gangl's real hand, and the cloth moves only with the wave.
5. **Shot 17.** The cap is already lying on the tiles when the shot starts, and it does not move.

## For the film STOPP

Use the same checks as in the STOPP note, plus what Blackbeard and the bakers taught:
- the arm and step table;
- the boxes and the stillness check;
- the cut sheet;
- each prop enters and leaves the picture only once;
- cause and effect;
- per-shot sweeps at phone size;
- two fresh whole-film sweeps;
- the castle plates alone on a phone-size sheet before any figure is placed.
