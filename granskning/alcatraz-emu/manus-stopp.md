# Three Men Vanished From Alcatraz in 1962: script STOPP in the Emu look

- **The order:** the reviewer, 2 Dec, after Eiffel v7. It follows Jesper's order of 23 Nov: Eiffel and Alcatraz first, then the 1300s week, then the emu war.
- **The base:** the approved script v2 (`granskning/alcatraz/stopp-manus-kallor-bildlista-v2.md`, approved 21 Nov) and its twelve George takes from 22 Nov (`engine/voice/alcatraz/`).
- **Why it fell before:** Jesper failed the flat v4 as boring. The script and the facts were not the problem.
- **Why it was struck on 30 Nov:** the rig cannot swim or climb. This shot list needs neither: climbing is shown as hands on a pipe and a man rising through a hatch, and the raft is shown with its paddles still.

Nothing is built, rendered or recorded.

## What changes from v2

- **The voice text:** nothing. Every new action in the picture (the torch passing, the fake grille, the spoon and the drill, the concertina pump, the hatch, the push off, the search) is carried under the same twelve lines.
- **The shot list:** new, in the Emu look (toon figures over our own Blender plates).
  - Something happens every 1-2 s.
  - Every person with a face does something in every shot (your point 5, checked here per shot, in the column "Who acts").
  - Every action cites an approved Emu film. Actions without a precedent are struck.
- **The sources:** the FBI's case page is now read (your point 4). Every [SOURCE] line has two sources, the FBI as one.

## The voice: the recorded takes are reused (0 new characters)

- **The recordings:** `engine/voice/alcatraz/s01`-`s12`. George (JBFqnCBsd6RMkjVDRZzb), three takes per line, a picked take with word times (`pick.json`), trimmed by `spans.json`.
- **Heard with faster-whisper medium.en tonight** (each picked take decoded to an array with ffmpeg):
  - 11 of 12 are heard word for word as written.
  - Line 7 is heard as "On the night of June 11th, …". That is the same words: medium.en writes "eleventh" as a numeral. George says "eleventh".
- **Numbers in the voice:** "three" (lines 3, 10, 12) and the date "June eleventh" (line 7), both spoken as words. No counts, sums or years are spoken: "more than fifty raincoats", "seventeen years" and "1962" stay out. If you want line 7 without the date, the cheapest change is "That night, they climbed up to the roof.": 40 characters, pre-count 120, read with `balance.py` before the call.
- **Pre-count now: 0 characters.**

## The sources

**Read tonight:**
- **FBI**, "A Byte Out of History: The Alcatraz Escape" (`https://www.fbi.gov/history/famous-cases/alcatraz-escape`).
  - fbi.gov answers 403 to a plain request, as on 21 Nov. No browser was faked.
  - It was read from the Internet Archive's copy of 28 Apr 2026 (`web.archive.org/web/20260428001650/…`, HTTP 200). The archive's own lookup API pointed to it.

**Read on 21 Nov, quoted in v2:**
- **Bureau of Prisons**, "Alcatraz", "1962 - Hollywood" (https://www.bop.gov/about/history/alcatraz.jsp).
- **PBS**, *Secrets of the Dead*, "Alcatraz Escape: June 1962".

**The people (your point 4; source column only, never in the voice):**
- Frank Morris, John Anglin and Clarence Anglin got out. FBI: "Three convicts were not in their cells: John Anglin, his brother Clarence, and Frank Morris."
- Allen West helped but did not get out. FBI: "West, though, did not have his ventilator grill completely removed and was left behind." BOP: "he was still in his cell the next morning".
- West is not in the picture: a fourth man the voice never names would confuse.

| # | Line | Mark | FBI (quote) | Second source (quote) |
|---|---|---|---|---|
| 1 | The guard's torch hit the pillow. | [SOURCE] | "dummy heads … that apparently fooled the night guards" | BOP "so the inmates would not be missed during nighttime counts" |
| 2 | The head on it was fake. | [SOURCE] | "cleverly built dummy heads made of plaster, flesh-tone paint, and real human hair" | BOP "realistic dummy heads (complete with human hair)" |
| 3 | Three men were gone from Alcatraz. | [SOURCE] | "Three convicts were not in their cells" | BOP "vanished from their cells and were never seen again" |
| 4 | If the guards found the holes, it was over. | [OWN] | no fact | |
| 5 | They dug out the air vents in their cells with homemade tools. | [SOURCE] | "Using crude tools—including a homemade drill … loosened the air vents at the back of their cells" | BOP "homemade drills to enlarge vent holes"; PBS "sharpened spoons to dig through their cells" |
| 6 | They turned prison raincoats into a raft. | [SOURCE] | "More than 50 raincoats … were turned into makeshift life preservers and a 6x14 foot rubber raft" | PBS "a raft made of raincoats"; BOP "prison-issued raincoats" |
| 7 | On the night of June eleventh, they climbed up to the roof. | [SOURCE] | "On the evening of June 11 … got on to the prison roof" | PBS "On the night of June 11, 1962"; BOP "gained access to the roof through an air vent" |
| 8 | Then they climbed down and pushed off into the dark bay. | [SOURCE] | "shimmied down the bakery smoke stack … launched their raft" | BOP "climbed down a drainpipe"; PBS "set out in a raft" |
| 9 | At sunrise, the guards found out. | [SOURCE] | "On June 12, 1962, the routine early morning bed check turned out to be anything but." | PBS "At sunrise the next morning, it became clear that the rock had been broken." |
| 10 | The three men were never seen again. | [SOURCE] | "no credible evidence emerged to suggest the men were still alive" | BOP and PBS "never seen again" |
| 11 | Nobody knows if they made it. | [SOURCE] | "What happened next remains a mystery." | BOP "officially listed as missing and presumed drowned"; PBS "one of America's most enduring mysteries" |
| 12 | Somewhere, three fake heads are still asleep. | [OWN] | no fact; loops to line 1 | |

- **[OWN] lines:** two (4 and 12). Neither carries a fact.
- **Line 8:** FBI "smoke stack", PBS "stovepipe", BOP "drainpipe". The voice says only "climbed down", and the picture shows a plain pipe.
- **Line 10:** the FBI's own words are "no credible evidence … still alive". With BOP and PBS saying "never seen again", the line holds.
- **The outcome is unknown (your point 4):**
  - No shot shows them dead, drowned, ashore or alive. The raft leaves into the dark, and the last we see of them is far out on the water.
  - The paddle in shot 18 is a fact. FBI: "some paddle-like pieces of wood … were found in the water". It floats alone, with no wreck and no body.

**Picture details with their source:**

| Detail | Shot | Source |
|---|---|---|
| A painted cardboard grille over the hole | 5 | PBS "false grills"; FBI "hid the holes with whatever they could—a suitcase, a piece of cardboard" |
| A sharpened spoon | 6 | PBS |
| A homemade drill | 7 | FBI; BOP |
| The utility corridor behind the cells | 8 | FBI |
| A workshop on top of the cell block | 9-10 | FBI |
| A musical instrument converted into a pump for the raft | 10 | FBI only. The shot list draws a concertina. If one source is too thin for a picture detail, shot 10 becomes the seams pressed on a hot steam pipe (FBI "'vulcanized' by the hot steam pipes"), with the same hands. |
| The ventilator cover on the roof | 11 | FBI; BOP |
| Wooden paddles, held still | 14-15 | FBI |
| Blanket over rolled clothes, head on the pillow | 16 | FBI photo caption, "how the dummy heads were arranged" |

**Not shown:** the FBI says a guard pushed a head and it rolled to the floor. Your point 3 is that a dummy head never moves, so the guard pulls the blanket back instead, as in v2's approved change.

## Title

**Three Men Vanished From Alcatraz in 1962**: title.py 100, approved in v1. Jesper sets the final title. The description says the scenes are dramatised, never as a box in the picture.

## The cast (Emu toon, each their own look; the cap, monocle and moustache stay Sir Digsworth's)

- **Frank Morris:** dark hair combed back, lean, prison-blue shirt.
- **John Anglin:** fair hair, prison-blue shirt, rolled sleeves.
- **Clarence Anglin:** fair hair, stockier, prison-blue shirt, a knit cap (cells were cold; it tells the brothers apart).
- **The night guard:** grey uniform, peaked cap, a torch held at the chest.
- **The morning guard:** grey uniform, no cap, a moustache-less heavy face, grey hair (his own look, not the night guard).
- **The three dummy heads (your point 3):** objects, not figures. Painted skin, painted closed eyes, real-looking hair, no neck and no body. They never blink, move or change, and are drawn as props on the pillow, not with the rig.

## The sets (our own Blender plates, set.py with an ALCATRAZ flag; boxes and CC0 materials, as for Eiffel)

1. **Cell block B at night:** the gallery with a row of barred cells, each with a bed along the bars, a pillow, a blanket, a sink. Moonlight through high windows, the guard's light.
2. **A cell's back wall:** the vent grille near the floor (for the inserts).
3. **The utility corridor behind the cells:** pipes, conduits, dark, a low vent opening.
4. **The workshop on top of the cell block:** a high workbench (the Eiffel table layer), pipes, one bare bulb, raincoats.
5. **The cellhouse roof at night:** the ventilator cover, the moon, the island's lighthouse beam.
6. **A pipe close up** (the stack) for the hands insert.
7. **The northeast shore:** rocks, the water's edge, the raft.
8. **The bay at night, wide:** dark water, waves, far city lights, the lighthouse beam.
9. **The gallery at sunrise:** plate 1 in warm low light.
10. **The shore and bay at dawn:** for the search and the patrol boat.
11. **The guards' board:** a cork board on a wall for the posters.

**Sheet before the film:** the dummy head on its pillow (it must read as a fake head, not a sleeping man or a severed head, at phone size) and the raft with three seated men and still paddles. Plates 1, 5 and 8 go on it.

## The shot list (something every 1-2 s; rig fit per shot)

Precedent codes are the approved Emu films:
- E = Eiffel v7
- M = 1904 marathon v7
- H = Hannibal v5f
- NW = Night Witches v6b
- B = Blackbeard v13
- PW = Pig War v24b
- R = Roberts v11
- Rig steps: walk (step 1), run (step 2), sit in a vehicle (step 3, E s13)

Times are the approved line starts (`audio/alcatraz_audio.py`, STARTS). The film is 32.0 s.

| # | Time (s) | Line | What happens | Who acts | Rig fit (approved precedent) |
|---|---|---|---|---|---|
| 1 | 0.00-2.01 | 1 | **Frame 1:** night, the gallery. The guard stands at the bars of a cell, torch at his chest. Its beam lands on the pillow at 0.15 s (the hit). He leans in, eyes narrowing, then nods. The hook text "THE GUARD'S TORCH / HIT THE PILLOW" with the voice. | The guard: leans, narrows his eyes, nods. | Torch held at the chest: H s8, E s6. Lean: E s12. A beam as a lit cone: NW s10. Eyes narrow: H s8 (doubt). |
| 2 | 2.01-3.57 | 2 | Close on the pillow in the beam: the painted face, the hair, a thin seam at the jaw. The beam wobbles. At 3.1 the guard's shadow passes over it as he walks on. | Nobody with a face: the head is an object. The light and the shadow move. | Objects only, light moving: NW s10, B s6. |
| 3 | 3.57-4.70 | 3 | The gallery, side on: the guard walks past two more cells, his torch flicking into each. A dummy head lies on each pillow. He walks on. | The guard: walks, turns his head to each cell. | Walk: step 1, E s16 (the officer), M. Head turns: NW s4. |
| 4 | 4.70-5.99 | 3 | The island at night from the bay: the cellhouse on the rock, the lighthouse beam turning, black water. Slow push-in. | Nobody with a face. | Objects only: R c13, B s6. The beam: NW s10. |
| 5 | 5.99-7.20 | 4 | **Earlier:** insert, hands only. A hand presses a painted cardboard grille into the hole in the wall as the torchlight slides along the wall toward it. | Hands only (no face). | Hands from the frame's edge: H s19. Hands-only insert: M s12, E s2. |
| 6 | 7.20-8.50 | 4 | Morris in his cell, back flat to the wall by the sink. The beam passes over the bed beside him, never over his face. His eyes follow it, wide. When it has gone he lets out a sigh. | Morris: eyes follow, wide, then a sigh. | A big face reacting: B s17. Eyes following: NW s4. Sigh with head tilt: E s12. |
| 7 | 8.50-10.00 | 5 | Insert, hands only: a hand holds a sharpened spoon, clearly in the grip, and scrapes round the grille's edge. Concrete dust falls. | Hands only. | A tool held in one hand on a surface: E s2 (the pen), M s12. |
| 8 | 10.00-11.00 | 5 | Insert, hands only: two hands hold a small homemade drill (a motor with a bit). The bit turns, and small holes appear round the grille one by one, each after the bit touches. | Hands only. | Held in both hands at an insert: M s21b. Cause before effect: E s1 (SOLD after the hit). |
| 9 | 11.00-12.06 | 5 | The utility corridor, pipes and dark: the loosened panel tips outward from the wall, and John's head and shoulders come through the hole. He looks left, then right, and grins. | John: looks both ways, grins. | A figure over an edge, legs hidden: NW s1, H s4. Head turns: NW s4. |
| 10 | 12.06-13.40 | 6 | The workshop on top of the cell block, one bulb: Morris and Clarence at a high workbench. Morris pushes a folded raincoat across. Clarence snaps it open in both hands at his chest. | Morris: pushes, then watches. Clarence: snaps the coat open, grins. | Pushing across a high table: E s11, E s12. A sheet snapped open at the chest: E s3. |
| 11 | 13.40-15.13 | 6 | Clarence pumps a concertina at his chest, hands apart and together. A hose runs from it to the raft on the bench. The raft swells in three steps, each after a pump. Morris watches the raft rise and nods. | Clarence: pumps, puffs his cheeks. Morris: nods. | Hands apart at the chest: E s14 (the tear). The hose is always visible from pump to raft (the Ghost Army s18 lesson). Cause before effect: E s1. |
| 12 | 15.13-16.60 | 7 | The roof at night under the moon: the ventilator cover lifts, pushed up by hands from below. Morris's head and shoulders rise through the opening, and he looks round. | Morris: rises, looks round. | Hands from the edge: H s19. A figure behind a fixed edge, moving: E s13 (the car sliding with its driver), NW s1. |
| 13 | 16.60-18.13 | 7 | The roof, wide: the three walk in a line. The lighthouse beam sweeps toward them; they stop, it passes, and they walk on. | All three: walk, stop, look up at the beam, walk on. | Walk with stop and start: step 1 (gang-v2-stopp-start). Head turns: NW s4. The beam: NW s10. |
| 14 | 18.13-19.50 | 8 | Insert, hands only: hands grip a pipe and slide down it out of the bottom of the frame, then a second pair follows. | Hands only. | Hands from the frame's edge: H s19, moving along a fixed thing: E s11. |
| 15 | 19.50-20.76 | 8 | The northeast shore: John and Clarence sit in the raft, paddles held upright and still at their chests. Morris, in the water to his waist, pushes the raft's end with both hands at waist height. The raft slides off the rocks. | Morris: pushes. John and Clarence: hold the paddles, look out to sea. | Sitting behind a rim: step 3, NW s1, NW s11. Legs hidden by an edge: H s4. Pushing at waist height: E s12. A vehicle sliding: NW s11. Paddles held still at the chest: H s8 (held at the chest), not moved. |
| 16 | 20.76-22.65 | 8 | The bay at night, wide from behind and above: the small raft with three seated silhouettes, paddles upright and still, rides the waves toward far city lights. The lighthouse beam sweeps over the water and passes behind them. They fade into the dark. | No readable faces (too far: your point 1). | Far figures: NW s10 (the plane in the beams). Waves and drift: B (sea), PW (water). |
| 17 | 22.65-24.00 | 9 | Sunrise in the gallery: the morning guard at the bars reaches through a gap at waist height and pulls the blanket back. Under it is a roll of clothes, and the head on the pillow does not move. | The morning guard: reaches, pulls. | Reach at waist height: E s12. Holding a corner: E s14. |
| 18 | 24.00-25.00 | 9 | Close: the morning guard's face: eyes wide, mouth open, a jerk back. A red alarm light flashes behind him. | The morning guard: shock, recoil. | Shock: B s17, E s16. |
| 19 | 25.00-25.90 | 10 | Dawn on the shore: two guards run along the rocks, torches at their chests. The camera moves with them. | Both guards: run, look out over the water. | Run: step 2, M (tracking, one plate per frame). |
| 20 | 25.90-27.21 | 10 | The bay in the morning: a patrol boat slides across, with its wake. In the foreground, one wooden paddle bobs alone on the water. | Nobody with a face (the boat is far). | A vehicle sliding: NW s11, PW (the steamer). Objects only: B s6. |
| 21 | 27.21-28.30 | 11 | Insert, hands only: a hand pins the third wanted poster on a board beside the other two. Each has a drawn face and squiggles. A draught lifts one corner. | Hands only. The poster faces are drawings. | Hands from the frame's edge: H s19. Set down one-handed: NW s20. |
| 22 | 28.30-29.22 | 11 | The morning guard in front of the board: he looks from the posters to the window and the bay, brows down. His hands stay at his belt. | The morning guard: looks, doubts. | Doubt: H s8. Head turns: NW s4. |
| 23 | 29.22-31.40 | 12 | Night again, the gallery: the camera tracks slowly past the three cells. On each pillow lies a dummy head, still. | Nobody with a face (the heads are objects). | A camera track: M. Objects only. |
| 24 | 31.40-32.00 | 12 | The loop: the guard's torch beam sweeps in onto the pillow of the first cell. The last frame is the one before frame 1, with no sound, so the loop meets it. | The night guard's arm and torch enter. | As shot 1. |

**Life per shot (your point 5):**
- Every shot has a moving cause: a person, a hand, a beam or a vehicle. None stands longer than 2.2 s.
- Every person with a face acts in every shot they are in.
- Shots with no person (2, 4, 16, 20, 23) carry moving light, waves or a vehicle, and none is longer than 2.2 s.

## Points I will check in the build

- **Frame 1 and seconds 2-10:**
  - the voice and the beam's hit in frame 1;
  - the hook text at most six words, 1.5 s per line;
  - a new action every 1-2 s;
  - the loop from shot 24 into frame 1.
- **Props in and out once:**
  - the torch (1, 3, 24);
  - the dummy heads (1-3, 17, 23-24);
  - the fake grille (5);
  - the spoon (7);
  - the drill (8);
  - the panel (9);
  - the raincoat (10);
  - the concertina and hose (11);
  - the raft (11, 15-16);
  - the paddles (15-16, the lone one in 20);
  - the blanket (17);
  - the posters (21-22).
- **Hand and mouth:** nothing held at a mouth. The torch and paddles are held at the chest, at least 1.0 head radius from the mouth every frame, their ends logged (endsLogger).
- **Depth:** the guard's arm passes between bars, never with a bar drawn over it in front. The hatch edge is drawn over Morris's body, under his hands. The raft's rim is drawn over the sitters' legs.
- **Sound:**
  - the torch click (frame 1);
  - the spoon's scrape;
  - the drill's whine;
  - the concertina's wheeze;
  - the hatch;
  - waves, wind;
  - the alarm (two clean tones, as the flat film);
  - the patrol boat's engine.

  No footsteps, no scuffs and no creaks: the guards' walking and running are silent.
- **Checks on the film:**
  - the arm table;
  - bendside;
  - boxes;
  - stillness;
  - hand to mouth with held ends;
  - per-shot sweeps at phone size;
  - two fresh whole-film sweeps.
- **Splices:** joined with their video streams only.

## Risks
- **The dummy head:** it must read as fake and as an object (painted, a seam, no neck) without looking like a severed head. It goes on the sheet first.
- **The concertina pump (shot 11):** hands apart and together is the tear's motion repeated. The elbows must not flip. If it fails the arm table, shot 11 becomes the seams pressed on the steam pipe.
- **The guard's reach through the bars (shot 17):** the bed's pillow end must be within his reach (about 0.35 m past the bars).
- **Rising through the hatch (shot 12):** new as an upward slide. The edge must cut him cleanly, with his hands on the rim.
- **The schedule:** eleven plates is more than Eiffel's. Plates 1 and 9, and 8 and 10, are the same scenes in other light. The film STOPP is set for 3 Dec at 16:00.
