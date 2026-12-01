# The Ghost Army: shot list v1

**Sources for this list:**
- the approved script (e83b56e);
- the decision `granskning/manus-batch-2/02-ghost-army-beslut.md`, both narration changes and all seven shot changes;
- the voice timeline `engine/voice/ghost-army/timeline.json`.

**The recording:**
- 14 lines; the pre-count was 2,232 credits.
- Line 2's pick, take 1, says "1,100": `medium.en` hears 1,100 there, and "100" in takes 0 and 2. The captions join the recogniser's split tokens into "1,100".
- The film ends at 51.9 s.

**Precedents.** Every action names a film and shot:
- R = Roberts v11 (approved by Jesper);
- B = Blackbeard v13 (approved by Jesper);
- P = the Pig War v24b (approved by the reviewer, not yet by Jesper).

**The bar:** no gap of more than 2.0 s without an event.

**The elbow rule (from the Pig War):**
- Every arm path is planned so it never crosses the toon's turning lines while bent. Arms point across the body, hold things on their own side, or start in place.
- `granskning/pig-war/verktyg/bendside.py` runs on every render.

| # | Time | Words | What happens (event times, film seconds) | Precedent |
|---|---|---|---|---|
| 1 | 0.00-2.07 | n1 "This army's tanks were balloons." | **Frame 1.** A field at dawn, low and close. A rubber Sherman fills two thirds of the width, and the artist GI stands beside it. His finger is on its side from frame 1: the poke is at 0.05. The tank wobbles and bounces (0.1-1.3), and the GI grins (0.9). The hook text THIS ARMY'S TANKS WERE BALLOONS stays with the voice. | a hand on a thing B s20; a rigid thing moving R c7; the wobble is **new** (on the effects sheet) |
| 2 | 2.07-3.77 | "In 1944, America formed" | A board by a tent: TOP SECRET and a calendar page reading 1944. A hand stamps a folder (2.3) and lifts the stamp (2.8); the ink shows after the lift. | sign B s7; stamp B s14 / P s24 |
| 3 | 3.77-5.97 | "a secret unit of 1,100 men." | The camp, wide: rows of GIs standing in front of the tents; a sign reads 1,100 MEN. They snap to attention (4.2), and two at the front turn their heads to each other (5.2). | standing crowd B s5; head turn B s25 |
| 4 | 5.97-8.21 | "Many were artists." | Close: the artist GI (round glasses, paint on his sleeves) paints a white star on a flat rubber heap. Brush strokes at 6.1, 6.6 and 7.1; the star is drawn only where the brush has been. He leans back (7.7). | marks on a surface B s7 / P s13; lean P s18 |
| 5 | 8.21-10.95 | n3 "They inflated rubber tanks, trucks and planes." | Wide: a compressor shakes and puffs smoke (8.25). The heap, joined to it by a hose, swells into a tank (8.6-9.6). A second hose fills a truck on "trucks" (9.85-10.4), and a third a plane on "planes" (10.3-10.9). | smoke B s19; a rigid thing changing R c7; inflating is **new** (sheet) |
| 6 | 10.95-13.11 | n4 "From a distance, they looked real." | Very wide: a row of rubber tanks under nets reads as real. A plane with no markings passes over (11.2-12.8), and its shadow slides across the row (11.6-12.6). | rigid plane R c7 |
| 7 | 13.11-15.95 | n5 (first half) | The farm lane, wide. **Change 1:** the tank is already at waist height when the shot opens. Two GIs hold it, one at each end, each with one hand under the edge, the arm hanging down and out at 0.85-0.95 L. The tank bobs gently (period 0.8 s). The two French farmers stand at the fence in the same shot; one nudges the other (14.6). | holding at waist B s24 / P s9 (cuffs); standing B s5 |
| 8 | 15.95-18.07 | "once saw GIs lift a tank." | Close two-shot: the farmers' jaws drop (16.1), their brows go up (16.6), and the old one's beard twitches (17.4). | brows B s17 |
| 9 | 18.07-20.20 | w6 "The Americans are very strong." | **Change 2:** the GI (Will), close. He grins (18.2) and shrugs one shoulder (19.2). | B s17; shrug = tilt P s18 |
| 10 | 20.20-22.54 | n7 "Loudspeakers blasted tank noises," | A half-track with a huge loudspeaker rolls in and stops (20.2-21.0). Its cone shakes (21.3), and sound rings spread from it (21.35 on, a ring every 0.3 s). | rigid vehicle R c7; sound rings are **new** (sheet) |
| 11 | 22.54-24.64 | "you could hear them 15 miles away." | Very wide across the valley. A road sign in the foreground reads 15 MILES. Faint rings arrive (22.7), a far farmhouse shutter rattles (23.0), and birds burst from the lone tree (23.4). | sign B s7; animals R c6 |
| 12 | 24.64-26.68 | "Radio men faked messages," | **Change 3:** close on a radio set. The microphone stands on the set, and the artist GI talks into it with no hand at his face. One hand turns a dial (24.8, 25.7), and the set's needles flicker. | a hand on a thing B s14 |
| 13 | 26.68-29.88 | "others told fake stories in cafes for German spies." | **Change 4:** a café counter. A GI talks loudly and flings his arm across his body (27.0, 28.4). Behind him a man in a plain coat holds up a newspaper with two eyeholes, and his eyes dart (27.7, 28.9). | fling P s4; paper held up B s16 / P s20 |
| 14 | 29.88-32.14 | n9 "In September 1944, they held a gap" | The map table, SEPT 1944 in a corner: a gap in a line of unit tokens. A hand slides three balloon-tank tokens into the gap one at a time (30.3, 30.9, 31.5). | tokens B s4 / P s2 |
| 15 | 32.14-34.41 | "in the front line with balloons and noise." | Night, wide: rubber tanks fill the gap. The loudspeaker truck booms (32.3) and rings spread; flashes light the far hills (32.8, 33.6). | flashes R c12 |
| 16 | 34.41-36.07 | w10 "Act natural!" | Close: the young GI by a rubber tank, lit by a distant flash (34.5). He pats the tank (34.8), and it dents and squeaks (34.85). | a hand on a thing B s20 |
| 17 | 36.07-37.87 | "In March 1945," | Night by the river: rows of rubber tanks. A GI stencils a unit badge on a truck door (36.2-37.4); the paint shows under the stencil when he lifts it (37.5). | marks B s7 |
| 18 | 37.87-39.65 | "they faked two whole divisions." | Very wide, night: rows and rows of rubber tanks and trucks along the bank (counted as two blocks). A compressor puffs (38.1) and one more tank swells (38.3-39.0); the loudspeaker rings (38.9). | crowd of things R c7; inflating (sheet) |
| 19 | 39.65-41.61 | "The Germans looked the wrong way." | Among the rubber tanks: a shell bursts (39.9), smoke rises, and one tank sags with a hiss (40.2-41.0). No figure is in the shot. | explosion R c12; deflating is **new** (sheet) |
| 20 | 41.61-43.59 | "The real army crossed the Rhine." | Far up the river in the dark: boats cross the quiet water (41.7-43.5), with soldiers standing in them as small figures. No fire. | rigid boats P s26 / B s15 |
| 21 | 43.59-45.07 | "It met little resistance." | The map table, MARCH 1945: an arrow is drawn across the river at the real spot (43.7-44.6). The enemy tokens all face the fake spot. | B s4 / P s25 (the quill line) |
| 22 | 45.07-47.03 | "They saved thousands of lives." | Dawn on the far bank: a long column of trucks rolls over a pontoon bridge (45.1-47.0), with GIs standing in the backs. One waves (46.2), at shoulder height and from the first frame. | rigid vehicles R c7; wave P s26 |
| 23 | 47.03-49.66 | n13 (second sentence) "Their files stayed classified until 1996." | **Change 5**, in an office. A hand stamps CLASSIFIED on the folder (47.2) and lays it in an open drawer (47.6). The hand pushes the drawer shut (48.0). The label's date flips from 1945 to 1996 on "1996" (48.7). The hand pulls the drawer open (49.1), and light spills out (49.2). | stamp B s14; a hand on a thing B s24; time passing B s6 |
| 24 | 49.66-51.90 | n14 "Not bad, for balloons." | Frame 1's framing: the artist GI's finger on the tank, the poke (50.2), the wobble (50.25-51.4). The last frame matches frame 1 for the loop. | = shot 1 |

## Checks before building

**Gaps.**
- No gap between events is longer than 2.0 s. The longest are about 1.6 s, in shots 7 and 20, and each has its own continuous motion (the bob, the crossing boats).

**Rig fit.**
- Nobody walks, runs, sits, bends or lifts.
- No hand goes above a head.
- The tank in shot 7 is held at waist height from the first frame.
- Crowds are standing figures in wide shots (3, 18, 22).

**Props held, each in and out once, from real hands:**
- the stamp (2 and 23);
- the brush (4);
- the hose nozzle (5, held on the compressor's side);
- the tokens (14);
- the stencil (17);
- the newspaper (13);
- the folder (23).

**Cause before effect:**
- the poke comes before the wobble (1 and 24);
- the compressor runs before each thing swells (5 and 18);
- the burst comes before the sag (19);
- the cone shakes before the rings (10 and 15);
- the stamp lifts before the ink shows (2 and 23);
- the brush comes before the paint, and the stencil before the badge (4 and 17);
- a hand opens and closes the drawer (23).

**Cast.** Each is a new look on the same skeleton. The cap, monocle and moustache stay Sir Digsworth's, and Sir does not appear.

| Character | Look |
|---|---|
| The artist GI | tall and thin, round glasses (`setGlasses`), paint on his sleeves, his helmet worn back |
| The young GI (Will) | kid build, freckles, his helmet too big for him |
| The French farmer | stocky, grey stubble, a straw hat, a blue smock |
| The old farmer | thin, a long white beard, a knitted scarf |
| The spy | a plain grey coat, slicked hair, no insignia of any kind |
| Other GIs | olive jackets and M1 helmets (the Itter GI), in wide shots |

**Sets** (`blender/deck/ghostarmy_set.py`, world at x = 7000):
- the fields;
- the farm lane with its fence;
- the valley view;
- the camp;
- the riverbank and river (night);
- the café, the office and the map table.

The tanks, trucks, planes, half-track, radio, compressor and boats are drawn by the film in the flat style.

**The new effects** (the wobble, inflating, deflating and the sound rings): each is shown on a phone-size sheet before the first shot that uses it, with its cause in the picture (decision change 6).

**For the film STOPP:**
- the arm and step table;
- bendside.py;
- boxes;
- stillness;
- the cut sheet;
- each prop in and out once;
- cause before effect;
- per-shot sweeps at phone size;
- two fresh whole-film sweeps.

Then one fix round per shot. After that, only impossible things, limb faults and phone-unreadable shots block.
