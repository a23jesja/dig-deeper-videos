# Hannibal crosses the Alps: shot list v1 (against the recorded voice)

- **Script:** 8620470, with the decision `granskning/manus-batch-2/06-hannibal-beslut.md`.
- **Voice:** `engine/voice/hannibal` (4ac3714). George narrates, Daniel is the tribesman (line 7), Will is the young soldier (line 10). The timeline is 46.04 s.
  - Numbers are words: "Two hundred and eighteen BC", "thirty-seven". The captions show 218 BC and 37.
  - Line 16 is the decision's: "He had crossed the Alps. With elephants."
- **Precedent codes:**
  - R = Roberts v11
  - B = Blackbeard v13
  - I = Castle Itter v8c
  - GA = Ghost Army v12b
  - MJ = Mad Jack v9b
  - NW = Night Witches v6b
- **The march with hidden legs** (the decision's method; sheet `ark-v3.mp4`): the legs are hidden behind a ridge, a path's edge, a drift or a rock, and the bodies bob about 9 px every 12 frames with a slight sway. No foot is ever seen. The blind sweep caught the planted foot on its frames.
- **The elephant** is our own (`elephant.ts`, the same sheet). It reads as an elephant at phone size: tusks, ear, trunk, a red war cloth.
- **Sets:** our own Alps (`blender/deck/hannibal_set.py`): one terrain with snowy massifs, a valley and green plains, plus each place's dressing. The map table uses the wooden room.

| # | Time (s) | Line | What happens (something every 1-2 s) | Rig fit (approved precedent) |
|---|---|---|---|---|
| 1 | 0.00-1.90 | 1 | **Frame 1**, low on a snowy ridge. The elephant raises its trunk and trumpets against the sky, snow blowing across it. Small soldiers stand on the ridge behind it. The voice is on frame 1. | The elephant: our sheet. A standing crowd: B s5. |
| 2 | 1.90-4.20 | 2 | The map: tokens slide from Spain over the Alps toward Italy. A carved stone in the corner reads 218 BC. | Tokens: B s4. A carved date: B s7. |
| 3 | 4.20-6.60 | 2 | Hannibal (red cloak, crested bronze helmet, curly beard, no moustache) sweeps his arm out toward the mountains; his cloak flaps. | An arm out from where it is held: B s1 (from the chest, across the body). |
| 4 | 6.60-8.40 | 3 | Wide: the column winds up the valley, its heads, shields and spear tips gliding behind a rocky ridge. | The hidden-legs march: our sheet. |
| 5 | 8.40-10.00 | 3 | Elephants plod one behind another along a cliff path. The path's edge hides their legs; their backs sway. | The hidden-legs march: our sheet. |
| 6 | 10.00-12.20 | 4 | High on the cliffs, small tribesmen stand at the edge. Stones tumble down with dust. | Falling with dust: R b8. A standing crowd: B s5. |
| 7 | 12.20-14.50 | 4 | Far and quick: a loaded mule and its packs topple over the edge, and the packs burst on the rocks below. No animal's fall to the ground is shown. | A rigid thing falling: B s21. |
| 8 | 14.50-16.20 | 5 | Two-shot: the tribal elder holds up a bronze gift bowl at chest height; Hannibal eyes him, brows lowered. | Held up: B s3. A big face: B s17. |
| 9 | 16.20-17.60 | 5 | Ambush: stones and dust burst down into the gorge. | Flashes and dust: R c12, R b8. |
| 10 | 17.60-19.40 | 6 | The elephant swings its head and trumpets at the cliff. The tribesmen on the edge step back. | The elephant: our sheet. Stepping back: B s5. |
| 11 | 19.40-20.80 | 7 | Close: the tribesman (fur cloak, fair braids), brows up: "...What is that?" | B s17. |
| 12 | 20.80-22.40 | 8 | Snow begins and the wind blows; soldiers stand hunched in their cloaks. | A standing crowd: B s5. |
| 13 | 22.40-23.90 | 8 | The summit camp: a banner runs up a pole in the snow beside a staff with nine notches. | A flag runs up: B s9. A marked object: B s7. |
| 14 | 23.90-25.80 | 9 | Hannibal on a rock points down at green plains far below. | Points from where held: B s1. |
| 15 | 25.80-27.00 | 10 | Close: the young soldier, eyes wide: "Is that Italy?" The column passes behind him, legs hidden by a snow drift. | B s17. The hidden-legs march. |
| 16 | 27.00-30.40 | 11 | The icy descent: a supply sled and a mule slide down the slope, snow spraying. | A rigid thing sliding: B s21. |
| 17 | 30.40-32.60 | 12 | A huge boulder blocks the narrow path; two sappers stand before it and look at each other. | Standing figures: B s5. |
| 18 | 32.60-35.00 | 12 | Bonfires roar against the boulder. A sapper pours a jar held at chest height over it; steam bursts, then the rock cracks in two. The cause comes first. | Fire and smoke: B s19. Pouring: R b3. A thing breaking: R c9. |
| 19 | 35.00-36.50 | 12 | Hands unroll a scroll marked LIVIUS, then roll it up again ("It may be legend"). | Unrolling a paper by hand: B s16. |
| 20 | 36.50-38.60 | 13 | Snow settles on helmets and spears left along the trail. No bodies. The music drops. | Objects only: R c13. |
| 21 | 38.60-40.40 | 14 | Time-lapse: the sun crosses the sky again and again, and the snow line gives way to a green valley. | Time passing: B s6. |
| 22 | 40.40-43.00 | 15 | Wide over the plain: flashes and dust; Roman standards topple; the elephant trumpets. | Flashes: R c12. Things falling: B s21. The elephant. |
| 23 | 43.00-46.04 | 16 | The snowy ridge again: the elephant raises its trunk. It ends on frame 1's pose, so the film loops. | As shot 1. |

## The decision's points, where they are
- **Hidden-legs march:** shots 4, 5 and 15, after the sheet and its blind sweep.
- **The elephant's cast sheet:** before shot 1.
- **The mule (shot 7):** far and quick, no fall to the ground.
- **The jar at chest height (shot 18):** the cause comes first.
- **The scroll by hands (shot 19).**
- **The battle (shot 22):** nothing on screen names a battle.
- **`title.py`:** before the film STOPP.

## Changed from the script's shot list
- **Shot 19:** the column passing the split rock is left out. The scroll and its hands fill the shot.
