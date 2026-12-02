# 1904 Olympic Marathon: The First Finisher Came by Car: shot-list STOPP in the Emu look

- **The order:** the reviewer, 2 Dec.
- **The script:** approved, `claude/emu-short-cloud`, `granskning/manus-batch-1/manus-v4.md`, section 6, with line 12 (the dogs) cut.
- **The voices:** George narrates, Daniel is the driver and Will the boy spectator. The film runs about 45 s.

Nothing is built, rendered or recorded.

## The voice text (manus-v4 section 6; one change, the numbers rule)

| # | Voice | Line | Mark | Chars |
|---|---|---|---|---|
| 1 | G | The first finisher came by car. | hook [SOURCE] | 31 |
| 2 | G | The nineteen-oh-four Olympic marathon. | [SOURCE] **numbers rule:** "1904" written as words (DAILY-RULES 0302b99) | 38 |
| 3 | G | After nine miles, Fred Lorz got a lift in a car. | [SOURCE] | 48 |
| 4 | D | Going my way? | [OWN] | 13 |
| 5 | G | Ten miles later, the car broke down. He ran the rest, and crossed the line first. | [SOURCE] | 81 |
| 6 | G | Then the truth came out. Disqualified. | [SOURCE] | 38 |
| 7 | G | Thomas Hicks was fading. His trainers gave him strychnine, a poison, in egg whites. | [SOURCE] | 83 |
| 8 | G | Back then, it was used as a medicine. | [SOURCE] | 37 |
| 9 | G | Then another dose, with brandy. | [SOURCE] | 31 |
| 10 | G | Cuba's Felix Carvajal stopped to eat apples. Stomach cramps. | [SOURCE] | 60 |
| 11 | W | Mister, you're in a race! | [OWN] | 25 |
| 13 | G | Hicks crossed the line barely able to stand. He won. | [SOURCE] | 52 |
| 14 | G | Lorz? Banned for life. Briefly. Next year, he won the Boston Marathon. | [SOURCE] | 70 |
| 15 | G | Hopefully on foot. | [OWN] | 18 |

- **Sources:** each [SOURCE] line has the two to three read sources of manus-v4's verification table (OLY, OLYL, PS, HCM, HC8). The quotes are there.
- **[OWN] lines:** three (4, 11, 15). None carries a fact.
- **Pre-count** (each line's characters × 3; no call before this shot list is approved):

  | Voice | Characters | × 3 |
  |---|---|---|
  | George | 587 | 1,761 |
  | Daniel | 13 | 39 |
  | Will | 25 | 75 |
  | **Sum** | **625** | **1,875** |

  It is 36 characters over manus-v4's 1,839, because "1904" is now written as words.
  - The balance is 27,906 left after Hannibal, read with `balance.py` before the call.
- **Risk words to listen for** (medium.en, word by word):
  - "strychnine";
  - "Carvajal";
  - "Lorz";
  - "nineteen-oh-four";
  - "won" (lines 13 and 14), which might be heard as "one".

## What the rig has, and what it lacks (I asked before planning around it)

**Has:**
- **Running** (rig step 2, sheet 41608d7, approved 30 Nov; `bodySide` mode `run`):
  - side view across the picture, 3.5 m/s;
  - two flight phases a cycle;
  - the arms pumping bent against the legs.
- **The walk with its stop and start** (step 1 and the step 2 change): opening and closing half-steps, standing with the feet together.
- **Sitting in a vehicle** (rig step 3, 79782f8 / 6be0424, approved 30 Nov; `bodySide` mode `sit`):
  - side view, upright on a seat, with the car's side covering the hips and legs;
  - both hands on the wheel, which turns, and the body going with the car over a bump;
  - one hand waving at head height in front of the face, never above the head;
  - a hand resting on the knee.
- **Standing front-on** with the approved Emu actions: the films below.

**Lacks:**
- walk-to-run and run-to-stop;
- running toward or away from the camera;
- getting into or out of a car;
- crouching or sitting on the heels;
- a hand on the body while running.

The script's old shot list asked for four of these. They are planned round with cuts and front-on stands, as below. **No new rig work is needed.**

**Your conditions:**
- **No hand within 3.7 radii of a mouth:**
  - the apple and the egg white are never at a mouth;
  - the bitten apple is shown in his hand below the chin;
  - the cup stays at chest height and is empty after a cut;
  - no wreath is put on or taken off a head by a hand.
- **Hicks staggers on his own and is never carried.**

## The cast (Emu toon, each their own look; the cap, the monocle and the moustache stay Sir Digsworth's)

- **Fred Lorz:** tall and thin, curly dark hair, a white vest with a plain cloth number patch (squiggles, no figure).
- **The driver (Daniel):** stocky, full brown beard, leather driving helmet, goggles, tan duster.
- **Thomas Hicks:** short and wiry, receding hair, pale, grey vest.
- **The trainer:** no line; big, bald, bow tie, waistcoat.
- **Félix Carvajal:** short and slim, black hair, a beret, long-sleeved shirt, cut-off trousers, street shoes. The costume is from OLY.
- **The boy spectator (Will):** straw boater, braces, freckles.
- **Officials and spectators:** standing crowds in 1904 dress.

## New things, each on a phone-size sheet before the film (as the elephant was)

- **The 1904 car:** our own open tourer, side view, drawn in code like the elephant:
  - wooden-spoked wheels that turn as it moves;
  - a brass radiator, a front seat for the driver and a back seat for Lorz;
  - mudguards, a horn;
  - the side panel high enough to cover the hips of the figures seated in it, as in the rig step 3 test car.

  The sheet shows it driving, bumping, coughing smoke and stopping, with the driver at the wheel and Lorz waving in the back.
- **The sets** (our own Blender plates, an M1904 flag in set.py, as for Hannibal):
  - **The dusty country road:**
    - a long straight road with dust, dry fields and fences, a low hill;
    - wooden mile posts as film-drawn props;
    - an orchard of apple trees by the road;
  - **The stadium finish:** a wooden grandstand, the tape on two posts, the gate;
  - **Boston 1905:** the finish redressed with a different banner and trees, in spring light.

## The shot list (something every 1-2 s; the times follow the script and are fitted to the recorded voice)

Precedent codes:
- **RS2** = rig step 2, running.
- **RS1** = the walk with its stop and start.
- **RS3** = rig step 3, sitting in a vehicle.
- **The approved films:**
  - R = Roberts v11
  - B = Blackbeard v13
  - I = Castle Itter v8c
  - GA = Ghost Army v12b
  - MJ = Mad Jack v9b
  - NW = Night Witches v6b
  - H = Hannibal v5f

| # | Time (s) | Line | What happens | Rig fit (approved precedent) |
|---|---|---|---|---|
| 1 | 0.0-2.3 | 1 | **Frame 1:** the car overtakes two sweating runners in the dust. Lorz in the back seat waves at them, his hand in front of his face. The driver holds the wheel. Hook text. | Seated and waving: RS3. Running: RS2. A vehicle sliding in a still frame: NW s11. |
| 2 | 2.3-3.9 | 2 | Wide: under the ST. LOUIS 1904 MARATHON banner, the starter holds the pistol up at shoulder height and it puffs smoke. A field of small runners sets off across the picture. A blazing sun. | A held thing at the chest: H s8. Smoke: B s19. Many small runners: RS2. |
| 3 | 3.9-6.0 | 3 | Lorz runs across the picture. **Cut:** he stands front-on at the roadside, his hand pressed to his side, panting with his head down. | Running: RS2. Standing, a hand at the waist: H s18 (the low hand). |
| 4 | 6.0-8.0 | 3 | The car pulls up beside him and stops. The driver turns his head to Lorz. Lorz looks at the car, then down the road. | Seated: RS3. A vehicle stopping: NW s11 (the slide). Head turns: NW s4. |
| 5 | 8.0-9.5 | 4 | Close: the driver grins: "Going my way?" He takes one hand off the wheel and waves Lorz in, in front of his own face. | RS3 (the wave). A big face: B s17. |
| 6 | 9.5-11.5 | 5 | Lorz in the back seat, waving at the mile posts as they whip past the car (signs with squiggles, no figures). The car bumps on the road. | RS3 (the bump, the wave). |
| 7 | 11.5-13.2 | 5 | The car coughs black smoke and stops. The driver and Lorz look at each other. **Cut:** Lorz already running away from it (no climbing out). | RS3, RS2. Smoke: B s19. |
| 8 | 13.2-15.6 | 5 | The stadium finish: Lorz runs through the tape, and it parts. Cut to him front-on, both fists up at chest height, grinning. Small spectators cheer, hats held at chest. | RS2. Fists at the chest: H s8 (hands at chest height). Standing crowd: B s5. |
| 9 | 15.6-17.0 | 6 | The boy at the gate jabs his boater toward the dusty car being towed past by a horse (side view). Lorz's grin freezes. | A held thing pointed: H s14 / H s17. A thing sliding in a still frame: NW s11. |
| 10 | 17.0-18.2 | 6 | An official holds up a big DISQUALIFIED card at chest height. Lorz hangs his head; his laurel wreath slips off it onto the ground. No hand touches it. | Held up at the chest: B s3, H s8. A thing falling: B s21. |
| 11 | 18.2-20.2 | 7 | The road: Hicks walks heavily, swaying side to side. The trainer jogs beside him with a sponge in his hand. | Walk: RS1. The sway: H s4 (the bodies bob and sway). Running: RS2. |
| 12 | 20.2-22.0 | 7 | Hands only: the trainer cracks an egg into a cup, and tips a pinch into it from a small brown bottle labelled STRYCHNINE. | Hands from the frame's edges: H s19. Pouring: R b3, H s18. |
| 13 | 22.0-23.6 | 7 | The trainer holds the cup at Hicks' chest. **Cut:** the cup empty at chest height. Hicks' eyes go wide, he swallows (a gulp line on his throat), and he sets off at a run. | Held at the chest: H s8. Running: RS2. |
| 14 | 23.6-26.7 | 8 | The trainer holds the bottle up at chest height like a doctor and measures one drop onto a spoon at chest height. He nods gravely. | Held at the chest: H s8. Pouring a drop: R b3. |
| 15 | 26.7-28.8 | 9 | Close on hands at chest height: brandy splashes into the cup. **Cut:** Hicks, the empty cup in his hand below his chin, wobbles where he stands. | Hands: H s19. Pouring: R b3. The wobble: H s12 (sway). |
| 16 | 28.8-30.5 | 10 | The orchard: Carvajal stands under a low branch and picks an apple from it at his shoulder, his far hand reaching across his body. | A hand across the body at the chest: B s1, H s3 (the near side). |
| 17 | 30.5-32.3 | 10 | **Cut:** the bitten apple in his hand below his chin, his cheeks puffed. Then his face turns green, the apple drops, and he clutches his stomach with both hands. | A thing falling: B s21. Hands to his own body at the waist: H s12 (the cloak drawn tight). |
| 18 | 32.3-34.4 | 11 | Two-shot: the boy in the straw boater shouts "Mister, you're in a race!" Carvajal looks up, miserable. **Cut:** he runs on across the picture. | Two-shot standing: H s8. Running: RS2. |
| 19 | 34.4-36.5 | 13 | The finish: Hicks walks over the line slowly, swaying, on his own. Two trainers walk beside him with their hands held out at waist height, ready to catch, never touching. | Walk with sway: RS1, H s4. Hands out at the waist: H s18. |
| 20 | 36.5-38.2 | 13 | Hicks stands front-on with the laurel wreath already on his head (a cut, no hand), and a dazed half-smile. He holds the trophy cup at his chest. | Held at the chest: H s8. |
| 21 | 38.2-40.8 | 14 | Lorz, standing, reads a newspaper held in both hands at chest height: LORZ BANNED FOR LIFE. He turns it over to a later paper: LORZ WINS BOSTON MARATHON 1905. He pumps a fist at chest height. | A sheet held in both hands: NW s3. Fist at the chest: H s8. |
| 22 | 40.8-43.5 | 14 | The Boston finish in spring: Lorz runs through the tape under a BOSTON 1905 banner. | RS2. |
| 23 | 43.5-44.8 | 15 | A car horn. Lorz, standing front-on at the roadside, glances at a passing car and raises an eyebrow. It leads into frame 1: the same car with him in the back. | Head turn: NW s4. A vehicle sliding: NW s11. |

## Points I will check in the build
- **Running:**
  - side-on only, through the rig step 2 code unchanged;
  - the stance foot planted;
  - two flight phases;
  - run and walk measured with the step 1-3 measurers, read from the drawn output.
- **Seated:**
  - the thighs on the car's seat;
  - the car's side covering the hips;
  - hands on the wheel or waving in front of the face, never above the head (rig step 3).
- **Hands near the mouth:** no hand within 3.7 radii of a mouth in any frame, measured on the log. The same goes for a cup, an apple or a spoon held near a mouth.
- **Carrying:** no hand on Hicks in shot 19; the trainers keep their distance.
- **Props in and out once:**
  - the car (1, 4-7, 9, 23);
  - the pistol (2);
  - the mile posts (6);
  - the tape (8, 19, 22);
  - the card (10);
  - the wreath (10, 20);
  - the egg, cup, bottle and spoon (12-15);
  - the apple (16-17);
  - the newspapers (21).
- **The rig checks:**
  - the arm and step table;
  - bendside from the engine's own log;
  - boxes and stillness;
  - per-shot sweeps at phone size and two fresh whole-film sweeps.
- **Splices:** joined with their video streams only.
- **Sound:**
  - the car's engine, cough and horn;
  - the starter's pistol;
  - the tape snapping;
  - the crowd;
  - the egg's crack;
  - the pouring;
  - a bite.

  No footsteps and no creaks, even under the running.
- **Text in picture:** ST. LOUIS 1904 MARATHON, DISQUALIFIED, STRYCHNINE, LORZ BANNED FOR LIFE, LORZ WINS BOSTON MARATHON 1905, BOSTON 1905. Numerals are allowed in picture; the voice speaks numbers as words.

## Risks
- **Mixing views:** the runners and the seated figures are side views (`bodySide`), and the standers are front-on (`bodyFront`). I keep the two in the same look and light, and never cut from one view to the other of the same figure without a change of angle.
- **The car:** it is a new prop and must read as 1904 at phone size. The sheet comes first.
- **Lip-sync:** only "Going my way?" and "Mister, you're in a race!", both close-ups.
