# Who Sold the Eiffel Tower in 1925 (Victor Lustig): script STOPP in the Emu look

- **The order:** the reviewer, 2 Dec, after Hannibal v5f.
- **The base:** the approved script v4c (`granskning/eiffel/stopp-manus-kallor-bildlista-v4c.md`), its sources (`engine/FACTS-lustig-eiffel-23nov.md`) and the opening (c) the first Eiffel film was built with (`engine/src/craft/eiffel/timeline.ts`).
- **Why it fell before:** the flat 2D build failed, not the topic or the script.

Nothing is built, rendered or recorded.

## What changes from v4c

- **The voice text:** nothing. The rig and the Emu action rule need no new or changed line. The film's new actions (the newspaper, the dealers, Poisson's doubt, the envelope across the table, the escape by car) are carried by the picture under the same words.
- **The shot list:** new, in the Emu look (toon figures over Blender plates).
  - Something happens every 1-2 s.
  - Every action cites an approved Emu film.
  - **No sitting and no reach while seated:**
    - The dealers who sat on a bench in v4 now stand.
    - The cheque and the envelope are pushed across a high standing table, or shown as hands from the frame's edge (Hannibal s19).
- **The look:** the flat 2D figures, the shot-type kit and the stamp close-up with a forearm out of the frame are gone. Emu toon figures over our own Blender plates take their place.

## The voice: the recorded takes are reused (0 new characters)

- **The recordings:** `engine/voice/eiffel/` holds every line of v4c, recorded 23 Nov with the voices we use now, three takes each, with a picked take and its word times (`pick.json`).
  - George (JBFqnCBsd6RMkjVDRZzb, `narrator.json`), lines g01-g19 and g15b.
  - Daniel (onwK4e9ZLuTAKqWW03F9, `partner.json`), d01.
  - The first film's timeline already uses them: opening (c) and g15b, "Or so, the story goes." with a breath.
- **The check before any picture:** faster-whisper medium.en on every picked take, decoded to an array with ffmpeg. Each must be heard as written, as for Hannibal.
  - The risk words from v4 are listened to: "Eiffel" ×2, "won" in "One dealer won.".
  - If a take fails, only that line is recorded again, after its pre-count (its characters × 3).
- **Numbers:** none are spoken. The newspaper shows MAI 1925 as an object, and no sums are shown or said.
- **Pre-count now:** **0 characters.**
  - The balance is 27,906 left (after Hannibal, 2 Dec), and is read with `balance.py` before any call.
  - The worst case, if every take had to be recorded again, is 607 × 3 = 1,821 characters, as in v4c.

## The script (opening (c), as built in the first film; 33.2 s)

| # | Starts (s) | Voice | Line | Mark | EB | Popular source |
|---|---|---|---|---|---|---|
| 1 | 0.00 | George | This man sold the Eiffel Tower. | hook [SOURCE] | "deliver a certified check for the entire amount of the sale" | F "was in fact the winning bid" |
| 2 | 2.27 | George | It was never his. | [SOURCE] | "his discovery of the fraud" | MF "how easily he fell for the ruse" |
| 3 | 3.83 | George | A newspaper said the tower cost too much to fix. | [SOURCE] | "a small newspaper article discussing the maintenance expense on the Eiffel Tower" | MF "cheaper to tear down the Eiffel Tower than to fix it"; TIFO "high cost of maintenance and repairs" |
| 4 | 6.83 | George | He was a con man. | [SOURCE] | (the article on Lustig; "the fraud") | MF "Con Man 'Count' Victor Lustig" |
| 5 | 8.33 | George | He pretended to be a government official. | [SOURCE] | "disguised himself as a deputy director general of the Ministère des Postes et Télégraphes" | MF and F "Deputy Director General" |
| 6 | 10.38 | George | He told scrap dealers to bid for the tower's iron. | [SOURCE] | "seven thousand tons of iron would be sold to the highest bidder", "scrap-metal dealers to whom he had written" | MF "for sale to the highest bidder"; TIFO "winning the bid" |
| 7 | 13.38 | **Daniel** | Do you deliver? | [OWN] | no fact | |
| 8 | 14.83 | George | One dealer won. | [SOURCE] | (EB says nothing on the winner) | F "winning bid"; TIFO "winning the bid" |
| 9 | 16.33 | George | The dealer paid for the tower. | [SOURCE] | "deliver a certified check for the entire amount of the sale" | MF "with Poisson's money in hand" |
| 10 | 17.93 | George | The con man got a bribe too. | [SOURCE] | "he also extracted a bribe from the man" | MF "asked for a bribe to secure the deal, and he obliged" |
| 11 | 19.83 | George | Then he vanished with the money. | [SOURCE] | (EB says nothing) | MF "with Poisson's money in hand, fled"; TIFO "Within an hour of receiving the money, the Count left Paris." |
| 12 | 21.63 | George | The dealer was too embarrassed to tell the police. | [SOURCE] | "too humiliated to contact authorities" | F "Poisson was so embarrassed" |
| 13 | 24.23 | George | Later, the con man tried again. | [SOURCE] | "After one month, Lustig attempted to repeat the scheme" | MF "Six months later … pulled the exact same stunt" |
| 14 | 26.43 | George | This time, another dealer told the police. | [SOURCE] | "the second buyer proved less cooperative" (says nothing on the police) | MF "his mark went to the police"; F "The potential buyer went to the police" |
| 15 | 28.83 | George | The con man fled to America. | [SOURCE] | "forced to flee Europe for the United States" | MF "fled Europe for the United States" |
| 16 | 30.83 | George | Or so, the story goes. | the hedge | | |
| 17 | 32.48 | George | Any offers? | [OWN] | no fact | |

- **[OWN] lines:** two (7 and 17). Neither carries a fact.
- **Two sources per [SOURCE] line:**
  - EB with a popular source;
  - two popular sources where EB says nothing (lines 8, 11 and 14).
- **The description (as v4c):** the story largely rests on a single account, the EBSCO article's works cited include Johnson 1961, and the scenes are dramatised.
- **The title:** "Who Sold the Eiffel Tower in 1925", which title.py scores 100. Jesper sets the final title.

## The cast (Emu toon, each their own look; the cap, the monocle and the moustache stay Sir Digsworth's)

- **The con man** (no line): a tall black top hat, a dark frock coat, a red rosette pinned on in shot 5, clean-shaven.
- **The young dealer**, Daniel's "Do you deliver?":
  - a beret, a brown work jacket;
  - "doubt" in shot 12, a squeeze grimace in shot 14.
- **Two other dealers in shot 7:** a slouch hat, and a stout one in grey.
- **The second dealer** (from shot 15): grey suit, bowler-like fieldcap in green, grey whiskers (the Pig War's opt-in side-whiskers).
- **The police officer** (shot 16): a peaked cap, blue tunic.

## The sets (our own Blender plates, set.py with an EIFFEL flag; boxes and CC0 materials, as for Hannibal)

- **The hotel suite:**
  - **Fittings:** a tall window, cream panelled walls, a chandelier, a high standing table (1.05 m) with the deed, the stamp and a coffee cup.
  - **The view:** the tower in the window, as a plate of our own model.
  - **Shot 15:** the same suite with different colours.
- **A Paris street before the hotel:** facades, cobbles, a lamp post (shot 13).
- **The police desk:** a high counter (shot 16).
- **The steamer's rail at sea:** rail, deck and a funnel, with sea and sky as Roberts' deck plates (shot 17).
- **The tower outside at dusk** (shots 1, 8 and 18 through the window, and shot 18 whole):
  - Our own lattice tower is built in Blender from primitives: four tapered legs, the arches, three platforms, and a lattice from a wireframe modifier.
  - It is shown on a **phone-size sheet before any shot** (as the Po-2 and the elephant were). No outside model, so no licence row.
- **The car** (shot 13): our own 1920s open tourer, side view.
  - Drawn in code like the elephant: body, wheels, running board, folded hood. The wheels turn as it moves.
  - It goes on the same phone-size sheet before the film.

## The shot list (something every 1-2 s; rig fit per shot)

Precedent codes are the approved Emu films:
- R = Roberts v11
- B = Blackbeard v13
- I = Castle Itter v8c
- PW = Pig War v24b
- GA = Ghost Army v12b
- MJ = Mad Jack v9b
- NW = Night Witches v6b
- H = Hannibal v5f

| # | Time (s) | Line | What happens | Rig fit (approved precedent) |
|---|---|---|---|---|
| 1 | 0.00-2.17 | 1 | **Frame 1:** the suite, the con man behind the high table, the tower in the window behind him. His stamp is already coming down. It lands on the deed at 0.15 s (the hit), he lifts it, and the red SOLD shows. He grins at us. Slow push-in. | The hand on the stamp at table height and set down one-handed: NW s20. A held thing from the chest: H s3. |
| 2 | 2.17-3.67 | 2 | Close on the deed: SOLD in red over squiggles. His hand comes in from the frame's edge with a pen and adds a flourish. The forearm leaves the picture within 3.5 hand lengths. | Hands from the frame's edge: H s19. |
| 3 | 3.67-5.23 | 3 | He snaps open the newspaper with both hands at chest height. Its back shows the drawing of a rusty tower and MAI 1925. | A sheet held in both hands at the chest: NW s3, H s8. |
| 4 | 5.23-6.68 | 3 | Close on the paper's drawing: the rusty tower with scaffolding. A flake of rust drops off it, and the paper lowers to show his grin. | Things on paper: B s4 / B s7. A paper lowered in both hands: NW s3. |
| 5 | 6.68-8.23 | 4 | He pins a red rosette of office on his coat, his right hand across his chest, and winks. | A hand across the body at the chest: B s1, H s14 (the hand at the chest). |
| 6 | 8.23-10.23 | 5 | He holds up the forged letter with its seal in both hands at chest height. Then he presses the seal into red wax on the table with one hand. | Held up: B s3, H s8. Set down one-handed: NW s20. |
| 7 | 10.23-11.73 | 6 | Three dealers stand in a row in the suite (the young one with the beret, the slouch hat, the stout one in grey), hats in hand at chest height. Their heads turn to the window. | A standing crowd: B s5. Held at the chest: H s8. Head turns: NW s4. |
| 8 | 11.73-13.23 | 6 | Full figure: the con man points his rolled plan at the tower in the window, held from the chest and out. | Pointing with a held thing: H s3 / H s14 (the sword), H s17 (the crowbar). |
| 9 | 13.23-14.73 | 7 | Close: the young dealer, eyes wide: "Do you deliver?" The only lip-sync. | A big face: B s17. Talking: H s11 (the tribesman). |
| 10 | 14.73-16.23 | 8 | Two-shot at the high table: the young dealer holds up his bid (squiggles) in both hands and grins. The stout dealer behind him frowns and turns away. | Held up: B s3. A standing two-shot: H s8. |
| 11 | 16.23-17.83 | 9 | Close on the table top: the dealer's hand pushes the cheque (squiggles) across it from the frame's edge. The con man's hand comes in from the other edge and draws it in. | Hands from the frame's edges: H s19. A thing sliding on a table: B s4. |
| 12 | 17.83-19.73 | 10 | **Poisson's doubt:** two-shot at the high table, both standing. The young dealer eyes him with brows down (doubt). The con man sighs and turns his empty coat pocket out. The dealer slides an envelope along the table at waist height, his hand on it. It goes into the con man's breast pocket. | Doubt: H s8 (Hannibal eyeing the elder). A hand at waist height to the side: H s18 (the jar, low). Into the pocket, a hand across the chest: B s1. |
| 13 | 19.73-21.53 | 11 | **The escape by car:** the street. The con man is in the open car, head and shoulders over its door (the rim). It pulls away and slides out of the frame, wheels turning, a puff of exhaust. The camera does not pan. | A figure over a rim: NW s1, NW s11, MJ s23. The vehicle slides in a still frame: NW s11. |
| 14 | 21.53-24.13 | 12 | The suite: the young dealer alone holds the deed in both hands at his chest. His face falls to the squeeze grimace. He tears the deed in two (hands apart at the chest) and turns away from the door. | Held at the chest: H s8. Tearing apart: R c9 (a thing breaking), H s18 (the halves parting). |
| 15 | 24.13-26.33 | 13 | The suite in its second colours: the con man stamps a new deed again (as shot 1). The grey dealer watches, brows down. | As shot 1. A standing two-shot: H s8. |
| 16 | 26.33-28.73 | 14 | The police counter: the grey dealer slaps the letter down on it with one hand. The officer's eyes go wide, and he leans in to look. | Set down one-handed: NW s20. Shock: B s17. |
| 17 | 28.73-30.73 | 15 | The steamer's rail at sea: the con man stands at the rail, legs hidden behind its solid bulwark, his coat flapping. The funnel smokes, a gull passes, the horn sounds. | Legs hidden behind an edge: H s4/s5/s15. Smoke: B s19. A cloak flapping: H s12. |
| 18 | 30.73-32.43 | 16 | The tower outside at dusk, a slow pull-back. Its lights come on, level by level. | Objects only, time passing: R c13, B s6. |
| 19 | 32.43-33.16 | 17 | Shot 1's set-up: the stamp comes up into his hand under "offers?". The last frame is the one before frame 1, with no sound, so the loop meets it. | As shot 1. |

## Points I will check in the build
- **The cuts:** every cut on the voice is at least 0.25 s from the next line, as in the first film's timeline.
- **Props in and out once:**
  - the stamp (shots 1, 15, 19);
  - the newspaper (3-4);
  - the rosette (5 on);
  - the letter and the seal (6, 16);
  - the plan (8);
  - the bid (10);
  - the cheque (11);
  - the envelope (12);
  - the deed (1, 2, 14).
- **The deed:** shown torn only after shot 14.
- **Cause before effect:** the hand pushes before the cheque moves. The tearing hands pull before the paper splits. The car starts before the exhaust puff.
- **No print but squiggles** on the bid, the cheque, the letter and the seal. SOLD and MAI 1925 are drawn as marks.
- **Sound:**
  - the stamp's thump (frame 1, shot 15);
  - paper snaps and tearing;
  - the cheque sliding;
  - the car's engine and its pull-away;
  - the steamer's horn, gulls, sea;
  - the police counter slap.

  No footsteps and no creaks.
- **Checks on the film:**
  - the arm and step table;
  - bendside (from the engine's own log lines);
  - boxes;
  - stillness;
  - per-shot sweeps at phone size;
  - two fresh whole-film sweeps.
- **Splices:** joined with their video streams only.

## Risks
- **The lattice tower:** it must read at phone size, both small in a window and whole at dusk. The sheet comes first.
- **The car:** it is a new prop. Its driver sits behind the door, so only head and shoulders show (no sitting rig). The sheet comes first.
- **The top hat:** the rig's tophat on a non-Sir figure, with no monocle and no moustache.
